from functools import lru_cache
import secrets
from typing import Annotated

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "Fencing Company API"
    environment: str = "development"
    database_url: str = "sqlite:///./fencing.db"
    secret_key: str = ""
    admin_username: str = ""
    admin_password_hash: str = ""
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:5173"]
    cookie_secure: bool = False
    upload_dir: str = "./uploads"
    max_upload_bytes: int = 5_000_000
    rate_limit_storage_uri: str = "memory://"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def split_origins(cls, value):
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    def signing_key(self) -> str:
        if self.secret_key:
            return self.secret_key
        if self.environment == "production":
            raise RuntimeError("SECRET_KEY must be configured in production")
        return _development_secret


_development_secret = secrets.token_urlsafe(48)


@lru_cache
def get_settings() -> Settings:
    return Settings()
