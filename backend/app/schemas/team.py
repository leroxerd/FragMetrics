from pydantic import BaseModel, ConfigDict


class TeamBase(BaseModel):
    name: str
    tag: str | None = None
    country: str | None = None
    logo_url: str | None = None
    description: str | None = None


class TeamCreate(TeamBase):
    pass


class TeamResponse(TeamBase):
    id: int

    model_config = ConfigDict(from_attributes=True)