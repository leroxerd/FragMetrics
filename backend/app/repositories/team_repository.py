from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from backend.app.models.team import Team
from backend.app.schemas.team import TeamCreate
from sqlalchemy import or_
from backend.app.models.player import Player
from backend.app.models.match import Match


def get_teams(db: Session):
    return db.query(Team).all()


def get_team(db: Session, team_id: int):
    return db.query(Team).filter(Team.id == team_id).first()


def create_team(db: Session, team_data: TeamCreate):
    existing_team = db.query(Team).filter(
        Team.name == team_data.name
    ).first()

    if existing_team is not None:
        return None

    new_team = Team(**team_data.model_dump())

    db.add(new_team)
    db.commit()
    db.refresh(new_team)

    return new_team


def update_team(db: Session, team_id: int, team_data: TeamCreate):
    team = get_team(db, team_id)

    if team is None:
        return None

    update_data = team_data.model_dump()

    for field, value in update_data.items():
        setattr(team, field, value)

    db.commit()
    db.refresh(team)

    return team


def delete_team(db: Session, team_id: int):
    team = get_team(db, team_id)

    if team is None:
        return None

    linked_player = db.query(Player).filter(
        Player.team_id == team_id
    ).first()

    linked_match = db.query(Match).filter(
        or_(
            Match.team1_id == team_id,
            Match.team2_id == team_id
        )
    ).first()

    if linked_player or linked_match:
        return "team_in_use"

    db.delete(team)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        return "team_in_use"

    return team