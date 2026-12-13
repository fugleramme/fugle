import type { Bird, Puzzle } from './types'

export type WeightResult = 'higher' | 'lower' | 'match'
export type GroupResult = 'family' | 'order' | 'none'
export type TraitResult = 'match' | 'miss'
export type ContinentsResult = 'same' | 'some' | 'none'

export type Feedback = {
  weight: WeightResult // where the answer is relative to the guess
  group: GroupResult
  habitat: TraitResult
  food: TraitResult
  continents?: ContinentsResult // worldwide only
}

export function compare(guess: Bird, answer: Bird, puzzle: Puzzle): Feedback {
  const feedback: Feedback = {
    weight: compareWeight(guess.mass, answer.mass),
    group: compareGroup(guess, answer),
    habitat: guess.habitat === answer.habitat ? 'match' : 'miss',
    food: guess.food === answer.food ? 'match' : 'miss',
  }
  if (puzzle !== 'worldwide') return feedback
  return { ...feedback, continents: compareContinents(guess, answer) }
}

/** Grams as a whole number below 1000, kilograms with one decimal from 1000. */
export function weightText(grams: number): string {
  const rounded = Math.round(grams)
  if (rounded < 1000) return `${rounded} g`
  return `${(rounded / 1000).toFixed(1)} kg`
}

function compareGroup(guess: Bird, answer: Bird): GroupResult {
  if (guess.family === answer.family) return 'family'
  if (guess.order === answer.order) return 'order'
  return 'none'
}

function compareWeight(guess: number, answer: number): WeightResult {
  if (weightText(guess) === weightText(answer)) return 'match'
  return answer > guess ? 'higher' : 'lower'
}

function compareContinents(guess: Bird, answer: Bird): ContinentsResult {
  const shared = guess.continents.filter((c) => answer.continents.includes(c)).length
  if (shared === 0) return 'none'
  const same = shared === guess.continents.length && shared === answer.continents.length
  return same ? 'same' : 'some'
}
