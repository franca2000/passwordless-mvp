from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    JWT_ALG: str = "HS256"
    JWT_SECRET: str = "dev-secret-change-me"
    CORS_ORIGINS: str = "http://localhost:5173"

settings = Settings()
