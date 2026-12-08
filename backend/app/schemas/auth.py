from pydantic import BaseModel, Field


# O que o front manda para criar conta e para entrar
class Credentials(BaseModel):
    # De 3 a 32 caracteres: letras, números, _ . e -
    username: str = Field(min_length=3, max_length=32, pattern=r"^[A-Za-z0-9_.-]+$")
    # De 8 a 128 caracteres
    password: str = Field(min_length=8, max_length=128)


# O que a API devolve sobre o usuário (nunca a senha)
class UserRead(BaseModel):
    id: int
    username: str
    created_at: str
