import os
from datetime import datetime, timezone
from typing import Annotated, Any, List, Optional

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

PyObjectId = Annotated[str, BeforeValidator(lambda v: str(v) if isinstance(v, ObjectId) else v)]

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]
router = APIRouter(prefix="/api/watches")
MAX_WATCHES = 12
BAND = 50


class BaseDocument(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    id: Optional[PyObjectId] = Field(None, alias="_id")

    def to_mongo(self) -> dict:
        return self.model_dump(by_alias=True, exclude={"id"})

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls.model_validate(doc)


class Watch(BaseDocument):
    client_id: str
    label: str
    storage: int
    age_at_save: float
    saved_price: float
    per_month: float
    threshold: float
    saved_at: str


class WatchIn(BaseModel):
    client_id: str = Field(min_length=8, max_length=64)
    label: str = Field(min_length=1, max_length=80)
    storage: int = Field(gt=0, le=4096)
    age_at_save: float = Field(ge=0, le=120)
    saved_price: float = Field(gt=0, le=20000)
    per_month: float = Field(le=0, ge=-2000)


def band_below(price: float) -> float:
    return max((int(price) // BAND) * BAND - (BAND if price % BAND == 0 else 0), 0)


def view(w: Watch) -> dict[str, Any]:
    months = (datetime.now(timezone.utc) - datetime.fromisoformat(w.saved_at)).days / 30.4
    now = max(w.saved_price + w.per_month * months, 0)
    left = (now - w.threshold) / abs(w.per_month) * 30.4 if w.per_month else None
    return {**w.model_dump(), "projected_now": round(now, 2), "days_left": None if left is None else max(round(left), 0),
            "crossed": now <= w.threshold}


@router.get("")
async def list_watches(client_id: str = Query(min_length=8, max_length=64)):
    docs = await db.watches.find({"client_id": client_id}).sort("saved_at", -1).to_list(MAX_WATCHES)
    return [view(Watch.from_mongo(d)) for d in docs]


@router.post("")
async def add_watch(body: WatchIn):
    if await db.watches.count_documents({"client_id": body.client_id}) >= MAX_WATCHES:
        raise HTTPException(400, f"You can watch up to {MAX_WATCHES} phones")
    w = Watch(**body.model_dump(), threshold=band_below(body.saved_price), saved_at=datetime.now(timezone.utc).isoformat())
    res = await db.watches.insert_one(w.to_mongo())
    w.id = str(res.inserted_id)
    return view(w)


@router.delete("/{watch_id}")
async def delete_watch(watch_id: str, client_id: str = Query(min_length=8, max_length=64)):
    if not ObjectId.is_valid(watch_id):
        raise HTTPException(404, "Not found")
    res = await db.watches.delete_one({"_id": ObjectId(watch_id), "client_id": client_id})
    if not res.deleted_count:
        raise HTTPException(404, "Not found")
    return {"ok": True}
