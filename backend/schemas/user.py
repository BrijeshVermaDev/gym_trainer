from pydantic import BaseModel, Field
import uuid
from enums.plan import PlanCurrency
from enums.user import UserRole
from enums.subscription import SubscriptionStatus
from datetime import datetime


class UserCreate(BaseModel):
    name: str = Field(
        ..., min_length=1, max_length=255, description="The name of the user"
    )
    username: str = Field(
        ..., min_length=1, max_length=255, description="The username of the user"
    )
    password: str = Field(
        ..., min_length=1, max_length=255, description="The password of the user"
    )
    face_embedding: bytes = Field(..., description="The face embedding of the user")


class UserResponse(BaseModel):
    user_id: uuid.UUID
    name: str
    username: str
    stripe_customer_id: str
    role: UserRole
    is_active: bool
    is_verified: bool


class CurrentUserPlanResponse(BaseModel):
    plan_id: uuid.UUID | None
    name: str | None
    plan_name: str | None
    plan_price: int | None
    plan_currency: PlanCurrency | None
    subscription_status: SubscriptionStatus | None
    subscription_expiry_date: str | None


class CurrentUserResponse(UserResponse):
    plan: CurrentUserPlanResponse | None
