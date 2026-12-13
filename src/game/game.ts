import type { Puzzle } from './types'

export const MAX_GUESSES = 6

export type GameState = {
  readonly puzzle: Puzzle
  readonly number: number
  readonly answer: string // bird id
  readonly guesses: readonly string[] // bird ids, in order
}

export function newGame(puzzle: Puzzle, number: number, answer: string): GameState {
  return { puzzle, number, answer, guesses: [] }
}

export function isWon(state: GameState): boolean {
  return state.guesses.includes(state.answer)
}

export function isFinished(state: GameState): boolean {
  return isWon(state) || state.guesses.length >= MAX_GUESSES
}

/** The puzzles of `games` still to be finished, in the order given. */
export function unfinished(games: readonly GameState[]): Puzzle[] {
  return games.filter((g) => !isFinished(g)).map((g) => g.puzzle)
}

export function guess(state: GameState, birdId: string): GameState {
  if (isFinished(state)) return state
  if (state.guesses.includes(birdId)) return state
  return { ...state, guesses: [...state.guesses, birdId] }
}
