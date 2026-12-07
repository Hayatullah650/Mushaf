from pathlib import Path
from typing import Annotated
import subprocess

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI

router = APIRouter(prefix="/quality", tags=["Quality"])
PROJECT_ROOT = Path(__file__).resolve().parent.parent
quality_history = []


def safe_path(path: str) -> Path:
    file_path = (PROJECT_ROOT / path).resolve()

    if not file_path.is_relative_to(PROJECT_ROOT):
        raise ValueError("Access outside the project directory is not allowed.")

    return file_path


@tool
def read_file(
    path: Annotated[str, "Project-relative file path"]
) -> str:
    """Read a project file."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: File not found: {path}"

    if not file_path.is_file():
        return f"ERROR: Path is not a file: {path}"

    try:
        return file_path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return f"ERROR: File is not UTF-8: {path}"


@tool
def verify_python(
    path: Annotated[str, "Project-relative Python file path"]
) -> str:
    """Verify Python syntax."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: File not found: {path}"

    if file_path.suffix != ".py":
        return "ERROR: Only Python files can be verified."

    try:
        source = file_path.read_text(encoding="utf-8")
        compile(source, str(file_path), "exec")
    except SyntaxError as error:
        return f"FAIL: Syntax error on line {error.lineno}: {error.msg}"
    except Exception as error:
        return f"FAIL: Verification error: {error}"

    return f"PASS: {path} has valid Python syntax."


@tool
def run_tests(
    path: Annotated[str, "Project-relative test path"] = "tests"
) -> str:
    """Run project tests."""
    test_path = safe_path(path)

    if not test_path.exists():
        return f"ERROR: Test path not found: {path}"

    try:
        result = subprocess.run(
            ["python", "-m", "pytest", path, "-q"],
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
            timeout=60,
        )
    except subprocess.TimeoutExpired:
        return "FAIL: Tests timed out after 60 seconds."

    status = "PASS" if result.returncode == 0 else "FAIL"

    return (
        f"{status}: Test execution completed.\n"
        f"RETURN CODE: {result.returncode}\n"
        f"STDOUT:\n{result.stdout}\n"
        f"STDERR:\n{result.stderr}"
    )


@tool
def execute_python(
    path: Annotated[str, "Project-relative Python file path"]
) -> str:
    """Execute a Python file for validation."""
    file_path = safe_path(path)

    if not file_path.exists():
        return f"ERROR: File not found: {path}"

    if file_path.suffix != ".py":
        return "ERROR: Only Python files can be executed."

    try:
        result = subprocess.run(
            ["python", str(file_path)],
            cwd=PROJECT_ROOT,
            capture_output=True,
            text=True,
            timeout=30,
        )
    except subprocess.TimeoutExpired:
        return "FAIL: Execution timed out after 30 seconds."

    status = "PASS" if result.returncode == 0 else "FAIL"

    return (
        f"{status}: Execution completed.\n"
        f"RETURN CODE: {result.returncode}\n"
        f"STDOUT:\n{result.stdout}\n"
        f"STDERR:\n{result.stderr}"
    )


llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0,
)

tools = [
    read_file,
    verify_python,
    run_tests,
    execute_python,
]

llm_with_tools = llm.bind_tools(tools)


class QualityRequest(BaseModel):
    task: str = Field(min_length=1)


class QualityResponse(BaseModel):
    task: str
    status: str
    answer: str
    tools_used: list[str]


SYSTEM_PROMPT = """
You are Mushaf's Quality Agent.

You are the cross-company verification layer.

Your job is to verify completed work.

Workflow:
1. Understand the requirements.
2. Read relevant files.
3. Check whether the implementation matches the requirements.
4. Run relevant validation or tests.
5. Inspect the results.
6. Decide PASS or FAIL.
7. If failed, clearly identify what needs rework.
8. Give a short quality report.

Rules:
- Only work inside the project directory.
- Read real files before making verification claims.
- Never invent test results.
- Never claim PASS unless the available evidence supports it.
- If requirements are not satisfied, return FAIL.
- If tests are missing, do not pretend they passed.
- Keep the final report concise.
"""


@router.post("/run", response_model=QualityResponse)
def run_quality_agent(request: QualityRequest):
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

            answer = str(answer)
            status = "PASS" if "PASS" in answer.upper() and "FAIL" not in answer.upper() else "FAIL"

            result = QualityResponse(
                task=request.task,
                status=status,
                answer=answer,
                tools_used=tools_used,
            )

            quality_history.insert(
                0,
                {
                    "task": request.task,
                    "status": status,
                    "answer": answer,
                    "tools_used": tools_used,
                },
            )

            return result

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

    return QualityResponse(
        task=request.task,
        status="FAIL",
        answer="Quality agent reached the maximum number of verification steps.",
        tools_used=tools_used,
    )


@router.get("/history")
def get_quality_history():
    return quality_history
