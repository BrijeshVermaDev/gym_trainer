from schemas.plan import PlanCreate
from core.stripe import stripe_client
from schemas.stripe import StripeCustomerResponse, StripeCustomerParams
from models import Plan, Subscription
from datetime import datetime, timezone
from core.config import settings
import stripe


def create_stripe_customer(params: StripeCustomerParams) -> StripeCustomerResponse:
    customer = stripe_client.customers.create(
        {
            "name": params.name,
            "email": params.email,
        }
    )
    return StripeCustomerResponse(
        id=customer.id,
        object=customer.object,
        name=customer.name,
        email=customer.email,
        balance=customer.balance,
        created=customer.created,
    )


def create_stripe_price(payload: PlanCreate) -> str:
    price = stripe_client.prices.create(
        {
            "unit_amount": payload.price * 100,
            "currency": payload.currency.value,
            "recurring": {
                "interval": payload.interval.value,
                "interval_count": payload.interval_count,
            },
            "product_data": {"name": payload.name},
        }
    )
    return price.id


def stripe_construct_event(payload: bytes, sig_header: str):
    try:
        return stripe_client.construct_event(
            payload, sig_header, settings.STRIPE_WEBHOOK_SECRET
        )
    except stripe.error.SignatureVerificationError as e:
        print("⚠️  Webhook signature verification failed." + str(e))
        return None


def create_checkout_session(
    user_id: str,
    stripe_customer_id: str,
    plan: Plan,
    existing_sub: Subscription | None = None,
    coupon: str | None = None,
):
    subscription_data = {}

    if existing_sub and existing_sub.is_trial and existing_sub.trial_end:
        if existing_sub.trial_end.replace(tzinfo=timezone.utc) > datetime.now(
            timezone.utc
        ):
            subscription_data["trial_end"] = int(existing_sub.trial_end.timestamp())
    if coupon:
        try:
            coupon_data = stripe_client.coupons.retrieve(coupon)
            if not coupon_data or not getattr(coupon_data, "id", None):
                coupon = None
        except Exception:
            coupon = None

    session = stripe_client.checkout.sessions.create(
        {
            "customer": stripe_customer_id,
            "mode": "subscription",
            "line_items": [{"price": plan.stripe_price_id, "quantity": 1}],
            "subscription_data": subscription_data,
            "discounts": [{"coupon": coupon}] if coupon else [],
            "success_url": "http://localhost:3000/subscription",
            "cancel_url": "http://localhost:3000/cancel",
            "metadata": {"user_id": user_id, "plan_id": str(plan.id)},
        }
    )

    return session.url


def create_stripe_billing_portal_session(stripe_customer_id: str) -> str:
    session = stripe_client.billing_portal.sessions.create(
        {
            "customer": stripe_customer_id,
            "return_url": "http://localhost:3000/subscription",
        }
    )

    return session.url
