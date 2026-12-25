
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.security import require_admin
from backend.app.db.session import get_db
from backend.app.schemas.tournament import TournamentCreate, TournamentResponse
from backend.app.services import tournament_service


router = APIRouter(
    prefix="/tournaments",
    tags=["Tournaments"]
)


@router.get("/", response_model=list[TournamentResponse])
def read_tournaments(db: Session = Depends(get_db)):
    return tournament_service.get_all_tournaments(db)


@router.get("/{tournament_id}", response_model=TournamentResponse)
def read_tournament(
    tournament_id: int,
    db: Session = Depends(get_db)
):
    tournament = tournament_service.get_tournament_by_id(db, tournament_id)

    if tournament is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tournament not found"
        )

    return tournament


@router.post(
    "/",
    response_model=TournamentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_tournament(
    tournament_data: TournamentCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    tournament = tournament_service.register_tournament(db, tournament_data)

    if tournament is None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Tournament with this name already exists"
        )

    return tournament


@router.put("/{tournament_id}", response_model=TournamentResponse)
def update_tournament(
    tournament_id: int,
    tournament_data: TournamentCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    tournament = tournament_service.update_tournament_info(
        db,
        tournament_id,
        tournament_data
    )

    if tournament is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tournament not found"
        )

    return tournament


@router.delete(
    "/{tournament_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_tournament(
    tournament_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    tournament = tournament_service.remove_tournament(db, tournament_id)

    if tournament is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tournament not found"
        )
