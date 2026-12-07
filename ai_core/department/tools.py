from typing import List, Literal

from pydantic import BaseModel, Field


ToolName = Literal[
    "web_search",
    "file_read",
    "file_write",
    "data_analysis",
    "code_execution",
    "testing",
    "security_scan",
    "deployment",
    "content_generation",
]


class DepartmentTools(BaseModel):
    department: str
    tools: List[ToolName] = Field(
        default_factory=list
    )


DEPARTMENT_TOOLS: dict[str, DepartmentTools] = {

    "Strategy": DepartmentTools(
        department="Strategy",
        tools=[
            "web_search",
            "file_read",
        ],
    ),

    "Research": DepartmentTools(
        department="Research",
        tools=[
            "web_search",
            "file_read",
        ],
    ),

    "Product": DepartmentTools(
        department="Product",
        tools=[
            "web_search",
            "file_read",
            "file_write",
        ],
    ),

    "Engineering": DepartmentTools(
        department="Engineering",
        tools=[
            "file_read",
            "file_write",
            "code_execution",
            "testing",
        ],
    ),

    "Data & AI": DepartmentTools(
        department="Data & AI",
        tools=[
            "file_read",
            "file_write",
            "data_analysis",
            "code_execution",
        ],
    ),

    "Quality": DepartmentTools(
        department="Quality",
        tools=[
            "file_read",
            "testing",
        ],
    ),

    "Security": DepartmentTools(
        department="Security",
        tools=[
            "file_read",
            "security_scan",
        ],
    ),

    "DevOps": DepartmentTools(
        department="DevOps",
        tools=[
            "file_read",
            "file_write",
            "testing",
            "deployment",
        ],
    ),

    "Marketing": DepartmentTools(
        department="Marketing",
        tools=[
            "web_search",
            "file_read",
            "file_write",
            "content_generation",
        ],
    ),

    "Operations": DepartmentTools(
        department="Operations",
        tools=[
            "file_read",
            "file_write",
        ],
    ),
}