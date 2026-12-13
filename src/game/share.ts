import { cheer, missed } from './cheer'
import { MAX_GUESSES } from './game'
import type { Bird, Puzzle } from './types'

// With its scheme, so every chat app makes it a link and draws the preview.
const ADDRESS = 'https://fugle.arnegiacomo.dev'

export const PUZZLE_NAMES: Record<Puzzle, string> = {
  europe: 'Europe',
  'north-america': 'North America',
  oceania: 'Oceania',
  worldwide: 'Worldwide',
}

export const PUZZLE_EMOJI: Record<Puzzle, string> = {
  europe: '🌍',
  'north-america': '🌎',
  oceania: '🌏',
  worldwide: '🗺️',
}

// Always the same bird: one drawn from the answer's group would give the group away.
const WON = '🐦'
const LOST = '🪶'

/**
 * The three-line share text for a finished puzzle: the score, the heading its result dialog had, and the address.
 * `guesses` are the guessed birds in order.
 */
export function shareText(puzzle: Puzzle, number: number, guesses: readonly Bird[], answer: Bird): string {
  return [
    `Fugle ${PUZZLE_EMOJI[puzzle]} ${PUZZLE_NAMES[puzzle]} #${number} ${score(guesses, answer)}`,
    won(guesses, answer) ? cheer(guesses.length, number) : missed(number),
    ADDRESS,
  ].join('\n')
}

/** A finished puzzle: its `guesses` are the guessed birds in order. */
export type Result = { readonly puzzle: Puzzle; readonly guesses: readonly Bird[]; readonly answer: Bird }

/** One share text for several puzzles finished on day `number`: a line each, in the order given. */
export function shareAllText(number: number, results: readonly Result[]): string {
  return [
    `Fugle #${number}`,
    ...results.map((r) => `${PUZZLE_EMOJI[r.puzzle]} ${PUZZLE_NAMES[r.puzzle]} ${score(r.guesses, r.answer)}`),
    ADDRESS,
  ].join('\n')
}

function won(guesses: readonly Bird[], answer: Bird): boolean {
  return guesses.some((b) => b.id === answer.id)
}

/** "🐦 3/6" for a win, "🪶 X/6" for a loss. */
function score(guesses: readonly Bird[], answer: Bird): string {
  return won(guesses, answer) ? `${WON} ${guesses.length}/${MAX_GUESSES}` : `${LOST} X/${MAX_GUESSES}`
}
