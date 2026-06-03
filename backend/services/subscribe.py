import uuid
from datetime import datetime, timedelta, timezone
from schemas import UserResponse
from models import Subscription, Plan
from sqlalchemy.orm import Session
from enums.subscription import SubscriptionStatus
from services.stripe import (
    create_checkout_session,
    create_stripe_billing_portal_session,
)
from repository.subscription import (
    create_subscription,
    get_active_subscription_by_user_id,
)


def subscribe(user: UserResponse, plan: Plan, coupon: str, db: Session) -> str:

    user_id = user.user_id
    stripe_customer_id = user.stripe_customer_id

    existing_sub = get_active_subscription_by_user_id(db, user_id)

    url = create_checkout_session(
        str(user_id), stripe_customer_id, plan, existing_sub, coupon
    )

    return url


def subscribe_to_free_plan(user_id: uuid.UUID, plan_id: uuid.UUID, db: Session) -> None:
    now = datetime.now(timezone.utc)
    far_future = now + timedelta(days=7)
    subscription = Subscription(
        user_id=user_id,
        plan_id=plan_id,
        status=SubscriptionStatus.ACTIVE.value,
        current_period_start=now,
        current_period_end=None,
        trial_start=now,
        trial_end=far_future,
        is_trial=True,
        stripe_subscription_id=None,
    )
    create_subscription(db, subscription)


def create_billing_portal_session(stripe_customer_id: str) -> str:
    return create_stripe_billing_portal_session(stripe_customer_id)
