import asyncio
from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.database import get_database_path, init_db
from app.core.security import LoginRateLimiter
from app.main import app

# Senha usada nas contas de teste
PASSWORD = "senha-forte-123"


# Cada teste usa um banco novo numa pasta temporária (começa vazio)
@pytest.fixture
def database_path(tmp_path: Path) -> str:
    path = str(tmp_path / "test.sqlite3")
    asyncio.run(init_db(path))
    return path


# Cliente que conversa com a API apontando para o banco do teste
@pytest.fixture
def anon_client(database_path: str) -> Iterator[TestClient]:
    app.dependency_overrides[get_database_path] = lambda: database_path
    # Zera o contador de senhas erradas entre um teste e outro
    app.state.login_limiter = LoginRateLimiter(3, 300)
    yield TestClient(app)
    app.dependency_overrides.clear()


# Cria uma conta e devolve um cliente já logado nela
def make_user(database_path: str, username: str) -> TestClient:
    client = TestClient(app)
    response = client.post("/auth/register", json={"username": username, "password": PASSWORD})
    assert response.status_code == 201
    return client


# Cliente já logado (usado nos testes de fichas)
@pytest.fixture
def client(anon_client: TestClient, database_path: str) -> TestClient:
    return make_user(database_path, "suzy")
