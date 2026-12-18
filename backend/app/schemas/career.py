"""AI output schemas.

Validators are deliberately lenient about *shape* (strings vs lists, floats vs ints,
over-long lists) and strict about *essentials* (names, exactly three
recommendations, a usable roadmap). Anything that can't be repaired fails
validation and triggers fallback to the next model.
"""
import re
from typing import Annotated, Literal
from urllib.parse import urlparse

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator

from app.schemas.assessment import AssessmentData


# --------------------------------------------------------------------------- helpers
def _clean(s: str) -> str:
    return s.replace("‑", "-").replace("‐", "-").replace(" ", " ").replace(" ", " ")


def _to_text(max_len: int):
    def conv(v):
        if v is None:
            return ""
        if isinstance(v, (list, tuple)):
            v = " ".join(str(x) for x in v)
        return _clean(str(v)).strip()[:max_len]

    return conv


def _to_list(max_items: int, max_len: int = 300):
    def conv(v):
        if v is None:
            return []
        if isinstance(v, str):
            v = [v]
        if isinstance(v, dict):
            v = list(v.values())
        out = []
        for item in v:
            s = _clean(str(item)).strip()
            if s:
                out.append(s[:max_len])
        return out[:max_items]

    return conv


def _to_score(v):
    try:
        n = round(float(v))
    except (TypeError, ValueError):
        raise ValueError("score must be a number")
    return max(0, min(100, n))


Text = Annotated[str, BeforeValidator(_to_text(900))]
Short = Annotated[str, BeforeValidator(_to_text(160))]
Items = Annotated[list[str], BeforeValidator(_to_list(10))]
Score = Annotated[int, BeforeValidator(_to_score)]

# Only provider *home pages* from this list are ever linked. Models invent deep
# links, so paths are discarded; anything else is shown as plain text.
TRUSTED_DOMAINS = {
    "coursera.org", "edx.org", "khanacademy.org", "freecodecamp.org", "ocw.mit.edu",
    "udemy.com", "udacity.com", "kaggle.com", "github.com", "w3schools.com",
    "developer.mozilla.org", "python.org", "roadmap.sh", "cs50.harvard.edu",
    "youtube.com", "linkedin.com", "futurelearn.com", "datacamp.com",
    "codecademy.com", "fullstackopen.com", "theodinproject.com", "chevening.org",
    "daad.de", "fulbrightprogram.org", "educationusa.state.gov", "studyportals.com",
    "scholarshipportal.com", "mastersportal.com", "bachelorsportal.com",
    "nih.gov", "who.int", "ieee.org", "acm.org", "pmi.org", "aws.amazon.com",
    "cloud.google.com", "learn.microsoft.com", "cisco.com", "comptia.org",
}


# --------------------------------------------------------------------------- models
class CompatibilityScores(BaseModel):
    overall: Score
    interest: Score
    skill: Score
    academic: Score
    work_preference: Score


class LearningResource(BaseModel):
    name: Annotated[str, BeforeValidator(_to_text(140))] = Field(min_length=1)
    kind: Short = Field(default="Resource", validation_alias="type")
    provider: Short = ""
    cost: Literal["Free", "Freemium", "Paid", "Varies"] = "Varies"
    url: str | None = None

    model_config = ConfigDict(populate_by_name=True)

    @field_validator("cost", mode="before")
    @classmethod
    def _cost(cls, v):
        s = str(v or "").lower()
        if "freemium" in s or ("free" in s and "paid" in s):
            return "Freemium"
        if "free" in s:
            return "Free"
        if "paid" in s or "$" in s:
            return "Paid"
        return "Varies"

    @field_validator("url", mode="before")
    @classmethod
    def _url(cls, v):
        if not v or not isinstance(v, str):
            return None
        host = (urlparse(v if "://" in v else f"https://{v}").hostname or "").lower()
        host = re.sub(r"^www\.", "", host)
        for dom in TRUSTED_DOMAINS:
            if host == dom or host.endswith("." + dom):
                return f"https://{host}"
        return None


class EducationPath(BaseModel):
    bachelors: Items = []
    masters: Items = []
    phd_research: Items = []
    required_subjects: Items = []
    admission_prerequisites: Items = []
    alternative_pathways: Items = []


class CareerOpportunities(BaseModel):
    entry_level: Items = Field(min_length=1)
    mid_level: Items = []
    senior_level: Items = []
    specializations: Items = []
    industries: Items = []


class SkillRequirements(BaseModel):
    technical: Items = []
    soft: Items = []
    domain_knowledge: Items = []
    practical_experience: Items = []


class Challenges(BaseModel):
    learning_difficulties: Text = ""
    commitment: Text = ""
    barriers: Items = []
    considerations: Items = []


class LearningCommitment(BaseModel):
    level: Literal["Low", "Moderate", "High", "Very High"] = "Moderate"
    time_to_entry: Short = ""
    summary: Text = ""

    @field_validator("level", mode="before")
    @classmethod
    def _level(cls, v):
        s = str(v or "").lower().replace("_", " ").strip()
        if s.startswith("very"):
            return "Very High"
        if s.startswith("low"):
            return "Low"
        if s.startswith("high"):
            return "High"
        return "Moderate"


class CareerRecommendation(BaseModel):
    id: str = ""
    rank: int = 0
    field_name: Short = Field(min_length=1)
    short_description: Text = Field(min_length=1)
    industry_category: Short = ""
    relevant_professions: Items = []
    why_it_matches: Text = Field(min_length=1)
    compatibility: CompatibilityScores
    education: EducationPath
    opportunities: CareerOpportunities
    skills: SkillRequirements
    challenges: Challenges
    learning_commitment: LearningCommitment = LearningCommitment()


class AnalysisMeta(BaseModel):
    model: str
    fallback_used: bool = False
    generated_at: str


class CareerAnalysis(BaseModel):
    profile_summary: Text = Field(min_length=1)
    key_strengths: Items = Field(min_length=1)
    key_interests: Items = Field(min_length=1)
    education_direction: Text = Field(min_length=1)
    recommendations: list[CareerRecommendation]
    disclaimer: Text = ""
    meta: AnalysisMeta | None = None

    @field_validator("recommendations")
    @classmethod
    def _exactly_three(cls, v):
        if len(v) < 3:
            raise ValueError("exactly three recommendations required")
        v = v[:3]
        for i, rec in enumerate(v, start=1):
            rec.rank = i
            rec.id = f"career-{i}"
        return v


class RoadmapPhase(BaseModel):
    phase_number: int = 0
    title: Short = Field(min_length=1)
    description: Text = ""
    duration: Short = ""
    tasks: Annotated[list[str], BeforeValidator(_to_list(8))] = Field(min_length=1)
    outcomes: Items = []
    resources: Annotated[list[LearningResource], BeforeValidator(lambda v: v or [])] = []

    @field_validator("resources", mode="before")
    @classmethod
    def _resources(cls, v):
        # Drop malformed resources instead of failing the whole roadmap.
        out = []
        for item in (v or [])[:6]:
            if isinstance(item, str):
                item = {"name": item}
            if isinstance(item, dict) and str(item.get("name", "")).strip():
                out.append(item)
        return out


class Roadmap(BaseModel):
    summary: Text = ""
    tailored_to: Short = ""
    total_duration: Short = ""
    phases: list[RoadmapPhase]
    notes: Items = []
    meta: AnalysisMeta | None = None

    @field_validator("phases")
    @classmethod
    def _phases(cls, v):
        if len(v) < 4:
            raise ValueError("roadmap needs at least four phases")
        v = v[:8]
        for i, p in enumerate(v, start=1):
            p.phase_number = i
        return v


# --------------------------------------------------------------------------- requests
class RoadmapTarget(BaseModel):
    field_name: str = Field(min_length=1, max_length=160)
    short_description: str = Field(default="", max_length=900)
    bachelors: list[str] = Field(default_factory=list, max_length=10)
    masters: list[str] = Field(default_factory=list, max_length=10)
    admission_prerequisites: list[str] = Field(default_factory=list, max_length=10)


class RoadmapRequest(BaseModel):
    assessment: AssessmentData
    recommendation: RoadmapTarget
