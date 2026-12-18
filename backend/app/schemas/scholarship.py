from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

S = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]


class ScholarshipQuery(BaseModel):
    """Lenient on purpose: used mid-assessment, so every field is optional."""
    model_config = ConfigDict(extra="ignore")
    education_level: S = ""
    edu_pathway: S = ""
    country: S = ""
    study_abroad: S = ""
    destinations: list[S] = Field(default_factory=list, max_length=12)
    scholarship: S = ""
    interests: list[S] = Field(default_factory=list, max_length=12)
    language: Literal["en", "ur"] = "en"


class ScholarshipItem(BaseModel):
    id: str
    name: str
    destination: str
    levels: list[str]
    funding: str
    url: str
    blurb: str
    match_level: bool
    match_destination: bool
    home: bool = False


class Portal(BaseModel):
    name: str
    url: str
    blurb: str


class LiveItem(BaseModel):
    name: str
    university: str = ""
    amount: float | None = None
    currency: str = ""
    status: str = ""
    close_date: str = ""


class LiveScholarships(BaseModel):
    provider: str = "ScholarshipAPI"
    status: Literal["ok", "unavailable", "not_configured", "not_applicable"]
    items: list[LiveItem] = Field(default_factory=list)
    source_url: str = "https://scholarshipapi.com"
    note: str = "Australia and New Zealand university scholarships only; refreshed daily by the provider."


class ScholarshipResponse(BaseModel):
    level: Literal["bachelors", "masters", "phd"]
    items: list[ScholarshipItem]
    portals: list[Portal]
    live: LiveScholarships
