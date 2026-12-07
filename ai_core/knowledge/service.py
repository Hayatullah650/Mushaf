
from uuid import uuid4

from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

from knowledge.models import (
    KnowledgeChunk,
    KnowledgeCollection,
    KnowledgeDocument,
)


class KnowledgeService:
    def __init__(self):
        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001"
        )

        self.vector_store = Chroma(
            collection_name="velora_knowledge",
            embedding_function=self.embeddings,
            persist_directory="./knowledge_db",
        )

        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=100,
        )

    def ingest_document(
        self,
        collection: KnowledgeCollection,
        title: str,
        content: str,
    ) -> KnowledgeDocument:

        document = KnowledgeDocument(
            document_id=str(uuid4()),
            collection_id=collection.collection_id,
            title=title,
            content=content,
            indexing_status="indexing",
        )

        chunks = self.text_splitter.split_text(
            content
        )

        knowledge_chunks = []

        for chunk_content in chunks:
            chunk = KnowledgeChunk(
                chunk_id=str(uuid4()),
                document_id=document.document_id,
                content=chunk_content,
            )

            knowledge_chunks.append(chunk)

        ids = [
            chunk.chunk_id
            for chunk in knowledge_chunks
        ]

        self.vector_store.add_texts(
            texts=[
                chunk.content
                for chunk in knowledge_chunks
            ],
            metadatas=[
                {
                    "document_id": document.document_id,
                    "collection_id": collection.collection_id,
                    "title": title,
                }
                for _ in knowledge_chunks
            ],
            ids=ids,
        )

        for chunk in knowledge_chunks:
            chunk.vector_id = chunk.chunk_id

        document.chunks = knowledge_chunks
        document.indexing_status = "indexed"

        collection.documents.append(document)

        return document

    def search(
        self,
        query: str,
        collection_id: str | None = None,
        limit: int = 5,
    ) -> list[dict]:

        search_filter = None

        if collection_id:
            search_filter = {
                "collection_id": collection_id
            }

        results = self.vector_store.similarity_search(
            query=query,
            k=limit,
            filter=search_filter,
        )

        evidence = []

        for document in results:
            evidence.append(
                {
                    "content": document.page_content,
                    "document_id": document.metadata.get(
                        "document_id"
                    ),
                    "collection_id": document.metadata.get(
                        "collection_id"
                    ),
                    "title": document.metadata.get(
                        "title"
                    ),
                }
            )

        return evidence
