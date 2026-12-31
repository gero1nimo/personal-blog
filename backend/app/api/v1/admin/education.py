from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import db_dependency
from app.dependencies import get_current_admin
from app.repositories import EducationRepository
from app.schemas import  EducationCreate, EducationUpdate, EducationRead

router = APIRouter(prefix="/admin/educations", tags=["admin-education"], dependencies=[Depends(get_current_admin)])

@router.post("/", response_model=EducationRead)
async def create_education(education: EducationCreate, session: AsyncSession = Depends(db_dependency)):
    repo = EducationRepository(session=session)
    result = await repo.create(education)
    return result

@router.patch("/{education_id}", response_model=EducationRead)
async def update_education(education_id: int,education: EducationUpdate,  session: AsyncSession = Depends(db_dependency)):
    repo = EducationRepository(session=session)
    result = await repo.patch(education_id, education)
    return result

@router.delete("/{education_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_education(education_id:int, session: AsyncSession = Depends(db_dependency)):
    repo = EducationRepository(session=session)
    result = await repo.delete(education_id)
    if not result:
         raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Admin_Education with id {education_id} is not found!"
        )

    return None