from datetime import datetime, timezone
from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/company-state", tags=["Company State"])

company_state = {
    "missions": [],
    "objectives": [],
    "plans": [],
    "tasks": [],
    "workers": [],
    "results": [],
    "evidence": [],
    "decisions": [],
    "status": "ACTIVE",
}

class StateObject(BaseModel):
    type: str = Field(min_length=1)
    id: str = Field(min_length=1)
    data: dict = {}

class StateResponse(BaseModel):
    type: str
    id: str
    data: dict
    timestamp: str

@router.post("/add", response_model=StateResponse)
def add_state_object(request: StateObject):
    if request.type not in company_state:
        raise ValueError(f"Unsupported state type: {request.type}")

    company_state[request.type].append({
        "id": request.id,
        **request.data,
    })

    return StateResponse(
        type=request.type,
        id=request.id,
        data=request.data,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )

@router.get("/state")
def get_company_state():
    return company_state

@router.get("/{state_type}")
def get_state_objects(state_type: str):
    if state_type not in company_state:
        return {"error": f"Unsupported state type: {state_type}"}

    return {
        "type": state_type,
        "items": company_state[state_type],
    }