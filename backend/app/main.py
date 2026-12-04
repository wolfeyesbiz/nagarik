from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import reports, admin, auth
app = FastAPI(title="NAGARIK API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origins.split(","), allow_methods=["*"], allow_headers=["*"])
@app.middleware("http")
async def sec(request: Request, call_next):
    resp = await call_next(request)
    resp.headers["X-Content-Type-Options"] = "nosniff"; resp.headers["X-Frame-Options"] = "DENY"
    return resp
app.include_router(reports.r); app.include_router(admin.r); app.include_router(auth.r)
@app.get("/health")
def health(): return {"ok": True}
