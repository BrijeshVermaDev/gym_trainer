from services.webhook import stripe_webhook
from fastapi import APIRouter, Request, Depends
from core.database import get_db
from sqlalchemy.orm import Session


router = APIRouter()


@router.post("/webhook/stripe")
async def stripe_webhook_route(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig = request.headers.get("stripe-signature")
    stripe_webhook(payload, sig, db)
    return {"status": "success"}
