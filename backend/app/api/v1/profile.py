from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import db_dependency
from app.repositories import ProfileRepository, EducationRepository, ExperienceRepository
from app.schemas import ProfilePage, ProfileRead

router = APIRouter(prefix="/profile", tags=["profile"])

@router.get("/", response_model=ProfilePage)
async def get_profile(session: AsyncSession = Depends(db_dependency)):
    profile_repo = ProfileRepository(session=session)
    education_repo = EducationRepository(session=session)
    experience_repo = ExperienceRepository(session=session)
    profile = await profile_repo.get_profile()
    if not profile: 
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, 
                            detail="Profile is not found")
    profile_data = ProfileRead.model_validate(profile)
    education = await education_repo.get_all()
    experience = await experience_repo.get_all()
    result = ProfilePage(**profile_data.model_dump(), educations=education, experiences=experience)
    return result