from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MatchBase(BaseModel):
    team1_id: int
    team2_id: int
    tournament_id: int | None = None
    team1_score: int = 0
    team2_score: int = 0
    match_date: datetime | None = None
    status: str = "scheduled"


class MatchCreate(MatchBase):
    pass


class MatchResponse(MatchBase):
    id: int

    model_config = ConfigDict(from_attributes=True)