
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Literal


router = APIRouter(
    prefix="/product",
    tags=["Product"],
)

class RequirementRequest(BaseModel):
    goal: str


class Requirement(BaseModel):
    id: str
    title: str
    description: str
    priority: Literal["high", "medium", "low"]


class RequirementResponse(BaseModel):
    goal: str
    requirements: list[Requirement]

class FeatureRequest(BaseModel):
    goal: str
    requirements: list[Requirement]


class Feature(BaseModel):
    id: str
    title: str
    description: str
    requirement_id: str


class UserStory(BaseModel):
    id: str
    feature_id: str
    story: str


class FeatureResponse(BaseModel):
    goal: str
    features: list[Feature]
    user_stories: list[UserStory]

class AcceptanceCriteriaRequest(BaseModel):
    goal: str
    user_stories: list[UserStory]


class AcceptanceCriterion(BaseModel):
    id: str
    user_story_id: str
    description: str


class AcceptanceCriteriaResponse(BaseModel):
    goal: str
    acceptance_criteria: list[AcceptanceCriterion]

class ProductTasksRequest(BaseModel):
    goal: str
    acceptance_criteria: list[AcceptanceCriterion]


class ProductTask(BaseModel):
    id: str
    acceptance_criteria_id: str
    title: str
    description: str
    priority: Literal["high", "medium", "low"]
    status: Literal["planned", "ready"]


class ProductTasksResponse(BaseModel):
    goal: str
    tasks: list[ProductTask]

@router.post(
    "/requirements",
    response_model=RequirementResponse,
)
def generate_requirements(request: RequirementRequest):

    requirements = [
        Requirement(
            id="REQ-001",
            title="Customer query handling",
            description=(
                "The system must allow customers to submit "
                "support questions."
            ),
            priority="high",
        ),
        Requirement(
            id="REQ-002",
            title="Automated responses",
            description=(
                "The system must provide automated responses "
                "to common customer questions."
            ),
            priority="high",
        ),
        Requirement(
            id="REQ-003",
            title="Conversation history",
            description=(
                "The system must maintain customer conversation "
                "history for context."
            ),
            priority="medium",
        ),
    ]

    return RequirementResponse(
        goal=request.goal,
        requirements=requirements,
    )

@router.post(
    "/features",
    response_model=FeatureResponse,
)
def generate_features(request: FeatureRequest):

    features = [
        Feature(
            id="FEAT-001",
            title="Customer Support Chat",
            description=(
                "A chat interface where customers can submit "
                "support questions."
            ),
            requirement_id="REQ-001",
        ),
        Feature(
            id="FEAT-002",
            title="AI Response Engine",
            description=(
                "An AI-powered engine that generates responses "
                "to common customer questions."
            ),
            requirement_id="REQ-002",
        ),
        Feature(
            id="FEAT-003",
            title="Conversation History",
            description=(
                "A conversation history system that stores "
                "previous customer interactions."
            ),
            requirement_id="REQ-003",
        ),
    ]

    user_stories = [
        UserStory(
            id="US-001",
            feature_id="FEAT-001",
            story=(
                "As a customer, I want to submit my support "
                "question so that I can get help."
            ),
        ),
        UserStory(
            id="US-002",
            feature_id="FEAT-002",
            story=(
                "As a customer, I want to receive an automated "
                "answer so that I can solve common problems quickly."
            ),
        ),
        UserStory(
            id="US-003",
            feature_id="FEAT-003",
            story=(
                "As a customer, I want my previous conversation "
                "to be available so that I do not need to repeat "
                "my information."
            ),
        ),
    ]

    return FeatureResponse(
        goal=request.goal,
        features=features,
        user_stories=user_stories,
    )

@router.post(
    "/acceptance-criteria",
    response_model=AcceptanceCriteriaResponse,
)
def generate_acceptance_criteria(
    request: AcceptanceCriteriaRequest,
):

    acceptance_criteria = [
        AcceptanceCriterion(
            id="AC-001",
            user_story_id="US-001",
            description=(
                "The customer can submit a support question "
                "through the chat interface."
            ),
        ),
        AcceptanceCriterion(
            id="AC-002",
            user_story_id="US-001",
            description=(
                "The submitted question is received by the "
                "support system."
            ),
        ),
        AcceptanceCriterion(
            id="AC-003",
            user_story_id="US-002",
            description=(
                "The AI response engine generates an answer "
                "for supported customer questions."
            ),
        ),
        AcceptanceCriterion(
            id="AC-004",
            user_story_id="US-002",
            description=(
                "The generated answer is returned to the customer."
            ),
        ),
        AcceptanceCriterion(
            id="AC-005",
            user_story_id="US-003",
            description=(
                "Previous messages from the customer conversation "
                "are stored."
            ),
        ),
        AcceptanceCriterion(
            id="AC-006",
            user_story_id="US-003",
            description=(
                "The system can retrieve previous messages when "
                "continuing a conversation."
            ),
        ),
    ]

    return AcceptanceCriteriaResponse(
        goal=request.goal,
        acceptance_criteria=acceptance_criteria,
    )

@router.post(
    "/tasks",
    response_model=ProductTasksResponse,
)
def generate_product_tasks(
    request: ProductTasksRequest,
):

    tasks = [
        ProductTask(
            id="TASK-001",
            acceptance_criteria_id="AC-001",
            title="Build customer question input",
            description=(
                "Implement the customer chat input used to "
                "submit support questions."
            ),
            priority="high",
            status="ready",
        ),
        ProductTask(
            id="TASK-002",
            acceptance_criteria_id="AC-002",
            title="Connect question submission",
            description=(
                "Connect the customer question input to the "
                "support backend."
            ),
            priority="high",
            status="ready",
        ),
        ProductTask(
            id="TASK-003",
            acceptance_criteria_id="AC-003",
            title="Implement AI response generation",
            description=(
                "Implement the AI response workflow for "
                "supported customer questions."
            ),
            priority="high",
            status="planned",
        ),
        ProductTask(
            id="TASK-004",
            acceptance_criteria_id="AC-004",
            title="Return AI response",
            description=(
                "Return the generated AI response to the "
                "customer chat interface."
            ),
            priority="high",
            status="planned",
        ),
        ProductTask(
            id="TASK-005",
            acceptance_criteria_id="AC-005",
            title="Store conversation messages",
            description=(
                "Implement storage for customer and AI messages "
                "from support conversations."
            ),
            priority="medium",
            status="planned",
        ),
        ProductTask(
            id="TASK-006",
            acceptance_criteria_id="AC-006",
            title="Retrieve conversation history",
            description=(
                "Implement retrieval of previous conversation "
                "messages when continuing a support conversation."
            ),
            priority="medium",
            status="planned",
        ),
    ]

    return ProductTasksResponse(
        goal=request.goal,
        tasks=tasks,
    )
