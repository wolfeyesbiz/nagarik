from fastapi import Depends, HTTPException, Header
from app.db.supabase import admin_client
def current_user(authorization: str = Header(None)):
    """Verify the Supabase access token; role is read from DB, never from the client."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing token")
    try:
        user = admin_client().auth.get_user(authorization[7:]).user
    except Exception:
        raise HTTPException(401, "Invalid token")
    p = admin_client().table("profiles").select("account_role,suspended").eq("id", user.id).single().execute().data
    if p.get("suspended"):
        raise HTTPException(403, "Account suspended")
    return {"id": user.id, "role": p["account_role"]}
def require_role(*roles):
    def dep(u=Depends(current_user)):
        if u["role"] not in roles:
            raise HTTPException(403, "Forbidden")
        return u
    return dep
