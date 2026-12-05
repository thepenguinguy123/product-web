from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import select, insert, update
from pydantic import BaseModel
from typing import List
import uuid
import datetime

from ..db import engine, orders, order_lines, products
from ..rules import calc_total, check_stock
from ..auth import get_current_admin

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_orders(_: str = Depends(get_current_admin)):
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders).order_by(orders.c.created_at.desc())
        ).fetchall()
        line_rows = conn.execute(select(order_lines)).fetchall()

    lines_by_order = {}
    for lr in line_rows:
        d = row_to_dict(lr)
        lines_by_order.setdefault(d["order_id"], []).append(d)

    result = []
    for or_ in order_rows:
        d = row_to_dict(or_)
        d["lines"] = lines_by_order.get(d["id"], [])
        result.append(d)
    return result


@router.get("/{order_id}")
def get_order(order_id: str):
    with engine.connect() as conn:
        order_row = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if not order_row:
            raise HTTPException(status_code=404, detail="Not found")
        line_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id == order_id)
        ).fetchall()
    d = row_to_dict(order_row)
    d["lines"] = [row_to_dict(l) for l in line_rows]
    return d


@router.post("", status_code=201)
def create_order(data: OrderIn):
    if not data.lines:
        raise HTTPException(status_code=400, detail="Cart is empty")

    with engine.begin() as conn:
        # Validate and compute subtotal
        subtotal = 0
        resolved_lines = []
        for line in data.lines:
            prod_row = conn.execute(
                select(products).where(products.c.id == line.product_id)
            ).fetchone()
            if not prod_row:
                raise HTTPException(status_code=404, detail=f"Product {line.product_id} not found")
            prod = row_to_dict(prod_row)
            err = check_stock(prod["stock"], line.quantity)
            if err:
                raise HTTPException(status_code=400, detail=err)
            subtotal += prod["price"] * line.quantity
            resolved_lines.append({
                "product_id": prod["id"],
                "product_name": prod["name"],
                "quantity": line.quantity,
                "unit_price": prod["price"],
            })

        totals = calc_total(subtotal)
        order_id = uuid.uuid4().hex
        code = "TO-" + order_id[:8].upper()
        now = datetime.datetime.utcnow().isoformat()

        conn.execute(insert(orders).values(
            id=order_id,
            code=code,
            customer_name=data.customer_name,
            customer_phone=data.customer_phone,
            customer_email=data.customer_email,
            customer_address=data.customer_address,
            subtotal=totals["subtotal"],
            shipping=totals["shipping"],
            total=totals["total"],
            status="New",
            created_at=now,
        ))

        for rl in resolved_lines:
            conn.execute(insert(order_lines).values(order_id=order_id, **rl))
            # Decrement stock
            conn.execute(
                update(products)
                .where(products.c.id == rl["product_id"])
                .values(stock=products.c.stock - rl["quantity"])
            )

    return get_order(order_id)


@router.get("/lookup/by-phone")
def lookup_orders_by_phone(phone: str):
    if not phone:
        raise HTTPException(status_code=400, detail="Phone number is required")
    with engine.connect() as conn:
        order_rows = conn.execute(
            select(orders)
            .where(orders.c.customer_phone == phone)
            .order_by(orders.c.created_at.desc())
        ).fetchall()
        if not order_rows:
            return []
        order_ids = [row._mapping["id"] for row in order_rows]
        line_rows = conn.execute(
            select(order_lines).where(order_lines.c.order_id.in_(order_ids))
        ).fetchall()

    lines_by_order = {}
    for lr in line_rows:
        d = row_to_dict(lr)
        lines_by_order.setdefault(d["order_id"], []).append(d)

    result = []
    for or_ in order_rows:
        d = row_to_dict(or_)
        d["lines"] = lines_by_order.get(d["id"], [])
        result.append(d)
    return result


@router.patch("/{order_id}/status")
def update_order_status(order_id: str, body: dict, _: str = Depends(get_current_admin)):
    new_status = body.get("status")
    valid = {"New", "Shipping", "Completed", "Cancelled"}
    if new_status not in valid:
        raise HTTPException(status_code=400, detail="Invalid status")

    with engine.begin() as conn:
        order_row = conn.execute(
            select(orders).where(orders.c.id == order_id)
        ).fetchone()
        if not order_row:
            raise HTTPException(status_code=404, detail="Not found")
        old_status = order_row._mapping["status"]

        conn.execute(
            update(orders).where(orders.c.id == order_id).values(status=new_status)
        )

        # If cancelling, return stock
        if new_status == "Cancelled" and old_status != "Cancelled":
            line_rows = conn.execute(
                select(order_lines).where(order_lines.c.order_id == order_id)
            ).fetchall()
            for lr in line_rows:
                conn.execute(
                    update(products)
                    .where(products.c.id == lr._mapping["product_id"])
                    .values(stock=products.c.stock + lr._mapping["quantity"])
                )

    return get_order(order_id)
