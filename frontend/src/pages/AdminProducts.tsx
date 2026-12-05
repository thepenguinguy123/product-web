import { useState, useEffect } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, getMeta, type Product, type Meta } from '../api'
import GradeBadge from '../components/GradeBadge'
import Money from '../components/Money'
import { CATEGORY_LABELS } from '../format'
import { Link } from 'react-router-dom'

const EMPTY: Omit<Product, 'id'> = {
  name: '', category: 'laptop', grade: 'A', battery: null,
  price: 0, stock: 0, description: '', image: null,
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [meta, setMeta] = useState<Meta | null>(null)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY)
  const [showForm, setShowForm] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function load() {
    const [prods, m] = await Promise.all([getProducts(), getMeta()])
    setProducts(prods)
    setMeta(m)
  }

  useEffect(() => { load() }, [])

  function openNew() {
    setEditing(null)
    setForm(EMPTY)
    setError('')
    setShowForm(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({ name: p.name, category: p.category, grade: p.grade, battery: p.battery, price: p.price, stock: p.stock, description: p.description, image: p.image })
    setError('')
    setShowForm(true)
  }

  async function handleSave() {
    if (!form.name.trim()) { setError('Tên sản phẩm không được để trống'); return }
    if (form.price <= 0) { setError('Giá phải lớn hơn 0'); return }
    setError('')
    try {
      if (editing) {
        await updateProduct(editing.id, form)
      } else {
        await createProduct(form)
      }
      setShowForm(false)
      load()
    } catch (e: any) {
      setError(e.message)
    }
  }

  async function handleDelete(id: string) {
    await deleteProduct(id)
    setDeleteConfirm(null)
    load()
  }

  const needsBattery = ['laptop', 'dien-thoai', 'may-tinh-bang'].includes(form.category)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', margin: 0 }}>Quản lý sản phẩm</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/admin/orders" style={linkBtn}>Đơn hàng</Link>
          <Link to="/admin/overview" style={linkBtn}>Tổng quan</Link>
          <button onClick={openNew} style={addBtn}>+ Thêm sản phẩm</button>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 8px rgba(7,59,76,0.07)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0f4f5' }}>
              {['Sản phẩm', 'Danh mục', 'Tình trạng', 'Pin', 'Giá', 'Kho', ''].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr key={p.id} style={{ background: i % 2 === 0 ? '#fff' : '#fafcfc' }}>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {p.image && <img src={`/${p.image}`} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 6 }} />}
                    <span style={{ fontWeight: 600, color: '#073B4C', fontFamily: "'Instrument Sans', sans-serif" }}>{p.name}</span>
                  </div>
                </td>
                <td style={tdStyle}>{CATEGORY_LABELS[p.category] ?? p.category}</td>
                <td style={tdStyle}><GradeBadge grade={p.grade} /></td>
                <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace" }}>{p.battery !== null ? `${p.battery}%` : '—'}</td>
                <td style={tdStyle}><Money amount={p.price} /></td>
                <td style={{ ...tdStyle, color: p.stock === 0 ? '#EF476F' : '#073B4C', fontFamily: "'JetBrains Mono', monospace" }}>{p.stock}</td>
                <td style={tdStyle}>
                  <button onClick={() => openEdit(p)} style={editBtn}>Sửa</button>
                  <button onClick={() => setDeleteConfirm(p.id)} style={delBtn}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete confirm modal */}
      {deleteConfirm && (
        <Modal onClose={() => setDeleteConfirm(null)}>
          <h3 style={{ marginTop: 0, color: '#073B4C' }}>Xác nhận xóa?</h3>
          <p style={{ color: '#5a7a85' }}>Hành động này không thể hoàn tác.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button onClick={() => setDeleteConfirm(null)} style={cancelBtn}>Hủy</button>
            <button onClick={() => handleDelete(deleteConfirm!)} style={{ ...addBtn, background: '#EF476F' }}>Xóa</button>
          </div>
        </Modal>
      )}

      {/* Add/Edit form */}
      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <h3 style={{ marginTop: 0, color: '#073B4C' }}>{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
          <FormField label="Tên">
            <input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </FormField>
          <FormField label="Danh mục">
            <select style={inputStyle} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value, battery: ['laptop','dien-thoai','may-tinh-bang'].includes(e.target.value) ? (f.battery ?? 100) : null }))}>
              {meta?.categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Tình trạng">
            <select style={inputStyle} value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))}>
              {meta?.grades.map(g => <option key={g.code} value={g.code}>{g.code} – {g.name}</option>)}
            </select>
          </FormField>
          {needsBattery && (
            <FormField label="Pin (%)">
              <input style={inputStyle} type="number" min={0} max={100} value={form.battery ?? ''} onChange={e => setForm(f => ({ ...f, battery: parseInt(e.target.value) || null }))} />
            </FormField>
          )}
          <FormField label="Giá (VND)">
            <input style={inputStyle} type="number" min={0} value={form.price} onChange={e => setForm(f => ({ ...f, price: parseInt(e.target.value) || 0 }))} />
          </FormField>
          <FormField label="Tồn kho">
            <input style={inputStyle} type="number" min={0} value={form.stock} onChange={e => setForm(f => ({ ...f, stock: parseInt(e.target.value) || 0 }))} />
          </FormField>
          <FormField label="Mô tả">
            <textarea style={{ ...inputStyle, height: 80, resize: 'vertical' }} value={form.description ?? ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </FormField>
          <FormField label="Ảnh (đường dẫn)">
            <input style={inputStyle} value={form.image ?? ''} onChange={e => setForm(f => ({ ...f, image: e.target.value || null }))} placeholder="images/file.jpg" />
          </FormField>
          {error && <p style={{ color: '#EF476F', fontSize: 13, marginBottom: 12 }}>{error}</p>}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button onClick={() => setShowForm(false)} style={cancelBtn}>Hủy</button>
            <button onClick={handleSave} style={addBtn}>Lưu</button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(7,59,76,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#fff', borderRadius: 12, padding: 28, minWidth: 400, maxWidth: 540, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 8px 40px rgba(7,59,76,0.18)' }}>
        {children}
      </div>
    </div>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: 13, color: '#073B4C', fontFamily: "'Instrument Sans', sans-serif" }}>{label}</label>
      {children}
    </div>
  )
}

const thStyle: React.CSSProperties = { padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: '#5a7a85', fontFamily: "'Instrument Sans', sans-serif" }
const tdStyle: React.CSSProperties = { padding: '12px 16px', fontSize: 14, color: '#073B4C', borderBottom: '1px solid #f0f4f5' }
const addBtn: React.CSSProperties = { background: '#073B4C', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontFamily: "'Instrument Sans', sans-serif", fontWeight: 600, fontSize: 14 }
const editBtn: React.CSSProperties = { background: '#f0f4f5', color: '#073B4C', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 13, marginRight: 6 }
const delBtn: React.CSSProperties = { background: 'none', color: '#EF476F', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', fontSize: 13 }
const cancelBtn: React.CSSProperties = { background: '#f0f4f5', color: '#073B4C', border: 'none', borderRadius: 8, padding: '8px 18px', cursor: 'pointer', fontFamily: "'Instrument Sans', sans-serif", fontWeight: 600 }
const inputStyle: React.CSSProperties = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #cdd8db', fontFamily: "'Instrument Sans', sans-serif", fontSize: 14, color: '#073B4C', boxSizing: 'border-box' }
const linkBtn: React.CSSProperties = { background: '#f0f4f5', color: '#073B4C', textDecoration: 'none', borderRadius: 8, padding: '8px 16px', fontSize: 14, fontFamily: "'Instrument Sans', sans-serif", fontWeight: 500 }
