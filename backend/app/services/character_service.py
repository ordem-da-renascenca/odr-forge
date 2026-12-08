from typing import Annotated

import aiosqlite
from fastapi import Depends

from app.core.database import connect, get_database_path, prepare
from app.schemas.character import CharacterCreate, CharacterRead, CharacterUpdate


# Guarda e busca as fichas no banco SQLite.
# Cada busca filtra pelo dono: um jogador nunca vê nem mexe na ficha de outro.
class CharacterService:
    def __init__(self, database_path: str) -> None:
        self.database_path = database_path

    # Junta o id da tabela com a ficha salva em JSON
    @staticmethod
    def _to_character(row: aiosqlite.Row) -> CharacterRead:
        data = CharacterCreate.model_validate_json(row["data"])
        return CharacterRead(id=row["id"], **data.model_dump())

    # Lista as fichas do jogador, da mais antiga para a mais nova
    async def list(self, owner_id: int) -> list[CharacterRead]:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute("SELECT id, data FROM characters WHERE owner_id = ? ORDER BY id", (owner_id,))
            rows = await cursor.fetchall()
        return [self._to_character(row) for row in rows]

    # Busca uma ficha do jogador pelo id (None se não existir ou for de outra pessoa)
    async def get(self, owner_id: int, character_id: int) -> CharacterRead | None:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                "SELECT id, data FROM characters WHERE id = ? AND owner_id = ?", (character_id, owner_id)
            )
            row = await cursor.fetchone()
        return self._to_character(row) if row else None

    # Cria uma ficha nova para o jogador e devolve ela já com o id
    async def create(self, owner_id: int, data: CharacterCreate) -> CharacterRead:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                "INSERT INTO characters (owner_id, data) VALUES (?, ?)", (owner_id, data.model_dump_json())
            )
            await db.commit()
            new_id = cursor.lastrowid
        return CharacterRead(id=new_id, **data.model_dump())

    # Troca a ficha inteira (None se não existir ou for de outra pessoa)
    async def update(self, owner_id: int, character_id: int, data: CharacterUpdate) -> CharacterRead | None:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                "UPDATE characters SET data = ?, updated_at = datetime('now') WHERE id = ? AND owner_id = ?",
                (data.model_dump_json(), character_id, owner_id),
            )
            await db.commit()
        if cursor.rowcount == 0:
            return None
        return CharacterRead(id=character_id, **data.model_dump())

    # Apaga a ficha (False se não existir ou for de outra pessoa)
    async def delete(self, owner_id: int, character_id: int) -> bool:
        async with connect(self.database_path) as db:
            await prepare(db)
            cursor = await db.execute(
                "DELETE FROM characters WHERE id = ? AND owner_id = ?", (character_id, owner_id)
            )
            await db.commit()
        return cursor.rowcount > 0


# Entrega o serviço para as rotas
def get_character_service(database_path: Annotated[str, Depends(get_database_path)]) -> CharacterService:
    return CharacterService(database_path)
