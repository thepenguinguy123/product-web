from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import select, insert, update, delete
from pydantic import BaseModel
from typing import Optional
import uuid

from ..db import engine, products
from ..auth import get_current_admin

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


def row_to_dict(row):
    return dict(row._mapping)


@router.get("")
def list_products(search: str = "", category: str = "", grade: str = ""):
    with engine.connect() as conn:
        q = select(products)
        rows = conn.execute(q).fetchall()
    result = [row_to_dict(r) for r in rows]
    if search:
        s = search.lower()
        result = [p for p in result if s in p["name"].lower()]
    if category:
        result = [p for p in result if p["category"] == category]
    if grade:
        result = [p for p in result if p["grade"] == grade]
    return result


@router.get("/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Not found")
    return row_to_dict(row)


@router.post("", status_code=201)
def create_product(data: ProductIn, _: str = Depends(get_current_admin)):
    new_id = "p" + uuid.uuid4().hex[:8]
    record = {
        "id": new_id,
        "name": data.name,
        "category": data.category,
        "grade": data.grade,
        "battery": data.battery,
        "price": data.price,
        "stock": data.stock,
        "description": data.description,
        "image": data.image,
    }
    with engine.begin() as conn:
        conn.execute(insert(products).values(**record))
    return record


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductIn, _: str = Depends(get_current_admin)):
    with engine.begin() as conn:
        row = conn.execute(select(products).where(products.c.id == product_id)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Not found")
        conn.execute(
            update(products).where(products.c.id == product_id).values(
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=data.image,
            )
        )
    return get_product(product_id)


@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: str, _: str = Depends(get_current_admin)):
    with engine.begin() as conn:
        conn.execute(delete(products).where(products.c.id == product_id))
