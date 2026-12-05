import { Link } from 'react-router-dom'
import type { CartItem } from '../cart'
import { cartSubtotal, removeFromCart, updateQty } from '../cart'
import Money from '../components/Money'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

interface Props {
  cart: CartItem[]
  setCart: (items: CartItem[]) => void
}

export default function Cart({ cart, setCart }: Props) {
  const subtotal = cartSubtotal(cart)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  if (cart.length === 0) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto', textAlign: 'center', padding: '0 24px' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🛒</div>
        <h2 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C' }}>Giỏ hàng trống</h2>
        <Link to="/" style={{ color: '#118AB2' }}>← Tiếp tục mua hàng</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginBottom: 24 }}>Giỏ hàng</h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 32 }}>
        {cart.map(item => (
          <div key={item.product_id} style={{
            background: '#fff',
            borderRadius: 12,
            padding: 16,
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(7,59,76,0.06)',
          }}>
            <div style={{ width: 72, height: 72, borderRadius: 8, overflow: 'hidden', background: '#f0f4f5', flexShrink: 0 }}>
              {item.image ? (
                <img src={`/${item.image}`} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>📦</div>
              )}
            </div>
            <div style={{ flex: 1 }}>
              <Link to={`/products/${item.product_id}`} style={{ fontWeight: 600, color: '#073B4C', textDecoration: 'none', fontFamily: "'Instrument Sans', sans-serif" }}>
                {item.name}
              </Link>
              <div style={{ marginTop: 4, color: '#5a7a85', fontSize: 14 }}>
                <Money amount={item.price} /> / cái
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #cdd8db', borderRadius: 8, overflow: 'hidden' }}>
              <button onClick={() => setCart(updateQty(cart, item.product_id, item.quantity - 1))} style={qtyBtn}>−</button>
              <span style={{ padding: '0 14px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{item.quantity}</span>
              <button onClick={() => setCart(updateQty(cart, item.product_id, item.quantity + 1))} style={qtyBtn}>+</button>
            </div>
            <div style={{ minWidth: 100, textAlign: 'right', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: '#073B4C' }}>
              <Money amount={item.price * item.quantity} />
            </div>
            <button onClick={() => setCart(removeFromCart(cart, item.product_id))} style={deleteBtn} title="Xóa">✕</button>
          </div>
        ))}
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(7,59,76,0.06)', maxWidth: 360, marginLeft: 'auto' }}>
        <div style={rowStyle}>
          <span>Tạm tính</span>
          <Money amount={subtotal} />
        </div>
        <div style={rowStyle}>
          <span>Phí ship</span>
          {shipping === 0
            ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Miễn phí</span>
            : <Money amount={shipping} />
          }
        </div>
        {shipping > 0 && (
          <div style={{ fontSize: 12, color: '#5a7a85', marginBottom: 12 }}>
            Mua thêm <Money amount={SHIPPING_THRESHOLD - subtotal} /> để miễn phí ship
          </div>
        )}
        <div style={{ ...rowStyle, fontWeight: 700, fontSize: 18, borderTop: '1px solid #e0e9ec', paddingTop: 12, marginTop: 4 }}>
          <span>Tổng cộng</span>
          <Money amount={total} />
        </div>
        <Link to="/checkout" style={checkoutBtn}>Đặt hàng →</Link>
      </div>
    </div>
  )
}

const qtyBtn: React.CSSProperties = {
  background: 'none', border: 'none', padding: '6px 12px',
  cursor: 'pointer', fontSize: 16, color: '#073B4C',
}
const deleteBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: '#EF476F',
  cursor: 'pointer', fontSize: 16, padding: '4px 8px',
}
const rowStyle: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  marginBottom: 10, fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C',
}
const checkoutBtn: React.CSSProperties = {
  display: 'block', marginTop: 16, background: '#073B4C', color: '#fff',
  textDecoration: 'none', textAlign: 'center', borderRadius: 8, padding: '12px',
  fontFamily: "'Instrument Sans', sans-serif", fontWeight: 600, fontSize: 15,
}
