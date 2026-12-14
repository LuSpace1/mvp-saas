"""Configuración central de la aplicación (pydantic-settings)."""

from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]


class Settings(BaseSettings):
    """Variables de entorno de la aplicación con valores por defecto de desarrollo."""

    model_config = SettingsConfigDict(
        env_file=BACKEND_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    DATABASE_URL: str
    SECRET_KEY: str

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    ADMIN_REFRESH_TOKEN_EXPIRE_DAYS: int = 14
    OPERATOR_REFRESH_TOKEN_EXPIRE_HOURS: int = 24

    GOOGLE_CLIENT_ID: str | None = None
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    # Cookies HttpOnly: False en dev local (HTTP), True en producción (HTTPS).
    COOKIE_SECURE: bool = False
    COOKIE_DOMAIN: str | None = None

    @field_validator("GOOGLE_CLIENT_ID", "COOKIE_DOMAIN", mode="before")
    @classmethod
    def _empty_string_to_none(cls, value: object) -> object:
        """Trata variables opcionales vacías (``KEY=``) como None."""
        if isinstance(value, str) and not value.strip():
            return None
        return value


@lru_cache
def get_settings() -> Settings:
    """Devuelve una instancia única y cacheada de la configuración."""
    return Settings()


settings = get_settings()
