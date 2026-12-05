import { authHeaders } from './auth'

const BASE = '/api'

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface OrderLine {
  id?: number
  order_id?: string
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: string
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping: number
  total: number
  status: string
  created_at: string
  lines: OrderLine[]
}

export interface Meta {
  categories: { slug: string; name: string }[]
  grades: { code: string; name: string }[]
}

export async function getProducts(params?: { search?: string; category?: string; grade?: string; sort?: string }): Promise<Product[]> {
  const q = new URLSearchParams()
  if (params?.search) q.set('search', params.search)
  if (params?.category) q.set('category', params.category)
  if (params?.grade) q.set('grade', params.grade)
  const url = `${BASE}/products${q.toString() ? '?' + q : ''}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch products')
  let data: Product[] = await res.json()
  if (params?.sort === 'price_asc') data = data.sort((a, b) => a.price - b.price)
  if (params?.sort === 'price_desc') data = data.sort((a, b) => b.price - a.price)
  if (params?.sort === 'battery_desc') data = data.sort((a, b) => (b.battery ?? -1) - (a.battery ?? -1))
  if (params?.sort === 'battery_asc') data = data.sort((a, b) => (a.battery ?? -1) - (b.battery ?? -1))
  return data
}

export async function getProduct(id: string): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`)
  if (!res.ok) throw new Error('Product not found')
  return res.json()
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  const res = await fetch(`${BASE}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create product')
  return res.json()
}

export async function updateProduct(id: string, data: Omit<Product, 'id'>): Promise<Product> {
  const res = await fetch(`${BASE}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update product')
  return res.json()
}

export async function deleteProduct(id: string): Promise<void> {
  await fetch(`${BASE}/products/${id}`, { method: 'DELETE', headers: authHeaders() })
}

export async function getMeta(): Promise<Meta> {
  const res = await fetch(`${BASE}/meta`)
  if (!res.ok) throw new Error('Failed to fetch meta')
  return res.json()
}

export interface OrderRequest {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

export async function createOrder(data: OrderRequest): Promise<Order> {
  const res = await fetch(`${BASE}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }))
    throw new Error(err.detail || 'Failed to place order')
  }
  return res.json()
}

export async function getOrders(): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders`, { headers: authHeaders() })
  if (!res.ok) throw new Error('Failed to fetch orders')
  return res.json()
}

export async function updateOrderStatus(id: string, status: string): Promise<Order> {
  const res = await fetch(`${BASE}/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to update status')
  return res.json()
}

export async function getAdminOverview() {
  const res = await fetch(`${BASE}/admin/overview`, { headers: authHeaders() })
  if (!res.ok) throw new Error('Failed to fetch overview')
  return res.json()
}

export async function lookupOrdersByPhone(phone: string): Promise<Order[]> {
  const res = await fetch(`${BASE}/orders/lookup/by-phone?phone=${encodeURIComponent(phone)}`)
  if (!res.ok) throw new Error('Failed to lookup orders')
  return res.json()
}
