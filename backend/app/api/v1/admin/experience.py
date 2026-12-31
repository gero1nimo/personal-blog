from fastapi import APIRouter, HTTPException,  Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import db_dependency
from app.dependencies import get_current_admin
from app.repositories import ExperienceRepository
from app.schemas import  ExperienceCreate, ExperienceUpdate, ExperienceRead

router = APIRouter(prefix="/admin/experiences", tags=["admin-experience"], dependencies=[Depends(get_current_admin)])

@router.post("/", response_model=ExperienceRead)
async def create_experience(experience: ExperienceCreate, session: AsyncSession = Depends(db_dependency)):
    repo = ExperienceRepository(session=session)
    result = await repo.create(experience)
    return result

@router.patch("/{experience_id}", response_model=ExperienceRead)
async def update_experience(experience_id: int,experience: ExperienceUpdate,  session: AsyncSession = Depends(db_dependency)):
    repo = ExperienceRepository(session=session)
    result = await repo.patch(experience_id, experience)
    return result

@router.delete("/{experience_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_experience(experience_id:int, session: AsyncSession = Depends(db_dependency)):
    repo = ExperienceRepository(session=session)
    result = await repo.delete(experience_id)
    if not result:
         raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Admin_Experience with id {experience_id} is not found!"
        )
    return None