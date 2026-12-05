"""Shipping and stock rules — single source of truth."""

SHIPPING_FREE_THRESHOLD = 500_000  # VND
SHIPPING_FEE = 30_000  # VND

GRADES = {
    "A": "Như mới",
    "B": "Trầy nhẹ",
    "C": "Trầy rõ",
    "Parts": "Lấy linh kiện",
}

BATTERY_REQUIRED_CATEGORIES = {"laptop", "dien-thoai", "may-tinh-bang"}


def calc_shipping(subtotal: int) -> int:
    """Return shipping fee for the given subtotal."""
    if subtotal >= SHIPPING_FREE_THRESHOLD:
        return 0
    return SHIPPING_FEE


def calc_total(subtotal: int) -> dict:
    shipping = calc_shipping(subtotal)
    return {"subtotal": subtotal, "shipping": shipping, "total": subtotal + shipping}


def check_stock(product_stock: int, quantity: int) -> str | None:
    """Return error message if quantity not fulfillable, else None."""
    if product_stock <= 0:
        return "Sản phẩm đã hết hàng"
    if quantity > product_stock:
        return f"Chỉ còn {product_stock} sản phẩm trong kho"
    if quantity <= 0:
        return "Số lượng phải lớn hơn 0"
    return None
