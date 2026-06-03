# core/exceptions.py

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.exceptions import HTTPException


def format_error(err):
    field = ".".join(str(loc) for loc in err["loc"] if loc != "body")

    if err["type"] == "string_too_short":
        message = f"{field} is too short"
    elif err["type"] == "missing":
        message = f"{field} is required"
    elif err["type"] == "list_type":
        message = f"{field} must be a list"
    elif err["type"] == "string_type":
        message = f"{field} must be a string"
    elif err["type"] == "float_parsing":
        message = f"{field} must contain valid numbers"
    else:
        message = err["msg"].replace("Value error, ", "")

    return {"field": field, "message": message}


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = [format_error(err) for err in exc.errors()]
    message = "Validation failed"
    return JSONResponse(
        status_code=400,
        content={"success": False, "message": message, "errors": errors},
    )


async def http_exception_handler(request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": exc.detail, "errors": []},
    )
