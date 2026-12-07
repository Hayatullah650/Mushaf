from typing import List
from uuid import uuid4

from pydantic import BaseModel, Field
from config import create_llm
from langchain_core.messages import SystemMessage, HumanMessage


class Mission(BaseModel):
    mission_id: str
    goal: str = Field(min_length=1)
    objective: str = Field(min_length=1)
    requirements: List[str] = Field(min_length=1)
    status: str = "created"


class MissionManager:
    def __init__(self):
        self.llm = create_llm()
        

        self.structured_llm = self.llm.with_structured_output(Mission)

    def understand_goal(self, user_goal: str) -> Mission:
        messages = [
            SystemMessage(
                content="""
You are Mushaf's Mission Manager.

Your job is to understand the user's business goal
and convert it into a clear structured mission.

Extract:
- the user's main goal
- the main objective
- important requirements

Do not create an execution plan.
Do not execute tasks.
Do not invent unnecessary requirements.

Keep the result clear and practical.
"""
            ),
            HumanMessage(content=user_goal),
        ]

        result = self.structured_llm.invoke(messages)

        result.mission_id = str(uuid4())
        result.status = "created"

        return result
