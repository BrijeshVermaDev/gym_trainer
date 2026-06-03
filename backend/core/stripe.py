from stripe import StripeClient
from core.config import settings


stripe_client = StripeClient(settings.STRIPE_SECRET_KEY)
