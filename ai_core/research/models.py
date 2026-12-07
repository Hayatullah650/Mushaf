from typing import List
from pydantic import BaseModel, Field


class ResearchSource(BaseModel):
    source_id: str
    title: str = Field(min_length=1)
    url: str = Field(min_length=1)
class ResearchEvidence(BaseModel):
    evidence_id: str
    source_id: str
    content: str = Field(min_length=1)
    relevance: str = Field(min_length=1)
class ResearchAnalysis(BaseModel):
    summary: str = Field(min_length=1)
    key_findings: List[str] = Field(min_length=1)
class ResearchResult(BaseModel):
    result: str = Field(min_length=1)
    confidence: str = Field(min_length=1)
class Research(BaseModel):
    research_id: str
    goal: str = Field(min_length=1)
    sources: List[ResearchSource] = Field(default_factory=list)
    evidence: List[ResearchEvidence] = Field(default_factory=list)
    analysis: ResearchAnalysis | None = None
    result: ResearchResult | None = None
    status: str = "planned"