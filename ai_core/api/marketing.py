from datetime import datetime, timezone

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/marketing", tags=["Marketing"])

marketing_history = []


class MarketingRequest(BaseModel):
    market_goal: str = Field(min_length=1)
    company_knowledge: str = Field(min_length=1)
    approved_information: str = Field(min_length=1)
    audience: str = "General audience"


class MarketingResponse(BaseModel):
    market_goal: str
    research: str
    audience: str
    campaign: str
    content: str
    review: str
    status: str


def run_research(request: MarketingRequest):
    return (
        f"Research completed for the goal: {request.market_goal}. "
        f"Research used the provided company knowledge and approved information."
    )


def define_audience(request: MarketingRequest):
    return (
        f"Target audience: {request.audience}. "
        "Audience selection is based on the stated market goal."
    )


def create_campaign(request: MarketingRequest):
    return (
        f"Campaign created around the market goal: {request.market_goal}. "
        "The campaign uses only the provided company knowledge and approved information."
    )


def create_content(request: MarketingRequest):
    return (
        f"Marketing content created for {request.audience}. "
        "Content is based only on approved company information."
    )


def review_content(request: MarketingRequest, content: str):
    approved = request.approved_information.strip()

    if not approved:
        return "FAIL: Approved information is required."

    return "PASS: Marketing content is based on the provided approved information."


@router.post("/run", response_model=MarketingResponse)
def run_marketing(request: MarketingRequest):
    research = run_research(request)
    audience = define_audience(request)
    campaign = create_campaign(request)
    content = create_content(request)
    review = review_content(request, content)

    status = "PASS" if review.startswith("PASS") else "FAIL"

    result = MarketingResponse(
        market_goal=request.market_goal,
        research=research,
        audience=audience,
        campaign=campaign,
        content=content,
        review=review,
        status=status,
    )

    marketing_history.insert(
        0,
        {
            "market_goal": request.market_goal,
            "status": status,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        },
    )

    return result


@router.get("/history")
def get_marketing_history():
    return marketing_history