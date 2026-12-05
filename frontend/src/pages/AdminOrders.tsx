import { useState, useEffect } from 'react'
import { getOrders, updateOrderStatus, type Order } from '../api'
import Money from '../components/Money'
import { STATUS_LABELS } from '../format'
import { Link } from 'react-router-dom'

const STATUS_OPTIONS = ['New', 'Shipping', 'Completed', 'Cancelled']

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const data = await getOrders()
    setOrders(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleStatus(orderId: string, status: string) {
    await updateOrderStatus(orderId, status)
    load()
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', margin: 0 }}>Quản lý đơn hàng</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/admin/products" style={linkBtn}>Sản phẩm</Link>
          <Link to="/admin/overview" style={linkBtn}>Tổng quan</Link>
        </div>
      </div>

      {loading ? <p style={{ color: '#5a7a85' }}>Đang tải...</p> : (
        <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(7,59,76,0.07)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f0f4f5' }}>
                {['Mã đơn', 'Khách hàng', 'Ngày đặt', 'Tổng tiền', 'Trạng thái', 'Chi tiết'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((o, i) => (
                <>
                  <tr key={o.id} style={{ background: i % 2 === 0 ? '#fff' : '#fafcfc' }}>
                    <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontWeight: 700 }}>{o.code}</td>
                    <td style={tdStyle}>
                      <div style={{ fontWeight: 600 }}>{o.customer_name}</div>
                      <div style={{ fontSize: 12, color: '#5a7a85' }}>{o.customer_phone}</div>
                    </td>
                    <td style={{ ...tdStyle, fontSize: 13, color: '#5a7a85' }}>
                      {new Date(o.created_at).toLocaleDateString('vi-VN')}
                    </td>
                    <td style={tdStyle}><Money amount={o.total} /></td>
                    <td style={tdStyle}>
                      <select
                        value={o.status}
                        onChange={e => handleStatus(o.id, e.target.value)}
                        style={{
                          background: STATUS_COLORS[o.status] + '22',
                          color: STATUS_COLORS[o.status],
                          border: `1.5px solid ${STATUS_COLORS[o.status]}44`,
                          borderRadius: 6,
                          padding: '4px 10px',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: "'Instrument Sans', sans-serif",
                        }}
                      >
                        {STATUS_OPTIONS.map(s => (
                          <option key={s} value={s}>{STATUS_LABELS[s] ?? s}</option>
                        ))}
                      </select>
                    </td>
                    <td style={tdStyle}>
                      <button onClick={() => setExpanded(expanded === o.id ? null : o.id)} style={expandBtn}>
                        {expanded === o.id ? '▲' : '▼'}
                      </button>
                    </td>
                  </tr>
                  {expanded === o.id && (
                    <tr key={o.id + '-detail'} style={{ background: '#f8fbfc' }}>
                      <td colSpan={6} style={{ padding: '12px 24px' }}>
                        <div style={{ fontSize: 13, color: '#5a7a85', marginBottom: 8 }}>
                          {o.customer_email} · {o.customer_address}
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                          <thead>
                            <tr>
                              {['Sản phẩm', 'Đơn giá', 'SL', 'Thành tiền'].map(h => (
                                <th key={h} style={{ textAlign: 'left', padding: '4px 8px', color: '#5a7a85', fontWeight: 600 }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {o.lines.map((l, j) => (
                              <tr key={j}>
                                <td style={{ padding: '4px 8px' }}>{l.product_name}</td>
                                <td style={{ padding: '4px 8px', fontFamily: "'JetBrains Mono', monospace" }}><Money amount={l.unit_price} /></td>
                                <td style={{ padding: '4px 8px' }}>{l.quantity}</td>
                                <td style={{ padding: '4px 8px', fontFamily: "'JetBrains Mono', monospace" }}><Money amount={l.unit_price * l.quantity} /></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div style={{ marginTop: 8, fontSize: 13, color: '#073B4C' }}>
                          Ship: <Money amount={o.shipping} /> · Tổng: <strong><Money amount={o.total} /></strong>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && <p style={{ padding: 24, color: '#5a7a85', textAlign: 'center' }}>Chưa có đơn hàng nào.</p>}
        </div>
      )}
    </div>
  )
}

const thStyle: React.CSSProperties = { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#5a7a85', fontFamily: "'Instrument Sans', sans-serif" }
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 14, color: '#073B4C', borderBottom: '1px solid #f0f4f5' }
const expandBtn: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', color: '#118AB2', fontSize: 14, padding: '4px 8px' }
const linkBtn: React.CSSProperties = { background: '#f0f4f5', color: '#073B4C', textDecoration: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontFamily: "'Instrument Sans', sans-serif", fontWeight: 500 }
