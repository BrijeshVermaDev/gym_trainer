from enums.auth import AuthProvider
from sqlalchemy.orm import Session
from models import AuthCredential
import uuid


def insert(db: Session, payload: AuthCredential) -> AuthCredential:
    auth_credential = AuthCredential(
        user_id=payload.user_id,
        provider=payload.provider,
        provider_user_id=payload.provider_user_id,
    )
    db.add(auth_credential)
    db.commit()
    db.refresh(auth_credential)
    return auth_credential


def select_by_user_id_and_provider(
    db: Session, user_id: uuid.UUID, provider: AuthProvider
) -> AuthCredential:
    return (
        db.query(AuthCredential)
        .filter(AuthCredential.user_id == user_id, AuthCredential.provider == provider)
        .first()
    )
