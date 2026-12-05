import { Link, useNavigate, useLocation } from 'react-router-dom'
import { cartCount } from '../cart'
import type { CartItem } from '../cart'
import { getToken, clearToken } from '../auth'

interface Props {
  cart: CartItem[]
}

export default function Header({ cart }: Props) {
  const count = cartCount(cart)
  const navigate = useNavigate()
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const loggedIn = !!getToken()

  function handleLogout() {
    clearToken()
    navigate('/admin/login')
  }
  return (
    <header style={{
      background: '#fff',
      borderBottom: '1px solid #e0e9ec',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '0 24px',
        height: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{
            fontFamily: "'Instrument Sans', sans-serif",
            fontWeight: 700,
            fontSize: 22,
            color: '#06D6A0',
            letterSpacing: -0.5,
          }}>Take Ownership</span>
        </Link>
        <nav style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <Link to="/" style={{ color: '#073B4C', textDecoration: 'none', fontWeight: 500 }}>Cửa hàng</Link>
          <Link to="/orders/lookup" style={{ color: '#073B4C', textDecoration: 'none', fontWeight: 500 }}>Tra cứu đơn</Link>
          <Link to="/cart" style={{
            color: '#073B4C',
            textDecoration: 'none',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <span>Giỏ hàng</span>
            {count > 0 && (
              <span style={{
                background: '#EF476F',
                color: '#fff',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 700,
                minWidth: 20,
                height: 20,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 6px',
                fontFamily: "'JetBrains Mono', monospace",
              }}>{count}</span>
            )}
          </Link>
          <Link to="/admin/products" style={{ color: '#118AB2', textDecoration: 'none', fontWeight: 500, fontSize: 14 }}>Admin</Link>
          {isAdmin && loggedIn && (
            <button onClick={handleLogout} style={{
              background: 'none', border: '1.5px solid #EF476F', borderRadius: 6,
              color: '#EF476F', cursor: 'pointer', fontSize: 13, fontWeight: 600,
              padding: '4px 12px', fontFamily: "'Instrument Sans', sans-serif",
            }}>Đăng xuất</button>
          )}
        </nav>
      </div>
    </header>
  )
}
