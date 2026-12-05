"""Reset database to seed data."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from backend.app.db import get_engine, metadata, products, orders, order_lines, DB_PATH

SEED_FILE = Path(__file__).parent.parent / "seed" / "seed-products.json"


def seed(db_path: str = DB_PATH):
    eng = get_engine(db_path)
    metadata.create_all(eng)

    data = json.loads(SEED_FILE.read_text())

    with eng.begin() as conn:
        conn.execute(order_lines.delete())
        conn.execute(orders.delete())
        conn.execute(products.delete())

        for p in data["products"]:
            conn.execute(products.insert().values(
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

    print(f"Seeded {len(data['products'])} products to {db_path}")


if __name__ == "__main__":
    seed()
