import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct, type Product } from '../api'
import GradeBadge from '../components/GradeBadge'
import BatteryBar from '../components/BatteryBar'
import Money from '../components/Money'
import { GRADE_LABELS, CATEGORY_LABELS } from '../format'
import type { CartItem } from '../cart'

interface Props {
  onAddToCart: (item: CartItem) => void
}

export default function ProductPage({ onAddToCart }: Props) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    getProduct(id).then(setProduct).catch(() => navigate('/'))
  }, [id])

  if (!product) return <div style={{ padding: 40, textAlign: 'center', color: '#5a7a85' }}>Đang tải...</div>

  const soldOut = product.stock === 0

  function handleAdd() {
    if (!product) return
    if (qty < 1 || qty > product.stock) {
      setError(`Số lượng phải từ 1 đến ${product.stock}`)
      return
    }
    setError('')
    onAddToCart({
      product_id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: qty,
      stock: product.stock,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
      <button onClick={() => navigate(-1)} style={backBtn}>← Quay lại</button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 24 }}>
        <div>
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#f0f4f5', aspectRatio: '4/3' }}>
            {product.image ? (
              <img
                src={`/${product.image}`}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64 }}>📦</div>
            )}
          </div>
        </div>

        <div>
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontSize: 13, color: '#5a7a85' }}>{CATEGORY_LABELS[product.category] ?? product.category}</span>
          </div>
          <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", fontSize: 26, color: '#073B4C', margin: '0 0 12px' }}>
            {product.name}
          </h1>
          <div style={{ marginBottom: 12 }}>
            <GradeBadge grade={product.grade} />
            <p style={{ margin: '8px 0 0', fontSize: 13, color: '#5a7a85' }}>
              {GRADE_LABELS[product.grade]}: {gradeDesc(product.grade)}
            </p>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#5a7a85', marginBottom: 4 }}>Sức khỏe pin</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BatteryBar value={product.battery} />
              </div>
            </div>
          )}

          <div style={{ fontSize: 28, fontWeight: 700, color: '#073B4C', marginBottom: 16 }}>
            <Money amount={product.price} />
          </div>

          <p style={{ color: '#5a7a85', fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
            {product.description}
          </p>

          <div style={{ marginBottom: 16, fontSize: 14, color: soldOut ? '#EF476F' : '#06D6A0', fontWeight: 600 }}>
            {soldOut ? 'Hết hàng' : `Còn ${product.stock} sản phẩm`}
          </div>

          {!soldOut && (
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid #cdd8db', borderRadius: 8, overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={qtyBtn}>−</button>
                <span style={{ padding: '0 16px', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={qtyBtn}>+</button>
              </div>
              <button onClick={handleAdd} style={{
                ...addBtn,
                background: added ? '#06D6A0' : '#073B4C',
              }}>
                {added ? '✓ Đã thêm' : 'Thêm vào giỏ'}
              </button>
            </div>
          )}
          {error && <p style={{ color: '#EF476F', fontSize: 13 }}>{error}</p>}
        </div>
      </div>
    </div>
  )
}

function gradeDesc(grade: string) {
  const map: Record<string, string> = {
    A: 'Gần như không có vết xước, trông như mới.',
    B: 'Vài vết xước nhỏ nhưng hoạt động hoàn hảo.',
    C: 'Có vết trầy rõ nhưng hoạt động đầy đủ.',
    Parts: 'Dùng để lấy linh kiện, không đảm bảo hoạt động.',
  }
  return map[grade] ?? ''
}

const backBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#118AB2',
  cursor: 'pointer',
  fontSize: 14,
  padding: 0,
  fontFamily: "'Instrument Sans', sans-serif",
}

const qtyBtn: React.CSSProperties = {
  background: 'none',
  border: 'none',
  padding: '8px 14px',
  cursor: 'pointer',
  fontSize: 18,
  color: '#073B4C',
}

const addBtn: React.CSSProperties = {
  padding: '10px 24px',
  borderRadius: 8,
  border: 'none',
  color: '#fff',
  fontFamily: "'Instrument Sans', sans-serif",
  fontWeight: 600,
  fontSize: 15,
  cursor: 'pointer',
  transition: 'background 0.2s',
}
