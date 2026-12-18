"""Assessment input. Flat on purpose: it mirrors the frontend answer object 1:1."""
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

Short = Annotated[str, StringConstraints(strip_whitespace=True, max_length=120)]
Long = Annotated[str, StringConstraints(strip_whitespace=True, max_length=1200)]
Tag = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
Rating = Annotated[int, Field(ge=1, le=5)]


class AssessmentData(BaseModel):
    model_config = ConfigDict(extra="ignore")

    # Output language for AI-written text
    language: Literal["en", "ur"] = "en"

    # 1. Personal information
    name: Short = Field(min_length=1)
    age_range: Short = Field(min_length=1)
    education_level: Short = Field(min_length=1)
    country: Short = Field(min_length=1)
    current_qualification: Short = ""
    current_field: Short = ""

    # 2. Academic interests
    favorite_subjects: list[Tag] = Field(min_length=1, max_length=12)
    strong_subjects: list[Tag] = Field(default_factory=list, max_length=12)
    disliked_subjects: list[Tag] = Field(default_factory=list, max_length=12)
    academic_strengths: list[Tag] = Field(default_factory=list, max_length=12)
    learning_style: Short = ""

    # 3. Personal interests
    interests: list[Tag] = Field(min_length=1, max_length=12)
    custom_interest: Short = ""

    # 4. Skills (ratings are 1-5 self-assessments for the chosen skills)
    top_skills: list[Tag] = Field(min_length=1, max_length=8)
    skill_ratings: dict[Annotated[str, StringConstraints(max_length=80)], Rating] = Field(
        default_factory=dict, max_length=12
    )

    # 5. Personality & work preferences (1-5 scales, see prompt_service for poles)
    pref_independence: Rating  # 1 independent .. 5 team
    pref_practical: Rating = 3  # 1 practical .. 5 theoretical (optional, neutral default)
    pref_creative: Rating  # 1 creative .. 5 analytical
    pref_people: Rating  # 1 people .. 5 technology
    pref_structure: Rating  # 1 structured .. 5 flexible
    risk_tolerance: Rating = 3  # 1 cautious .. 5 risk-taking (optional, neutral default)
    work_environments: list[Tag] = Field(min_length=1, max_length=8)

    # 6. Career preferences
    industries: list[Tag] = Field(min_length=1, max_length=10)
    financial_priority: Short = ""
    stability_pref: Short = ""
    location_pref: Short = ""
    lifestyle: list[Tag] = Field(default_factory=list, max_length=8)

    # 7. Educational goals
    edu_pathway: Short = Field(min_length=1)
    degree_type: Short = ""
    academic_ambitions: Long = ""
    study_abroad: Short = ""
    destinations: list[Tag] = Field(default_factory=list, max_length=8)
    budget: Short = ""
    scholarship: Short = ""
    study_duration: Short = ""

    # 8. Personal goals
    success_meaning: Long = ""
    motivations: list[Tag] = Field(min_length=1, max_length=8)
    problems_to_solve: Long = ""
    long_term_ambitions: Long = ""

    @field_validator("skill_ratings", mode="before")
    @classmethod
    def _ratings_default(cls, v):
        return v or {}


class ValidationResult(BaseModel):
    valid: bool = True
