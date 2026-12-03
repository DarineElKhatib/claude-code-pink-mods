import { describe, expect, test } from 'claude-code/testing'

import { cat, meterLevel, toUsage, usageLines } from '../hooks/cat'

const usage = (rateLimits: { kind: string; percentUsed: number }[], usd: number, context = -1) => ({ rateLimits, usd, context })

describe('burn-cat', () => {
  test('happy under 25%, neutral from 25% to 50%, scared past 50%', async () => {
    expect(cat(0)[1]).toContain('^   ^')
    expect(cat(0.249)[1]).toContain('^   ^')
    expect(cat(0.25)[1]).toContain('o   o')
    expect(cat(0.5)[1]).toContain('o   o')
    expect(cat(0.51)[1]).toContain('O   O')
    expect(cat(1)[1]).toContain('O   O')
  })

  test('the cat plays with its ball, every frame the same size', async () => {
    for (const l of [0, 0.3, 0.9]) {
      for (let f = 0; f < 8; f++) {
        expect(cat(l, f).length).toBe(7)
        expect(cat(l, f).every(row => row.length === 23)).toBe(true)
        expect(cat(l, f)[6]).toContain('(@)')
      }
    }
    expect(cat(0, 4)).toEqual(cat(0, 0))
    expect(cat(0, 2)[5]).toContain('\\')
  })

  test('the level is the 5-hour window, else the spend', async () => {
    expect(meterLevel(usage([{ kind: 'seven_day', percentUsed: 90 }, { kind: 'five_hour', percentUsed: 30 }], 99))).toBe(0.3)
    expect(meterLevel(usage([], 0))).toBe(0)
    expect(meterLevel(usage([], 9))).toBe(0.5)
    expect(meterLevel(usage([], 500))).toBe(1)
  })

  test('every usage figure with a reading gets a line', async () => {
    const u = toUsage({
      rateLimits: [{ kind: 'five_hour', percentUsed: 42.4 }, { kind: 'seven_day', percentUsed: 9.6 }, { kind: 'spend_limit', percentUsed: 3 }],
      cost: { usd: 1.234 },
      context: { percent: 23 },
    })
    expect(usageLines(u)).toEqual([
      ['5h', '42%'],
      ['week', '10%'],
      ['spend', '3%'],
      ['context', '23%'],
      ['cost', '$1.23'],
    ])
    // Off a subscription and before the first response: only the spend.
    expect(usageLines(toUsage({ rateLimits: [], context: {} }))).toEqual([['cost', '$0.00']])
  })
})
