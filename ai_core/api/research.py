from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from research.engine import ResearchEngine
from research.models import Research


router = APIRouter(
    prefix="/research",
    tags=["Research"],
)


research_engine = ResearchEngine()

RESEARCH: dict[str, Research] = {}


class CreateResearchRequest(BaseModel):
    goal: str = Field(min_length=1)
    collection_id: str | None = None


@router.post(
    "",
    response_model=Research,
)
def conduct_research(
    request: CreateResearchRequest,
):

    research = research_engine.conduct_research(
        goal=request.goal,
        collection_id=request.collection_id,
    )

    RESEARCH[research.research_id] = research

    return research


@router.get(
    "",
    response_model=list[Research],
)
def get_research():

    return list(RESEARCH.values())


@router.get(
    "/{research_id}",
    response_model=Research,
)
def get_research_result(
    research_id: str,
):

    research = RESEARCH.get(research_id)

    if research is None:
        raise HTTPException(
            status_code=404,
            detail="Research result not found.",
        )

    return research