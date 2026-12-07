
from uuid import uuid4
from langchain_core.messages import SystemMessage, HumanMessage
from config import create_llm
from strategy.models import (Strategy,StrategyDecision,StrategyObjective,StrategyPlan,StrategyTask)
class StrategyEngine:
    def __init__(self):
        self.llm = create_llm()

    def create_strategy(self, business_goal: str) -> Strategy:
        messages = [
            SystemMessage(
                content="""
You are Mushaf's Strategy Engine.

Convert the business goal into a practical strategy.

Create:
- 2 to 4 clear objectives
- 1 strategic plan
- 3 to 5 priorities
- 2 to 5 actionable strategy tasks

Rules:
- Objectives must describe business outcomes.
- The plan must explain how the objectives will be achieved.
- Priorities must be ordered from most important to least important.
- Tasks must directly support the objectives.
- Keep the strategy practical.
- Do not create unrelated work.
- Do not execute tasks.
"""
            ),
            HumanMessage(
                content=f"""
Business Goal:

{business_goal}

Return the strategy in this exact format:

OBJECTIVES:
- objective 1
- objective 2

PLAN:
plan description

PRIORITIES:
1. priority
2. priority
3. priority

TASKS:
- task 1
- task 2
- task 3

DECISIONS:
- decision
"""
            ),
        ]

        response = self.llm.invoke(messages)

        content = self._content_to_text(
            response.content
        )
        return self._parse_strategy(
            business_goal,
            content,
        )
    def _content_to_text(self, content) -> str:
        if isinstance(content, str):
            return content

        if isinstance(content, list):
            parts = []
            for item in content:
                if isinstance(item, str):
                    parts.append(item)
                elif isinstance(item, dict):
                    text = item.get("text")
                    if text:
                        parts.append(text)
            return "\n".join(parts)
        return str(content)

    def _parse_strategy(
        self,
        business_goal: str,
        content: str,
    ) -> Strategy:

        sections = self._extract_sections(content)

        objectives = [
            StrategyObjective(
                objective_id=str(uuid4()),
                title=item,
                description=item,
                priority=index,
            )
            for index, item in enumerate(
                sections["OBJECTIVES"],
                start=1,
            )
        ]

        if not objectives:
            objectives = [
                StrategyObjective(
                    objective_id=str(uuid4()),
                    title="Achieve the business goal",
                    description=business_goal,
                    priority=1,
                )
            ]

        plan_description = (
            sections["PLAN"][0]
            if sections["PLAN"]
            else (
                "Develop and execute a practical strategy "
                "to achieve the business goal."
            )
        )

        plan = StrategyPlan(
            plan_id=str(uuid4()),
            title="Strategic Plan",
            description=plan_description,
            priorities=(
                sections["PRIORITIES"][:5]
                or ["Achieve the main business objective"]
            ),
        )

        tasks = [
            StrategyTask(
                task_id=str(uuid4()),
                title=item,
                description=item,
                priority=index,
            )
            for index, item in enumerate(
                sections["TASKS"][:5],
                start=1,
            )
        ]

        if not tasks:
            tasks = [
                StrategyTask(
                    task_id=str(uuid4()),
                    title="Develop strategic direction",
                    description=business_goal,
                    priority=1,
                )
            ]

        decisions = [
            StrategyDecision(
                decision_id=str(uuid4()),
                decision=item,
                reason=(
                    "Generated as part of the strategic "
                    "planning process."
                ),
            )
            for item in sections["DECISIONS"]
        ]

        return Strategy(
            strategy_id=str(uuid4()),
            business_goal=business_goal,
            objectives=objectives,
            plans=[plan],
            tasks=tasks,
            decisions=decisions,
            status="planned",
        )

    def _extract_sections(
        self,
        content: str,
    ) -> dict[str, list[str]]:

        sections = {
            "OBJECTIVES": [],
            "PLAN": [],
            "PRIORITIES": [],
            "TASKS": [],
            "DECISIONS": [],
        }

        current_section = None

        for raw_line in content.splitlines():
            line = raw_line.strip()

            if not line:
                continue

            normalized = line.rstrip(":").upper()

            if normalized in sections:
                current_section = normalized
                continue

            if current_section is None:
                continue

            if line.startswith("- "):
                value = line[2:].strip()
                sections[current_section].append(value)

            elif (
                current_section == "PRIORITIES"
                and ". " in line
                and line.split(". ", 1)[0].isdigit()
            ):
                value = line.split(". ", 1)[1].strip()
                sections[current_section].append(value)

            elif current_section == "PLAN":
                sections[current_section].append(line)

        return sections
