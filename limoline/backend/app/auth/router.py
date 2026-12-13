from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pymongo.errors import DuplicateKeyError

from ..config import settings
from ..db import db
from .deps import get_current_user, to_user_out
from .schemas import LoginIn, SignupIn, UserOut
from .security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

_COOKIE_ATTRS = dict(
    path="/",
    httponly=True,
    secure=settings.cookie_secure,
    samesite=settings.cookie_samesite,
)


def _set_auth_cookie(response: Response, user_id: str) -> None:
    response.set_cookie(
        settings.cookie_name,
        create_access_token(user_id),
        max_age=settings.jwt_expire_minutes * 60,
        **_COOKIE_ATTRS,
    )


def _clear_auth_cookie(response: Response) -> None:
    # Attributes must match the ones used when setting, or browsers keep the cookie.
    response.delete_cookie(settings.cookie_name, **_COOKIE_ATTRS)


@router.post("/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
async def signup(body: SignupIn, response: Response):
    doc = {
        "name": body.name,
        "email": body.email,
        "password_hash": hash_password(body.password),
        "created_at": datetime.now(timezone.utc),
    }
    try:
        result = await db.users.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    doc["_id"] = result.inserted_id
    _set_auth_cookie(response, str(result.inserted_id))
    return to_user_out(doc)


@router.post("/login", response_model=UserOut)
async def login(body: LoginIn, response: Response):
    doc = await db.users.find_one({"email": body.email})
    ok = verify_password(body.password, doc["password_hash"] if doc else None)
    if not doc or not ok:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    _set_auth_cookie(response, str(doc["_id"]))
    return to_user_out(doc)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response):
    _clear_auth_cookie(response)


@router.get("/me", response_model=UserOut)
async def me(user: UserOut = Depends(get_current_user)):
    return user
