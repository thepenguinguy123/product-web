import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, getMeta, type Product, type Meta } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [meta, setMeta] = useState<Meta | null>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMeta().then(setMeta)
  }, [])

  useEffect(() => {
    setLoading(true)
    getProducts({ search, category, grade, sort })
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [search, category, grade, sort])

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginBottom: 8 }}>
        Thiết bị tái chế chất lượng
      </h1>
      <p style={{ color: '#5a7a85', fontFamily: "'Instrument Serif', serif", fontSize: 18, marginBottom: 32 }}>
        Mỗi thiết bị đều được kiểm tra kỹ — bạn thấy đúng những gì bạn nhận được.
      </p>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <input
          type="search"
          placeholder="Tìm kiếm..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}>
          <option value="">Tất cả danh mục</option>
          {meta?.categories.map(c => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={inputStyle}>
          <option value="">Tất cả tình trạng</option>
          {meta?.grades.map(g => (
            <option key={g.code} value={g.code}>{g.code} – {g.name}</option>
          ))}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} style={inputStyle}>
          <option value="">Sắp xếp</option>
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="battery_desc">Pin cao nhất</option>
          <option value="battery_asc">Pin thấp nhất</option>
        </select>
      </div>

      {loading ? (
        <p style={{ color: '#5a7a85' }}>Đang tải...</p>
      ) : products.length === 0 ? (
        <p style={{ color: '#5a7a85' }}>Không tìm thấy sản phẩm nào.</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 24,
        }}>
          {products.map(p => (
            <Link key={p.id} to={`/products/${p.id}`} style={{ textDecoration: 'none' }}>
              <div style={{
                background: '#fff',
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(7,59,76,0.07)',
                transition: 'transform 0.15s, box-shadow 0.15s',
                cursor: 'pointer',
              }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                  ;(e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(7,59,76,0.13)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform = ''
                  ;(e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(7,59,76,0.07)'
                }}
              >
                <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden', background: '#f0f4f5' }}>
                  {p.image ? (
                    <img
                      src={`/${p.image}`}
                      alt={p.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cdd8db', fontSize: 48 }}>📦</div>
                  )}
                  {p.stock === 0 && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(7,59,76,0.55)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>Hết hàng</span>
                    </div>
                  )}
                </div>
                <div style={{ padding: '14px 16px 16px' }}>
                  <div style={{ marginBottom: 8 }}>
                    <GradeBadge grade={p.grade} />
                  </div>
                  <h3 style={{
                    margin: '0 0 4px',
                    fontFamily: "'Instrument Sans', sans-serif",
                    fontSize: 15,
                    fontWeight: 600,
                    color: '#073B4C',
                    lineHeight: 1.3,
                  }}>{p.name}</h3>
                  {p.battery !== null && (
                    <div style={{ margin: '8px 0', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 12, color: '#5a7a85' }}>Pin:</span>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600, color: '#073B4C' }}>{p.battery}%</span>
                      <BatteryBar value={p.battery} showLabel={false} />
                    </div>
                  )}
                  <div style={{ marginTop: 10, fontWeight: 700, fontSize: 17, color: '#073B4C' }}>
                    <Money amount={p.price} />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: 8,
  border: '1.5px solid #cdd8db',
  fontFamily: "'Instrument Sans', sans-serif",
  fontSize: 14,
  color: '#073B4C',
  background: '#fff',
  outline: 'none',
  minWidth: 150,
}
