from typing import List, Literal
from pydantic import BaseModel, Field


IndexingStatus = Literal[
    "pending",
    "indexing",
    "indexed",
    "failed",
]

class KnowledgeChunk(BaseModel):
    chunk_id: str
    document_id: str
    content: str = Field(min_length=1)
    vector_id: str | None = None

class KnowledgeDocument(BaseModel):
    document_id: str
    collection_id: str
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)
    chunks: List[KnowledgeChunk] = Field(default_factory=list)
    indexing_status: IndexingStatus = "pending"


class KnowledgeCollection(BaseModel):
    collection_id: str
    name: str = Field(min_length=1)
    description: str = Field(min_length=1)
    documents: List[KnowledgeDocument] = Field(
        default_factory=list
    )
