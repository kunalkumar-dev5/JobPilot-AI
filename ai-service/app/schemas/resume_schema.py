
from pydantic import BaseModel, Field


class ProjectSchema(BaseModel):
    title: str

    description: list[str] = Field(default_factory=list)

    technologies: list[str] = Field(default_factory=list)


class ResumeSchema(BaseModel):
    name: str | None = None

    email: str | None = None

    phone: str | None = None

    skills: list[str] = Field(default_factory=list)

    education: list[str] = Field(default_factory=list)

    projects: list[ProjectSchema] = Field(default_factory=list)

    experience: list[str] = Field(default_factory=list)
