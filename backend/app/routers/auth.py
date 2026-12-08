from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response, status

from app.core.config import settings
from app.core.security import SESSION_COOKIE
from app.schemas.auth import Credentials, UserRead
from app.services.auth_service import AuthService, get_auth_service, get_current_user

# Todas as rotas daqui começam com /auth
router = APIRouter(prefix="/auth", tags=["auth"])

# Atalhos para pedir o serviço e o usuário logado em cada rota
Service = Annotated[AuthService, Depends(get_auth_service)]
CurrentUser = Annotated[UserRead, Depends(get_current_user)]


# Grava o login no navegador.
# httponly: o JavaScript da página não consegue ler o cookie (protege contra roubo de login)
# samesite=lax: o navegador não manda o cookie em pedidos vindos de outros sites
def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=settings.session_days * 86400,
        path="/",
        httponly=True,
        samesite="lax",
        secure=settings.cookie_secure,
    )


# POST /auth/register → cria a conta e já entra nela
@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
async def register(body: Credentials, response: Response, service: Service) -> UserRead:
    user = await service.register(body.username, body.password)
    set_session_cookie(response, await service.create_session(user.id))
    return user


# POST /auth/login → entra na conta
@router.post("/login", response_model=UserRead)
async def login(body: Credentials, request: Request, response: Response, service: Service) -> UserRead:
    user = await service.authenticate(request.app.state.login_limiter, body.username, body.password)
    set_session_cookie(response, await service.create_session(user.id))
    return user


# POST /auth/logout → sai da conta (apaga a sessão e o cookie)
@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(request: Request, service: Service) -> Response:
    await service.delete_session(request.cookies.get(SESSION_COOKIE))
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    response.delete_cookie(SESSION_COOKIE, path="/", httponly=True, samesite="lax", secure=settings.cookie_secure)
    return response


# GET /auth/me → quem está logado (o front usa para saber se mostra o login ou o menu)
@router.get("/me", response_model=UserRead)
async def me(user: CurrentUser) -> UserRead:
    return user
