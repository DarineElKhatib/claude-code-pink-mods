/** The session's usage figures, as the engine last reported them. */
export type Usage = {
  /** Rate-limit windows, `percentUsed` 0..100: `five_hour`, `seven_day`, a gateway's `spend_limit`; empty off a subscription. */
  rateLimits: { kind: string; percentUsed: number }[]
  /** The context window used, 0..100, or -1 before the first response. */
  context: number
  /** The session's spend, US dollars. */
  usd: number
}

declare module 'claude-code' {
  interface PluginState {
    'burn-cat': { usage: Usage; frame: number }
  }
}
