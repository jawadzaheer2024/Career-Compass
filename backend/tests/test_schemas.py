import pytest
from pydantic import ValidationError

from app.schemas.career import CareerAnalysis, LearningResource, Roadmap

REC = {
    "field_name": "Data Science", "short_description": "d", "why_it_matches": "w",
    "compatibility": {"overall": "88.6", "interest": 120, "skill": -5, "academic": 70, "work_preference": 60},
    "education": {"bachelors": "BSc Data Science"},
    "opportunities": {"entry_level": ["Analyst"]},
    "skills": {}, "challenges": {"barriers": "Maths heavy"},
    "learning_commitment": {"level": "very_high"},
}


def analysis(n):
    return {"profile_summary": "s", "key_strengths": ["a"], "key_interests": ["b"], "education_direction": "e",
            "recommendations": [dict(REC, field_name=f"F{i}") for i in range(n)]}


def test_exactly_three_enforced_and_ranked():
    a = CareerAnalysis.model_validate(analysis(3))
    assert [r.rank for r in a.recommendations] == [1, 2, 3]
    assert [r.id for r in a.recommendations] == ["career-1", "career-2", "career-3"]
    with pytest.raises(ValidationError):
        CareerAnalysis.model_validate(analysis(2))
    assert len(CareerAnalysis.model_validate(analysis(5)).recommendations) == 3


def test_lenient_shapes_are_normalised():
    r = CareerAnalysis.model_validate(analysis(3)).recommendations[0]
    assert r.compatibility.overall == 89 and r.compatibility.interest == 100 and r.compatibility.skill == 0
    assert r.education.bachelors == ["BSc Data Science"] and r.challenges.barriers == ["Maths heavy"]
    assert r.learning_commitment.level == "Very High"


def test_missing_essentials_rejected():
    bad = analysis(3)
    del bad["recommendations"][0]["why_it_matches"]
    with pytest.raises(ValidationError):
        CareerAnalysis.model_validate(bad)


@pytest.mark.parametrize("url,expected", [
    ("https://www.coursera.org/learn/some-invented-course", "https://coursera.org"),
    ("https://evil.example.com/phish", None),
    ("not a url", None),
    (None, None),
])
def test_resource_urls_are_home_page_or_dropped(url, expected):
    assert LearningResource.model_validate({"name": "X", "url": url}).url == expected


def test_resource_cost_normalised():
    assert LearningResource.model_validate({"name": "X", "cost": "Free (audit)"}).cost == "Free"
    assert LearningResource.model_validate({"name": "X", "cost": "Freemium"}).cost == "Freemium"
    assert LearningResource.model_validate({"name": "X", "cost": "$49"}).cost == "Paid"
    assert LearningResource.model_validate({"name": "X"}).cost == "Varies"


def test_roadmap_requires_phases_and_drops_bad_resources():
    phase = {"title": "Foundation", "tasks": ["t"], "resources": [{"name": ""}, "Khan Academy", {"name": "Ok", "cost": "free"}]}
    rm = Roadmap.model_validate({"phases": [phase] * 6})
    assert [p.phase_number for p in rm.phases] == [1, 2, 3, 4, 5, 6]
    assert [r.name for r in rm.phases[0].resources] == ["Khan Academy", "Ok"]
    with pytest.raises(ValidationError):
        Roadmap.model_validate({"phases": [phase] * 2})


def test_chat_request_validation():
    from app.schemas.chat import ChatRequest
    base = {"assessment": SAMPLE, "report": {"careers": []}}
    with pytest.raises(ValidationError):
        ChatRequest.model_validate({**base, "messages": [{"role": "assistant", "content": "hi"}]})
    assert ChatRequest.model_validate({**base, "messages": [{"role": "user", "content": "hi"}]})


SAMPLE = {
    "name": "Sara", "age_range": "19-22", "education_level": "undergraduate", "country": "Pakistan",
    "favorite_subjects": ["Mathematics"], "interests": ["Technology"], "top_skills": ["Problem-solving"],
    "pref_independence": 3, "pref_creative": 3, "pref_people": 3, "pref_structure": 3,
    "work_environments": ["Remote"], "industries": ["Technology"], "edu_pathway": "masters", "motivations": ["Impact"],
}


def test_name_mandatory_and_language_default():
    from app.schemas.assessment import AssessmentData
    assert AssessmentData.model_validate(SAMPLE).language == "en"
    with pytest.raises(ValidationError):
        AssessmentData.model_validate({**SAMPLE, "name": ""})
    assert AssessmentData.model_validate({**SAMPLE, "language": "ur"}).language == "ur"
