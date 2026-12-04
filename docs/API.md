# API
All routes need `Authorization: Bearer <Supabase access token>`. Identity and role come from the token + `profiles`, never the body.
| Method | Path | Role | Notes |
|---|---|---|---|
| POST | /api/reports | any | Creates report + tracking ID |
| GET | /api/reports | any | Own reports, paginated (20) |
| GET | /api/admin/overview | admin | Counts |
| PATCH | /api/admin/organisations/{id}/verification | admin | verified/rejected/more_info; audit-logged |
| GET | /health | none | Liveness |
