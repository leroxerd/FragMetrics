from sqlalchemy.orm import Session

from backend.app.models.tournament import Tournament
from backend.app.schemas.tournament import TournamentCreate


def get_tournaments(db: Session):
    return db.query(Tournament).all()


def get_tournament(db: Session, tournament_id: int):
    return db.query(Tournament).filter(
        Tournament.id == tournament_id
    ).first()


def create_tournament(db: Session, tournament_data: TournamentCreate):
    existing_tournament = db.query(Tournament).filter(
        Tournament.name == tournament_data.name
    ).first()

    if existing_tournament is not None:
        return None

    new_tournament = Tournament(**tournament_data.model_dump())

    db.add(new_tournament)
    db.commit()
    db.refresh(new_tournament)

    return new_tournament


def update_tournament(
    db: Session,
    tournament_id: int,
    tournament_data: TournamentCreate
):
    tournament = get_tournament(db, tournament_id)

    if tournament is None:
        return None

    update_data = tournament_data.model_dump()

    for field, value in update_data.items():
        setattr(tournament, field, value)

    db.commit()
    db.refresh(tournament)

    return tournament


def delete_tournament(db: Session, tournament_id: int):
    tournament = get_tournament(db, tournament_id)

    if tournament is None:
        return None

    db.delete(tournament)
    db.commit()

    return tournament