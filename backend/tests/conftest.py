import pytest
from sqlalchemy import insert
from fastapi.testclient import TestClient

import backend.app.db as db_module
from backend.app.db import get_engine, metadata, products, orders, order_lines


@pytest.fixture(scope="function")
def test_engine():
    eng = get_engine(":memory:")
    metadata.create_all(eng)
    # Seed a couple products
    with eng.begin() as conn:
        conn.execute(insert(products).values(
            id="t01", name="Test Laptop", category="laptop",
            grade="A", battery=90, price=10_000_000, stock=5,
            description="Test", image=None
        ))
        conn.execute(insert(products).values(
            id="t02", name="Test Phone", category="dien-thoai",
            grade="B", battery=80, price=400_000, stock=1,
            description="Test phone", image=None
        ))
        conn.execute(insert(products).values(
            id="t03", name="Hết hàng", category="laptop",
            grade="C", battery=50, price=1_000_000, stock=0,
            description="Out of stock", image=None
        ))
    yield eng


@pytest.fixture(scope="function")
def client(test_engine, monkeypatch):
    monkeypatch.setattr(db_module, "engine", test_engine)
    import backend.app.routes.products as prod_routes
    import backend.app.routes.orders as ord_routes
    monkeypatch.setattr(prod_routes, "engine", test_engine)
    monkeypatch.setattr(ord_routes, "engine", test_engine)

    import backend.app.main as main_module
    monkeypatch.setattr(main_module, "engine", test_engine)

    from backend.app.main import app
    with TestClient(app) as c:
        yield c
