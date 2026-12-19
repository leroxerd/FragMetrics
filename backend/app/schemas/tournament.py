from datetime import date

from pydantic import BaseModel, ConfigDict


class TournamentBase(BaseModel):
    name: str
    location: str | None = None
    start_date: date | None = None
    end_date: date | None = None
    prize_pool: str | None = None
    status: str = "upcoming"
    description: str | None = None
    image_url: str | None = None


class TournamentCreate(TournamentBase):
    pass


class TournamentResponse(TournamentBase):
    id: int

    model_config = ConfigDict(from_attributes=True)