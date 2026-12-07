from api.workforce import WORKERS

from department.models import Department
from department.tools import DEPARTMENT_TOOLS


DEPARTMENTS: dict[str, Department] = {

    "Strategy": Department(
        name="Strategy",
        responsibilities=[
            "Define business direction",
            "Analyze business goals",
            "Develop strategic plans",
        ],
    ),

    "Research": Department(
        name="Research",
        responsibilities=[
            "Research information",
            "Analyze competitors and markets",
            "Produce evidence-based findings",
        ],
    ),

    "Product": Department(
        name="Product",
        responsibilities=[
            "Define product requirements",
            "Analyze user needs",
            "Plan product features",
        ],
    ),

    "Engineering": Department(
        name="Engineering",
        responsibilities=[
            "Build software",
            "Implement technical solutions",
            "Maintain application code",
        ],
    ),

    "Data & AI": Department(
        name="Data & AI",
        responsibilities=[
            "Analyze data",
            "Build AI solutions",
            "Work with models and datasets",
        ],
    ),

    "Quality": Department(
        name="Quality",
        responsibilities=[
            "Test outputs",
            "Validate functionality",
            "Identify quality issues",
        ],
    ),

    "Security": Department(
        name="Security",
        responsibilities=[
            "Identify security risks",
            "Review security controls",
            "Protect systems and data",
        ],
    ),

    "DevOps": Department(
        name="DevOps",
        responsibilities=[
            "Manage deployments",
            "Maintain infrastructure",
            "Monitor system operations",
        ],
    ),

    "Marketing": Department(
        name="Marketing",
        responsibilities=[
            "Create marketing content",
            "Plan campaigns",
            "Analyze marketing activities",
        ],
    ),

    "Operations": Department(
        name="Operations",
        responsibilities=[
            "Coordinate business processes",
            "Manage operational workflows",
            "Support execution activities",
        ],
    ),
}


for department_name, department in DEPARTMENTS.items():

    department_tool_config = (
        DEPARTMENT_TOOLS.get(
            department_name
        )
    )

    if department_tool_config is not None:
        department.tools = (
            department_tool_config.tools
        )


for worker in WORKERS.values():

    department = DEPARTMENTS.get(
        worker.department
    )

    if department is not None:
        department.worker_ids.append(
            worker.worker_id
        )