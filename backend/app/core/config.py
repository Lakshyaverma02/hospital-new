"""
MediFlow Core Configuration Module
Author: Lakshya Verma (2410302032)
Academic Context: BBAT104 Total Quality Management - Q10 Documentation

This module manages all runtime application settings, security keys,
and infrastructure connection parameters using Pydantic Settings.
Environment variables are strictly parsed, validated, and type-checked.
"""

from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application Metadata
    APP_NAME: str = "MediFlow"
    APP_ENV: str = "development"
    DEBUG: bool = True
    API_V1_STR: str = "/api/v1"
    SERVER_HOST: str = "0.0.0.0"
    SERVER_PORT: int = 8000
    VERSION: str = "1.0.0"

    # Security & JWT Tokens
    SECRET_KEY: str = "mediflow-dev-secret-key-32byteslong-2026-tqm-q10"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480  # 8 hours for clinical shifts
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Multi-Tenancy & Default SuperAdmin Credentials
    DEFAULT_SUPERADMIN_EMAIL: str = "superadmin@mediflow.io"
    DEFAULT_SUPERADMIN_PASSWORD: str = "SuperAdmin@MediFlow2026!"
    DEFAULT_HOSPITAL_CODE: str = "APEX-001"

    # Database Persistence
    # Supports PostgreSQL asyncpg and SQLite aiosqlite for zero-config fallback
    DATABASE_URL: str = "sqlite+aiosqlite:///./mediflow.db"
    DATABASE_SYNC_URL: str = "sqlite:///./mediflow.db"

    # Cross-Origin Resource Sharing (CORS)
    ALLOWED_ORIGINS: Union[str, List[str]] = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8000"

    # Storage Backend
    STORAGE_BACKEND: str = "local"
    STORAGE_LOCAL_DIR: str = "./uploads"

    # Payment Gateway Simulation / Sandbox
    PAYMENT_GATEWAY_PROVIDER: str = "sandbox"
    PAYMENT_GATEWAY_KEY: str = "pk_test_mediflow_sandbox_key_2026"
    PAYMENT_GATEWAY_SECRET: str = "sk_test_mediflow_sandbox_secret_2026"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )

    @property
    def cors_origins(self) -> List[str]:
        """Parse ALLOWED_ORIGINS into a clean string list."""
        if isinstance(self.ALLOWED_ORIGINS, list):
            return self.ALLOWED_ORIGINS
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()
