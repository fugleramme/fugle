import { isFinished, isWon, type GameState } from '../game/game'
import type { Puzzle } from '../game/types'

export const KEY = 'fugle'
const VERSION = 1

export type Saved = {
  readonly version: typeof VERSION
  readonly day: number // the puzzle number `guesses` belong to
  readonly guesses: Readonly<Partial<Record<Puzzle, readonly string[]>>>
  readonly finished: readonly number[] // puzzle numbers on which any puzzle was finished
  readonly solved: readonly string[] // bird ids of won puzzles
  readonly puzzle: Puzzle | null // the player's pick; null until they make one
  readonly helpSeen: boolean
  readonly language: string | null // the player's pick of bird-name language; null until they make one
}

export function emptySaved(today: number): Saved {
  return { version: VERSION, day: today, guesses: {}, finished: [], solved: [], puzzle: null, helpSeen: false, language: null }
}

/** The saved state from its stored text, with guesses from an earlier day dropped. */
export function parseSaved(text: string | null, today: number): Saved {
  if (text === null) return emptySaved(today)
  const parsed = parseJson(text)
  if (typeof parsed !== 'object' || parsed === null || !('version' in parsed) || parsed.version !== VERSION) {
    return emptySaved(today)
  }
  const saved = { ...emptySaved(today), ...parsed } as Saved
  if (saved.day === today) return saved
  return { ...saved, day: today, guesses: {} }
}

/** `saved` with `game`'s guesses, and its finish and win recorded once it is over. */
export function withGame(saved: Saved, game: GameState): Saved {
  const next = { ...saved, guesses: { ...saved.guesses, [game.puzzle]: game.guesses } }
  if (!isFinished(game)) return next
  const finished = saved.finished.includes(game.number) ? saved.finished : [...saved.finished, game.number]
  const solved = !isWon(game) || saved.solved.includes(game.answer) ? saved.solved : [...saved.solved, game.answer]
  return { ...next, finished, solved }
}

// Storage that is missing, full or blocked must not stop the game: it plays on in memory.

export function loadSaved(today: number): Saved {
  try {
    return parseSaved(localStorage.getItem(KEY), today)
  } catch {
    return emptySaved(today)
  }
}

export function storeSaved(saved: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // Played in memory only.
  }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}
