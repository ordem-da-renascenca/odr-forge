import asyncio
import sqlite3

from fastapi.testclient import TestClient

from app.core.database import init_db
from app.core.security import SESSION_COOKIE, LoginRateLimiter
from app.main import app
from tests.conftest import PASSWORD, make_user


# Criar conta já deixa logado e devolve o usuário (sem a senha)
def test_register(anon_client: TestClient) -> None:
    response = anon_client.post("/auth/register", json={"username": "Suzy", "password": PASSWORD})
    assert response.status_code == 201
    body = response.json()
    assert body["username"] == "Suzy"
    assert "password" not in body and "password_hash" not in body
    assert SESSION_COOKIE in response.cookies
    assert anon_client.get("/auth/me").json()["username"] == "Suzy"


# O cookie do login é HttpOnly (o JavaScript da página não lê)
def test_cookie_is_httponly(anon_client: TestClient) -> None:
    response = anon_client.post("/auth/register", json={"username": "suzy", "password": PASSWORD})
    assert "httponly" in response.headers["set-cookie"].lower()


# Nome repetido não pode, nem mudando maiúscula/minúscula
def test_register_duplicate(anon_client: TestClient, database_path: str) -> None:
    make_user(database_path, "suzy")
    response = anon_client.post("/auth/register", json={"username": "SUZY", "password": PASSWORD})
    assert response.status_code == 409


# Nome ou senha fora do formato dão 422
def test_register_invalid(anon_client: TestClient) -> None:
    assert anon_client.post("/auth/register", json={"username": "ab", "password": PASSWORD}).status_code == 422
    assert anon_client.post("/auth/register", json={"username": "com espaço", "password": PASSWORD}).status_code == 422
    assert anon_client.post("/auth/register", json={"username": "suzy", "password": "curta"}).status_code == 422


# A senha fica salva só como hash no banco
def test_password_is_hashed(anon_client: TestClient, database_path: str) -> None:
    anon_client.post("/auth/register", json={"username": "suzy", "password": PASSWORD})
    with sqlite3.connect(database_path) as db:
        (password_hash,) = db.execute("SELECT password_hash FROM users").fetchone()
    assert PASSWORD not in password_hash
    assert password_hash.startswith("$argon2")


# Entrar com a senha certa (o nome vale com qualquer maiúscula/minúscula)
def test_login(anon_client: TestClient, database_path: str) -> None:
    make_user(database_path, "Suzy")
    response = anon_client.post("/auth/login", json={"username": "suzy", "password": PASSWORD})
    assert response.status_code == 200
    assert response.json()["username"] == "Suzy"
    assert anon_client.get("/auth/me").status_code == 200


# Senha errada e usuário que não existe dão o mesmo erro
def test_login_wrong(anon_client: TestClient, database_path: str) -> None:
    make_user(database_path, "suzy")
    wrong_password = anon_client.post("/auth/login", json={"username": "suzy", "password": "senha-errada-1"})
    no_user = anon_client.post("/auth/login", json={"username": "ninguem", "password": PASSWORD})
    assert wrong_password.status_code == no_user.status_code == 401
    assert wrong_password.json() == no_user.json()


# Depois de muitas senhas erradas, bloqueia por um tempo (o conftest deixa o limite em 3)
def test_login_rate_limit(anon_client: TestClient, database_path: str) -> None:
    make_user(database_path, "suzy")
    for _ in range(3):
        anon_client.post("/auth/login", json={"username": "suzy", "password": "senha-errada-1"})
    # Bloqueado mesmo com a senha certa
    response = anon_client.post("/auth/login", json={"username": "suzy", "password": PASSWORD})
    assert response.status_code == 429


# O bloqueio passa depois da janela de tempo
def test_rate_limiter_window() -> None:
    now = [0.0]
    limiter = LoginRateLimiter(2, 60, clock=lambda: now[0])
    limiter.record_failure("suzy")
    limiter.record_failure("suzy")
    assert limiter.is_blocked("suzy")
    now[0] = 61
    assert not limiter.is_blocked("suzy")


# Sair apaga a sessão: o mesmo token não vale mais
def test_logout(anon_client: TestClient, database_path: str) -> None:
    client = make_user(database_path, "suzy")
    token = client.cookies[SESSION_COOKIE]
    assert client.post("/auth/logout").status_code == 204
    assert client.get("/auth/me").status_code == 401
    # Mesmo alguém que guardou o token antigo não entra
    stolen = TestClient(app, cookies={SESSION_COOKIE: token})
    assert stolen.get("/auth/me").status_code == 401


# Sem cookie ou com token inventado: 401
def test_me_without_login(anon_client: TestClient) -> None:
    assert anon_client.get("/auth/me").status_code == 401
    anon_client.cookies.set(SESSION_COOKIE, "token-inventado")
    assert anon_client.get("/auth/me").status_code == 401


# Sessão vencida não vale
def test_expired_session(anon_client: TestClient, database_path: str) -> None:
    client = make_user(database_path, "suzy")
    with sqlite3.connect(database_path) as db:
        db.execute("UPDATE sessions SET expires_at = datetime('now', '-1 minute')")
    assert client.get("/auth/me").status_code == 401


# Banco antigo (fichas sem dono) ganha a coluna de dono ao subir a API
def test_migrates_old_database(tmp_path) -> None:
    path = str(tmp_path / "antigo.sqlite3")
    with sqlite3.connect(path) as db:
        db.execute(
            "CREATE TABLE characters (id INTEGER PRIMARY KEY AUTOINCREMENT, data TEXT NOT NULL,"
            " created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')))"
        )
        db.execute("INSERT INTO characters (data) VALUES ('{}')")
    asyncio.run(init_db(path))
    with sqlite3.connect(path) as db:
        columns = [row[1] for row in db.execute("PRAGMA table_info(characters)")]
        tables = [row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type = 'table'")]
        count = db.execute("SELECT COUNT(*) FROM characters").fetchone()[0]
    assert "owner_id" in columns
    assert {"users", "sessions"} <= set(tables)
    assert count == 1
