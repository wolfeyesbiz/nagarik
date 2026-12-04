from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import ReportIn, CATS
from app.services.auth import current_user
from app.services.tracking import new_tracking_id
from app.db.supabase import admin_client
r = APIRouter(prefix="/api/reports", tags=["reports"])
@r.post("", status_code=201)
def create(b: ReportIn, u=Depends(current_user)):
    if b.category not in CATS: raise HTTPException(422, "Unknown category")
    row = {**b.model_dump(), "user_id": u["id"], "tracking_id": new_tracking_id(), "status": "analysis_pending"}
    return admin_client().table("reports").insert(row).execute().data[0]  # saved even if AI is down
@r.get("")
def mine(page: int = 0, u=Depends(current_user)):
    query = admin_client().table("reports").select("*").order("created_at", desc=True)
    if u["role"] not in ("authority", "coordinator", "admin"):
        query = query.eq("user_id", u["id"])
    return query.range(page * 20, page * 20 + 19).execute().data

@r.patch("/{report_id}/authority-response")
def authority_respond(report_id: str, body: dict, u=Depends(current_user)):
    if u["role"] not in ("authority", "admin"):
        raise HTTPException(403, "Only verified municipal authorities can update official status")
    result = admin_client().table("reports").update({
        "authority_status": body.get("authority_status", "Site Inspection Scheduled"),
        "authority_remarks": body.get("authority_remarks", ""),
    }).eq("id", report_id).execute().data
    if not result:
        raise HTTPException(404, "Report not found")
    return result[0]
