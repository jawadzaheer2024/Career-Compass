"""Real job-market data from Remotive's public API (remote roles only).

Their terms require attribution and linking back to the listing; both are done
in the API response and the UI. Results are cached to stay a polite client.
"""
import logging
import time

import httpx

from app.core.exceptions import AppError
from app.schemas.chat import JobListing, JobMarket

log = logging.getLogger("career_compass.jobs")
API = "https://remotive.com/api/remote-jobs"
TTL = 6 * 3600
LIMIT = 40
_cache: dict[str, tuple[float, JobMarket]] = {}


class JobsUnavailable(AppError):
    status_code = 503
    code = "jobs_unavailable"
    message = "Live job data is temporarily unavailable. The rest of your report is unaffected."


async def market(query: str) -> JobMarket:
    key = " ".join(query.lower().split())
    hit = _cache.get(key)
    if hit and time.monotonic() - hit[0] < TTL:
        return hit[1]
    try:
        async with httpx.AsyncClient(timeout=15, headers={"User-Agent": "career-compass"}) as client:
            r = await client.get(API, params={"search": key, "limit": LIMIT})
            r.raise_for_status()
            raw = r.json().get("jobs", [])
    except (httpx.HTTPError, ValueError) as exc:
        log.warning("remotive unavailable: %s", type(exc).__name__)
        raise JobsUnavailable() from exc

    def _text(j: dict) -> str:
        return " ".join([str(j.get("title", "")), str(j.get("category", "")), " ".join(map(str, j.get("tags") or []))]).lower()

    tokens = [w for w in key.split() if len(w) > 2]
    raw = [j for j in raw if not tokens or any(t in _text(j) for t in tokens)]
    jobs = [
        JobListing(
            title=str(j.get("title", ""))[:140], company=str(j.get("company_name", ""))[:80],
            location=str(j.get("candidate_required_location", ""))[:80], url=str(j.get("url", "")),
            published=str(j.get("publication_date", ""))[:10], job_type=str(j.get("job_type", "")).replace("_", " "),
        )
        for j in raw if j.get("title") and str(j.get("url", "")).startswith("https://remotive.com")
    ]
    result = JobMarket(query=key, count=len(jobs), capped=len(raw) >= LIMIT, jobs=jobs[:6])
    _cache[key] = (time.monotonic(), result)
    return result
