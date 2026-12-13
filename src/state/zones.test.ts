import { describe, expect, it } from 'vitest'
import { defaultPuzzle } from './zones'

describe('defaultPuzzle', () => {
  it.each([
    ['Europe/Oslo', 'europe'],
    ['America/New_York', 'north-america'],
    ['America/Toronto', 'north-america'],
    ['America/Indiana/Indianapolis', 'north-america'],
    ['America/Mexico_City', 'worldwide'],
    ['Australia/Sydney', 'oceania'],
    ['Pacific/Auckland', 'oceania'],
    ['Asia/Tokyo', 'worldwide'],
    ['UTC', 'worldwide'],
  ])('%s -> %s', (zone, puzzle) => {
    expect(defaultPuzzle(zone)).toBe(puzzle)
  })
})
