from pydantic_settings import BaseSettings, SettingsConfigDict


# Configurações da API, lidas do arquivo .env (ou das variáveis do sistema)
class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Nome que aparece na documentação (/docs)
    app_name: str = "ODR Forge API"

    # Arquivo do banco de dados SQLite (a pasta é criada sozinha)
    database_path: str = "data/odr.sqlite3"

    # Sites que podem chamar a API pelo navegador, separados por vírgula
    cors_origins: str = "http://localhost:5500,http://127.0.0.1:5500"

    # Quantos dias o login fica valendo
    session_days: int = 30

    # Cookie só por HTTPS (deixar true quando o site estiver no ar com https)
    cookie_secure: bool = False

    # Limite de senhas erradas: depois de X tentativas, espera Y segundos
    login_max_attempts: int = 10
    login_window_seconds: int = 300

    # Transforma o texto do .env em lista
    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


# Instância única usada no resto do código
settings = Settings()
