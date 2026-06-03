import uuid
from pydantic import BaseModel


class CancelSubscription(BaseModel):
    user_id: uuid.UUID


class SubscriptionCreate(BaseModel):
    user_id: uuid.UUID
    plan_id: uuid.UUID
    coupon: str


class SubscribeResponse(BaseModel):
    url: str
