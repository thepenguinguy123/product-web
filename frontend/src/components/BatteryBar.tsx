interface Props {
  value: number | null
  showLabel?: boolean
}

function barColor(v: number) {
  if (v >= 80) return '#06D6A0'
  if (v >= 50) return '#FFC145'
  return '#EF476F'
}

export default function BatteryBar({ value, showLabel = true }: Props) {
  if (value === null) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        flex: 1,
        height: 8,
        background: '#e0e9ec',
        borderRadius: 4,
        overflow: 'hidden',
        minWidth: 60,
      }}>
        <div style={{
          width: `${value}%`,
          height: '100%',
          background: barColor(value),
          borderRadius: 4,
          transition: 'width 0.3s',
        }} />
      </div>
      {showLabel && (
        <span style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          color: '#073B4C',
          minWidth: 38,
        }}>{value}%</span>
      )}
    </div>
  )
}
