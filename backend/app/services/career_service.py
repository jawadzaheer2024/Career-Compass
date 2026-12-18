"""Career analysis and roadmap generation on top of the Groq service."""
from app.schemas.assessment import AssessmentData
from app.schemas.chat import ChatReply, ChatRequest
from app.schemas.career import AnalysisMeta, CareerAnalysis, Roadmap, RoadmapRequest
from app.services.groq_service import GroqService, get_groq_service
from app.services.prompt_service import analysis_prompts, chat_prompts, roadmap_prompts


def _meta(gen) -> AnalysisMeta:
    return AnalysisMeta(model=gen.model, fallback_used=gen.fallback_used, generated_at=gen.generated_at)


async def analyze(assessment: AssessmentData, groq: GroqService | None = None) -> CareerAnalysis:
    groq = groq or get_groq_service()
    system, user = analysis_prompts(assessment)
    gen = await groq.generate_json(system, user, CareerAnalysis.model_validate, max_tokens=4200 if assessment.language == "en" else 6000)
    analysis: CareerAnalysis = gen.result  # type: ignore[assignment]
    analysis.meta = _meta(gen)
    return analysis


async def build_roadmap(req: RoadmapRequest, groq: GroqService | None = None) -> Roadmap:
    groq = groq or get_groq_service()
    system, user = roadmap_prompts(req.assessment, req.recommendation)
    gen = await groq.generate_json(system, user, Roadmap.model_validate, max_tokens=3600 if req.assessment.language == "en" else 5200)
    roadmap: Roadmap = gen.result  # type: ignore[assignment]
    roadmap.meta = _meta(gen)
    return roadmap


async def chat(req: ChatRequest, groq: GroqService | None = None) -> ChatReply:
    groq = groq or get_groq_service()
    system, user = chat_prompts(req)
    gen = await groq.generate_json(system, user, ChatReply.model_validate, max_tokens=900 if req.assessment.language == "en" else 1600)
    return gen.result  # type: ignore[return-value]
