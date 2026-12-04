from datetime import datetime, timezone
from urllib.parse import quote

import httpx
from fastapi import APIRouter, Depends, HTTPException
from app.config import settings
from app.models.schemas import CommunityDispatchIn, CommunityLetterDispatchIn, VerifyIn
from app.services.auth import require_role
from app.db.supabase import admin_client, audit
r = APIRouter(prefix="/api/admin", tags=["admin"])


async def send_to_n8n(payload: dict) -> None:
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(settings.n8n_community_webhook_url, json=payload)
            response.raise_for_status()
    except httpx.HTTPError:
        raise HTTPException(502, "Community workflow did not accept the dispatch")

@r.get("/overview")
def overview(u=Depends(require_role("admin"))):
    c = lambda t: admin_client().table(t).select("id", count="exact").execute().count
    return {"users": c("profiles"), "reports": c("reports"), "communities": c("communities")}
@r.patch("/organisations/{oid}/verification")
def verify(oid: str, b: VerifyIn, u=Depends(require_role("admin"))):
    admin_client().table("organisations").update({"verification_status": b.status}).eq("id", oid).execute()
    audit(u["id"], "org_verification", "organisation", oid, {"status": b.status})
    return {"ok": True}

@r.get("/community-dispatch/status")
def community_dispatch_status(u=Depends(require_role("admin"))):
    """Reveal readiness, never the webhook URL."""
    return {"configured": bool(settings.n8n_community_webhook_url)}

@r.post("/reports/{report_id}/community-dispatch")
async def dispatch_to_community(report_id: str, body: CommunityDispatchIn, u=Depends(require_role("admin"))):
    """Post one structured report to n8n; n8n owns Telegram credentials and routing."""
    if not settings.n8n_community_webhook_url:
        raise HTTPException(503, "Community dispatch is not configured")
    result = admin_client().table("reports").select("*").eq("id", report_id).execute().data
    if not result:
        raise HTTPException(404, "Report not found")
    report = result[0]
    analysis = report.get("ai_analysis") or {}
    ward = report.get("ward") or report.get("neighbourhood") or "Not specified"
    base_url = settings.public_app_url.rstrip("/")
    formal_letter_url = f"{base_url}/#/reports/{quote(str(report_id))}/letter" if base_url else None
    payload = {
        "event": "nagarik.community_dispatch.v1",
        "sent_at": datetime.now(timezone.utc).isoformat(),
        "destinations": body.destinations,
        "report": {
            "id": report["id"], "tracking_id": report["tracking_id"], "ward": ward,
            "category": report["category"], "severity": analysis.get("severity", "Unassessed"),
            "ai_civic_summary": analysis.get("analysis_summary") or report["description"],
            "location": {"city": report.get("city"), "ward": ward, "address": report.get("address"), "latitude": report.get("latitude"), "longitude": report.get("longitude")},
            "formal_letter": {"text": report.get("formal_letter"), "url": formal_letter_url},
            "photos": report.get("evidence_urls") or [],
        },
    }
    await send_to_n8n(payload)
    audit(u["id"], "community_dispatch", "report", report_id, {"destinations": body.destinations, "tracking_id": report["tracking_id"]})
    return {"ok": True, "tracking_id": report["tracking_id"], "destinations": body.destinations}


@r.post("/community-letter-dispatch")
async def dispatch_browser_letter(body: CommunityLetterDispatchIn, u=Depends(require_role("admin"))):
    """Forward a generated browser letter when persistence is unavailable; n8n owns Telegram delivery."""
    if not settings.n8n_community_webhook_url:
        raise HTTPException(503, "Community dispatch is not configured")
    ward = body.neighbourhood or "Not specified"
    payload = {
        "event": "nagarik.community_dispatch.v1",
        "sent_at": datetime.now(timezone.utc).isoformat(),
        "destinations": body.destinations,
        "report": {
            "id": None,
            "tracking_id": body.tracking_id,
            "ward": ward,
            "category": body.category,
            "severity": "Unassessed",
            "ai_civic_summary": body.description,
            "location": {"city": body.city, "ward": ward, "address": body.address, "latitude": body.latitude, "longitude": body.longitude},
            "formal_letter": {"text": body.formal_letter, "url": None},
            "photos": body.evidence_urls,
        },
    }
    await send_to_n8n(payload)
    audit(u["id"], "community_letter_dispatch", "browser_report", body.tracking_id, {"destinations": body.destinations})
    return {"ok": True, "tracking_id": body.tracking_id, "destinations": body.destinations}
