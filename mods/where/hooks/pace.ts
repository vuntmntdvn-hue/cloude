import type { Activity, LineCounts, Pace, PaceSample } from '../types'

// The speed counts the calls that finished in the last minute.
const MINUTE_MS = 60_000
// The average waits for this much time in turns, so a first quick call does
// not read as a huge rate.
const MIN_ACTIVE_MS = 10_000

export const NO_PACE: Pace = { recent: [], activeMs: 0, turnStartedAt: null, peakApm: 0 }

/** How fast the agents work: in the last minute, on average, at the busiest. */
export type Speed = {
  /** Calls that finished in the last minute. */
  apm: number
  /** Lines the last minute's edits added and removed. */
  lines: LineCounts
  /**
   * Calls and lines changed (added plus removed) a minute, over the main
   * loop's time in turns; null before 10 s of it.
   */
  average: { apm: number; lines: number } | null
  /** The most calls that finished within one minute. */
  peakApm: number
}

/** A finished call: kept for a minute, and the busiest minute raised to it. */
export function paceSampled(pace: Pace, sample: PaceSample): Pace {
  const recent = [...lastMinute(pace.recent, sample.at), sample]

  return { ...pace, recent, peakApm: Math.max(pace.peakApm, recent.length) }
}

export function paceTurnStarted(pace: Pace, now: number): Pace {
  return pace.turnStartedAt === null ? { ...pace, turnStartedAt: now } : pace
}

/** Adds the running turn's time to the time in turns. */
export function paceTurnEnded(pace: Pace, now: number): Pace {
  if (pace.turnStartedAt === null) return pace

  return { ...pace, activeMs: pace.activeMs + Math.max(0, now - pace.turnStartedAt), turnStartedAt: null }
}

/** Drops the calls older than a minute; the same pace when none is. */
export function paceExpired(pace: Pace, now: number): Pace {
  const recent = lastMinute(pace.recent, now)

  return recent.length === pace.recent.length ? pace : { ...pace, recent }
}

/** The speed at `now`, from the last minute's calls and the session's totals. */
export function speedAt(activity: Activity, now: number): Speed {
  const { pace, counters } = activity
  const recent = lastMinute(pace.recent, now)
  const activeMs = pace.activeMs + (pace.turnStartedAt === null ? 0 : Math.max(0, now - pace.turnStartedAt))
  const minutes = activeMs / MINUTE_MS

  return {
    apm: recent.length,
    lines: {
      added: recent.reduce((sum, sample) => sum + sample.added, 0),
      deleted: recent.reduce((sum, sample) => sum + sample.deleted, 0),
    },
    average:
      activeMs < MIN_ACTIVE_MS
        ? null
        : {
            apm: Math.round(counters.calls / minutes),
            lines: Math.round((counters.added + counters.deleted) / minutes),
          },
    peakApm: pace.peakApm,
  }
}

function lastMinute(samples: readonly PaceSample[], now: number): PaceSample[] {
  return samples.filter(sample => now - sample.at < MINUTE_MS)
}
