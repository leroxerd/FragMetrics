
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.security import require_admin
from backend.app.db.session import get_db
from backend.app.schemas.team import TeamCreate, TeamResponse
from backend.app.services import team_service


router = APIRouter(
    prefix="/teams",
    tags=["Teams"]
)


@router.get("/", response_model=list[TeamResponse])
def read_teams(db: Session = Depends(get_db)):
    return team_service.get_all_teams(db)


@router.get("/{team_id}", response_model=TeamResponse)
def read_team(
    team_id: int,
    db: Session = Depends(get_db)
):
    team = team_service.get_team_by_id(db, team_id)

    if team is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )

    return team


@router.post(
    "/",
    response_model=TeamResponse,
    status_code=status.HTTP_201_CREATED
)
def create_team(
    team_data: TeamCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    team = team_service.register_team(db, team_data)

    if team is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Team with this name already exists"
        )

    return team


@router.put("/{team_id}", response_model=TeamResponse)
def update_team(
    team_id: int,
    team_data: TeamCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    team = team_service.update_team_info(db, team_id, team_data)

    if team is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )

    return team


@router.delete(
    "/{team_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_team(
    team_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    team = team_service.remove_team(db, team_id)

    if team == "team_in_use":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete team because it is linked to players or matches"
        )

    if team is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
