from fastapi import APIRouter, Depends

from app.db.supabase import admin_client
from app.services.auth import current_user

r = APIRouter(prefix="/api/auth", tags=["auth"])


@r.get("/me")
def me(u=Depends(current_user)):
    """Return the signed-in browser user's profile."""
    return (
        admin_client()
        .table("profiles")
        .select("id,full_name,city,account_role")
        .eq("id", u["id"])
        .single()
        .execute()
        .data
    )
