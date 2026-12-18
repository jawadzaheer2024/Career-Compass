"""Scholarship matching (curated directory, no AI) plus an optional live provider.

Live provider: ScholarshipAPI.com (POST /v1/search, Bearer key). Enabled only when
SCHOLARSHIPAPI_KEY is set. It currently covers Australia/NZ only, so it is queried only when
that is relevant. Failures never break the page; they degrade to the curated list.
"""
import logging
import time
from datetime import datetime, timezone

import httpx

from app.core.config import get_settings
from app.data.scholarships import PORTALS, PROGRAMMES
from app.schemas.scholarship import (
    LiveItem, LiveScholarships, Portal, ScholarshipItem, ScholarshipQuery, ScholarshipResponse,
)

log = logging.getLogger("career_compass.scholarships")
API = "https://api.scholarshipapi.com/v1/search"
TTL = 3600
_cache: dict[str, tuple[float, LiveScholarships]] = {}


def target_level(q: ScholarshipQuery) -> str:
    p, e = q.edu_pathway.lower(), q.education_level.lower()
    if p.startswith("phd"):
        return "phd"
    if p.startswith("bachelor"):
        return "bachelors"
    if p.startswith("master") or p.startswith("postgraduate") or p.startswith("professional"):
        return "masters"
    if "high school" in e:
        return "bachelors"
    if e.startswith("master") or "postgraduate" in e:
        return "phd"
    return "masters"


def _wants_destinations(q: ScholarshipQuery) -> list[str]:
    return [d for d in q.destinations if d and d.lower() != "no preference"]


def match(q: ScholarshipQuery) -> tuple[str, list[ScholarshipItem]]:
    level = target_level(q)
    home_only = q.study_abroad == "Only in my home country"
    wanted = _wants_destinations(q)
    scored: list[tuple[int, ScholarshipItem]] = []
    for p in PROGRAMMES:
        is_home_prog = bool(p.get("home"))
        if is_home_prog and p["home"].lower() != q.country.lower():
            continue
        if home_only and not is_home_prog:
            continue
        if level not in p["levels"]:
            continue
        dests = p.get("dest_match") or [p["destination"]]
        match_dest = is_home_prog or p["destination"] == "Any" or (not wanted) or any(d in dests for d in wanted)
        score = 3  # level matches (required above)
        if is_home_prog:
            score += 5
        if wanted and not is_home_prog and any(d in dests for d in wanted):
            score += 4
        if q.scholarship == "Essential" and p["funding"] == "Full":
            score += 1
        item = ScholarshipItem(
            id=p["id"], name=p["name"], destination=p["destination"], levels=p["levels"], funding=p["funding"],
            url=p["url"], blurb=p["blurb_ur"] if q.language == "ur" else p["blurb"],
            match_level=True, match_destination=match_dest, home=is_home_prog,
        )
        scored.append((score if match_dest else score - 5, item))
    scored.sort(key=lambda x: -x[0])
    items = [i for s, i in scored]
    # Prefer destination matches, but never return an empty list when other good options exist.
    strong = [i for i in items if i.match_destination]
    items = (strong + [i for i in items if not i.match_destination][: max(0, 4 - len(strong))])[:8]
    return level, items


async def live(q: ScholarshipQuery) -> LiveScholarships:
    key = get_settings().scholarshipapi_key
    if not key:
        return LiveScholarships(status="not_configured")
    wanted = _wants_destinations(q)
    relevant = any(d in ("Australia", "New Zealand") for d in wanted) or (not wanted and q.country in ("Australia", "New Zealand"))
    if not relevant:
        return LiveScholarships(status="not_applicable")
    term = (q.interests[0] if q.interests else "scholarship").lower()[:60]
    hit = _cache.get(term)
    if hit and time.monotonic() - hit[0] < TTL:
        return hit[1]
    try:
        async with httpx.AsyncClient(timeout=12, headers={"User-Agent": "career-compass"}) as c:
            r = await c.post(API, json={"q": term, "limit": 5}, headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
            r.raise_for_status()
            hits = r.json().get("hits", [])
    except (httpx.HTTPError, ValueError) as exc:
        log.warning("scholarshipapi unavailable: %s", type(exc).__name__)
        return LiveScholarships(status="unavailable")
    items = []
    for h in hits[:5]:
        if not h.get("name"):
            continue
        cd = h.get("closeDate")
        close = ""
        if isinstance(cd, (int, float)) and cd > 0:
            close = datetime.fromtimestamp(cd / 1000, tz=timezone.utc).strftime("%Y-%m-%d")
        amt = h.get("amount")
        items.append(LiveItem(
            name=str(h["name"])[:160], university=str(h.get("university", ""))[:80],
            amount=float(amt) if isinstance(amt, (int, float)) else None,
            currency=str(h.get("currency", ""))[:6], status=str(h.get("status", ""))[:20], close_date=close,
        ))
    res = LiveScholarships(status="ok", items=items)
    _cache[term] = (time.monotonic(), res)
    return res


async def find(q: ScholarshipQuery) -> ScholarshipResponse:
    level, items = match(q)
    portals = [Portal(name=p["name"], url=p["url"], blurb=p["blurb_ur"] if q.language == "ur" else p["blurb"]) for p in PORTALS]
    return ScholarshipResponse(level=level, items=items, portals=portals, live=await live(q))
