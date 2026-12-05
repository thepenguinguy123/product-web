import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { login } from '../auth'

export default function AdminLogin() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(username, password)
      navigate('/admin/overview')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: '0 24px' }}>
      <div style={{
        background: '#fff', borderRadius: 16,
        padding: 36, boxShadow: '0 4px 24px rgba(7,59,76,0.10)',
      }}>
        <h1 style={{
          fontFamily: "'Instrument Sans', sans-serif",
          color: '#073B4C', fontSize: 22, marginBottom: 6,
        }}>
          Đăng nhập Admin
        </h1>
        <p style={{ color: '#5a7a85', fontSize: 14, marginBottom: 28 }}>
          Take Ownership
        </p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: 13, color: '#073B4C', fontWeight: 600, marginBottom: 6 }}>
              Tên đăng nhập
            </label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="admin"
              required
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 8,
                border: '1.5px solid #cdd8db', fontSize: 15, boxSizing: 'border-box',
                fontFamily: "'Instrument Sans', sans-serif", outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 13, color: '#073B4C', fontWeight: 600, marginBottom: 6 }}>
              Mật khẩu
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%', padding: '10px 14px', borderRadius: 8,
                border: '1.5px solid #cdd8db', fontSize: 15, boxSizing: 'border-box',
                fontFamily: "'Instrument Sans', sans-serif", outline: 'none',
              }}
            />
          </div>

          {error && (
            <p style={{ color: '#EF476F', fontSize: 14, margin: 0, fontWeight: 500 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              background: '#073B4C', color: '#fff', border: 'none',
              borderRadius: 8, padding: '12px', fontSize: 15,
              fontFamily: "'Instrument Sans', sans-serif", fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1, marginTop: 4,
            }}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  )
}
