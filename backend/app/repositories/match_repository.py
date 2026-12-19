from sqlalchemy.orm import Session

from backend.app.models.match import Match
from backend.app.schemas.match import MatchCreate


def get_matches(db: Session):
    return db.query(Match).all()


def get_match(db: Session, match_id: int):
    return db.query(Match).filter(Match.id == match_id).first()


def create_match(db: Session, match_data: MatchCreate):
    new_match = Match(**match_data.model_dump())

    db.add(new_match)
    db.commit()
    db.refresh(new_match)

    return new_match


def update_match(db: Session, match_id: int, match_data: MatchCreate):
    match = get_match(db, match_id)

    if match is None:
        return None

    update_data = match_data.model_dump()

    for field, value in update_data.items():
        setattr(match, field, value)

    db.commit()
    db.refresh(match)

    return match


def delete_match(db: Session, match_id: int):
    match = get_match(db, match_id)

    if match is None:
        return None

    db.delete(match)
    db.commit()

    return match