import { useState } from 'react'
import { lookupOrdersByPhone, type Order } from '../api'
import Money from '../components/Money'

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

const STATUS_LABEL: Record<string, string> = {
  New: 'Mới',
  Shipping: 'Đang giao',
  Completed: 'Hoàn thành',
  Cancelled: 'Đã huỷ',
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function validatePhone(v: string) {
    return /^0\d{9}$/.test(v)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validatePhone(phone)) {
      setError('Số điện thoại phải gồm 10 chữ số bắt đầu bằng 0.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await lookupOrdersByPhone(phone)
      setOrders(result)
    } catch {
      setError('Không thể tra cứu. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '48px auto', padding: '0 24px' }}>
      <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginBottom: 8 }}>
        Tra cứu đơn hàng
      </h1>
      <p style={{ color: '#5a7a85', marginBottom: 28 }}>
        Nhập số điện thoại bạn dùng khi đặt hàng.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        <input
          type="text"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          placeholder="0901234567"
          maxLength={10}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: 8,
            border: error ? '1.5px solid #EF476F' : '1.5px solid #cdd8db',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 15,
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            background: '#073B4C',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '10px 24px',
            fontFamily: "'Instrument Sans', sans-serif",
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? 'Đang tìm...' : 'Tra cứu'}
        </button>
      </form>

      {error && (
        <p style={{ color: '#EF476F', marginBottom: 24, fontWeight: 500 }}>{error}</p>
      )}

      {orders !== null && orders.length === 0 && (
        <div style={{
          background: '#fff', borderRadius: 12, padding: 32,
          textAlign: 'center', color: '#5a7a85',
          boxShadow: '0 2px 12px rgba(7,59,76,0.07)',
        }}>
          Không tìm thấy đơn hàng nào cho số điện thoại này.
        </div>
      )}

      {orders && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <div key={order.id} style={{
              background: '#fff', borderRadius: 12, padding: 24,
              boxShadow: '0 2px 12px rgba(7,59,76,0.07)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <span style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 700, fontSize: 16, color: '#073B4C',
                  }}>
                    {order.code}
                  </span>
                  <div style={{ fontSize: 13, color: '#5a7a85', marginTop: 4 }}>
                    {new Date(order.created_at).toLocaleDateString('vi-VN')}
                  </div>
                </div>
                <span style={{
                  background: STATUS_COLORS[order.status] ?? '#cdd8db',
                  color: ['New', 'Shipping'].includes(order.status) ? '#fff' : '#073B4C',
                  borderRadius: 999,
                  padding: '4px 14px',
                  fontSize: 13,
                  fontWeight: 600,
                }}>
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, marginBottom: 16 }}>
                <tbody>
                  {order.lines.map((line, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #f0f4f5' }}>
                      <td style={{ padding: '6px 0', color: '#073B4C' }}>{line.product_name}</td>
                      <td style={{ padding: '6px 0', color: '#5a7a85', textAlign: 'center' }}>x{line.quantity}</td>
                      <td style={{ padding: '6px 0', textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}>
                        <Money amount={line.unit_price * line.quantity} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#5a7a85', marginBottom: 4 }}>
                <span>Phí giao hàng</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                  {order.shipping === 0 ? 'Miễn phí' : <Money amount={order.shipping} />}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#073B4C' }}>
                <span>Tổng cộng</span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#06D6A0' }}>
                  <Money amount={order.total} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
