from schemas.user import CurrentUserPlanResponse, CurrentUserResponse
from repository.subscription import (
    get_active_subscription_by_user_id,
)
from repository.plan import get_plan_by_id, get_plan_by_plan_name
from services import subscribe
from schemas.stripe import StripeCustomerParams
from services.stripe import create_stripe_customer
from enums.user import UserRole
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import User
from model.face_recognition import face_image_to_embedding
from schemas import AuthRequest, UserCreate, UserResponse
from repository import (
    insert_user,
    select_all,
    select_by_id,
    select_by_username,
)
from utils.hash import hash_password
from utils import verify_password
import uuid


def create_user(db: Session, payload: UserCreate) -> UserResponse:
    if select_by_username(db, payload.username):
        raise HTTPException(
            status_code=409,
            detail="Username already exists",
        )
    stripe_customer = create_stripe_customer(
        StripeCustomerParams(name=payload.name, email=payload.username)
    )
    password = hash_password(payload.password)
    face_embedding = face_image_to_embedding(payload.face_embedding)
    user = User(
        stripe_customer_id=stripe_customer.id,
        name=payload.name,
        face_embedding=face_embedding,
        username=payload.username,
        password_hash=password,
        role=UserRole.USER,
        is_active=True,
        is_verified=False,
    )
    plan = get_plan_by_plan_name(db, "free")
    created_user = insert_user(db, user)
    subscribe.subscribe_to_free_plan(created_user.user_id, plan.id, db)
    return created_user


def get_all_users(db: Session):
    return select_all(db)


def get_user_by_id(db: Session, user_id: uuid.UUID) -> UserResponse:
    user = select_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )
    return user


def get_current_user(db: Session, user_id: uuid.UUID) -> CurrentUserResponse:
    user = select_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )
    subscription = get_active_subscription_by_user_id(db, user_id)
    plan = get_plan_by_id(db, subscription.plan_id)
    return CurrentUserResponse(
        user_id=user.user_id,
        name=user.name,
        username=user.username,
        stripe_customer_id=user.stripe_customer_id,
        role=user.role,
        is_active=user.is_active,
        is_verified=user.is_verified,
        plan=CurrentUserPlanResponse(
            plan_id=subscription.plan_id,
            name=plan.name,
            plan_name=plan.plan_name,
            plan_price=plan.price,
            plan_currency=plan.currency,
            subscription_status=subscription.status,
            subscription_expiry_date=(
                str(subscription.current_period_end)
                if subscription.current_period_end
                else None
            ),
        ),
    )


def authenticate_user(db: Session, payload: AuthRequest) -> User:
    user = select_by_username(db, payload.username)

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return user
