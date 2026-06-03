from fastapi import APIRouter, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session
from core.database import get_db
from schemas import AuthRequest, AuthResponse, RefreshTokenRequest
from services import (
    authenticate_by_face_recognition,
    login_user,
    refresh_token,
)
from services import register_user
from schemas import UserCreate

router = APIRouter(prefix="/auth", tags=["Auth"])


@router.post("/register", response_model=AuthResponse)
async def register_route(
    face_embedding: UploadFile = File(...),
    username: str = Form(...),
    password: str = Form(...),
    name: str = Form(...),
    db: Session = Depends(get_db),
):
    face_embedding_bytes = await face_embedding.read()
    user = UserCreate(
        face_embedding=face_embedding_bytes,
        username=username,
        password=password,
        name=name,
    )
    return register_user(db, user)


@router.post("/login", response_model=AuthResponse)
def login(payload: AuthRequest, db: Session = Depends(get_db)):
    return login_user(db, payload)


@router.post("/refresh-token", response_model=AuthResponse)
def refresh_token_route(payload: RefreshTokenRequest):
    return refresh_token(payload)


@router.post("/login-by-face-recognition", response_model=AuthResponse | None)
async def login_by_face_recognition(
    username: str = Form(...),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    contents = await image.read()
    return authenticate_by_face_recognition(db, username, contents)
