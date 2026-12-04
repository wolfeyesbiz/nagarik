from functools import lru_cache
from supabase import create_client
from app.config import settings
@lru_cache
def admin_client():  # service role: server only, never sent to browser
    return create_client(settings.supabase_url, settings.supabase_service_role_key)
def audit(actor_id, action, target_type, target_id, metadata=None):
    admin_client().table("audit_logs").insert({"actor_id": actor_id, "action": action, "target_type": target_type, "target_id": str(target_id), "metadata": metadata or {}}).execute()
