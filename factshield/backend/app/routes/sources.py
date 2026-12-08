from fastapi import APIRouter
from app.services.rag_service import TRUSTED_KNOWLEDGE_BASE

router = APIRouter(prefix="/sources", tags=["Sources"])

@router.get("")
async def get_sources():
    return TRUSTED_KNOWLEDGE_BASE
