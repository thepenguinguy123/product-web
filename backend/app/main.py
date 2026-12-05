from pathlib import Path
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .db import init_db, engine, products
from .routes.products import router as products_router
from .routes.orders import router as orders_router
from .auth import router as auth_router
from .auth import get_current_admin

SEED_DIR = Path(__file__).parent.parent.parent / "seed"

app = FastAPI(title="Take Ownership API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve seed images
app.mount("/images", StaticFiles(directory=str(SEED_DIR / "images")), name="images")

app.include_router(auth_router)
app.include_router(products_router)
app.include_router(orders_router)


@app.on_event("startup")
def startup():
    init_db(engine)
    _auto_seed()


def _auto_seed():
    """Load seed data on first run if products table is empty."""
    import json
    from sqlalchemy import select, insert
    from .db import products as products_table

    with engine.connect() as conn:
        count = conn.execute(select(products_table)).fetchall()
        if count:
            return

    seed_path = SEED_DIR / "seed-products.json"
    if not seed_path.exists():
        return

    data = json.loads(seed_path.read_text())
    with engine.begin() as conn:
        for p in data["products"]:
            conn.execute(insert(products_table).values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p["battery"],
                price=p["price"],
                stock=p["stock"],
                description=p.get("description"),
                image=p.get("image"),
            ))


@app.get("/api/meta")
def get_meta():
    import json
    seed_path = SEED_DIR / "seed-products.json"
    data = json.loads(seed_path.read_text())
    return {
        "categories": data["categories"],
        "grades": data["grades"],
    }


@app.get("/api/admin/overview")
def admin_overview(_: str = Depends(get_current_admin)):
    from sqlalchemy import select, func
    from .db import orders as orders_table, order_lines as ol_table, products as products_table

    with engine.connect() as conn:
        revenue_rows = conn.execute(
            select(orders_table.c.total).where(orders_table.c.status != "Cancelled")
        ).fetchall()
        revenue = sum(r[0] for r in revenue_rows)

        order_count = conn.execute(
            select(func.count()).select_from(orders_table).where(orders_table.c.status != "Cancelled")
        ).scalar()

        low_stock = conn.execute(
            select(products_table).where(products_table.c.stock <= 3)
        ).fetchall()

    return {
        "revenue": revenue,
        "order_count": order_count,
        "low_stock": [dict(r._mapping) for r in low_stock],
    }
