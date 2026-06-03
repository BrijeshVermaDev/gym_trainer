from services.stripe import create_stripe_price
from sqlalchemy.orm import Session
from schemas.plan import PlanCreate
from models.plan import Plan
from repository.plan import insert


def create_plan(db: Session, payload: PlanCreate) -> None:
    stripe_price_id = create_stripe_price(payload)
    features = [f.model_dump() for f in payload.features]
    plan = Plan(
        name=payload.name,
        plan_name=payload.plan_name,
        description=payload.description,
        is_most_popular=payload.is_most_popular,
        price=payload.price,
        currency=payload.currency,
        interval=payload.interval,
        interval_count=payload.interval_count,
        features=features,
        stripe_price_id=stripe_price_id,
    )
    insert(db, plan)
