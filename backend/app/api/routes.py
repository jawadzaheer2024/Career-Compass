from fastapi import APIRouter, Query

from app.schemas.assessment import AssessmentData, ValidationResult
from app.schemas.career import CareerAnalysis, Roadmap, RoadmapRequest
from app.schemas.chat import ChatReply, ChatRequest, JobMarket
from app.schemas.scholarship import ScholarshipQuery, ScholarshipResponse
from app.services import career_service, jobs_service, scholarship_service
from app.services.groq_service import get_groq_service

router = APIRouter(prefix="/api")


@router.get("/health", tags=["system"])
async def health():
    return {"status": "ok", "service": "career-compass-api"}


@router.get("/ai/status", tags=["system"])
async def ai_status():
    s = get_groq_service().status()
    return {k: s[k] for k in ("configured", "status", "available_models")}


@router.get("/ai/models", tags=["system"])
async def ai_models():
    return {"models": get_groq_service().status()["models"]}


@router.post("/assessment/validate", response_model=ValidationResult, tags=["assessment"])
async def validate_assessment(assessment: AssessmentData):
    """Returns 200 when valid; 422 with field-level messages otherwise."""
    return ValidationResult(valid=True)


@router.post("/career/analyze", response_model=CareerAnalysis, tags=["career"])
async def analyze(assessment: AssessmentData):
    return await career_service.analyze(assessment)


@router.post("/career/roadmap", response_model=Roadmap, tags=["career"])
async def roadmap(req: RoadmapRequest):
    return await career_service.build_roadmap(req)


@router.post("/career/chat", response_model=ChatReply, tags=["career"])
async def chat(req: ChatRequest):
    return await career_service.chat(req)


@router.get("/jobs/market", response_model=JobMarket, tags=["jobs"])
async def jobs_market(q: str = Query(min_length=2, max_length=80)):
    return await jobs_service.market(q)


@router.post("/scholarships/match", response_model=ScholarshipResponse, tags=["scholarships"])
async def scholarships_match(query: ScholarshipQuery):
    """Curated, rule-based scholarship matches (no AI) plus optional live results when a provider key is set."""
    return await scholarship_service.find(query)
