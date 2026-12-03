/** How full the meter is, 0..1. */
export type Level = number

declare module 'claude-code' {
  interface PluginState {
    'burn-cat': { level: Level }
  }
}
