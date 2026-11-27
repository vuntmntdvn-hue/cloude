import { expect, test } from 'claude-code/testing'

import type { Activity } from '../types'
import { callEnded, callStarted, newActivity, resetRunning, speedExpired, turnEnded, turnStarted } from './activity'
import type { CallEnd } from './activity'
import { NO_PACE, paceExpired, paceSampled, paceTurnEnded, paceTurnStarted, speedAt } from './pace'

const T0 = 1_000_000
const SECOND = 1_000
const MINUTE = 60 * SECOND

const readEnd = (callId: string, now: number): CallEnd => ({
  callId,
  agentId: null,
  tool: 'Read',
  input: { file_path: `/r/${callId}.ts` },
  now,
  result: 'ok',
})

const editEnd = (callId: string, now: number, oldText: string, newText: string): CallEnd => ({
  callId,
  agentId: null,
  tool: 'Edit',
  input: { file_path: `/r/${callId}.ts`, old_string: oldText, new_string: newText },
  now,
  result: 'ok',
})

/** A call that starts and ends at its end's time. */
const ran = (activity: Activity, end: CallEnd): Activity =>
  callEnded(
    callStarted(activity, { callId: end.callId, agentId: end.agentId, tool: end.tool, input: end.input, now: end.now }),
    end,
  )

/** `count` reads one second apart, the first at `from`. */
const reads = (activity: Activity, count: number, from: number): Activity => {
  let next = activity

  for (let i = 0; i < count; i += 1) next = ran(next, readEnd(`${from}-${i}`, from + i * SECOND))

  return next
}

test('a new session has no speed and no peak', () => {
  const speed = speedAt(newActivity(T0), T0)

  expect(speed).toEqual({ apm: 0, lines: { added: 0, deleted: 0 }, average: null, peakApm: 0 })
})

test("the speed counts the last minute's calls and their lines", () => {
  let activity = reads(newActivity(T0), 3, T0)

  activity = ran(activity, editEnd('e', T0 + 5 * SECOND, 'a\n', 'a\nb\nc\n'))

  const speed = speedAt(activity, T0 + 10 * SECOND)

  expect(speed.apm).toBe(4)
  expect(speed.lines).toEqual({ added: 3, deleted: 1 })
})

test('a call leaves the speed a minute after it finished', () => {
  const activity = reads(newActivity(T0), 2, T0)

  expect(speedAt(activity, T0 + MINUTE - 1).apm).toBe(2)
  expect(speedAt(activity, T0 + MINUTE).apm).toBe(1)
  expect(speedAt(activity, T0 + MINUTE + SECOND).apm).toBe(0)
})

test('the peak is the busiest minute and stays after the speed falls', () => {
  let activity = reads(newActivity(T0), 5, T0)

  activity = reads(activity, 2, T0 + 5 * MINUTE)

  const speed = speedAt(activity, T0 + 5 * MINUTE + 10 * SECOND)

  expect(speed.apm).toBe(2)
  expect(speed.peakApm).toBe(5)
})

test('calls further apart than a minute do not add up to the peak', () => {
  let pace = NO_PACE

  for (let i = 0; i < 4; i += 1) pace = paceSampled(pace, { at: T0 + i * MINUTE, added: 0, deleted: 0 })

  expect(pace.peakApm).toBe(1)
  expect(pace.recent).toHaveLength(1)
})

test('the average is over time in turns only, not the wait between them', () => {
  let activity = turnStarted(newActivity(T0), T0)

  activity = reads(activity, 6, T0)
  activity = ran(activity, editEnd('e', T0 + 10 * SECOND, 'x\n', 'a\nb\nc\nd\n'))
  activity = turnEnded(activity, T0 + 30 * SECOND)

  // An hour later, between turns: still 7 calls and 5 lines in 30 s of work.
  expect(speedAt(activity, T0 + 60 * MINUTE).average).toEqual({ apm: 14, lines: 10 })
})

test('the running turn counts toward the average as it goes', () => {
  const activity = reads(turnStarted(newActivity(T0), T0), 5, T0)

  expect(speedAt(activity, T0 + 30 * SECOND).average).toEqual({ apm: 10, lines: 0 })
  expect(speedAt(activity, T0 + 60 * SECOND).average).toEqual({ apm: 5, lines: 0 })
})

test('the average waits for 10 s in turns', () => {
  const activity = turnStarted(newActivity(T0), T0)

  expect(speedAt(activity, T0 + 9 * SECOND).average).toBeNull()
  expect(speedAt(activity, T0 + 10 * SECOND).average).not.toBeNull()
})

test('a second turn start keeps the first; an end with no start adds nothing', () => {
  const started = paceTurnStarted(paceTurnStarted(NO_PACE, T0), T0 + 5 * SECOND)

  expect(started.turnStartedAt).toBe(T0)
  expect(paceTurnEnded(NO_PACE, T0)).toBe(NO_PACE)
  expect(paceTurnEnded(started, T0 + 20 * SECOND)).toEqual({ ...NO_PACE, activeMs: 20 * SECOND })
})

test('expiring drops calls older than a minute, and changes nothing when none is', () => {
  const activity = reads(newActivity(T0), 2, T0)

  expect(speedExpired(activity, T0 + 30 * SECOND)).toBe(activity)
  expect(speedExpired(activity, T0 + MINUTE).pace.recent).toHaveLength(1)
  expect(paceExpired(NO_PACE, T0)).toBe(NO_PACE)
})

test('a reload ends the running turn, keeping its time and the peak', () => {
  let activity = turnStarted(newActivity(T0), T0)

  activity = reads(activity, 3, T0)

  const reloaded = resetRunning(activity, T0 + 20 * SECOND)

  expect(reloaded.pace.turnStartedAt).toBeNull()
  expect(reloaded.pace.activeMs).toBe(20 * SECOND)
  expect(reloaded.pace.peakApm).toBe(3)
})
