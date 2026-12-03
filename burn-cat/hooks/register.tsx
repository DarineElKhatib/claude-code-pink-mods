import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import { cat, meterLevel } from './cat'

const level = atom({ plugin: 'burn-cat', key: 'level' } as const, 0)

// pink-and-cute's pink.
const PINK = '#ff8fc7'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // A reload or resume starts with the session's current reading, not a happy 0.
    void $.session
      .usage()
      .then(u => update($, level, () => meterLevel(u.rateLimits, u.cost?.usd ?? 0)))
      .catch(() => undefined)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, level, () => meterLevel(e.rateLimits, e.cost?.usd ?? 0))
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Text } = $.ui.resolve(e)
    const rows = cat(await read($, level))
    return (
      <Box flexDirection="column">
        {rows.map((row, i) => (
          <Text key={`cat-${i}`} color={PINK} bold>{row}</Text>
        ))}
      </Box>
    )
  })
}
