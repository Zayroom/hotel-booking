from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql+psycopg://hotel:hotel@localhost:5432/hotel"
    JWT_SECRET: str = "super-secret-change-me"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24

    # Бизнес-правила для K = 11
    DISCOUNT_PERCENT: int = 11
    DISCOUNT_THRESHOLD: float = 1100.0  # 11 * 100
    REPORT_DAYS: int = 11
    FILTER_MIN: float = 550.0           # 11 * 50
    FILTER_MAX: float = 1650.0          # 11 * 150
    SEED_RECORDS: int = 110             # 11 * 10

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
