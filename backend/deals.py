import secrets
from datetime import datetime, timezone
from typing import List, Literal, Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from watches import db, BaseDocument

router = APIRouter(prefix="/api")


class Snapshot(BaseModel):
    label: str = Field(min_length=1, max_length=80)
    currency: Literal["USD", "EUR", "GBP", "INR"] = "USD"
    rate: float = Field(1, gt=0, le=1000)
    fair: float = Field(gt=0, le=20000)
    low: float = Field(ge=0, le=20000)
    high: float = Field(gt=0, le=20000)
    age: float = Field(ge=0, le=120)
    battery: int = Field(ge=50, le=100)
    condition: Literal["mint", "good", "fair"]


class ReportIn(Snapshot):
    kind: Literal["inspection", "quote"]
    items: List[str] = Field(default_factory=list, max_length=12)
    amount: float = Field(ge=0, le=20000)
    shop: Optional[str] = Field(None, max_length=40)
    margin: Optional[float] = Field(None, ge=0, le=90)


class Report(BaseDocument, ReportIn):
    code: str
    created_at: str


class Deal(BaseDocument, Snapshot):
    code: str
    seller_key: str
    buyer_key: str
    seller_offer: Optional[float] = None
    buyer_offer: Optional[float] = None
    created_at: str


class OfferIn(BaseModel):
    k: str = Field(min_length=8, max_length=64)
    amount: float = Field(gt=0, le=20000)


def _code() -> str:
    return secrets.token_urlsafe(6)


@router.post("/reports")
async def create_report(body: ReportIn):
    r = Report(**body.model_dump(), code=_code(), created_at=datetime.now(timezone.utc).isoformat())
    await db.reports.insert_one(r.to_mongo())
    return {"code": r.code}


@router.get("/reports/{code}")
async def get_report(code: str):
    doc = await db.reports.find_one({"code": code})
    if not doc:
        raise HTTPException(404, "Report not found")
    return Report.from_mongo(doc).model_dump(exclude={"id"})


def _deal_view(d: Deal, role: str) -> dict:
    both = d.seller_offer is not None and d.buyer_offer is not None
    out = {**d.model_dump(exclude={"id", "seller_key", "buyer_key", "seller_offer", "buyer_offer"}), "role": role,
           "seller_submitted": d.seller_offer is not None, "buyer_submitted": d.buyer_offer is not None,
           "my_offer": d.seller_offer if role == "seller" else d.buyer_offer, "result": None}
    if both:
        if d.buyer_offer >= d.seller_offer:
            out["result"] = {"match": True, "price": round((d.buyer_offer + d.seller_offer) / 2, 2)}
        else:
            gap = (d.seller_offer - d.buyer_offer) / d.fair * 100
            out["result"] = {"match": False, "gap_pct": round(gap, 1)}
    return out


async def _load(code: str, k: str) -> tuple[Deal, str]:
    doc = await db.deals.find_one({"code": code})
    if not doc:
        raise HTTPException(404, "Deal room not found")
    d = Deal.from_mongo(doc)
    role = "seller" if secrets.compare_digest(k, d.seller_key) else "buyer" if secrets.compare_digest(k, d.buyer_key) else None
    if not role:
        raise HTTPException(403, "This link is not valid for this room")
    return d, role


@router.post("/deals")
async def create_deal(body: Snapshot):
    d = Deal(**body.model_dump(), code=_code(), seller_key=secrets.token_urlsafe(12), buyer_key=secrets.token_urlsafe(12),
             created_at=datetime.now(timezone.utc).isoformat())
    await db.deals.insert_one(d.to_mongo())
    return {"code": d.code, "seller_key": d.seller_key, "buyer_key": d.buyer_key}


@router.get("/deals/{code}")
async def get_deal(code: str, k: str = Query(min_length=8, max_length=64)):
    d, role = await _load(code, k)
    return _deal_view(d, role)


@router.post("/deals/{code}/offer")
async def submit_offer(code: str, body: OfferIn):
    d, role = await _load(code, body.k)
    field = f"{role}_offer"
    if getattr(d, field) is not None:
        raise HTTPException(400, "Your sealed price is already locked in")
    await db.deals.update_one({"code": code, field: None}, {"$set": {field: body.amount}})
    setattr(d, field, body.amount)
    return _deal_view(d, role)
