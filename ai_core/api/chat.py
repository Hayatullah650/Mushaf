
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from langchain_core.messages import SystemMessage, HumanMessage

from config import create_llm

router = APIRouter(prefix="/chat", tags=["Chatbot"])

llm = create_llm()


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str


SYSTEM_PROMPT = """
You are the Mushaf Customer Support Chatbot.

Your job is to help customers with support questions.

Rules:
- Be helpful and polite.
- Use simple English.
- Keep responses concise.
- Ask for missing information when needed.
- Do not invent order details, customer data, refunds, or account information.
- If you cannot perform an action, clearly explain what the customer should do next.
"""


def extract_response_content(content):
    if isinstance(content, str):
        return content

    if isinstance(content, list):
        text_parts = []

        for item in content:
            if isinstance(item, dict) and item.get("type") == "text":
                text_parts.append(item.get("text", ""))

        return "".join(text_parts)

    return str(content)


@router.post("", response_model=ChatResponse)
def chat(request: ChatRequest):
    try:
        messages = [
            SystemMessage(content=SYSTEM_PROMPT),
            HumanMessage(content=request.message),
        ]

        result = llm.invoke(messages)
        response = extract_response_content(result.content)

        return ChatResponse(response=response)

    except Exception as error:
        print(f"CHATBOT ERROR: {error}")
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
