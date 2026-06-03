from enum import Enum


class PlanInterval(str, Enum):
    DAY = "day"
    WEEK = "week"
    MONTH = "month"
    YEAR = "year"


class PlanCurrency(str, Enum):
    USD = "usd"
