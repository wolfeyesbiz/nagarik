# NAGARIK — Your Neighbourhood. Your Voice. Collective Action.
Citizen-centric civic platform. Plain HTML/CSS/JS frontend (no build step) + FastAPI + Supabase.

## Run the demo (no keys)
    cd frontend && python -m http.server 5500   # open http://localhost:5500
Local mode keeps data in your browser. Demo logins: `citizen@demo.local` / `admin@demo.local`, password `demo1234` (sample data, local mode only).

## Run the backend
    cd backend && python -m venv .venv && . .venv/bin/activate
    pip install -r requirements.txt && cp .env.example .env   # fill in keys
    uvicorn app.main:app --reload
    pytest   # 3 unit tests, no keys needed

## Status (honest)
Working: landing page with scroll animations, local-mode auth, role routing, citizen dashboard, 4-step report wizard with Leaflet map, admin dashboard + org verification (local), FastAPI reports/admin endpoints with token verification, SQL schema with RLS.
Not built yet: Gemini analysis, RAG report generator and PDF export, coordinator and organisation portals, referrals, notifications, Supabase login in the frontend (api.js is the bridge), server-side image content-type check, rate limiting, RLS tests, remaining tables (community_issues, referrals, activities, knowledge_sources, etc.). Nothing has been tested against live external services.

## Telegram community dispatch

The admin console can route a report and its evidence to an n8n workflow, which then sends to authorised Telegram groups. Setup and the payload contract are in [docs/TELEGRAM_N8N.md](docs/TELEGRAM_N8N.md). Configure `N8N_COMMUNITY_WEBHOOK_URL` only in `backend/.env`; do not expose Telegram tokens or webhook URLs in the frontend.
