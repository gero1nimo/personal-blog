from typing import Optional 
from pydantic import Field, EmailStr
from .base import APIModel, ReadModel
from datetime import date


class SkillGroup(APIModel):
    key: str
    title: str
    description: str
    skills: list[str]
    
class Certificate(APIModel): 
    name: str
    issuer: str
    date: str
    url: Optional[str] = None

class ProfileBase(APIModel):
    name: str = Field(min_length=1)
    role: str = Field(min_length=1)
    tagline: str = Field(min_length=1)
    bio: str = Field(min_length=1, max_length=4096)
    email: EmailStr = Field(max_length=100)
    location: str = Field(min_length=1)
    availability: str = Field(min_length=1)
    available_for_hire: bool = Field(default=True)
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    profile_image: Optional[str] = None
    resume_url: Optional[str] = None
    skill_groups: list[SkillGroup] = Field(default_factory=list)
    certificates: list[Certificate] = Field(default_factory=list)


class ProfileRead(ProfileBase):
    ...

class ProfileWrite(ProfileBase):
    ...

class EducationBase(APIModel):
    school: str = Field(min_length=1)
    degree: str = Field(min_length=1)
    description: str = Field(min_length=1)
    start_date: date
    end_date: Optional[str] = None

class EducationCreate(EducationBase):
    ...

class EducationRead(EducationBase, ReadModel):
    ...

class EducationUpdate(APIModel):
    school: Optional[str] = None
    degree: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class ExperienceBase(APIModel):
    company: str = Field(min_length=1)
    role: str = Field(min_length=1)
    description: str = Field(min_length=1)
    start_date: str
    end_date: Optional[str] = None

class ExperienceCreate(ExperienceBase):
    ...

class ExperienceRead(ExperienceBase, ReadModel):
    ...

class ExperienceUpdate(APIModel):
    company: Optional[str] = None
    role: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None


