from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import ReportIn, CATS
from app.services.auth import current_user
from app.services.tracking import new_tracking_id
from app.db.supabase import admin_client
r = APIRouter(prefix="/api/reports", tags=["reports"])


def report_analysis(category: str, description: str) -> dict:
    severity = "High" if category in ("Drainage", "Road Damage", "Water Supply") else "Medium"
    return {
        "severity": severity,
        "recommended_department": f"{category} Engineering Cell",
        "analysis_summary": description,
    }


def formal_letter(*, tracking_id: str, title: str, category: str, city: str,
                  neighbourhood: str | None, address: str | None,
                  latitude: float, longitude: float, description: str,
                  department: str) -> str:
    locality = neighbourhood or "the reported locality"
    return f"""FORMAL CIVIC REPRESENTATION & GRIEVANCE DOSSIER
Reference ID: {tracking_id}

To,
The Assistant Executive Engineer / Ward Nodal Officer,
{department},
Municipal Corporation — {city}.

Subject: Civic representation regarding {title} ({category}) at {locality}, {city}.

Respected Sir / Madam,

This representation records a {category.lower()} issue reported at {address or locality}.

Location: {locality}, {city}
GPS coordinates: {latitude:.5f}° N, {longitude:.5f}° E

Description of issue:
{description}

Requested action: Please arrange a site inspection and update the resolution status against Tracking ID {tracking_id}.

Yours faithfully,
Concerned Citizen
(Generated via NAGARIK)"""


@r.post("", status_code=201)
def create(b: ReportIn, u=Depends(current_user)):
    if b.category not in CATS:
        raise HTTPException(422, "Unknown category")
    tracking_id = new_tracking_id()
    analysis = report_analysis(b.category, b.description)
    row = {
        **b.model_dump(exclude={"formal_letter"}),
        "user_id": u["id"],
        "tracking_id": tracking_id,
        "status": "analysis_pending",
        "ai_analysis": analysis,
        "formal_letter": formal_letter(
            tracking_id=tracking_id, title=b.title, category=b.category, city=b.city,
            neighbourhood=b.neighbourhood, address=b.address, latitude=b.latitude,
            longitude=b.longitude, description=b.description,
            department=analysis["recommended_department"],
        ),
    }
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
