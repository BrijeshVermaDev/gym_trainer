import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Integer,
    ForeignKey,
    Boolean,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.types import DateTime
from core.database import Base
from sqlalchemy import Enum as SqlEnum


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column("id", UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    user_id = Column("user_id", UUID(as_uuid=True), ForeignKey("users.user_id"))
    plan_id = Column("plan_id", UUID(as_uuid=True), ForeignKey("plans.id"))

    stripe_subscription_id = Column(
        "stripe_subscription_id", String(255), nullable=True
    )

    status = Column("status", String(255), nullable=False)

    current_period_start = Column("current_period_start", DateTime)
    current_period_end = Column("current_period_end", DateTime)
    cancel_at = Column("cancel_at", DateTime, nullable=True)
    ended_at = Column("ended_at", DateTime, nullable=True)
    trial_start = Column("trial_start", DateTime, nullable=True)
    trial_end = Column("trial_end", DateTime, nullable=True)
    is_trial = Column("is_trial", Boolean, default=False)

    coupon_code = Column("coupon_code", String(255), nullable=True)
    discount_percent = Column("discount_percent", Integer, nullable=True)
    created_at = Column("created_at", DateTime, nullable=False, default=datetime.now)
    updated_at = Column("updated_at", DateTime, nullable=False, default=datetime.now)
    deleted_at = Column("deleted_at", DateTime, nullable=True)
