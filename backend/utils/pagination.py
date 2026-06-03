from typing import List, TypeVar
from schemas import PaginatedResponse, PaginationResponse

T = TypeVar("T")


def build_pagination_response(
    data: List[T],
    total: int,
    page: int,
    limit: int,
) -> PaginatedResponse[T]:
    total_pages = (total + limit - 1) // limit

    return PaginatedResponse(
        data=data,
        pagination=PaginationResponse(
            page=page,
            limit=limit,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_previous=page > 1,
        ),
    )


def default_pagination_response(
    page: int, limit: int, total_pages: int
) -> PaginatedResponse[T]:
    return PaginatedResponse(
        data=[],
        pagination=PaginationResponse(
            page=page,
            limit=limit,
            total=0,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_previous=page > 1,
        ),
    )
