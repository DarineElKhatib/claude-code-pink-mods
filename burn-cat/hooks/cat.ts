/** Pure helpers for burn-cat: the usage figures, how full the meter is, and the cat for that. */

import type { Usage } from '../types'

/** The figures burn-cat keeps out of `$.session.usage()` or a `session.measure` event. */
export const toUsage = (u: { rateLimits: Usage['rateLimits']; cost?: { usd: number }; context: { percent?: number } }): Usage => ({
  rateLimits: u.rateLimits,
  context: u.context.percent ?? -1,
  usd: u.cost?.usd ?? 0,
})

/** 0..1, filled the way burn-meter-pink fills its bar: the 5-hour window on a subscription, else the spend log-scaled to $100. */
export const meterLevel = (u: Usage) => {
  const fiveHour = u.rateLimits.find(l => l.kind === 'five_hour')
  const n = fiveHour ? fiveHour.percentUsed / 100 : Math.log10(1 + u.usd) / 2
  return Math.max(0, Math.min(1, n))
}

const NAMES: Record<string, string> = { five_hour: '5h', seven_day: 'week', spend_limit: 'spend' }

/** `[label, value]` for each figure with a reading: every rate-limit window, the context window, the spend. */
export const usageLines = (u: Usage): (readonly [string, string])[] => [
  ...u.rateLimits.map(l => [NAMES[l.kind] ?? l.kind, `${Math.round(l.percentUsed)}%`] as const),
  ...(u.context >= 0 ? [['context', `${Math.round(u.context)}%`] as const] : []),
  ['cost', `$${u.usd.toFixed(2)}`],
]

// The cat bats its ball of yarn: ball at the paws, paw up, swat, ball rolls back.
const PLAY = [
  ['  (           )        ', ' ( (  )   (  ) )       ', '(__(__)___(__)__)(@)   '],
  ['  (           )_       ', ' ( (  )   (  ) )_)     ', '(__(__)___(__)__)(@)   '],
  ['  (           )        ', ' ( (  )   (  ) )\\      ', '(__(__)___(__)__) ~ (@)'],
  ['  (           )        ', ' ( (  )   (  ) )       ', '(__(__)___(__)__)  (@) '],
] as const

const HEADS = [
  ['    /\\_____/\\          ', '   /  ^   ^  \\         ', '  ( ==  ω  == )        ', '   )    ♡    (         '], // happy
  ['    /\\_____/\\          ', '   /  o   o  \\         ', '  ( ==  -  == )        ', '   )         (         '], // neutral
  ['    /\\_____/\\  !       ', '   /  O   O  \\         ', '  ( ==  o  == )        ', '   )         (         '], // scared
] as const

/** Seven rows of cat and its ball, 23 wide: happy under 25%, neutral from 25% to 50%, scared past 50%; `frame` steps the play. */
export const cat = (level: number, frame = 0) => [
  ...HEADS[level < 0.25 ? 0 : level <= 0.5 ? 1 : 2],
  ...PLAY[frame % PLAY.length]!,
]
