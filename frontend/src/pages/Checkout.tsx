import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { CartItem } from '../cart'
import { cartSubtotal } from '../cart'
import { createOrder } from '../api'
import Money from '../components/Money'

const SHIPPING_THRESHOLD = 500_000
const SHIPPING_FEE = 30_000

interface Props {
  cart: CartItem[]
  setCart: (items: CartItem[]) => void
  setLastOrder: (code: string, total: number) => void
}

function validatePhone(phone: string): string {
  if (!phone) return 'Vui lòng nhập số điện thoại'
  if (!/^0\d{9}$/.test(phone)) return 'Số điện thoại phải có 10 chữ số bắt đầu bằng 0'
  return ''
}

function validateEmail(email: string): string {
  if (!email) return 'Vui lòng nhập email'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Email không hợp lệ'
  return ''
}

export default function Checkout({ cart, setCart, setLastOrder }: Props) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

  const subtotal = cartSubtotal(cart)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  if (cart.length === 0) {
    navigate('/')
    return null
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Vui lòng nhập họ tên'
    const phoneErr = validatePhone(form.phone)
    if (phoneErr) e.phone = phoneErr
    const emailErr = validateEmail(form.email)
    if (emailErr) e.email = emailErr
    if (!form.address.trim()) e.address = 'Vui lòng nhập địa chỉ'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)
    setApiError('')
    try {
      const order = await createOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        lines: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
      })
      setLastOrder(order.code, order.total)
      setCart([])
      navigate('/confirmation')
    } catch (err: any) {
      setApiError(err.message || 'Đặt hàng thất bại')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginBottom: 32 }}>Thanh toán</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
        <form onSubmit={handleSubmit} noValidate>
          <h2 style={sectionTitle}>Thông tin giao hàng</h2>
          <Field label="Họ và tên" error={errors.name}>
            <input style={inputStyle} value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Nguyễn Văn A" />
          </Field>
          <Field label="Số điện thoại" error={errors.phone}>
            <input style={inputStyle} value={form.phone} type="tel"
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="0901234567" />
          </Field>
          <Field label="Email" error={errors.email}>
            <input style={inputStyle} value={form.email} type="email"
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="email@example.com" />
          </Field>
          <Field label="Địa chỉ" error={errors.address}>
            <input style={inputStyle} value={form.address}
              onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
              placeholder="123 Đường ABC, Quận 1, TP.HCM" />
          </Field>
          {apiError && <p style={{ color: '#EF476F', marginBottom: 12 }}>{apiError}</p>}
          <button type="submit" disabled={submitting} style={submitBtn}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </button>
        </form>

        <div>
          <h2 style={sectionTitle}>Đơn hàng</h2>
          {cart.map(item => (
            <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 14, color: '#073B4C' }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontFamily: "'JetBrains Mono', monospace" }}><Money amount={item.price * item.quantity} /></span>
            </div>
          ))}
          <div style={{ borderTop: '1px solid #e0e9ec', marginTop: 12, paddingTop: 12 }}>
            <div style={rowStyle}><span>Tạm tính</span><Money amount={subtotal} /></div>
            <div style={rowStyle}><span>Phí ship</span>{shipping === 0 ? <span style={{ color: '#06D6A0', fontWeight: 600 }}>Miễn phí</span> : <Money amount={shipping} />}</div>
            <div style={{ ...rowStyle, fontWeight: 700, fontSize: 17, borderTop: '1px solid #e0e9ec', paddingTop: 10, marginTop: 4 }}>
              <span>Tổng cộng</span><Money amount={total} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: 14, color: '#073B4C', fontFamily: "'Instrument Sans', sans-serif" }}>
        {label}
      </label>
      {children}
      {error && <p style={{ margin: '4px 0 0', color: '#EF476F', fontSize: 12 }}>{error}</p>}
    </div>
  )
}

const sectionTitle: React.CSSProperties = { fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', fontSize: 18, marginBottom: 20 }
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', borderRadius: 8, border: '1.5px solid #cdd8db',
  fontFamily: "'Instrument Sans', sans-serif", fontSize: 14, color: '#073B4C', boxSizing: 'border-box',
}
const submitBtn: React.CSSProperties = {
  width: '100%', padding: '12px', background: '#073B4C', color: '#fff',
  border: 'none', borderRadius: 8, fontFamily: "'Instrument Sans', sans-serif",
  fontWeight: 600, fontSize: 15, cursor: 'pointer', marginTop: 8,
}
const rowStyle: React.CSSProperties = {
  display: 'flex', justifyContent: 'space-between', marginBottom: 8,
  fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C',
}
