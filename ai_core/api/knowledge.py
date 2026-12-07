from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from knowledge.models import KnowledgeCollection
from knowledge.service import KnowledgeService


router = APIRouter(
    prefix="/knowledge",
    tags=["Knowledge"],
)


knowledge_service = KnowledgeService()

COLLECTIONS: dict[str, KnowledgeCollection] = {}


class CreateCollectionRequest(BaseModel):
    name: str = Field(min_length=1)
    description: str = Field(min_length=1)


class AddDocumentRequest(BaseModel):
    title: str = Field(min_length=1)
    content: str = Field(min_length=1)


class KnowledgeSearchRequest(BaseModel):
    query: str = Field(min_length=1)
    collection_id: str | None = None
    limit: int = Field(default=5, ge=1, le=20)


@router.post(
    "/collections",
    response_model=KnowledgeCollection,
)
def create_collection(request: CreateCollectionRequest):

    collection = KnowledgeCollection(
        collection_id=str(uuid4()),
        name=request.name,
        description=request.description,
    )

    COLLECTIONS[collection.collection_id] = collection

    return collection


@router.get(
    "/collections",
    response_model=list[KnowledgeCollection],
)
def get_collections():

    return list(COLLECTIONS.values())


@router.get(
    "/collections/{collection_id}",
    response_model=KnowledgeCollection,
)
def get_collection(collection_id: str):

    collection = COLLECTIONS.get(collection_id)

    if collection is None:
        raise HTTPException(
            status_code=404,
            detail="Knowledge collection not found.",
        )

    return collection


@router.post(
    "/collections/{collection_id}/documents",
)
def ingest_document(
    collection_id: str,
    request: AddDocumentRequest,
):

    collection = COLLECTIONS.get(collection_id)

    if collection is None:
        raise HTTPException(
            status_code=404,
            detail="Knowledge collection not found.",
        )

    document = knowledge_service.ingest_document(
        collection=collection,
        title=request.title,
        content=request.content,
    )

    return document


@router.post("/search")
def search_knowledge(
    request: KnowledgeSearchRequest,
):

    if request.collection_id is not None:
        if request.collection_id not in COLLECTIONS:
            raise HTTPException(
                status_code=404,
                detail="Knowledge collection not found.",
            )

    results = knowledge_service.search(
        query=request.query,
        collection_id=request.collection_id,
        limit=request.limit,
    )

    return {
        "query": request.query,
        "results": results,
    }