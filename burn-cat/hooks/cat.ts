/** Pure helpers for burn-cat: how full the meter is, and the cat for that. */

type Limit = { kind: string; percentUsed: number }

/** 0..1, filled the way burn-meter-pink fills its bar: the 5-hour window on a subscription, else the spend log-scaled to $100. */
export const meterLevel = (rateLimits: readonly Limit[], usd: number) => {
  const fiveHour = rateLimits.find(l => l.kind === 'five_hour')
  const n = fiveHour ? fiveHour.percentUsed / 100 : Math.log10(1 + usd) / 2
  return Math.max(0, Math.min(1, n))
}

const BODY = ['  (           )  ', ' ( (  )   (  ) ) ', '(__(__)___(__)__)'] as const

const CATS = [
  ['    /\\_____/\\    ', '   /  ^   ^  \\   ', '  ( ==  ω  == )  ', '   )    ♡    (   ', ...BODY], // happy
  ['    /\\_____/\\    ', '   /  o   o  \\   ', '  ( ==  -  == )  ', '   )         (   ', ...BODY], // neutral
  ['    /\\_____/\\  ! ', '   /  O   O  \\   ', '  ( ==  o  == )  ', '   )         (   ', ...BODY], // scared
] as const

/** Seven rows of cat, 17 wide: happy under 25%, neutral from 25% to 50%, scared past 50%. */
export const cat = (level: number) => CATS[level < 0.25 ? 0 : level <= 0.5 ? 1 : 2]
