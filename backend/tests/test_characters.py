import asyncio
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.character_service import CharacterService
from tests.conftest import make_user

# Os clientes (client = logado, anon_client = sem login) e o banco
# temporário de cada teste ficam em tests/conftest.py


# Uma ficha válida, igual à de exemplo do ficha.html
def sample_character() -> dict[str, Any]:
    return {
        "player_name": "Suzy",
        "character_name": "Lyra",
        "level": 1,
        "xp": {"current": 0, "max": 100},
        "health": {"current": 19, "max": 19},
        "mana": {"current": 10, "max": 10},
        "reputation": 0,
        "class_name": "Guerreira",
        "subclass": "",
        "attributes": {"body": 18, "movement": 11, "mind": 9, "soul": 11, "charisma": 10},
        "advantages": {"body": 2, "soul": 1},
        "resistances": ["Fogo"],
    }


# A API devolve os dados, defesas e DTs calculados (mesmos números da ficha de exemplo)
def test_calculated_values(client: TestClient) -> None:
    character = client.post("/characters", json=sample_character()).json()
    assert character["dice"] == {"body": "6d6", "movement": "2d12", "mind": "3d6", "soul": "2d12", "charisma": "2d10"}
    assert character["defenses"] == {"defense": 11, "dodge": 13, "block": 6}
    # DT = metade do atributo + nível (1) + 3
    assert character["difficulty"] == {"body": 13, "movement": 9, "mind": 8, "soul": 9, "charisma": 9}


# Se o front mandar defesas, elas são ignoradas: quem calcula é a API
def test_ignores_defenses_from_front(client: TestClient) -> None:
    data = sample_character() | {"defenses": {"defense": 99, "dodge": 99, "block": 99}}
    character = client.post("/characters", json=data).json()
    assert character["defenses"]["defense"] == 11


# API no ar
def test_health(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


# Criar e depois abrir a ficha
def test_create_and_get(client: TestClient) -> None:
    created = client.post("/characters", json=sample_character())
    assert created.status_code == 201
    assert created.json()["id"] == 1

    response = client.get("/characters/1")
    assert response.status_code == 200
    assert response.json()["character_name"] == "Lyra"


# A ficha fica salva no banco: outro serviço apontando pro mesmo arquivo enxerga ela
def test_saved_in_database(client: TestClient, database_path: str) -> None:
    client.post("/characters", json=sample_character())
    owner_id = client.get("/auth/me").json()["id"]
    character = asyncio.run(CharacterService(database_path).get(owner_id, 1))
    assert character is not None
    assert character.character_name == "Lyra"


# Ao subir, a API cria o banco sozinha
def test_startup_creates_database(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from app.core.config import settings

    path = tmp_path / "novo" / "odr.sqlite3"
    monkeypatch.setattr(settings, "database_path", str(path))
    with TestClient(app) as client:
        assert client.get("/health").status_code == 200
    assert path.exists()


# Sem login, as fichas não abrem (401)
def test_requires_login(anon_client: TestClient) -> None:
    assert anon_client.get("/characters").status_code == 401
    assert anon_client.post("/characters", json=sample_character()).status_code == 401
    assert anon_client.get("/characters/1").status_code == 401


# Um jogador não vê nem mexe na ficha de outro (para ele, a ficha não existe: 404)
def test_characters_are_private(client: TestClient, database_path: str) -> None:
    client.post("/characters", json=sample_character())
    other = make_user(database_path, "leo")
    assert other.get("/characters").json() == []
    assert other.get("/characters/1").status_code == 404
    assert other.put("/characters/1", json=sample_character()).status_code == 404
    assert other.delete("/characters/1").status_code == 404
    # A ficha da dona continua lá
    assert client.get("/characters/1").status_code == 200


# Lista começa vazia e mostra o que foi criado
def test_list(client: TestClient) -> None:
    assert client.get("/characters").json() == []
    client.post("/characters", json=sample_character())
    assert len(client.get("/characters").json()) == 1


# Salvar a ficha troca os dados
def test_update(client: TestClient) -> None:
    client.post("/characters", json=sample_character())
    data = sample_character() | {"level": 2}
    response = client.put("/characters/1", json=data)
    assert response.status_code == 200
    assert response.json()["level"] == 2


# Apagar e conferir que sumiu
def test_delete(client: TestClient) -> None:
    client.post("/characters", json=sample_character())
    assert client.delete("/characters/1").status_code == 204
    assert client.get("/characters/1").status_code == 404


# Id que não existe dá 404 em todas as rotas
def test_not_found(client: TestClient) -> None:
    assert client.get("/characters/99").status_code == 404
    assert client.put("/characters/99", json=sample_character()).status_code == 404
    assert client.delete("/characters/99").status_code == 404


# Dados inválidos dão 422
@pytest.mark.parametrize(
    "change",
    [
        {"character_name": ""},                       # nome vazio
        {"health": {"current": 20, "max": 19}},       # vida acima do máximo
        {"reputation": 101},                          # reputação fora de -100 a 100
        {"level": 0},                                 # nível menor que 1
        {"advantages": {"body": 5}},                  # mais de 4 vantagens
        {"resistances": ["a", "b", "c", "d", "e"]},   # mais de 4 resistências
        {"attributes": {**sample_character()["attributes"], "body": 40}},  # acima da tabela de dados (0 a 39)
        {"attributes": {**sample_character()["attributes"], "body": -1}},  # atributo negativo
        {"attributes": {"body": 18, "movement": 11, "mind": 9, "soul": 11}},  # faltou o Carisma
    ],
)
def test_invalid_data(client: TestClient, change: dict[str, Any]) -> None:
    response = client.post("/characters", json=sample_character() | change)
    assert response.status_code == 422
