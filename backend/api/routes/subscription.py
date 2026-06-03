import uuid
from repository.subscription import get_active_subscription_by_user_id
from repository.plan import get_plan_by_id
from services import get_current_user_id, get_user_by_id
from schemas.subscription import CancelSubscription, SubscriptionCreate
from fastapi import APIRouter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from services.subscribe import create_billing_portal_session, subscribe
from schemas.subscription import SubscribeResponse
from schemas.user import CurrentUserPlanResponse

router = APIRouter(prefix="/subscription", tags=["Subscription"])


@router.post("/subscribe", response_model=SubscribeResponse)
def subscribe_route(payload: SubscriptionCreate, db: Session = Depends(get_db)):
    user_id = payload.user_id
    plan_id = payload.plan_id
    coupon = payload.coupon

    user = get_user_by_id(db, user_id)
    plan = get_plan_by_id(db, plan_id)

    url = subscribe(user, plan, coupon, db)

    return {"url": url}


@router.post("/cancel")
def cancel_subscription(payload: CancelSubscription, db: Session = Depends(get_db)):
    user_id = payload.user_id
    user = get_user_by_id(db, user_id)

    portal_url = create_billing_portal_session(user.stripe_customer_id)

    return {"url": portal_url}


@router.get("/user-subscription")
def get_user_subscription_route(
    db: Session = Depends(get_db), user_id: str = Depends(get_current_user_id)
) -> CurrentUserPlanResponse:
    subscription = get_active_subscription_by_user_id(db, uuid.UUID(user_id))
    plan = get_plan_by_id(db, subscription.plan_id)
    return CurrentUserPlanResponse(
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
    )
