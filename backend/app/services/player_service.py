from sqlalchemy.orm import Session

from backend.app.repositories import player_repository
from backend.app.schemas.player import PlayerCreate


def get_all_players(
    db: Session,
    nickname: str | None = None,
    country: str | None = None,
    team: str | None = None
):
    return player_repository.get_players(
        db,
        nickname=nickname,
        country=country,
        team=team
    )


def get_player_by_id(db: Session, player_id: int):
    return player_repository.get_player(db, player_id)


def register_player(db: Session, player_data: PlayerCreate):
    return player_repository.create_player(db, player_data)


def remove_player(db: Session, player_id: int):
    return player_repository.delete_player(db, player_id)

def update_player_info(db: Session, player_id: int, player_data: PlayerCreate):
    return player_repository.update_player(db, player_id, player_data)