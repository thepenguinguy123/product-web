"""Tests for shipping and stock rules."""
import pytest
from backend.app.rules import calc_shipping, calc_total, check_stock, SHIPPING_FREE_THRESHOLD, SHIPPING_FEE


class TestShipping:
    def test_free_shipping_at_threshold(self):
        assert calc_shipping(SHIPPING_FREE_THRESHOLD) == 0

    def test_free_shipping_above_threshold(self):
        assert calc_shipping(1_000_000) == 0

    def test_paid_shipping_below_threshold(self):
        assert calc_shipping(400_000) == SHIPPING_FEE

    def test_paid_shipping_zero(self):
        assert calc_shipping(0) == SHIPPING_FEE

    def test_total_with_free_shipping(self):
        result = calc_total(500_000)
        assert result["shipping"] == 0
        assert result["total"] == 500_000

    def test_total_with_paid_shipping(self):
        result = calc_total(400_000)
        assert result["shipping"] == SHIPPING_FEE
        assert result["total"] == 400_000 + SHIPPING_FEE

    def test_total_fields_present(self):
        result = calc_total(300_000)
        assert "subtotal" in result
        assert "shipping" in result
        assert "total" in result


class TestStock:
    def test_ok(self):
        assert check_stock(5, 3) is None

    def test_exact_stock(self):
        assert check_stock(3, 3) is None

    def test_out_of_stock(self):
        err = check_stock(0, 1)
        assert err is not None

    def test_exceeds_stock(self):
        err = check_stock(2, 5)
        assert err is not None

    def test_zero_quantity(self):
        err = check_stock(5, 0)
        assert err is not None

    def test_negative_quantity(self):
        err = check_stock(5, -1)
        assert err is not None
