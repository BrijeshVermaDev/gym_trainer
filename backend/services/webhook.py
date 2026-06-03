from typing import Any
from enums.subscription import SubscriptionStatus
from repository.subscription import (
    create_subscription,
    deactivate_all_active_subscriptions_by_user_id,
    get_subscription_by_stripe_id,
    activate_free_plan_for_user_id,
    deactivate_free_plan_for_user_id,
)
from sqlalchemy.orm import Session
from models.subscription import Subscription
from core.stripe import stripe_client
from datetime import datetime, timezone
import uuid
from services.stripe import stripe_construct_event


def stripe_webhook(payload: Any, sig: str, db: Session) -> None:
    event = stripe_construct_event(payload, sig)
    print("ENENT: ", event)
    session = event["data"]["object"]
    event_type = event["type"]
    if event_type == "checkout.session.completed":
        handle_checkout_completed(session, db)
    elif event_type == "customer.subscription.updated":
        handle_subscription_updated(session, db)
    elif event_type == "customer.subscription.deleted":
        handle_subscription_deleted(session, db)


def handle_checkout_completed(session: dict, db: Session):
    user_id = uuid.UUID(session["metadata"]["user_id"])
    plan_id = uuid.UUID(session["metadata"]["plan_id"])
    stripe_subscription_id = session["subscription"]

    discounts = getattr(session, "discounts", [])

    coupon_code = None
    discount_percent = None
    coupon_id = None
    coupon = None

    if discounts:
        coupon_obj = discounts[0].coupon
        coupon_id = getattr(coupon_obj, "id", None)

    if coupon_id:
        coupon = stripe_client.coupons.retrieve(coupon_id)
    if coupon:
        coupon_code = getattr(coupon, "name", coupon_id)
        discount_percent = getattr(coupon, "percent_off", None)

    sub = stripe_client.subscriptions.retrieve(stripe_subscription_id)

    item = sub.items.data[0]

    current_period_start = datetime.fromtimestamp(item.current_period_start)
    current_period_end = datetime.fromtimestamp(item.current_period_end)
    is_trial = sub.status == SubscriptionStatus.TRIALING.value
    trial_start = datetime.fromtimestamp(sub.trial_start) if sub.trial_start else None
    trial_end = datetime.fromtimestamp(sub.trial_end) if sub.trial_end else None
    db_sub = Subscription(
        user_id=user_id,
        plan_id=plan_id,
        stripe_subscription_id=stripe_subscription_id,
        status=sub.status,
        current_period_start=current_period_start,
        current_period_end=current_period_end,
        trial_start=trial_start,
        trial_end=trial_end,
        is_trial=is_trial,
        coupon_code=coupon_code,
        discount_percent=discount_percent,
    )
    deactivate_all_active_subscriptions_by_user_id(db, user_id)
    create_subscription(db, db_sub)


def handle_subscription_updated(sub, db: Session):
    stripe_subscription_id = sub["id"]
    status = sub["status"]
    cancel_at = getattr(sub, "cancel_at", None)
    ended_at = getattr(sub, "ended_at", None)
    existing = get_subscription_by_stripe_id(db, stripe_subscription_id)

    if not existing:
        return

    # CANCEL REQUESTED (but still active until period end)
    if cancel_at:
        existing.status = SubscriptionStatus.CANCELING.value
        existing.cancel_at = datetime.fromtimestamp(cancel_at) if cancel_at else None
        existing.ended_at = datetime.fromtimestamp(ended_at) if ended_at else None
    # FULL CANCELLATION (immediate)
    if status == SubscriptionStatus.CANCELLED.value:
        existing.status = SubscriptionStatus.CANCELLED.value
        existing.cancel_at = datetime.fromtimestamp(cancel_at) if cancel_at else None
        existing.ended_at = datetime.fromtimestamp(ended_at) if ended_at else None
        activate_free_plan_for_user_id(db, existing.user_id)

    # RENEW / CONTINUE SUBSCRIPTION
    if (
        not getattr(sub, "cancel_at", None)
        and status == SubscriptionStatus.ACTIVE.value
    ):
        existing.status = SubscriptionStatus.ACTIVE.value
        existing.cancel_at = datetime.fromtimestamp(cancel_at) if cancel_at else None
        existing.ended_at = datetime.fromtimestamp(ended_at) if ended_at else None
        deactivate_free_plan_for_user_id(db, existing.user_id)

    # UPDATE BILLING PERIOD
    item = sub["items"]["data"][0]
    existing.current_period_start = datetime.fromtimestamp(item["current_period_start"])
    existing.current_period_end = datetime.fromtimestamp(item["current_period_end"])

    db.commit()


def handle_subscription_deleted(sub, db: Session):
    stripe_subscription_id = sub["id"]

    canceled_at = getattr(sub, "canceled_at", None)
    ended_at = getattr(sub, "ended_at", None)

    existing = get_subscription_by_stripe_id(db, stripe_subscription_id)
    activate_free_plan_for_user_id(db, existing.user_id)
    if existing:
        existing.status = SubscriptionStatus.CANCELLED.value
        existing.cancel_at = (
            datetime.fromtimestamp(canceled_at) if canceled_at else None
        )
        existing.ended_at = datetime.fromtimestamp(ended_at) if ended_at else None
        db.commit()
