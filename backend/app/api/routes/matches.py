
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.app.core.security import require_admin
from backend.app.db.session import get_db
from backend.app.schemas.match import MatchCreate, MatchResponse
from backend.app.services import match_service


router = APIRouter(
    prefix="/matches",
    tags=["Matches"]
)


@router.get("/", response_model=list[MatchResponse])
def read_matches(db: Session = Depends(get_db)):
    return match_service.get_all_matches(db)


@router.get("/{match_id}", response_model=MatchResponse)
def read_match(
    match_id: int,
    db: Session = Depends(get_db)
):
    match = match_service.get_match_by_id(db, match_id)

    if match is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    return match


@router.post(
    "/",
    response_model=MatchResponse,
    status_code=status.HTTP_201_CREATED
)
def create_match(
    match_data: MatchCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    return match_service.register_match(db, match_data)


@router.put("/{match_id}", response_model=MatchResponse)
def update_match(
    match_id: int,
    match_data: MatchCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    match = match_service.update_match_info(
        db,
        match_id,
        match_data
    )

    if match is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    return match


@router.delete(
    "/{match_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_match(
    match_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin)
):
    match = match_service.remove_match(db, match_id)

    if match is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )
