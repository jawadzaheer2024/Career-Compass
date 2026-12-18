from fastapi.testclient import TestClient

from app.main import app
from app.schemas.scholarship import ScholarshipQuery
from app.services.scholarship_service import match, target_level

client = TestClient(app)


def test_levels():
    assert target_level(ScholarshipQuery(edu_pathway="PhD / research")) == "phd"
    assert target_level(ScholarshipQuery(education_level="High school / secondary")) == "bachelors"
    assert target_level(ScholarshipQuery(education_level="Bachelor's graduate")) == "masters"


def test_destination_and_level_filtering():
    lvl, items = match(ScholarshipQuery(edu_pathway="Master's degree", destinations=["United Kingdom"], study_abroad="Yes, definitely"))
    assert lvl == "masters" and items[0].destination == "United Kingdom"
    assert all("masters" in i.levels for i in items)
    assert not any(i.id == "vanier" for i in items)  # PhD-only


def test_home_only_shows_home_programmes_for_that_country():
    _, items = match(ScholarshipQuery(edu_pathway="Bachelor's degree", country="Pakistan", study_abroad="Only in my home country"))
    assert [i.id for i in items] == ["hec"]
    _, other = match(ScholarshipQuery(edu_pathway="Bachelor's degree", country="Kenya", study_abroad="Only in my home country"))
    assert other == []


def test_urls_are_https_home_pages_only():
    from app.data.scholarships import PORTALS, PROGRAMMES
    for p in PROGRAMMES + PORTALS:
        assert p["url"].startswith("https://") and p["url"].count("/") == 2, p["url"]


def test_endpoint_without_key_reports_not_configured():
    r = client.post("/api/scholarships/match", json={"edu_pathway": "Master's degree", "language": "ur"})
    assert r.status_code == 200
    d = r.json()
    assert d["items"] and d["live"]["status"] in ("not_configured", "not_applicable") and d["portals"]
