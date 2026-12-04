from math import radians, sin, cos, asin, sqrt
def km(a, b, c, d):
    a, b, c, d = map(radians, (a, b, c, d))
    return 6371 * 2 * asin(sqrt(sin((c - a) / 2) ** 2 + cos(a) * cos(c) * sin((d - b) / 2) ** 2))
def words(t): return set(t.lower().split())
def similarity(t1, t2):
    a, b = words(t1), words(t2)
    return len(a & b) / len(a | b) if a | b else 0.0
def find_related(new, existing, radius_km=0.3, min_sim=0.2):
    """Suggest only; a coordinator must review before any merge."""
    return [r["id"] for r in existing if r["category"] == new["category"]
            and km(new["latitude"], new["longitude"], r["latitude"], r["longitude"]) <= radius_km
            and similarity(new["description"], r["description"]) >= min_sim]
