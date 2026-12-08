from fastapi import APIRouter

router = APIRouter(tags=["health"])


# Rota simples para saber se a API está no ar
@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
