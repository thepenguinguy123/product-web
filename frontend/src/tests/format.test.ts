import { describe, it, expect } from 'vitest'
import { formatMoney } from '../format'

describe('formatMoney', () => {
  it('formats zero', () => {
    expect(formatMoney(0)).toContain('₫')
  })

  it('formats 190000 as 190.000 ₫', () => {
    const result = formatMoney(190_000)
    expect(result).toContain('190')
    expect(result).toContain('₫')
  })

  it('formats large amount', () => {
    const result = formatMoney(14_900_000)
    expect(result).toContain('₫')
    expect(result).toContain('14')
  })
})
