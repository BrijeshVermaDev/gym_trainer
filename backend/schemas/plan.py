from typing import List
import uuid
from pydantic import BaseModel
from enums.plan import PlanCurrency, PlanInterval


class PlanCreate(BaseModel):
    name: str
    plan_name: str
    description: str
    is_most_popular: bool
    price: int
    currency: PlanCurrency
    interval: PlanInterval
    interval_count: int
    features: List[PlanFeature]


class PlanResponse(BaseModel):
    id: uuid.UUID
    name: str
    plan_name: str
    description: str
    is_most_popular: bool
    price: int
    currency: PlanCurrency
    interval: PlanInterval
    interval_count: int
    features: List[PlanFeature]


class PlanFeature(BaseModel):
    label: str
    included: bool
    highlight: bool
