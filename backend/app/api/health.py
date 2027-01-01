import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import db_dependency

logger = logging.getLogger(__name__)

router = APIRouter(tags=["health"] )

@router.get("/health")
async def get_health(session: AsyncSession = Depends(db_dependency)):
    try:
        query = text("SELECT 1")
        await session.execute(query)
        return {"status": "ok"}    
    except Exception:
        logger.exception("Health check: veritabanına ulaşılamadı")
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                            detail="Service unavailable")
    
