import { Link } from 'react-router-dom'
import Money from '../components/Money'

interface Props {
  orderCode: string
  orderTotal: number
}

export default function Confirmation({ orderCode, orderTotal }: Props) {
  if (!orderCode) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <p>Không tìm thấy đơn hàng. <Link to="/">Về trang chủ</Link></p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center', padding: '0 24px' }}>
      <div style={{ fontSize: 72, marginBottom: 16 }}>✅</div>
      <h1 style={{ fontFamily: "'Instrument Sans', sans-serif", color: '#073B4C', marginBottom: 8 }}>
        Đặt hàng thành công!
      </h1>
      <p style={{ color: '#5a7a85', marginBottom: 24, fontFamily: "'Instrument Serif', serif", fontSize: 18 }}>
        Cảm ơn bạn đã mua sắm tại Take Ownership.
      </p>
      <div style={{
        background: '#fff', borderRadius: 12, padding: 24,
        boxShadow: '0 2px 12px rgba(7,59,76,0.08)', marginBottom: 32,
      }}>
        <div style={{ marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: '#5a7a85' }}>Mã đơn hàng</span>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 22, fontWeight: 700, color: '#073B4C', marginTop: 4 }}>
            {orderCode}
          </div>
        </div>
        <div>
          <span style={{ fontSize: 13, color: '#5a7a85' }}>Tổng thanh toán</span>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 700, color: '#06D6A0', marginTop: 4 }}>
            <Money amount={orderTotal} />
          </div>
        </div>
      </div>
      <Link to="/" style={{
        display: 'inline-block', background: '#073B4C', color: '#fff',
        textDecoration: 'none', borderRadius: 8, padding: '12px 32px',
        fontFamily: "'Instrument Sans', sans-serif", fontWeight: 600,
      }}>
        Tiếp tục mua hàng
      </Link>
    </div>
  )
}
