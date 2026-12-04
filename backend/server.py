from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from pathlib import Path
import os
import logging

from functools import lru_cache
from engine import SEGMENTS, CONDITION, sample_sales, train, predict, market_sales, parse_csv
from rates import get_rates
import httpx
import re

load_dotenv(Path(__file__).parent / '.env')

from watches import router as watches_router  # noqa: E402
from deals import router as deals_router  # noqa: E402

app = FastAPI()
api_router = APIRouter(prefix="/api")


class Sale(BaseModel):
    model: str = "Custom"
    age: float = Field(ge=0, le=120)
    storage: float = Field(gt=0, le=4096)
    price: float = Field(gt=0, le=10000)


class EstimateIn(BaseModel):
    segment: Literal["iphone", "samsung", "pixel"] = "iphone"
    age: float = Field(14, ge=0, le=72)
    storage: int = Field(256, gt=0, le=4096)
    condition: Literal["mint", "good", "fair"] = "good"
    battery: int = Field(92, ge=50, le=100)
    source: Literal["sample", "market"] = "sample"
    model: Optional[str] = Field(None, max_length=60)
    offer: Optional[float] = Field(None, gt=0)
    rows: Optional[List[Sale]] = Field(None, max_length=5000)


class ImportIn(BaseModel):
    url: str = Field(min_length=8, max_length=2000)


def battery_factor(b: int) -> float:
    if b >= 90:
        return 1.0
    if b >= 85:
        return 0.96
    if b >= 80:
        return 0.92
    return 0.82


def r2(x):
    return round(float(x), 2)


MIN_MODEL_ROWS = 8


def _rows(source: str, segment: str) -> list[dict]:
    return list(market_sales()) if source == "market" else sample_sales(segment)


@lru_cache(maxsize=128)
def cached_fit(source: str, segment: str, model: Optional[str]):
    rows = _rows(source, segment)
    if model:
        rows = [r for r in rows if r["model"] == model]
    if len(rows) < MIN_MODEL_ROWS:
        return rows, None
    return rows, train(rows)


@api_router.get("/models")
async def models(source: Literal["sample", "market"] = "sample", segment: Literal["iphone", "samsung", "pixel"] = "iphone"):
    counts: dict[str, int] = {}
    for r in _rows(source, segment):
        counts[r["model"]] = counts.get(r["model"], 0) + 1
    return sorted(({"name": k, "count": v} for k, v in counts.items() if v >= MIN_MODEL_ROWS), key=lambda x: -x["count"])


@api_router.get("/rates")
async def rates():
    return await get_rates()


@api_router.get("/")
async def root():
    return {"message": "Parity engine online"}


@api_router.get("/segments")
async def segments():
    return [{"id": k, "label": v["label"]} for k, v in SEGMENTS.items()]


@api_router.get("/dataset/{segment}")
async def dataset(segment: str):
    if segment == "market":
        return list(market_sales())[:300]
    if segment not in SEGMENTS:
        raise HTTPException(404, "Unknown segment")
    return sample_sales(segment)


@api_router.get("/dataset-info")
async def dataset_info():
    m = market_sales()
    return {"market_rows": len(m), "source": "github.com/falakian/used-phones-tablets-pricing-dataset",
            "brands": len({r["model"] for r in m})}


def _csv_url(url: str) -> str:
    g = re.search(r"docs\.google\.com/spreadsheets/d/([\w-]+)", url)
    if g and "output=csv" not in url and "format=csv" not in url:
        gid = re.search(r"gid=(\d+)", url)
        return f"https://docs.google.com/spreadsheets/d/{g.group(1)}/export?format=csv" + (f"&gid={gid.group(1)}" if gid else "")
    return url


@api_router.post("/import")
async def import_csv(body: ImportIn):
    if not body.url.startswith("https://"):
        raise HTTPException(400, "Use an https:// link")
    try:
        async with httpx.AsyncClient(timeout=12, follow_redirects=True) as c:
            r = await c.get(_csv_url(body.url))
    except httpx.HTTPError:
        raise HTTPException(400, "Could not reach that link")
    if r.status_code != 200 or len(r.content) > 6_000_000:
        raise HTTPException(400, "Link must be a public CSV under 6MB (for Google Sheets: Share → Anyone with the link)")
    rows = parse_csv(r.text)
    if len(rows) < 5:
        raise HTTPException(400, "Found fewer than 5 usable rows. Columns needed: age (or days_used), storage, price")
    return {"rows": rows, "count": len(rows)}


@api_router.post("/estimate")
async def estimate(body: EstimateIn):
    if body.rows:
        rows = [r.model_dump() for r in body.rows]
        if len(rows) < 5:
            raise HTTPException(400, "Need at least 5 sales to learn a formula")
        m = train(rows)
    else:
        rows, m = cached_fit(body.source, body.segment, body.model or None)
        if m is None:
            raise HTTPException(400, "Not enough sales for that model")
    mult = CONDITION[body.condition] * battery_factor(body.battery)
    p_ne = predict(m["theta_ne"], body.age, body.storage) * mult
    p_gd = predict(m["theta_gd"], body.age, body.storage) * mult
    p_ne, p_gd = max(p_ne, 0), max(p_gd, 0)
    delta = abs(p_ne - p_gd)
    pct = delta / p_ne * 100 if p_ne else 0
    theta_diff = max(abs(a - b) for a, b in zip(m["theta_ne"], m["theta_gd"]))
    agree = pct < 1.0
    sigma = m["sigma"]
    low, high = max(p_ne - 1.28 * sigma, 0), p_ne + 1.28 * sigma
    future = max(predict(m["theta_ne"], body.age + 6, body.storage) * mult, 0)

    offer_verdict = None
    if body.offer:
        z = (body.offer - p_ne) / sigma if sigma else 0
        label = "lowball" if z < -1.28 else "overpriced" if z > 1.28 else "fair"
        offer_verdict = {"offer": r2(body.offer), "z": r2(z), "label": label,
                         "gap": r2(body.offer - p_ne)}

    curve = []
    for a in range(0, 49, 2):
        ne = predict(m["theta_ne"], a, body.storage) * mult
        gd = predict(m["theta_gd"], a, body.storage) * mult
        curve.append({"age": a, "ne": r2(max(ne, 0)), "gd": r2(max(gd, 0)),
                      "band": [r2(max(ne - 1.28 * sigma, 0)), r2(ne + 1.28 * sigma)]})

    step = max(1, len(rows) // 300)
    scatter = [{"age": r["age"], "price": r["price"], "storage": r["storage"],
                "residual": r2(res)} for r, res in list(zip(rows, m["residuals"]))[::step]]

    def coefs(t):
        return {"base": r2(t[0]), "per_month": r2(t[1]), "per_doubling": r2(t[2])}

    return {
        "normal_equation": {"price": r2(p_ne), "theta": coefs(m["theta_ne"])},
        "gradient_descent": {"price": r2(p_gd), "theta": coefs(m["theta_gd"]),
                             "epochs": m["epochs"], "converged_at": m["converged_at"],
                             "learning_rate": 0.03},
        "parity": {"delta": float(delta), "pct": float(pct), "agree": agree,
                   "max_theta_diff": float(theta_diff),
                   "condition_number": r2(m["cond"]),
                   "explanation": (
                       "Both methods minimise the same convex squared-error bowl, so the iterative path "
                       "lands on the exact point the closed-form solve computes." if agree else
                       "Gradient descent has not fully reached the minimum yet — the data may be badly "
                       "scaled or too small. Trust the closed-form result and add more sales.")},
        "range": {"low": r2(low), "high": r2(high), "sigma": r2(sigma), "r2": round(m["r2"], 4)},
        "selling": {"list_at": r2(p_ne * 1.12), "walk_away": r2(low), "trade_in_typical": r2(p_ne * 0.62)},
        "timing": {"in_6_months": r2(future), "loss_6_months": r2(p_ne - future)},
        "offer": offer_verdict,
        "condition_multiplier": round(mult, 4),
        "battery_factor": battery_factor(body.battery),
        "loss": m["loss"],
        "curve": curve,
        "scatter": scatter,
        "n": len(rows),
    }


app.include_router(api_router)
app.include_router(watches_router)
app.include_router(deals_router)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
