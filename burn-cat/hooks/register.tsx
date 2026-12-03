import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Usage } from '../types'
import { cat, meterLevel, toUsage, usageLines } from './cat'

const usage = atom({ plugin: 'burn-cat', key: 'usage' } as const, { rateLimits: [], context: -1, usd: 0 } as Usage)

// pink-and-cute's pink.
const PINK = '#ff8fc7'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // A reload or resume starts with the session's current reading, not a happy 0.
    void $.session
      .usage()
      .then(u => update($, usage, () => toUsage(u)))
      .catch(() => undefined)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, usage, () => toUsage(e))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const u = await read($, usage)
    return (
      <Box gap={3} alignItems="center">
        <Box flexDirection="column">
          {cat(meterLevel(u)).map((row, i) => (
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
