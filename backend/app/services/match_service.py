from sqlalchemy.orm import Session

from backend.app.repositories import match_repository
from backend.app.schemas.match import MatchCreate


def get_all_matches(db: Session):
    return match_repository.get_matches(db)


def get_match_by_id(db: Session, match_id: int):
    return match_repository.get_match(db, match_id)


def register_match(db: Session, match_data: MatchCreate):
    return match_repository.create_match(db, match_data)


def update_match_info(
    db: Session,
    match_id: int,
    match_data: MatchCreate
):
    return match_repository.update_match(db, match_id, match_data)


def remove_match(db: Session, match_id: int):
    return match_repository.delete_match(db, match_id)