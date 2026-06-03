from datetime import datetime, timezone
from typing import List
from repository.plan import get_plan_by_plan_name
from enums.subscription import SubscriptionStatus
from sqlalchemy.orm import Session
from models import Subscription
import uuid

ACTIVE_STATUSES = [
    SubscriptionStatus.ACTIVE.value,
    SubscriptionStatus.CANCELING.value,
    SubscriptionStatus.TRIALING.value,
]


def get_latest_subscription_by_user_id(db: Session, user_id: uuid.UUID) -> Subscription:
    return (
        db.query(Subscription)
        .filter(Subscription.user_id == user_id)
        .order_by(Subscription.created_at.desc())
        .first()
    )


def get_active_subscription_by_user_id(db: Session, user_id: uuid.UUID) -> Subscription:
    return (
        db.query(Subscription)
        .filter(Subscription.user_id == user_id)
        .filter(Subscription.status.in_(ACTIVE_STATUSES))
        .filter(Subscription.ended_at.is_(None))
        .first()
    )


def get_all_active_subscriptions_by_user_id(
    db: Session, user_id: uuid.UUID
) -> List[Subscription]:
    return (
        db.query(Subscription)
        .filter(Subscription.user_id == user_id)
        .filter(Subscription.status.in_(ACTIVE_STATUSES))
        .all()
    )


def deactivate_all_active_subscriptions_by_user_id(db: Session, user_id: uuid.UUID):
    subscriptions = get_all_active_subscriptions_by_user_id(db, user_id)
    for subscription in subscriptions:
        subscription.status = SubscriptionStatus.INACTIVE.value
        subscription.ended_at = datetime.now(timezone.utc)
    db.commit()


def activate_free_plan_for_user_id(db: Session, user_id: uuid.UUID):
    subscription = get_free_plan_subscription_by_user_id(db, user_id)
    subscription.status = SubscriptionStatus.ACTIVE.value
    subscription.ended_at = None
    db.commit()


def deactivate_free_plan_for_user_id(db: Session, user_id: uuid.UUID):
    subscription = get_free_plan_subscription_by_user_id(db, user_id)
    subscription.status = SubscriptionStatus.INACTIVE.value
    subscription.ended_at = datetime.now(timezone.utc)
    db.commit()


def get_free_plan_subscription_by_user_id(
    db: Session, user_id: uuid.UUID
) -> Subscription:
    plan = get_plan_by_plan_name(db, "free")
    return get_subscription_by_user_id_and_plan_id(db, user_id, plan.id)


def get_subscription_by_user_id_and_plan_id(
    db: Session, user_id: uuid.UUID, plan_id: uuid.UUID
) -> Subscription:
    return (
        db.query(Subscription)
        .filter(Subscription.user_id == user_id)
        .filter(Subscription.plan_id == plan_id)
        .first()
    )


def get_subscription_by_id(db: Session, id: uuid.UUID) -> Subscription:
    return db.query(Subscription).filter(Subscription.id == id).first()


def get_subscription_by_stripe_id(db: Session, stripe_id: str) -> Subscription:
    return (
        db.query(Subscription)
        .filter(Subscription.stripe_subscription_id == stripe_id)
        .first()
    )


def get_all_subscriptions(db: Session) -> List[Subscription]:
    return db.query(Subscription).all()


def create_subscription(db: Session, subscription: Subscription) -> Subscription:
    db.add(subscription)
    db.commit()
    db.refresh(subscription)
    return subscription
