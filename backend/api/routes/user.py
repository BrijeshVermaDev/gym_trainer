from schemas.user import CurrentUserResponse
from services.user import get_current_user
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from services import get_current_user_id

router = APIRouter(prefix="/user", tags=["User"])


@router.get("/current", response_model=CurrentUserResponse)
async def get_current_user_route(
    db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)
):
    return get_current_user(db, user_id)
