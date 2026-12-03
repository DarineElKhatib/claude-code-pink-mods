import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'burn-cat',
  component: 'AbovePrompt',
  surface: 'terminal',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 10 }, view: {} },
} as const
const MINUTE = 60_000

test('the cat plays only after 20 minutes with no turn', async ($, on) => {
  const clock = mock.clock(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))

  // The paw is up in the play's second frame alone.
  const isPlaying = async () => {
    const ui = await $.ui.mount(BAND)
    const paw = await ui.find({ type: 'Text', text: /\)_\)/ })
    await ui.unmount()
    return paw !== undefined
  }

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(20 * MINUTE - 1)
  expect(await isPlaying()).toBe(false)
  await clock.advance(1 + 350)
  expect(await isPlaying()).toBe(true)

  // A turn sits the cat still for as long as it runs.
  await $.turn.start({ text: 'go', turnId: 't1' })
  expect(await isPlaying()).toBe(false)
  await clock.advance(60 * MINUTE)
  expect(await isPlaying()).toBe(false)

  // The 20 minutes count from the turn's end.
  await $.turn.complete({ answer: 'done', durationMs: 1, isAborted: false, turnId: 't1', reason: 'answer' })
  await clock.advance(20 * MINUTE)
  expect(await isPlaying()).toBe(false)
  await clock.advance(350)
  expect(await isPlaying()).toBe(true)
})
