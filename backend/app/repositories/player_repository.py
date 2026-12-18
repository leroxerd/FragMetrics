from sqlalchemy.orm import Session

from backend.app.models.player import Player
from backend.app.schemas.player import PlayerCreate


def get_players(
    db: Session,
    nickname: str | None = None,
    country: str | None = None,
    team: str | None = None
):
    query = db.query(Player)

    if nickname:
        query = query.filter(Player.nickname.ilike(f"%{nickname}%"))

    if country:
        query = query.filter(Player.country.ilike(f"%{country}%"))

    if team:
        query = query.filter(Player.team.ilike(f"%{team}%"))

    return query.all()


def get_player(db: Session, player_id: int):
    return db.query(Player).filter(Player.id == player_id).first()


def create_player(db: Session, player_data: PlayerCreate):
    existing_player = db.query(Player).filter(
        Player.nickname == player_data.nickname
    ).first()

    if existing_player is not None:
        return None

    new_player = Player(**player_data.model_dump())

    db.add(new_player)
    db.commit()
    db.refresh(new_player)

    return new_player


def delete_player(db: Session, player_id: int):
    player = get_player(db, player_id)

    if player is None:
        return None

    db.delete(player)
    db.commit()

    return player

def update_player(db: Session, player_id: int, player_data: PlayerCreate):
    player = get_player(db, player_id)

    if player is None:
        return None

    update_data = player_data.model_dump()

    for field, value in update_data.items():
        setattr(player, field, value)

    db.commit()
    db.refresh(player)

    return player