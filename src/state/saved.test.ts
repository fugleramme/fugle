import { describe, expect, it } from 'vitest'
import { guess, newGame } from '../game/game'
import { emptySaved, parseSaved, withGame, type Saved } from './saved'

const yesterday: Saved = {
  ...emptySaved(4),
  guesses: { europe: ['a', 'b'], oceania: ['c'] },
  finished: [3, 4],
  solved: ['turdus-merula'],
  puzzle: 'oceania',
  helpSeen: true,
  language: 'de',
}

describe('parseSaved', () => {
  it('keeps the guesses of the same day', () => {
    expect(parseSaved(JSON.stringify(yesterday), 4)).toEqual(yesterday)
  })

  it("drops yesterday's guesses and keeps the rest", () => {
    expect(parseSaved(JSON.stringify(yesterday), 5)).toEqual({ ...yesterday, day: 5, guesses: {} })
  })

  it('starts empty when nothing is stored, the text is unreadable or the version is unknown', () => {
    expect(parseSaved(null, 5)).toEqual(emptySaved(5))
    expect(parseSaved('{not json', 5)).toEqual(emptySaved(5))
    expect(parseSaved('null', 5)).toEqual(emptySaved(5))
    expect(parseSaved(JSON.stringify({ ...yesterday, version: 2 }), 5)).toEqual(emptySaved(5))
  })
})

describe('withGame', () => {
  const start = newGame('europe', 5, 'turdus-merula')

  it('records the guesses of an unfinished game only', () => {
    const saved = withGame(emptySaved(5), guess(start, 'a'))
    expect(saved.guesses).toEqual({ europe: ['a'] })
    expect(saved.finished).toEqual([])
    expect(saved.solved).toEqual([])
  })

  it('records a win once', () => {
    const won = guess(start, 'turdus-merula')
    const saved = withGame(withGame({ ...emptySaved(5), finished: [5] }, won), won)
    expect(saved.finished).toEqual([5])
    expect(saved.solved).toEqual(['turdus-merula'])
  })

  it('records a loss as finished but not solved', () => {
    const lost = ['a', 'b', 'c', 'd', 'e', 'f'].reduce(guess, start)
    const saved = withGame(emptySaved(5), lost)
    expect(saved.finished).toEqual([5])
    expect(saved.solved).toEqual([])
  })
})
