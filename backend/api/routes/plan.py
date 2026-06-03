from repository.plan import get_all_plans
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from core.database import get_db
from schemas.plan import PlanCreate, PlanResponse
from services.plan import create_plan
from typing import List

router = APIRouter(prefix="/plan", tags=["Plan"])


@router.get("")
def get_plans_route(db: Session = Depends(get_db)) -> List[PlanResponse]:
    return get_all_plans(db)


@router.post("")
def create_plan_route(payload: PlanCreate, db: Session = Depends(get_db)):
    return create_plan(db, payload)
