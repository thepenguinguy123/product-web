import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Header from './components/Header'
import Home from './pages/Home'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminOverview from './pages/AdminOverview'
import OrderLookup from './pages/OrderLookup'
import AdminLogin from './pages/AdminLogin'
import AdminGuard from './components/AdminGuard'
import { type CartItem, loadCart, saveCart, addToCart } from './cart'

export default function App() {
  const [cart, setCartState] = useState<CartItem[]>(() => loadCart())
  const [lastOrderCode, setLastOrderCode] = useState('')
  const [lastOrderTotal, setLastOrderTotal] = useState(0)

  function setCart(items: CartItem[]) {
    setCartState(items)
    saveCart(items)
  }

  function handleAddToCart(item: CartItem) {
    setCart(addToCart(cart, item))
  }

  function handleSetLastOrder(code: string, total: number) {
    setLastOrderCode(code)
    setLastOrderTotal(total)
  }

  return (
    <BrowserRouter>
      <div style={{ minHeight: '100vh', background: '#F0F4F5', fontFamily: "'Instrument Sans', sans-serif" }}>
        <Header cart={cart} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:id" element={<Product onAddToCart={handleAddToCart} />} />
          <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
          <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} setLastOrder={handleSetLastOrder} />} />
          <Route path="/confirmation" element={<Confirmation orderCode={lastOrderCode} orderTotal={lastOrderTotal} />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/products" element={<AdminGuard><AdminProducts /></AdminGuard>} />
          <Route path="/admin/orders" element={<AdminGuard><AdminOrders /></AdminGuard>} />
          <Route path="/admin/overview" element={<AdminGuard><AdminOverview /></AdminGuard>} />
          <Route path="/orders/lookup" element={<OrderLookup />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
