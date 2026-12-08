import asyncio
from typing import Annotated

import aiosqlite
from fastapi import Depends, HTTPException, Request, status

from app.core.config import settings
from app.core.database import connect, get_database_path, prepare
from app.core.security import (
    SESSION_COOKIE,
    LoginRateLimiter,
    hash_password,
    hash_token,
    needs_rehash,
    new_session_token,
    verify_password,
)
from app.schemas.auth import UserRead

# Mesma mensagem para usuário que não existe e senha errada (não entrega quais usuários existem)
INVALID_CREDENTIALS = "Usuário ou senha incorretos."


# Nome usado para comparar usuários sem diferenciar maiúscula de minúscula
# ("Suzy" e "suzy" são a mesma conta)
def username_key(username: str) -> str:
    return username.casefold()


# Monta o usuário que a API devolve a partir da linha do banco
def to_user(row: aiosqlite.Row) -> UserRead:
    return UserRead(id=row["id"], username=row["username"], created_at=row["created_at"])


# Cadastro, login e sessões, tudo no banco SQLite
class AuthService:
    def __init__(self, database_path: str) -> None:
        self.database_path = database_path

    # Cria a conta (erro 409 se o nome já estiver em uso)
    async def register(self, username: str, password: str) -> UserRead:
        # O hash do Argon2 é pesado de propósito: roda em outra thread para não travar a API
        password_hash = await asyncio.to_thread(hash_password, password)
        async with connect(self.database_path) as db:
            await prepare(db)
            try:
                cursor = await db.execute(
                    "INSERT INTO users (username, username_key, password_hash) VALUES (?, ?, ?)",
                    (username, username_key(username), password_hash),
                )
            except aiosqlite.IntegrityError:
                raise HTTPException(status.HTTP_409_CONFLICT, "Este nome de usuário já está em uso.") from None
            await db.commit()
            cursor = await db.execute("SELECT id, username, created_at FROM users WHERE id = ?", (cursor.lastrowid,))
            return to_user(await cursor.fetchone())

    # Confere usuário e senha (erro 401 se não baterem, 429 se errou demais)
    async def authenticate(self, limiter: LoginRateLimiter, username: str, password: str) -> UserRead:
        key = username_key(username)
        if limiter.is_blocked(key):
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                "Muitas tentativas de login. Espere alguns minutos e tente de novo.",
            )
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                "SELECT id, username, created_at, password_hash FROM users WHERE username_key = ?", (key,)
            )
            row = await cursor.fetchone()
            ok = await asyncio.to_thread(verify_password, row["password_hash"] if row else None, password)
            if row is None or not ok:
                limiter.record_failure(key)
                raise HTTPException(status.HTTP_401_UNAUTHORIZED, INVALID_CREDENTIALS)
            limiter.reset(key)
            # Se o hash foi feito com configuração antiga, aproveita a senha certa para refazer
            if needs_rehash(row["password_hash"]):
                new_hash = await asyncio.to_thread(hash_password, password)
                await db.execute("UPDATE users SET password_hash = ? WHERE id = ?", (new_hash, row["id"]))
                await db.commit()
            return to_user(row)

    # Cria a sessão do login e devolve o token para ir no cookie
    async def create_session(self, user_id: int) -> str:
        token = new_session_token()
        async with connect(self.database_path) as db:
            await prepare(db)
            # Aproveita para limpar as sessões vencidas desse usuário
            await db.execute("DELETE FROM sessions WHERE user_id = ? AND expires_at <= datetime('now')", (user_id,))
            await db.execute(
                "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', ?))",
                (hash_token(token), user_id, f"+{settings.session_days} days"),
            )
            await db.commit()
        return token

    # Apaga a sessão (sair da conta)
    async def delete_session(self, token: str | None) -> None:
        if not token:
            return
        async with connect(self.database_path) as db:
            await prepare(db)
            await db.execute("DELETE FROM sessions WHERE token_hash = ?", (hash_token(token),))
            await db.commit()

    # Descobre de quem é o token (None se não existir ou se já venceu)
    async def user_from_token(self, token: str) -> UserRead | None:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                """
                SELECT users.id, users.username, users.created_at
                FROM sessions JOIN users ON users.id = sessions.user_id
                WHERE sessions.token_hash = ? AND sessions.expires_at > datetime('now')
                """,
                (hash_token(token),),
            )
            row = await cursor.fetchone()
        return to_user(row) if row else None


# Entrega o serviço para as rotas
def get_auth_service(database_path: Annotated[str, Depends(get_database_path)]) -> AuthService:
    return AuthService(database_path)


# Usuário logado, lido do cookie. Rotas que pedem login usam isto (erro 401 se não estiver logado)
async def get_current_user(
    request: Request, service: Annotated[AuthService, Depends(get_auth_service)]
) -> UserRead:
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        user = await service.user_from_token(token)
        if user is not None:
            return user
    raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Entre na sua conta para continuar.")
