from enums.auth import AuthProvider
from models import AuthCredential
from model.face_recognition import predict_face
from fastapi import HTTPException, Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from schemas.auth import AuthRequest, AuthResponse, RefreshTokenRequest
from utils.jwt import create_access_token, create_refresh_token, verify_token
from services.user import (
    create_user,
    get_all_users,
    authenticate_user,
)
from schemas import UserCreate
from repository import insert_auth_credential, select_by_username

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def register_user(db: Session, payload: UserCreate) -> AuthResponse:
    user = None
    try:
        user = create_user(db, payload)
        auth_credential = AuthCredential(
            user_id=user.user_id,
            provider=AuthProvider.LOCAL,
            provider_user_id=user.username,
        )
        insert_auth_credential(db, auth_credential)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    if user:
        return generate_tokens(str(user.user_id))
    else:
        raise HTTPException(status_code=401, detail="Failed to register user")


def login_user(db: Session, payload: AuthRequest) -> AuthResponse:
    user = authenticate_user(db, payload)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return generate_tokens(str(user.user_id))


def authenticate_by_face_recognition(
    db: Session, username: str, image: bytes
) -> AuthResponse | None:
    users = get_all_users(db)
    user = select_by_username(db, username)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username")

    predicted_users = predict_face(users, image)
    if len(predicted_users) == 0:
        raise HTTPException(status_code=400, detail="No faces found in the image")

    if len(predicted_users) > 1:
        raise HTTPException(status_code=400, detail="Multiple faces found in the image")

    predicted_user = predicted_users[0]
    if not predicted_user.user:
        raise HTTPException(status_code=400, detail="No faces found in the image")
    predicted_user_id = predicted_user.user.user_id

    if predicted_user_id != user.user_id:
        raise HTTPException(status_code=401, detail="Invalid face recognition")

    return generate_tokens(str(predicted_user_id))


def refresh_token(payload: RefreshTokenRequest) -> AuthResponse:
    decoded_payload = verify_token(payload.refresh_token)
    if not decoded_payload:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

    if not decoded_payload.get("sub") or decoded_payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Access token cannot be refreshed")

    return generate_tokens(str(decoded_payload.get("sub")))


def get_current_user_id(
    token: str = Depends(oauth2_scheme),
) -> str | None:
    payload = verify_token(token)
    print(payload, "payload")
    print(payload.get("sub"), "payload.get(" ")")

    if not payload or not payload.get("sub"):
        raise HTTPException(status_code=401, detail="Invalid token")
    return payload.get("sub")


def generate_tokens(user_id: str) -> AuthResponse:
    return AuthResponse(
        access_token=create_access_token(user_id),
        refresh_token=create_refresh_token(user_id),
        token_type="Bearer",
    )
