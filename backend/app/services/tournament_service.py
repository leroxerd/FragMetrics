from sqlalchemy.orm import Session

from backend.app.repositories import tournament_repository
from backend.app.schemas.tournament import TournamentCreate


def get_all_tournaments(db: Session):
    return tournament_repository.get_tournaments(db)


def get_tournament_by_id(db: Session, tournament_id: int):
    return tournament_repository.get_tournament(db, tournament_id)


def register_tournament(db: Session, tournament_data: TournamentCreate):
    return tournament_repository.create_tournament(db, tournament_data)


def update_tournament_info(
    db: Session,
    tournament_id: int,
    tournament_data: TournamentCreate
):
    return tournament_repository.update_tournament(
        db, tournament_id, tournament_data
    )


def remove_tournament(db: Session, tournament_id: int):
    return tournament_repository.delete_tournament(db, tournament_id)