// The data contract: the build writes these shapes into public/data/ and the game reads them.

export type Region = 'europe' | 'north-america' | 'oceania'
export type Puzzle = Region | 'worldwide'
export type Continent = 'europe' | 'africa' | 'asia' | 'north-america' | 'latin-america' | 'oceania'

export type Bird = {
  id: string
  sci: string
  en: string
  alt: string[]
  mass: number
  order: string
  family: string
  group: string
  groupEmoji: string
  habitat: string
  habitatEmoji: string
  food: string
  foodEmoji: string
  continents: Continent[]
  regions: Region[]
}

export type Puzzles = {
  days: Record<Puzzle, Day[]>
  plates: Record<string, Plate>
  paper: string
  tile: number
  epoch: string // puzzle 0, as the player's local calendar date, "2026-12-13"
}

// Language code with a names file -> its flag
export type Languages = Record<string, string>

export type Day = { bird: string; plate: string }

export type Plate = {
  w: number
  h: number
  box: [number, number, number, number]
  credit: string
  url: string
}
