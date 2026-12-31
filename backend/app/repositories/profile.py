from sqlalchemy import select
from .base import BaseRepository
from app.models import Profile, Experience, Education
from app.schemas import ProfileWrite

class ProfileRepository(BaseRepository[Profile]):
    def __init__(self, session):
        super().__init__(Profile,session)

    async def get_profile(self) -> Profile | None:
        query = select(Profile)
        result = await self.session.execute(query)
        return result.scalar_one_or_none()

    async def update_profile(self, obj_in: ProfileWrite)-> Profile:
        existing_info = await self.get_profile()
        if not existing_info: 
            result = await self.create(obj_in)
        else: 
            result=  await self.put(existing_info.id, obj_in)

        return result

class ExperienceRepository(BaseRepository[Experience]):
    def __init__(self, session):
        super().__init__(Experience, session)

    async def get_all(self) -> list[Experience]:
        query = select(Experience).order_by(self.model.start_date.desc())
        result = (await self.session.execute(query)).scalars().all()
        return result


class EducationRepository(BaseRepository[Education]):
    def __init__(self, session):
        super().__init__(Education, session)

    async def get_all(self) -> list[Education]:
        query = select(Education).order_by(self.model.start_date.desc())
        result = (await self.session.execute(query)).scalars().all()
        return result