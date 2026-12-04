import time
import httpx

FALLBACK = {"USD": 1.0, "EUR": 0.92, "GBP": 0.79, "INR": 84.0}
TTL = 6 * 3600
_cache = {"at": 0.0, "data": None}


async def get_rates() -> dict:
    if _cache["data"] and time.time() - _cache["at"] < TTL:
        return _cache["data"]
    try:
        async with httpx.AsyncClient(timeout=6) as c:
            r = (await c.get("https://open.er-api.com/v6/latest/USD")).json()
        rates = {k: float(r["rates"][k]) for k in FALLBACK}
        data = {"rates": rates, "live": True, "updated": r.get("time_last_update_utc"), "source": "open.er-api.com"}
    except (httpx.HTTPError, KeyError, ValueError, TypeError):
        data = {"rates": FALLBACK, "live": False, "updated": None, "source": "fixed fallback"}
    _cache.update(at=time.time(), data=data)
    return data
