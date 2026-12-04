# Deployment
1. Supabase: new project, run `backend/supabase/migrations/0001_init.sql`, confirm private bucket `evidence`.
2. Backend (Render): root `backend`, env vars from `.env.example`. Set CORS_ORIGINS to your Vercel URL.
3. Frontend (Vercel): root `frontend`, static. Edit `js/config.js` (MODE `api`, API_BASE, anon key only).
4. Admin: sign up normally, then run the SQL comment at the end of the migration in the Supabase SQL editor.
