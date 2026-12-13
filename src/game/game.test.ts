import { describe, expect, it } from 'vitest'
import { guess, isFinished, isWon, newGame, unfinished, type GameState } from './game'

const start = newGame('europe', 3, 'turdus-merula')
const misses = ['a', 'b', 'c', 'd', 'e', 'f']

const play = (ids: readonly string[]): GameState => ids.reduce(guess, start)

describe('guess', () => {
  it('records guesses in order without changing the previous state', () => {
    const next = guess(start, 'a')
    expect(next.guesses).toEqual(['a'])
    expect(start.guesses).toEqual([])
    expect(isFinished(next)).toBe(false)
  })

  it('wins on the sixth guess', () => {
    const state = play([...misses.slice(0, 5), 'turdus-merula'])
    expect(state.guesses).toHaveLength(6)
    expect(isWon(state)).toBe(true)
    expect(isFinished(state)).toBe(true)
  })

  it('loses after six wrong guesses', () => {
    const state = play(misses)
    expect(isWon(state)).toBe(false)
    expect(isFinished(state)).toBe(true)
  })

  it('ignores a repeated guess', () => {
    const state = play(['a', 'b'])
    expect(guess(state, 'a')).toBe(state)
  })

  it('ignores guesses after the end', () => {
    const won = play(['turdus-merula'])
    expect(guess(won, 'a')).toBe(won)
    const lost = play(misses)
    expect(guess(lost, 'turdus-merula')).toBe(lost)
  })
})

describe('unfinished', () => {
  it('keeps the puzzles neither won nor lost, in order', () => {
    const won = play(['turdus-merula'])
    const lost = play(misses)
    const started = { ...newGame('oceania', 3, 'x'), guesses: ['a'] }
    const fresh = newGame('worldwide', 3, 'y')
    expect(unfinished([won, started, lost, fresh])).toEqual(['oceania', 'worldwide'])
  })

  it('is empty when every puzzle is finished', () => {
    expect(unfinished([play(['turdus-merula']), play(misses)])).toEqual([])
  })
})
