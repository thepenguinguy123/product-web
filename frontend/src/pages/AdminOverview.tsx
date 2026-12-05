import { useState, useEffect } from 'react'
import { getAdminOverview } from '../api'
import Money from '../components/Money'
import { Link } from 'react-router-dom'
import type { Product } from '../api'

interface Overview {
  revenue: number
  order_count: number
  low_stock: Product[]
}

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null)

  useEffect(() => {
    getAdminOverview().then(setData)
  }, [])

  if (!data) return <div style={{ padding: 40, color: '#5a7a85' }}>Đang tải...</div>

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', margin: 0 }}>Tổng quan</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/admin/products" style={linkBtn}>Sản phẩm</Link>
          <Link to="/admin/orders" style={linkBtn}>Đơn hàng</Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        <StatCard label="Doanh thu" value={<Money amount={data.revenue} />} color="#06D6A0" />
        <StatCard label="Đơn hàng" value={data.order_count} color="#FFC145" />
        <StatCard label="Hàng sắp hết" value={data.low_stock.length} color="#EF476F" />
      </div>

      {data.low_stock.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(7,59,76,0.07)' }}>
          <h2 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginTop: 0, fontSize: 17 }}>
            Sắp hết hàng (tồn kho ≤ 3)
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: '#f0f4f5' }}>
                {['Sản phẩm', 'Tồn kho'].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.low_stock.map(p => (
                <tr key={p.id}>
                  <td style={tdStyle}>{p.name}</td>
                  <td style={{ ...tdStyle, color: p.stock === 0 ? '#EF476F' : '#FFC145', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                    {p.stock === 0 ? 'Hết hàng' : p.stock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(7,59,76,0.07)', borderTop: `4px solid ${color}` }}>
      <div style={{ fontSize: 13, color: '#5a7a85', marginBottom: 8, fontFamily: "'Instrument Sans', sans-serif" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#073B4C', fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
    </div>
  )
}

const thStyle: React.CSSProperties = { padding: '10px 14px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#5a7a85', fontFamily: "'Instrument Sans', sans-serif" }
const tdStyle: React.CSSProperties = { padding: '10px 14px', borderBottom: '1px solid #f0f4f5', color: '#073B4C' }
const linkBtn: React.CSSProperties = { background: '#f0f4f5', color: '#073B4C', textDecoration: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontFamily: "'Instrument Sans', sans-serif", fontWeight: 500 }
