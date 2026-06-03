import uuid
from sqlalchemy import Column, String, Integer, JSON, Boolean
from sqlalchemy.types import DateTime
from sqlalchemy.dialects.postgresql import UUID
from core.database import Base
from datetime import datetime
from enums.plan import PlanInterval
from enums.plan import PlanCurrency
from sqlalchemy import Enum as SqlEnum


class Plan(Base):
    __tablename__ = "plans"

    id = Column("id", UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column("name", String(255), unique=True)
    plan_name = Column("plan_name", String(255), nullable=False)
    description = Column("description", String(255), nullable=False)
    is_most_popular = Column("is_most_popular", Boolean, nullable=False, default=False)
    price = Column("price", Integer, nullable=False)
    currency = Column("currency", SqlEnum(PlanCurrency), nullable=False)
    interval = Column("interval", SqlEnum(PlanInterval), nullable=False)
    interval_count = Column("interval_count", Integer, nullable=False)
    stripe_price_id = Column("stripe_price_id", String(255), nullable=True)
    features = Column("features", JSON, nullable=False)
    created_at = Column("created_at", DateTime, nullable=False, default=datetime.now)
    updated_at = Column("updated_at", DateTime, nullable=False, default=datetime.now)
    deleted_at = Column("deleted_at", DateTime, nullable=True)
