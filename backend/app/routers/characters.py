from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.schemas.auth import UserRead
from app.schemas.character import CharacterCreate, CharacterRead, CharacterUpdate
from app.services.auth_service import get_current_user
from app.services.character_service import CharacterService, get_character_service

# Todas as rotas daqui começam com /characters e precisam de login
router = APIRouter(prefix="/characters", tags=["characters"])

# Atalhos para pedir o serviço e o usuário logado em cada rota
Service = Annotated[CharacterService, Depends(get_character_service)]
CurrentUser = Annotated[UserRead, Depends(get_current_user)]


# Erro padrão quando o id não existe (ou a ficha é de outra pessoa: para quem pediu, é como se não existisse)
def not_found() -> HTTPException:
    return HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Personagem não encontrado")


# GET /characters → fichas do jogador logado (tela de Personagens)
@router.get("", response_model=list[CharacterRead])
async def list_characters(user: CurrentUser, service: Service) -> list[CharacterRead]:
    return await service.list(user.id)


# POST /characters → cria uma ficha nova para o jogador logado
@router.post("", response_model=CharacterRead, status_code=status.HTTP_201_CREATED)
async def create_character(data: CharacterCreate, user: CurrentUser, service: Service) -> CharacterRead:
    return await service.create(user.id, data)


# GET /characters/1 → abre a ficha
@router.get("/{character_id}", response_model=CharacterRead)
async def get_character(character_id: int, user: CurrentUser, service: Service) -> CharacterRead:
    character = await service.get(user.id, character_id)
    if character is None:
        raise not_found()
    return character


# PUT /characters/1 → salva a ficha (botão Salvar)
@router.put("/{character_id}", response_model=CharacterRead)
async def update_character(
    character_id: int, data: CharacterUpdate, user: CurrentUser, service: Service
) -> CharacterRead:
    character = await service.update(user.id, character_id, data)
    if character is None:
        raise not_found()
    return character


# DELETE /characters/1 → apaga a ficha
@router.delete("/{character_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_character(character_id: int, user: CurrentUser, service: Service) -> Response:
    if not await service.delete(user.id, character_id):
        raise not_found()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
