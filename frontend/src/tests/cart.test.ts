import { describe, it, expect } from 'vitest'
import { addToCart, removeFromCart, updateQty, cartCount, cartSubtotal } from '../cart'
import type { CartItem } from '../cart'

const item1: CartItem = { product_id: 'p1', name: 'A', price: 100_000, image: null, quantity: 2, stock: 10 }
const item2: CartItem = { product_id: 'p2', name: 'B', price: 200_000, image: null, quantity: 1, stock: 5 }

describe('cartCount', () => {
  it('sums all quantities', () => {
    expect(cartCount([item1, item2])).toBe(3)
  })
  it('returns 0 for empty cart', () => {
    expect(cartCount([])).toBe(0)
  })
})

describe('cartSubtotal', () => {
  it('calculates correctly', () => {
    expect(cartSubtotal([item1, item2])).toBe(100_000 * 2 + 200_000 * 1)
  })
})

describe('addToCart', () => {
  it('adds new item', () => {
    const cart = addToCart([], item1)
    expect(cart).toHaveLength(1)
    expect(cart[0].product_id).toBe('p1')
  })
  it('merges existing item', () => {
    const cart = addToCart([item1], { ...item1, quantity: 3 })
    expect(cart).toHaveLength(1)
    expect(cart[0].quantity).toBe(5)
  })
  it('does not exceed stock', () => {
    const cart = addToCart([item1], { ...item1, quantity: 20, stock: 10 })
    expect(cart[0].quantity).toBeLessThanOrEqual(10)
  })
})

describe('removeFromCart', () => {
  it('removes an item', () => {
    const cart = removeFromCart([item1, item2], 'p1')
    expect(cart).toHaveLength(1)
    expect(cart[0].product_id).toBe('p2')
  })
})

describe('updateQty', () => {
  it('updates quantity', () => {
    const cart = updateQty([item1], 'p1', 5)
    expect(cart[0].quantity).toBe(5)
  })
  it('removes when qty 0', () => {
    const cart = updateQty([item1], 'p1', 0)
    expect(cart).toHaveLength(0)
  })
})
