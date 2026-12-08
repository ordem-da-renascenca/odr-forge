from pathlib import Path

import aiosqlite

from app.core.config import settings

# Tabelas do banco.
# users: contas (a senha fica só como hash, nunca a senha de verdade)
# sessions: logins ativos (guarda o hash do token que está no cookie)
# characters: fichas; a ficha inteira fica numa coluna só, em JSON, assim quando
#   a ficha ganhar campo novo só o schema (app/schemas/character.py) muda
SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    NOT NULL,
    username_key  TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sessions (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    token_hash TEXT    NOT NULL UNIQUE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    expires_at TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS characters (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id   INTEGER REFERENCES users(id) ON DELETE CASCADE,
    data       TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_characters_owner ON characters(owner_id);
"""


# Abre uma conexão com o banco (usar com "async with" e chamar prepare logo depois)
def connect(database_path: str) -> aiosqlite.Connection:
    return aiosqlite.connect(database_path)


# Ajusta a conexão recém-aberta: deixa ler as colunas pelo nome (row["id"])
# e liga as chaves estrangeiras (o SQLite vem com elas desligadas)
async def prepare(db: aiosqlite.Connection) -> None:
    db.row_factory = aiosqlite.Row
    await db.execute("PRAGMA foreign_keys = ON")


# Cria a pasta e as tabelas do banco, se ainda não existirem
async def init_db(database_path: str) -> None:
    Path(database_path).parent.mkdir(parents=True, exist_ok=True)
    async with connect(database_path) as db:
        # Banco criado antes do login: a tabela de fichas não tinha dono
        cursor = await db.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'characters'")
        if await cursor.fetchone():
            cursor = await db.execute("PRAGMA table_info(characters)")
            columns = [row[1] for row in await cursor.fetchall()]
            if "owner_id" not in columns:
                await db.execute("ALTER TABLE characters ADD COLUMN owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE")
        await db.executescript(SCHEMA)
        await db.commit()


# Entrega o caminho do banco para os serviços (nos testes é trocado por um banco temporário)
def get_database_path() -> str:
    return settings.database_path
