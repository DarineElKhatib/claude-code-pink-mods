import { describe, expect, test } from 'claude-code/testing'

import { cat, meterLevel } from '../hooks/cat'

describe('burn-cat', () => {
  test('happy under 25%, neutral from 25% to 50%, scared past 50%', async () => {
    expect(cat(0)[1]).toContain('^   ^')
    expect(cat(0.249)[1]).toContain('^   ^')
    expect(cat(0.25)[1]).toContain('o   o')
    expect(cat(0.5)[1]).toContain('o   o')
    expect(cat(0.51)[1]).toContain('O   O')
    expect(cat(1)[1]).toContain('O   O')
    for (const l of [0, 0.3, 0.9]) {
      expect(cat(l).length).toBe(7)
      expect(cat(l).every(row => row.length === 17)).toBe(true)
    }
  })

  test('the level is the 5-hour window, else the spend', async () => {
    expect(meterLevel([{ kind: 'seven_day', percentUsed: 90 }, { kind: 'five_hour', percentUsed: 30 }], 99)).toBe(0.3)
    expect(meterLevel([], 0)).toBe(0)
    expect(meterLevel([], 9)).toBe(0.5)
    expect(meterLevel([], 500)).toBe(1)
  })
})
