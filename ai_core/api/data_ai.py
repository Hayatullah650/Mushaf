from pathlib import Path
from typing import Annotated
import subprocess

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI

router = APIRouter(prefix="/data-ai", tags=["Data & AI"])
PROJECT_ROOT = Path(__file__).resolve().parent.parent


def safe_path(path: str) -> Path:
    file_path = (PROJECT_ROOT / path).resolve()

    if not file_path.is_relative_to(PROJECT_ROOT):
        raise ValueError("Access outside the project directory is not allowed.")

    return file_path


@tool
def inspect_dataset(
    path: Annotated[str, "Project-relative CSV or Excel dataset path"]
) -> str:
    """Inspect a dataset."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: Dataset not found: {path}"

    try:
        import pandas as pd

        if file_path.suffix.lower() == ".csv":
            df = pd.read_csv(file_path)
        elif file_path.suffix.lower() in {".xlsx", ".xls"}:
            df = pd.read_excel(file_path)
        else:
            return "ERROR: Only CSV and Excel datasets are supported."

        return (
            f"ROWS: {len(df)}\n"
            f"COLUMNS: {len(df.columns)}\n"
            f"COLUMN_NAMES: {list(df.columns)}\n"
            f"MISSING_VALUES:\n{df.isna().sum().to_string()}\n"
            f"DATA_TYPES:\n{df.dtypes.to_string()}\n"
            f"SUMMARY:\n{df.describe(include='all').to_string()}"
        )

    except Exception as error:
        return f"ERROR: Dataset inspection failed: {error}"


@tool
def validate_dataset(
    path: Annotated[str, "Project-relative dataset path"]
) -> str:
    """Validate dataset quality."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: Dataset not found: {path}"

    try:
        import pandas as pd

        if file_path.suffix.lower() == ".csv":
            df = pd.read_csv(file_path)
        elif file_path.suffix.lower() in {".xlsx", ".xls"}:
            df = pd.read_excel(file_path)
        else:
            return "ERROR: Only CSV and Excel datasets are supported."

        duplicates = int(df.duplicated().sum())
        missing = int(df.isna().sum().sum())
        empty_rows = int(df.isna().all(axis=1).sum())

        return (
            f"ROWS: {len(df)}\n"
            f"COLUMNS: {len(df.columns)}\n"
            f"DUPLICATE_ROWS: {duplicates}\n"
            f"MISSING_CELLS: {missing}\n"
            f"EMPTY_ROWS: {empty_rows}\n"
            f"VALID: {duplicates == 0 and empty_rows == 0}"
        )

    except Exception as error:
        return f"ERROR: Dataset validation failed: {error}"


@tool
def run_python(
    path: Annotated[str, "Project-relative Python analysis file path"]
) -> str:
    """Run a Python analysis or experiment."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: Python file not found: {path}"

    if file_path.suffix != ".py":
        return "ERROR: Only Python files can be executed."

    try:
        result = subprocess.run(
            ["python", str(file_path)],
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
            timeout=60,
        )
    except subprocess.TimeoutExpired:
        return "ERROR: Experiment timed out after 60 seconds."

    return (
        f"RETURN CODE: {result.returncode}\n"
        f"STDOUT:\n{result.stdout}\n"
        f"STDERR:\n{result.stderr}"
    )


@tool
def write_report(
    path: Annotated[str, "Project-relative report path"],
    content: Annotated[str, "Complete report content"],
) -> str:
    """Write an analysis report."""
    file_path = safe_path(path)
    file_path.parent.mkdir(parents=True, exist_ok=True)
    file_path.write_text(content, encoding="utf-8")

    return f"SUCCESS: Report written: {path}"


llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0,
)

tools = [
    inspect_dataset,
    validate_dataset,
    run_python,
    write_report,
]

llm_with_tools = llm.bind_tools(tools)


class DataAIRequest(BaseModel):
    task: str = Field(min_length=1)


class DataAIResponse(BaseModel):
    task: str
    answer: str
    tools_used: list[str]


SYSTEM_PROMPT = """
You are Mushaf's Data & AI Agent.

Complete data and AI tasks inside the project directory.

Workflow:
1. Understand the task.
2. Inspect the dataset when needed.
3. Validate data quality when relevant.
4. Run Python analysis or experiments when needed.
5. Evaluate the result.
6. Write a report when requested.
7. Give a short final report.

Rules:
- Only work inside the project directory.
- Use real dataset information.
- Do not invent analysis results.
- Do not claim an experiment succeeded unless you checked it.
"""


@router.post("/run", response_model=DataAIResponse)
def run_data_ai_agent(request: DataAIRequest):
    messages = [
        ("system", SYSTEM_PROMPT),
        ("human", request.task),
    ]

    tools_used = []

    for _ in range(8):
        response = llm_with_tools.invoke(messages)
        messages.append(response)

        if not response.tool_calls:
            answer = response.content

            if isinstance(answer, list):
                answer = "".join(
                    block.get("text", "")
                    for block in answer
                    if isinstance(block, dict)
                )

            return DataAIResponse(
                task=request.task,
                answer=str(answer),
                tools_used=tools_used,
            )

        for tool_call in response.tool_calls:
            tool_name = tool_call["name"]
            tool_args = tool_call["args"]

            selected_tool = next(
                (tool for tool in tools if tool.name == tool_name),
                None,
            )

            if selected_tool is None:
                raise HTTPException(
                    status_code=500,
                    detail=f"Unknown tool: {tool_name}",
                )

            tools_used.append(tool_name)

            try:
                result = selected_tool.invoke(tool_args)
            except Exception as error:
                result = f"TOOL ERROR: {error}"

            messages.append(
                {
                    "role": "tool",
                    "content": str(result),
                    "tool_call_id": tool_call["id"],
                }
            )

    return DataAIResponse(
        task=request.task,
        answer="Data & AI agent reached the maximum number of tool steps.",
        tools_used=tools_used,
    )
