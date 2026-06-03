from typing import TypeVar, Generic, List
from pydantic import BaseModel

T = TypeVar("T")


class PaginationResponse(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int
    has_next: bool
    has_previous: bool


class PaginationParams(BaseModel):
    page: int = 1
    limit: int = 10

    def offset(self) -> int:
        return (self.page - 1) * self.limit


class PaginatedResponse(BaseModel, Generic[T]):
    data: List[T]
    pagination: PaginationResponse
