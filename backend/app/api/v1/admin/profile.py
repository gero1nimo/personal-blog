from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import db_dependency
from app.dependencies import get_current_admin
from app.repositories import ProfileRepository
from app.schemas import  ProfileRead, ProfileWrite

router = APIRouter(prefix="/admin/profile", tags=["admin-profile"], dependencies=[Depends(get_current_admin)])

@router.put("/", response_model=ProfileRead)
async def update_profile(profile_data: ProfileWrite, session: AsyncSession = Depends(db_dependency)):
    repo = ProfileRepository(session=session)
    result = await repo.update_profile(profile_data)
    return result