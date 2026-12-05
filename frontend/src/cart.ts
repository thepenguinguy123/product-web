export interface CartItem {
  product_id: string
  name: string
  price: number
  image: string | null
  quantity: number
  stock: number
}

const KEY = 'take-ownership-cart'

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveCart(items: CartItem[]): void {
  localStorage.setItem(KEY, JSON.stringify(items))
}

export function addToCart(items: CartItem[], newItem: CartItem): CartItem[] {
  const idx = items.findIndex(i => i.product_id === newItem.product_id)
  if (idx >= 0) {
    const updated = [...items]
    updated[idx] = {
      ...updated[idx],
      quantity: Math.min(updated[idx].quantity + newItem.quantity, newItem.stock),
    }
    return updated
  }
  return [...items, newItem]
}

export function removeFromCart(items: CartItem[], product_id: string): CartItem[] {
  return items.filter(i => i.product_id !== product_id)
}

export function updateQty(items: CartItem[], product_id: string, qty: number): CartItem[] {
  if (qty <= 0) return removeFromCart(items, product_id)
  return items.map(i => i.product_id === product_id ? { ...i, quantity: Math.min(qty, i.stock) } : i)
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((s, i) => s + i.quantity, 0)
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((s, i) => s + i.price * i.quantity, 0)
}
