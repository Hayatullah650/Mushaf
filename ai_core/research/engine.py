from uuid import uuid4
from langchain_core.messages import HumanMessage, SystemMessage
from config import create_llm
from knowledge.service import KnowledgeService
from research.models import (
    Research,
    ResearchAnalysis,
    ResearchEvidence,
    ResearchResult,
)


class ResearchEngine:
    def __init__(self):
        self.llm = create_llm()
        self.knowledge = KnowledgeService()

    def conduct_research(
        self,
        goal: str,
        collection_id: str | None = None,
    ) -> Research:

        research = Research(
            research_id=str(uuid4()),
            goal=goal,
            status="active",
        )

        evidence_items = self.knowledge.search(
            query=goal,
            collection_id=collection_id,
            limit=5,
        )

        research.evidence = [
            ResearchEvidence(
                evidence_id=str(uuid4()),
                source_id=item["document_id"],
                content=item["content"],
                relevance="Retrieved as relevant evidence.",
            )
            for item in evidence_items
        ]

        if not evidence_items:
            research.status = "blocked"

            research.result = ResearchResult(
                result=(
                    "No relevant knowledge was found "
                    "for this research goal."
                ),
                confidence="low",
            )

            return research

        evidence_text = "\n\n".join(
            f"Source: {item['title']}\n"
            f"Content: {item['content']}"
            for item in evidence_items
        )

        messages = [
            SystemMessage(
                content="""
You are Mushaf's Research Engine.

Analyze the provided evidence and answer the
research goal using only the available evidence.

Rules:
- Do not invent facts.
- Do not use information that is not present
  in the provided evidence.
- Clearly summarize the evidence.
- Extract the most important findings.
- If the evidence is insufficient, say so.
- Keep the analysis practical and clear.
"""
            ),
            HumanMessage(
                content=f"""
Research Goal:

{goal}

Available Evidence:

{evidence_text}

Return your analysis in this format:

SUMMARY:
A concise research summary.

KEY FINDINGS:
- finding 1
- finding 2
- finding 3

RESULT:
The overall research result.

CONFIDENCE:
high / medium / low
"""
            ),
        ]

        response = self.llm.invoke(messages)

        content = self._content_to_text(
            response.content
        )

        sections = self._extract_sections(content)

        summary = sections["SUMMARY"][0] if sections["SUMMARY"] else (
            "The available evidence was analyzed."
        )

        findings = sections["KEY FINDINGS"]

        if not findings:
            findings = [
                "No structured key findings were returned."
            ]

        result_text = sections["RESULT"][0] if sections["RESULT"] else (
            summary
        )

        confidence = sections["CONFIDENCE"][0] if sections["CONFIDENCE"] else (
            "medium"
        )

        research.analysis = ResearchAnalysis(
            summary=summary,
            key_findings=findings,
        )

        research.result = ResearchResult(
            result=result_text,
            confidence=confidence,
        )

        research.status = "completed"

        return research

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

    def _extract_sections(
        self,
        content: str,
    ) -> dict[str, list[str]]:

        sections = {
            "SUMMARY": [],
            "KEY FINDINGS": [],
            "RESULT": [],
            "CONFIDENCE": [],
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

            else:
                sections[current_section].append(line)

        return sections
