from sqlmodel import Field
from typing import Optional
from sqlalchemy import Column,JSON, Text
from .base import BaseModel
from datetime import date

class Profile(BaseModel, table=True):
    __tablename__ = "profile"
    name: str = Field(min_length=1)
    role: str = Field(min_length=1)
    tagline: str = Field(min_length=1)
    bio: str = Field(sa_column=Column(Text, nullable=False))
    email: str = Field(max_length=100)
    location: str
    availability: str 
    available_for_hire: bool = Field(default=True)
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    profile_image: Optional[str] = None
    resume_url: Optional[str] = None
    skill_groups: list[dict] = Field(default_factory=list, sa_column=Column(JSON))
    certificates: list[dict] = Field(default_factory=list, sa_column=Column(JSON))


class Experience(BaseModel, table=True):
    __tablename__ = "experiences"
    company: str = Field(min_length=1)
    role: str = Field(min_length=1)
    description: str = Field(sa_column=Column(Text, nullable=False))
    start_date: date
    end_date: Optional[date] = None


class Education(BaseModel, table=True):
    __tablename__ = "educations"
    school: str = Field(min_length=1) 
    degree: str = Field(min_length=1)
    description: str = Field(sa_column=Column(Text, nullable=False))
    start_date: date
    end_date: Optional[date] = None