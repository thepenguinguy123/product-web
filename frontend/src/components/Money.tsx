import { formatMoney } from '../format'

export default function Money({ amount }: { amount: number }) {
  return (
    <span style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      {formatMoney(amount)}
    </span>
  )
}
