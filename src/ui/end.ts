import { weightText } from '../game/compare'
import { wikipediaUrl } from '../game/language'
import { msToNextPuzzle } from '../game/puzzle'
import type { Bird, Plate, Puzzle } from '../game/types'
import { CC_BY_SA } from './credits'
import { modal } from './dialog'
import { el, link, newTab } from './dom'
import { continentsEmoji, continentsText, WEIGHT_EMOJI } from './rows'

export type Stats = { readonly streak: number; readonly solved: number }

/**
 * What a finished puzzle shows, ending on a button that opens the guess `rows` in a dialog. `name` is the answer's
 * name in the player's `language`, which is also the Wikipedia the bird's panel links to.
 */
export function endScreen(
  answer: Bird,
  name: string,
  language: string,
  plate: Plate,
  src: string,
  tile: number,
  shares: Shares,
  stats: Stats,
  others: HTMLElement,
  rows: HTMLElement,
): HTMLElement {
  const img = new Image()
  img.src = src
  img.alt = name
  img.className = 'plate'
  // The paper's tile starts at the plate's corner, at its scale, and runs on through the letterbox.
  img.style.setProperty('--aspect', String(plate.w / plate.h))
  img.style.background = `url(/paper.png) 0 0 / ${(tile / plate.w) * 100}% content-box border-box`

  const facts = el('dl', 'facts')
  for (const [term, value] of [
    ['Weight', `${WEIGHT_EMOJI} ${weightText(answer.mass)}`],
    ['Group', `${answer.groupEmoji} ${answer.group}`],
    ['Habitat', `${answer.habitatEmoji} ${answer.habitat}`],
    ['Food', `${answer.foodEmoji} ${answer.food}`],
    ['Continents', `${continentsEmoji(answer.continents)} ${continentsText(answer.continents)}`],
  ] as const) {
    facts.append(el('dt', '', term), el('dd', '', value))
  }

  const heading = el('h2', 'answer', name)
  heading.dir = 'auto'

  const more = newTab(wikipediaUrl(answer.sci, language), 'Read more on Wikipedia')
  more.className = 'more'

  const guesses = modal('guesses-dialog', 'Your guesses', rows)
  const open = el('button', 'guesses', 'Your guesses')
  open.addEventListener('click', () => guesses.showModal())

  const stat = (emoji: string, count: number, label: string): HTMLElement =>
    el('div', 'stat', el('span', 'stat-count', `${emoji} ${count}`), el('span', 'stat-label', label))

  return el(
    'div',
    'end',
    el(
      'figure',
      'plate-figure',
      el('div', 'stage', img),
      el(
        'figcaption',
        'caption',
        link(plate.url, plate.credit),
        ' · fugleramme, ',
        link(CC_BY_SA, 'CC BY-SA 4.0'),
      ),
    ),
    el('section', 'bird', heading, el('p', 'answer-sci', el('i', '', answer.sci)), facts, more),
    shareLine(shares),
    el('p', 'countdown', countdownText(new Date())),
    others,
    el('div', 'stats', ...(stats.streak >= 1 ? [stat('🔥', stats.streak, 'day streak')] : []), stat('🐦', stats.solved, 'birds identified')),
    open,
    guesses,
  )
}

/** What Share sends: this puzzle's text, and one for all the puzzles finished today once there are several. */
export type Shares = { readonly one: string; readonly all: string; readonly count: number }

/** The Share button, and under it one that shares every finished puzzle when there are two or more. */
export function shareLine(shares: Shares): HTMLElement {
  const one = shareButton('share', 'Share', shares.one)
  if (shares.count < 2) return one
  return el('div', 'shares', one, shareButton('share share-all', 'Share all', shares.all))
}

/** A button that shares `share`, and the note that it was copied or could not be. */
function shareButton(className: string, label: string, share: string): HTMLElement {
  const copied = el('span', 'copied')
  copied.setAttribute('aria-live', 'polite')
  const button = el('button', className, label)
  button.addEventListener('click', () => {
    // A desktop share sheet is a detour: there the result is pasted into a chat by hand.
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      navigator.share({ text: share }).catch(() => undefined) // cancelled by the player
      return
    }
    // The clipboard is missing outside a secure context, such as plain http to a LAN address.
    const copy = navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject(new Error('No clipboard'))
    copy.then(
      () => {
        copied.textContent = 'Copied'
        setTimeout(() => (copied.textContent = ''), 2000)
      },
      () => (copied.textContent = 'Could not copy'),
    )
  })
  return el('div', 'share-line', button, copied)
}

/**
 * A button, face drawn by `label`, for each of the `open` puzzles, the ones not yet finished today. With none
 * left, the `done` sentence instead.
 */
export function otherPuzzles(
  open: readonly Puzzle[],
  done: string,
  label: (puzzle: Puzzle) => (Node | string)[],
  pick: (puzzle: Puzzle) => void,
): HTMLElement {
  if (open.length === 0) return el('p', 'others all-done', done)
  const buttons = open.map((puzzle) => {
    const button = el('button', 'other', ...label(puzzle))
    button.addEventListener('click', () => pick(puzzle))
    return button
  })
  return el('section', 'others', el('h3', 'others-heading', 'Try another region'), ...buttons)
}

export function countdownText(now: Date): string {
  const seconds = Math.ceil(msToNextPuzzle(now) / 1000)
  const pad = (n: number): string => String(n).padStart(2, '0')
  return `Next puzzle in ${Math.floor(seconds / 3600)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`
}
