from pydantic import BaseModel


class StripeCustomerParams(BaseModel):
    name: str
    email: str


class StripeCustomerResponse(BaseModel):
    id: str
    object: str
    name: str
    email: str
    balance: int
    created: int
