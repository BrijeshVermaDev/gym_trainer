from sqlalchemy.orm import Session
from models import User
import uuid


def insert(db: Session, payload: User) -> User:
    user = User(
        stripe_customer_id=payload.stripe_customer_id,
        name=payload.name,
        face_embedding=payload.face_embedding.squeeze().reshape(-1).tolist(),
        username=payload.username,
        password_hash=payload.password_hash,
        role=payload.role,
        is_active=payload.is_active,
        is_verified=payload.is_verified,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def select_all(db: Session) -> list[User]:
    return db.query(User).all()


def select_by_id(db: Session, user_id: uuid.UUID) -> User:
    return db.query(User).filter(User.user_id == user_id).first()


def select_by_username(db: Session, username: str) -> User:
    return db.query(User).filter(User.username == username).first()
