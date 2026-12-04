"""Fictional Ward X demo data. Demo projects only: python scripts/seed_demo.py --yes"""
import sys
from app.db.supabase import admin_client
if "--yes" not in sys.argv: sys.exit("Refusing to seed without --yes")
admin_client().table("communities").insert({"name": "Ward X Residents (DEMO)", "city": "Sample City", "neighbourhood": "Ward X"}).execute()
print("Demo community created. Create demo users in the Supabase Auth dashboard; never hardcode admin passwords.")
