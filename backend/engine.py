import csv
import io
import math
from functools import lru_cache
from pathlib import Path
import numpy as np

EUR_TO_USD = 1.08
DATA_FILE = Path(__file__).parent / "data" / "used_device_data.csv"

AGE_KEYS = ["age", "age_months", "months", "age (months)"]
DAYS_KEYS = ["days_used", "days"]
STORAGE_KEYS = ["storage", "storage_gb", "internal_memory", "int_memory", "gb", "rom"]
PRICE_KEYS = ["price", "sold", "sold_price", "sale_price", "used_price"]
LOG_PRICE_KEYS = ["normalized_used_price"]


def _num(v):
    try:
        x = float(str(v).replace("$", "").replace(",", "").strip())
        return x if math.isfinite(x) else None
    except ValueError:
        return None


def parse_csv(text: str, limit: int = 5000) -> list[dict]:
    reader = csv.DictReader(io.StringIO(text))
    cols = {c.strip().lower(): c for c in (reader.fieldnames or [])}
    pick = lambda keys: next((cols[k] for k in keys if k in cols), None)
    a, d, s, p, lp = pick(AGE_KEYS), pick(DAYS_KEYS), pick(STORAGE_KEYS), pick(PRICE_KEYS), pick(LOG_PRICE_KEYS)
    brand = pick(["device_brand", "brand", "model"])
    rows = []
    for r in reader:
        age = _num(r[a]) if a else (_num(r[d]) / 30.4 if d and _num(r[d]) is not None else None)
        storage = _num(r[s]) if s else None
        price = _num(r[p]) if p else (math.exp(_num(r[lp])) * EUR_TO_USD if lp and _num(r[lp]) is not None else None)
        if age is None or not storage or not price or storage < 8 or price <= 0 or age < 0:
            continue
        rows.append({"model": (r.get(brand) or "Imported") if brand else "Imported",
                     "age": round(age, 1), "storage": storage, "price": round(price, 2)})
        if len(rows) >= limit:
            break
    return rows


@lru_cache(maxsize=1)
def market_sales() -> tuple:
    rows = parse_csv(DATA_FILE.read_text())
    return tuple(dict(r, id=f"mkt-{i + 1:04d}") for i, r in enumerate(rows) if 16 <= r["storage"] <= 1024)

SEGMENTS = {
    "iphone": {"label": "iPhone", "new": 980, "monthly": 0.032, "storage": 70},
    "samsung": {"label": "Samsung Galaxy", "new": 900, "monthly": 0.045, "storage": 55},
    "pixel": {"label": "Google Pixel", "new": 760, "monthly": 0.05, "storage": 45},
}
MODELS = {
    "iphone": [("iPhone 13", 0.82, 1.1), ("iPhone 13 Pro", 1.0, 1.05), ("iPhone 14", 0.9, 1.0), ("iPhone 14 Pro", 1.1, 0.95), ("iPhone 15", 0.95, 0.95), ("iPhone 15 Pro", 1.2, 0.9)],
    "samsung": [("Galaxy S22", 0.8, 1.15), ("Galaxy S23", 0.88, 1.05), ("Galaxy S23 Ultra", 1.25, 1.0), ("Galaxy S24", 0.95, 0.95), ("Galaxy S24+", 1.08, 0.95)],
    "pixel": [("Pixel 7", 0.78, 1.15), ("Pixel 7 Pro", 1.0, 1.1), ("Pixel 8", 0.9, 1.0), ("Pixel 8 Pro", 1.15, 0.95), ("Pixel 9", 1.05, 0.9)],
}
STORAGES = [64, 128, 256, 512, 1024]
CONDITION = {"mint": 1.06, "good": 1.0, "fair": 0.88}


@lru_cache(maxsize=8)
def _sample(segment: str) -> tuple:
    cfg = SEGMENTS[segment]
    rng = np.random.default_rng(sum(map(ord, segment)))
    models = MODELS[segment]
    rows = []
    for i in range(96):
        name, pm, dm = models[i % len(models)]
        age = int(rng.integers(2, 46))
        storage = int(rng.choice(STORAGES[:4] if segment != "iphone" else STORAGES))
        base = cfg["new"] * pm * (1 - cfg["monthly"] * dm * age * 0.55) + cfg["storage"] * np.log2(storage / 64)
        price = max(60, base + rng.normal(0, 32))
        rows.append({"id": f"{segment}-{i + 1:03d}", "model": name, "age": age,
                     "storage": storage, "price": round(float(price), 0)})
    return tuple(rows)


def sample_sales(segment: str) -> list[dict]:
    return list(_sample(segment))


def _design(age, storage):
    return np.column_stack([np.ones(len(age)), age, np.log2(np.asarray(storage, float) / 64)])


def normal_equation(X, y):
    return np.linalg.solve(X.T @ X, X.T @ y)


def gradient_descent(X, y, lr=0.03, epochs=1500):
    mu, sd = X[:, 1:].mean(0), X[:, 1:].std(0)
    sd[sd == 0] = 1
    Xs = np.column_stack([np.ones(len(X)), (X[:, 1:] - mu) / sd])
    theta = np.zeros(Xs.shape[1])
    losses, m = [], len(y)
    for _ in range(epochs):
        err = Xs @ theta - y
        losses.append(float((err @ err) / m))
        theta -= lr * (2 / m) * (Xs.T @ err)
    w = theta[1:] / sd
    b = theta[0] - (w * mu).sum()
    converged_at = next((i for i in range(1, len(losses)) if abs(losses[i - 1] - losses[i]) < 1e-6 * losses[i]), epochs)
    return np.concatenate([[b], w]), losses, converged_at


def train(rows: list[dict]):
    age = np.array([r["age"] for r in rows], float)
    storage = np.array([r["storage"] for r in rows], float)
    y = np.array([r["price"] for r in rows], float)
    X = _design(age, storage)
    t_ne = normal_equation(X, y)
    t_gd, losses, conv = gradient_descent(X, y)
    resid = y - X @ t_ne
    dof = max(1, len(y) - 3)
    sigma = float(np.sqrt((resid @ resid) / dof))
    ss_tot = float(((y - y.mean()) ** 2).sum())
    r2 = 1 - float(resid @ resid) / ss_tot if ss_tot else 0.0
    step = max(1, len(losses) // 60)
    return {
        "theta_ne": t_ne, "theta_gd": t_gd, "sigma": sigma, "r2": r2,
        "loss": [{"epoch": i, "mse": round(losses[i], 2)} for i in range(0, len(losses), step)],
        "converged_at": conv, "epochs": len(losses), "cond": float(np.linalg.cond(X)),
        "residuals": resid,
    }


def predict(theta, age, storage):
    return float(theta[0] + theta[1] * age + theta[2] * np.log2(storage / 64))
