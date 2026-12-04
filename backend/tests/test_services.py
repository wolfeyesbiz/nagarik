from app.services.duplicates import find_related, similarity
from app.services.tracking import new_tracking_id
def test_tracking():
    a, b = new_tracking_id(), new_tracking_id(); assert a.startswith("NGK-") and a != b
def test_similarity(): assert similarity("blocked drain bus stop", "drain blocked at bus stop") > .4
def test_related_nearby():
    n = dict(category="Drainage", latitude=12.97, longitude=77.59, description="blocked drain bus stop")
    e = [dict(id=1, category="Drainage", latitude=12.9702, longitude=77.5901, description="drain blocked near bus stop"),
         dict(id=2, category="Drainage", latitude=13.5, longitude=77.59, description="blocked drain bus stop")]
    assert find_related(n, e) == [1]
