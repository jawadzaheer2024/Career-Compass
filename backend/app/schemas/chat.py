from typing import Annotated, Literal

from pydantic import BaseModel, BeforeValidator, Field, StringConstraints, model_validator

from app.schemas.assessment import AssessmentData


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2600)]


class ReportCareer(BaseModel):
    field_name: str = Field(max_length=160)
    short_description: str = Field(default="", max_length=500)
    overall: int = Field(ge=0, le=100)
    degrees: list[str] = Field(default_factory=list, max_length=6)
    barriers: list[str] = Field(default_factory=list, max_length=3)


class ReportContext(BaseModel):
    profile_summary: str = Field(default="", max_length=900)
    education_direction: str = Field(default="", max_length=600)
    careers: list[ReportCareer] = Field(max_length=3)


class ChatRequest(BaseModel):
    assessment: AssessmentData
    report: ReportContext
    messages: list[ChatMessage] = Field(min_length=1, max_length=12)

    @model_validator(mode="after")
    def _last_is_user(self):
        if self.messages[-1].role != "user":
            raise ValueError("last message must come from the user")
        return self


def _text(v):
    return "" if v is None else str(v).strip()[:2500]


class ChatReply(BaseModel):
    reply: Annotated[str, BeforeValidator(_text)] = Field(min_length=1)


class JobListing(BaseModel):
    title: str
    company: str
    location: str = ""
    url: str
    published: str = ""
    job_type: str = ""


class JobMarket(BaseModel):
    query: str
    count: int
    capped: bool = False
    jobs: list[JobListing]
    source: str = "Remotive"
    source_url: str = "https://remotive.com"
    note: str = "Remote jobs only; listings are delayed by about 24 hours."
