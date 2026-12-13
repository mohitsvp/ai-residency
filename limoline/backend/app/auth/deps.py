from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException, Request, status

from ..config import settings
from ..db import db
from .schemas import UserOut
from .security import decode_access_token


def to_user_out(doc: dict) -> UserOut:
    return UserOut(id=str(doc["_id"]), name=doc["name"], email=doc["email"])


async def get_current_user(request: Request) -> UserOut:
    """Validates the token straight from the auth cookie."""
    unauthorized = HTTPException(status.HTTP_401_UNAUTHORIZED, "Not authenticated")
    token = request.cookies.get(settings.cookie_name)
    if not token:
        raise unauthorized
    user_id = decode_access_token(token)
    if not user_id:
        raise unauthorized
    try:
        doc = await db.users.find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        raise unauthorized
    if not doc:
        raise unauthorized
    return to_user_out(doc)
