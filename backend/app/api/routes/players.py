
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.security import require_admin
from backend.app.db.session import get_db
from backend.app.schemas.player import PlayerCreate, PlayerResponse
from backend.app.services import player_service


router = APIRouter(
    prefix="/players",
    tags=["Players"]
)


@router.get("/", response_model=list[PlayerResponse])
def read_players(
    nickname: str | None = None,
    country: str | None = None,
    team: str | None = None,
    db: Session = Depends(get_db)
):
    return player_service.get_all_players(
        db,
        nickname=nickname,
        country=country,
        team=team
    )


@router.get("/{player_id}", response_model=PlayerResponse)
def read_player(
    player_id: int,
    db: Session = Depends(get_db)
):
    player = player_service.get_player_by_id(db, player_id)

    if player is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Player not found"
        )

    return player


@router.post(
    "/",
    response_model=PlayerResponse,
    status_code=status.HTTP_201_CREATED
)
def create_player(
    player_data: PlayerCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    player = player_service.register_player(db, player_data)

    if player == "team_not_found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )

    if player == "nickname_exists":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Player with this nickname already exists"
        )

    return player


@router.delete(
    "/{player_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_player(
    player_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    player = player_service.remove_player(db, player_id)

    if player is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Player not found"
        )


@router.put("/{player_id}", response_model=PlayerResponse)
def update_player(
    player_id: int,
    player_data: PlayerCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    player = player_service.update_player_info(
        db,
        player_id,
        player_data
    )

    if player == "team_not_found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )

    if player is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Player not found"
        )

    return player
