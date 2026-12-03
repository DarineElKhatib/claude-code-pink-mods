import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Usage } from '../types'
import { cat, meterLevel, toUsage, usageLines } from './cat'

const usage = atom({ plugin: 'burn-cat', key: 'usage' } as const, { rateLimits: [], context: -1, usd: 0 } as Usage)
const frame = atom({ plugin: 'burn-cat', key: 'frame' } as const, 0)

// The cat only plays once the agent has done nothing for this long.
const IDLE_MS = 20 * 60_000

let play: { cancel: () => void } | null = null
let wait: { cancel: () => void } | null = null

/** Sits the cat still; unless the agent is busy, it plays again once IDLE_MS pass with no turn. */
const rest = ($: EngineInterface, isBusy: boolean) => {
  wait?.cancel()
  play?.cancel()
  play = null
  wait = isBusy
    ? null
    : $.clock.after(IDLE_MS, () => {
        // Writing the frame redraws only the cat, which reads it.
        play = $.clock.every(350, () => void update($, frame, f => f + 1))
      })
  void update($, frame, () => 0)
}

// pink-and-cute's pink.
const PINK = '#ff8fc7'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    rest($, false)
    // A reload or resume starts with the session's current reading, not a happy 0.
    void $.session
      .usage()
      .then(u => update($, usage, () => toUsage(u)))
      .catch(() => undefined)
    return next(e)
  })

  // The main loop alone: a subagent's turn starts and ends inside one of its own.
  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) rest($, true)
    return next(e)
  })

  on('turn.complete', ($, e, next) => {
    if (e.agentId === undefined) rest($, false)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, usage, () => toUsage(e))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const [u, f] = await Promise.all([read($, usage), read($, frame)])
    return (
      <Box gap={3} alignItems="center">
        <Box flexDirection="column">
          {cat(meterLevel(u), f).map((row, i) => (
            <Text key={`cat-${i}`} color={PINK} bold>{row}</Text>
          ))}
        </Box>
        <Box flexDirection="column">
          {usageLines(u).map(([label, value]) => (
            <Text key={label}>
              <Text dimColor>{label.padEnd(9)}</Text>
              <Text color={PINK} bold>{value}</Text>
            </Text>
          ))}
        </Box>
      </Box>
    )
  })
}
