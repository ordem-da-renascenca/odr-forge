from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import init_db
from app.core.security import LoginRateLimiter
from app.routers import auth, characters, health


# Roda quando a API sobe: prepara o banco antes de receber pedidos
@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    await init_db(settings.database_path)
    yield


# Cria a API (a documentação fica em /docs)
app = FastAPI(title=settings.app_name, lifespan=lifespan)

# Contador de senhas erradas, compartilhado por todos os pedidos
app.state.login_limiter = LoginRateLimiter(settings.login_max_attempts, settings.login_window_seconds)

# Libera o site (frontend) para chamar a API pelo navegador.
# allow_credentials deixa o navegador mandar o cookie do login junto
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Liga as rotas na API
app.include_router(health.router)
app.include_router(auth.router)
app.include_router(characters.router)
