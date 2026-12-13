import re

from bson import ObjectId
from fastapi import APIRouter, Depends
from pydantic import BaseModel, field_validator

from ..auth.deps import get_current_user
from ..auth.schemas import UserOut
from ..db import db

router = APIRouter(prefix="/account", tags=["account"])


class AddressIn(BaseModel):
    full_name: str
    phone: str
    line1: str
    line2: str = ""
    city: str
    state: str
    pincode: str

    @field_validator("full_name", "line1", "line2", "city", "state")
    @classmethod
    def _strip(cls, v: str, info):
        v = " ".join(v.split())
        limits = {"full_name": (2, 80), "line1": (5, 120), "line2": (0, 120), "city": (2, 60), "state": (2, 60)}
        lo, hi = limits[info.field_name]
        if not lo <= len(v) <= hi:
            label = {"full_name": "Name", "line1": "Address", "line2": "Address line 2", "city": "City", "state": "State"}[info.field_name]
            raise ValueError(f"{label} must be {lo}-{hi} characters" if lo else f"{label} is too long")
        return v

    @field_validator("phone")
    @classmethod
    def _phone(cls, v: str) -> str:
        digits = re.sub(r"[\s-]", "", v)
        digits = digits.removeprefix("+91")
        if not re.fullmatch(r"[6-9]\d{9}", digits):
            raise ValueError("Enter a valid 10-digit mobile number")
        return digits

    @field_validator("pincode")
    @classmethod
    def _pin(cls, v: str) -> str:
        v = v.strip()
        if not re.fullmatch(r"[1-9]\d{5}", v):
            raise ValueError("Enter a valid 6-digit pincode")
        return v


@router.get("/address", response_model=AddressIn | None)
async def get_address(user: UserOut = Depends(get_current_user)):
    doc = await db.users.find_one({"_id": ObjectId(user.id)}, {"address": 1})
    return (doc or {}).get("address")


@router.put("/address", response_model=AddressIn)
async def save_address(body: AddressIn, user: UserOut = Depends(get_current_user)):
    await db.users.update_one({"_id": ObjectId(user.id)}, {"$set": {"address": body.model_dump()}})
    return body
