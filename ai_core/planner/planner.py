from typing import List
from uuid import uuid4

from pydantic import BaseModel, Field
from langchain_core.messages import SystemMessage, HumanMessage

from config import create_llm
from mission.models import Mission


class Task(BaseModel):
    task_id: str
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)


class ExecutionPlan(BaseModel):
    mission_id: str
    tasks: List[Task] = Field(min_length=1)


class MissionPlanner:

    def __init__(self):

        self.llm = create_llm()

        self.structured_llm = (
            self.llm.with_structured_output(
                ExecutionPlan
            )
        )

    def create_plan(
        self,
        mission: Mission,
    ) -> ExecutionPlan:

        messages = [
            SystemMessage(
                content="""
You are Mushaf's Planner.

Your job is to convert a validated mission
into a practical execution plan.

Create the smallest set of meaningful tasks
needed to accomplish the mission.

Rules:
- Usually create 3 to 8 tasks.
- Each task must represent one meaningful unit of work.
- Tasks must be actionable by an Executor.
- Order tasks logically.
- Use the mission requirements when available.
- Do not create a long product roadmap.
- Do not include marketing, launch, or future business activities
  unless they are explicitly required by the mission.
- Do not execute any task.
- Do not produce task results.
- Do not invent unrelated work.
- Avoid unnecessary tasks.
"""
            ),
            HumanMessage(
                content=f"""
Mission ID:
{mission.mission_id}

Goal:
{mission.goal}

Objective:
{mission.objective}

Requirements:
No additional requirements were provided.
"""
            ),
        ]

        return self.structured_llm.invoke(messages)
