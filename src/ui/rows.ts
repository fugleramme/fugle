import { compare, weightText, type ContinentsResult, type GroupResult, type TraitResult, type WeightResult } from '../game/compare'
import type { Bird, Continent, Puzzle } from '../game/types'
import { el } from './dom'

const CONTINENT_NAMES: Record<Continent, string> = {
  europe: 'Europe',
  africa: 'Africa',
  asia: 'Asia',
  'north-america': 'North America',
  'latin-america': 'Latin America',
  oceania: 'Oceania',
}

type Mark = { symbol: string; label: string; tone: 'yes' | 'half' | 'no' | '' }

const WEIGHT: Record<WeightResult, Mark> = {
  higher: { symbol: '↑', label: 'The answer is heavier', tone: '' },
  lower: { symbol: '↓', label: 'The answer is lighter', tone: '' },
  match: { symbol: '✓', label: 'Same weight', tone: 'yes' },
}

const GROUP: Record<GroupResult, Mark> = {
  family: { symbol: '✓', label: 'Same family', tone: 'yes' },
  order: { symbol: '◐', label: 'Same order', tone: 'half' },
  none: { symbol: '✗', label: 'Different order', tone: 'no' },
}

const TRAIT: Record<TraitResult, Mark> = {
  match: { symbol: '✓', label: 'Same', tone: 'yes' },
  miss: { symbol: '✗', label: 'Different', tone: 'no' },
}

const CONTINENTS: Record<ContinentsResult, Mark> = {
  same: { symbol: '✓', label: 'Same continents', tone: 'yes' },
  some: { symbol: '◐', label: 'Some shared', tone: 'half' },
  none: { symbol: '✗', label: 'None shared', tone: 'no' },
}

export function continentsText(continents: readonly Continent[]): string {
  return continents.map((c) => CONTINENT_NAMES[c]).join(', ')
}

export const WEIGHT_EMOJI = '⚖️'

const GLOBES: Record<Continent, string> = {
  europe: '🌍',
  africa: '🌍',
  'north-america': '🌎',
  'latin-america': '🌎',
  asia: '🌏',
  oceania: '🌏',
}

/** The globe turned to `continents` when one face shows them all, the meridians otherwise. */
export function continentsEmoji(continents: readonly Continent[]): string {
  const globes = new Set(continents.map((c) => GLOBES[c]))
  const [only] = globes
  return globes.size === 1 && only ? only : '🌐'
}

/** Column labels and one row per guess, newest first. `guesses` are in the order made. */
export function guessRows(
  guesses: readonly Bird[],
  answer: Bird,
  puzzle: Puzzle,
  names: Readonly<Record<string, string>>,
): HTMLElement {
  const list = document.createElement('div')
  list.className = 'rows'
  if (guesses.length === 0) return list
  const labels = ['Weight', 'Group', 'Habitat', 'Food', ...(puzzle === 'worldwide' ? ['Continents'] : [])]
  list.append(el('div', 'cells labels', ...labels.map((l) => el('div', '', l))))
  for (const bird of [...guesses].reverse()) list.append(guessRow(bird, answer, puzzle, names))
  return list
}

function guessRow(bird: Bird, answer: Bird, puzzle: Puzzle, names: Readonly<Record<string, string>>): HTMLElement {
  const f = compare(bird, answer, puzzle)
  const cells = [
    cell(weightText(bird.mass), WEIGHT[f.weight], WEIGHT_EMOJI),
    cell(bird.group, GROUP[f.group], bird.groupEmoji),
    cell(bird.habitat, TRAIT[f.habitat], bird.habitatEmoji),
    cell(bird.food, TRAIT[f.food], bird.foodEmoji),
    ...(f.continents ? [cell(continentsText(bird.continents), CONTINENTS[f.continents], continentsEmoji(bird.continents))] : []),
  ]
  const name = el('div', 'row-name', names[bird.id] ?? bird.en)
  name.dir = 'auto'
  return el('div', 'row', name, el('div', 'cells', ...cells))
}

/**
 * The guesses in short, newest first: a line each of the guess's weight and emoji with the result's marks, without
 * the names and the words. It stands beside the picture while a bird is searched for on a phone, where the list
 * covers the rows.
 */
export function clueRows(guesses: readonly Bird[], answer: Bird, puzzle: Puzzle): HTMLElement {
  return el('table', '', ...[...guesses].reverse().map((bird) => clueRow(bird, answer, puzzle)))
}

function clueRow(bird: Bird, answer: Bird, puzzle: Puzzle): HTMLElement {
  const f = compare(bird, answer, puzzle)
  return el(
    'tr',
    '',
    clue(weightText(bird.mass), WEIGHT[f.weight]),
    clue(bird.groupEmoji, GROUP[f.group]),
    clue(bird.habitatEmoji, TRAIT[f.habitat]),
    clue(bird.foodEmoji, TRAIT[f.food]),
    ...(f.continents ? [clue(continentsEmoji(bird.continents), CONTINENTS[f.continents])] : []),
  )
}

function clue(value: string, mark: Mark): HTMLElement {
  return el('td', '', value, el('span', mark.tone, mark.symbol))
}

/** One fact of a guess: the result's mark, the value's `emoji`, and the value in words. */
function cell(value: string, mark: Mark, emoji: string): HTMLElement {
  const symbol = el('span', 'symbol', mark.symbol)
  symbol.setAttribute('role', 'img')
  symbol.setAttribute('aria-label', mark.label)
  const picture = el('span', 'emoji', emoji)
  picture.setAttribute('aria-hidden', 'true')
  return el('div', `cell ${mark.tone}`, el('div', 'cell-top', symbol, picture), el('span', '', value))
}
