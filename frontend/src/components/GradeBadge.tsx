import { GRADE_LABELS, GRADE_COLORS, GRADE_TEXT } from '../format'

export default function GradeBadge({ grade }: { grade: string }) {
  return (
    <span style={{
      background: GRADE_COLORS[grade] ?? '#ccc',
      color: GRADE_TEXT[grade] ?? '#000',
      borderRadius: 6,
      padding: '2px 10px',
      fontSize: 13,
      fontWeight: 700,
      letterSpacing: 0.3,
      fontFamily: "'Instrument Sans', sans-serif",
    }}>
      {grade} · {GRADE_LABELS[grade] ?? grade}
    </span>
  )
}
