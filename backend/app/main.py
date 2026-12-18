import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import router
from app.core.config import get_settings
from app.core.exceptions import AppError

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
settings = get_settings()

app = FastAPI(
    title="Career Compass API",
    version="1.0.0",
    description="AI career counselling backend with automatic Groq model fallback.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    # Any localhost / 127.0.0.1 port, so local dev works however the frontend is opened.
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


def _error(status: int, code: str, message: str, retryable: bool, retry_after: int | None = None, **extra):
    headers = {"Retry-After": str(retry_after)} if retry_after else None
    body = {"error": {"code": code, "message": message, "retryable": retryable, "retry_after": retry_after, **extra}}
    return JSONResponse(status_code=status, content=body, headers=headers)


@app.middleware("http")
async def limit_body_size(request: Request, call_next):
    length = request.headers.get("content-length")
    if length and length.isdigit() and int(length) > settings.max_request_bytes:
        return _error(413, "payload_too_large", "That submission is too large. Please shorten your answers.", False)
    return await call_next(request)


@app.exception_handler(AppError)
async def app_error_handler(_: Request, exc: AppError):
    return _error(exc.status_code, exc.code, exc.message, exc.retryable, exc.retry_after)


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError):
    fields = [
        {"field": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"]}
        for e in exc.errors()
    ]
    return _error(
        422, "validation_error",
        "Some required answers are missing or invalid. Please review your assessment.",
        False, fields=fields[:30],
    )


@app.exception_handler(Exception)
async def unhandled_handler(_: Request, exc: Exception):
    logging.getLogger("career_compass").exception("unhandled error")  # server log only
    return _error(500, "internal_error", AppError.message, True)


app.include_router(router)
