"""Integration tests for products and orders API."""
import pytest


def test_list_products(client):
    r = client.get("/api/products")
    assert r.status_code == 200
    assert len(r.json()) == 3


def test_get_product(client):
    r = client.get("/api/products/t01")
    assert r.status_code == 200
    assert r.json()["name"] == "Test Laptop"


def test_product_not_found(client):
    r = client.get("/api/products/nope")
    assert r.status_code == 404


def test_search_products(client):
    r = client.get("/api/products?search=laptop")
    data = r.json()
    assert all("laptop" in p["name"].lower() or p["category"] == "laptop" for p in data)


def test_place_order_decrements_stock(client):
    r = client.post("/api/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Test St",
        "lines": [{"product_id": "t01", "quantity": 2}],
    })
    assert r.status_code == 201
    order = r.json()
    assert order["status"] == "New"
    # Stock should decrease
    prod = client.get("/api/products/t01").json()
    assert prod["stock"] == 3


def test_place_order_stock_check(client):
    # Stock = 1, try to buy 5
    r = client.post("/api/orders", json={
        "customer_name": "B",
        "customer_phone": "0901234567",
        "customer_email": "b@b.com",
        "customer_address": "Addr",
        "lines": [{"product_id": "t02", "quantity": 5}],
    })
    assert r.status_code == 400


def test_place_order_out_of_stock(client):
    r = client.post("/api/orders", json={
        "customer_name": "C",
        "customer_phone": "0901234567",
        "customer_email": "c@c.com",
        "customer_address": "Addr",
        "lines": [{"product_id": "t03", "quantity": 1}],
    })
    assert r.status_code == 400


def test_order_shipping_free(client):
    r = client.post("/api/orders", json={
        "customer_name": "D",
        "customer_phone": "0901234567",
        "customer_email": "d@d.com",
        "customer_address": "Addr",
        "lines": [{"product_id": "t01", "quantity": 1}],
    })
    assert r.status_code == 201
    order = r.json()
    assert order["shipping"] == 0  # 10M >= 500k


def test_order_shipping_paid(client):
    r = client.post("/api/orders", json={
        "customer_name": "E",
        "customer_phone": "0901234567",
        "customer_email": "e@e.com",
        "customer_address": "Addr",
        "lines": [{"product_id": "t02", "quantity": 1}],
    })
    assert r.status_code == 201
    order = r.json()
    assert order["shipping"] == 30_000  # 400k < 500k


def test_cancel_order_restores_stock(client):
    # Place order
    r = client.post("/api/orders", json={
        "customer_name": "F",
        "customer_phone": "0901234567",
        "customer_email": "f@f.com",
        "customer_address": "Addr",
        "lines": [{"product_id": "t01", "quantity": 1}],
    })
    order_id = r.json()["id"]
    stock_before = client.get("/api/products/t01").json()["stock"]

    # Cancel
    client.patch(f"/api/orders/{order_id}/status", json={"status": "Cancelled"})
    stock_after = client.get("/api/products/t01").json()["stock"]
    assert stock_after == stock_before + 1
