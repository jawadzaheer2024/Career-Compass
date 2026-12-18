"""Centralised, environment-driven configuration."""
from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=str(ENV_FILE), extra="ignore")

    # --- Groq ---------------------------------------------------------------
    groq_api_key: str = ""
    # Ordered by priority. This is also the allowlist of text-generation models.
    groq_models: str = "openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b,allam-2-7b"
    # Models to skip without removing them from GROQ_MODELS.
    groq_disabled_models: str = ""
    # Cooldown used when a provider error carries no retry-after information.
    groq_cooldown_seconds: int = 60
    # Upper bound for any cooldown (retry-after can be hours for daily quotas).
    groq_max_cooldown_seconds: int = 900
    groq_timeout_seconds: float = 45.0
    # Hard ceiling for one user request across ALL fallback attempts.
    groq_total_budget_seconds: float = 110.0
    groq_max_output_tokens: int = 4000
    groq_network_retries: int = 1
    # When every model is briefly unavailable, wait up to this long for the soonest one,
    # then run up to `groq_extra_rounds` more passes before telling the user.
    groq_max_wait_seconds: float = 20.0
    groq_extra_rounds: int = 2
    # How long the model-list result is cached.
    groq_model_list_ttl_seconds: int = 600

    # Optional live scholarship data (https://scholarshipapi.com, free tier = AU/NZ only).
    scholarshipapi_key: str = ""

    # --- App ----------------------------------------------------------------
    # Comma-separated list of allowed browser origins.
    frontend_origin: str = "http://localhost:3000"
    max_request_bytes: int = 65536

    @property
    def models(self) -> list[str]:
        disabled = set(_split(self.groq_disabled_models))
        seen: list[str] = []
        for m in _split(self.groq_models):
            if m not in disabled and m not in seen:
                seen.append(m)
        return seen

    @property
    def configured_models(self) -> list[str]:
        return _split(self.groq_models)

    @property
    def disabled_models(self) -> set[str]:
        return set(_split(self.groq_disabled_models))

    @property
    def origins(self) -> list[str]:
        return [o.rstrip("/") for o in _split(self.frontend_origin)]


@lru_cache
def get_settings() -> Settings:
    return Settings()
