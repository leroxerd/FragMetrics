from sqlalchemy.orm import Session

from backend.app.repositories import user_repository
from backend.app.schemas.user import UserCreate


def get_all_users(db: Session):
    return user_repository.get_users(db)


def get_user_by_id(db: Session, user_id: int):
    return user_repository.get_user(db, user_id)


def register_user(db: Session, user_data: UserCreate):
    return user_repository.create_user(db, user_data)


def update_user_info(db: Session, user_id: int, user_data: UserCreate):
    return user_repository.update_user(db, user_id, user_data)


def remove_user(db: Session, user_id: int):
    return user_repository.delete_user(db, user_id)