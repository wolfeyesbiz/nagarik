from pydantic_settings import BaseSettings
class Settings(BaseSettings):
    supabase_url: str = ""
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    gemini_api_key: str = ""
    # Server-only n8n webhook URL; do not use a Telegram bot token here.
    n8n_community_webhook_url: str = ""
    public_app_url: str = ""
    cors_origins: str = "http://localhost:5500"
    model_config = {"env_file": ".env"}
settings = Settings()
