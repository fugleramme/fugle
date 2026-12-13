import type { Day, Puzzle, Puzzles } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

/** Whole local calendar days from `epoch` ("YYYY-MM-DD") to `now`, and 0 on a clock set before the epoch. */
export function puzzleNumber(now: Date, epoch: string): number {
  // Both sides as UTC midnights, so a daylight saving shift cannot make a day 23 or 25 hours.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(0, Math.round((today - Date.parse(epoch)) / DAY_MS))
}

/** Milliseconds until the next local midnight. */
export function msToNextPuzzle(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return midnight.getTime() - now.getTime()
}

/** The day for puzzle `number`, wrapping around past the end of the list. */
export function dayOf(puzzles: Puzzles, puzzle: Puzzle, number: number): Day {
  const days = puzzles.days[puzzle]
  const day = days[number % days.length]
  if (!day) throw new Error(`No days scheduled for ${puzzle}`)
  return day
}
