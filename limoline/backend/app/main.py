from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from .account.router import router as account_router
from .auth.router import router as auth_router
from .cart.router import router as cart_router
from .orders.router import router as orders_router
from .config import settings
from .products.router import router as products_router
from .db import client, db


@asynccontextmanager
async def lifespan(_: FastAPI):
    try:
        await db.users.create_index("email", unique=True)
    except Exception as exc:  # DB down at boot shouldn't kill the process; /health reports it
        print(f"[startup] could not ensure indexes: {exc}")
    yield
    client.close()


app = FastAPI(title="Loomline API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



@app.exception_handler(RequestValidationError)
async def validation_error_handler(_: Request, exc: RequestValidationError):
    """Return field -> message only. FastAPI's default echoes the submitted input (e.g. passwords)."""
    errors: dict[str, str] = {}
    for err in exc.errors():
        field = str(err["loc"][-1]) if err["loc"] else "body"
        msg = err["msg"].removeprefix("Value error, ")
        errors.setdefault(field, msg)
    return JSONResponse(
        status_code=422,
        content={"detail": next(iter(errors.values()), "Invalid request"), "errors": errors},
    )


app.include_router(auth_router)
app.include_router(products_router)
app.include_router(cart_router)
app.include_router(account_router)
app.include_router(orders_router)


@app.get("/")
async def root():
    return {"name": "Loomline API"}


@app.get("/health")
async def health():
    try:
        await db.command("ping")
        return {"status": "ok", "db": "connected"}
    except Exception:
        return {"status": "degraded", "db": "unreachable"}
