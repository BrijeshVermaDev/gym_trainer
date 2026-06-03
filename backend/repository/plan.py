from typing import List
from schemas.plan import PlanResponse
from sqlalchemy.orm import Session
from models import Plan
import uuid


def get_plan_by_id(db: Session, plan_id: uuid.UUID) -> Plan:
    return db.query(Plan).filter(Plan.id == plan_id).first()


def get_plan_by_plan_name(db: Session, name: str) -> Plan:
    return db.query(Plan).filter(Plan.name == name).first()


def get_all_plans(db: Session) -> List[PlanResponse]:
    return db.query(Plan).all()


def insert(db: Session, plan: Plan) -> Plan:
    db.add(plan)
    db.commit()
    db.refresh(plan)
    return plan
