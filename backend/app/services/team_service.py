from sqlalchemy.orm import Session

from backend.app.repositories import team_repository
from backend.app.schemas.team import TeamCreate


def get_all_teams(db: Session):
    return team_repository.get_teams(db)


def get_team_by_id(db: Session, team_id: int):
    return team_repository.get_team(db, team_id)


def register_team(db: Session, team_data: TeamCreate):
    return team_repository.create_team(db, team_data)


def update_team_info(db: Session, team_id: int, team_data: TeamCreate):
    return team_repository.update_team(db, team_id, team_data)


def remove_team(db: Session, team_id: int):
    return team_repository.delete_team(db, team_id)