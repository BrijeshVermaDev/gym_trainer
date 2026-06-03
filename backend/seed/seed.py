from models.plan import Plan
from enums.plan import PlanInterval, PlanCurrency


def seed_plans(db):
    # FREE PLAN
    free = db.query(Plan).filter_by(name="free").first()
    if not free:
        db.add(
            Plan(
                name="free",
                plan_name="Free",
                description="Free plan for users",
                is_most_popular=False,
                price=0,
                currency=PlanCurrency.USD,
                interval=PlanInterval.MONTH,
                interval_count=1,
                stripe_price_id=None,
                features=[
                    {"label": "Dashboard access", "included": True, "highlight": False},
                    {
                        "label": "Basic workout tracking",
                        "included": True,
                        "highlight": False,
                    },
                    {
                        "label": "Up to 5 sessions / month",
                        "included": True,
                        "highlight": False,
                    },
                    {
                        "label": "Community support",
                        "included": True,
                        "highlight": False,
                    },
                    {
                        "label": "AI Trainer with pose detection",
                        "included": False,
                        "highlight": False,
                    },
                    {
                        "label": "Rep counting & form analysis",
                        "included": False,
                        "highlight": False,
                    },
                    {
                        "label": "Real-time posture feedback",
                        "included": False,
                        "highlight": False,
                    },
                    {"label": "Voice assistant", "included": False, "highlight": False},
                    {"label": "AI chat support", "included": False, "highlight": False},
                    {
                        "label": "Priority support",
                        "included": False,
                        "highlight": False,
                    },
                ],
            )
        )

    db.commit()
    print("✅ Plans seeded with UI features")
