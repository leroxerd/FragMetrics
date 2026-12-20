from pydantic import BaseModel, ConfigDict


class PlayerBase(BaseModel):
    nickname: str
    real_name: str | None = None
    country: str | None = None
    age: int | None = None
    team: str | None = None
    team_id: int | None = None
    photo_url: str | None = None
    rating: float = 0.0
    kills: int = 0
    deaths: int = 0
    assists: int = 0


class PlayerCreate(PlayerBase):
    pass


class PlayerResponse(PlayerBase):
    id: int

    model_config = ConfigDict(from_attributes=True)