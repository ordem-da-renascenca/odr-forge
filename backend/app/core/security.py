import hashlib
import secrets
import time
from collections import deque
from collections.abc import Callable

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

# Nome do cookie que guarda o login no navegador
SESSION_COOKIE = "odr_session"

# Faz o hash das senhas com Argon2 (o padrão recomendado hoje)
_hasher = PasswordHasher()

# Hash de uma senha qualquer: quando o usuário não existe, a API confere a senha
# contra ele mesmo assim, para demorar o mesmo tempo de uma senha errada
# (senão daria para descobrir quais usuários existem pelo tempo de resposta)
_DUMMY_HASH = _hasher.hash(secrets.token_urlsafe(16))


# Transforma a senha em hash para salvar no banco
def hash_password(password: str) -> str:
    return _hasher.hash(password)


# Confere se a senha bate com o hash salvo (sem hash, gasta o mesmo tempo e devolve False)
def verify_password(password_hash: str | None, password: str) -> bool:
    try:
        return _hasher.verify(password_hash or _DUMMY_HASH, password) and password_hash is not None
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


# Diz se o hash foi feito com uma configuração antiga e precisa ser refeito
def needs_rehash(password_hash: str) -> bool:
    return _hasher.check_needs_rehash(password_hash)


# Gera o token do login (vai para o cookie; no banco fica só o hash dele)
def new_session_token() -> str:
    return secrets.token_urlsafe(32)


# Hash do token: se alguém copiar o banco, não consegue usar os logins
def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


# Conta as senhas erradas de cada usuário e bloqueia depois de muitas seguidas.
# Fica na memória: reiniciar a API zera a contagem.
class LoginRateLimiter:
    def __init__(self, max_attempts: int, window_seconds: int, clock: Callable[[], float] = time.monotonic) -> None:
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._clock = clock
        self._failures: dict[str, deque[float]] = {}

    # Tira da conta as falhas mais velhas que a janela de tempo
    def _prune(self, key: str) -> deque[float] | None:
        failures = self._failures.get(key)
        if failures is None:
            return None
        limit = self._clock() - self.window_seconds
        while failures and failures[0] <= limit:
            failures.popleft()
        if not failures:
            del self._failures[key]
            return None
        return failures

    # Já errou demais dentro da janela?
    def is_blocked(self, key: str) -> bool:
        failures = self._prune(key)
        return failures is not None and len(failures) >= self.max_attempts

    # Anota mais uma senha errada
    def record_failure(self, key: str) -> None:
        self._prune(key)
        self._failures.setdefault(key, deque()).append(self._clock())

    # Acertou a senha: zera a contagem
    def reset(self, key: str) -> None:
        self._failures.pop(key, None)
