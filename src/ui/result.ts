import { MAX_GUESSES } from '../game/game'
import { modal } from './dialog'
import { el } from './dom'
import { shareLine, type Shares } from './end'

/**
 * The dialog for a finished puzzle, `won` or not. `heading` is the cheer or the consolation, `name` the answer's
 * name in the player's language.
 */
export function resultDialog(
  won: boolean,
  heading: string,
  name: string,
  guesses: number,
  shares: Shares,
  others: HTMLElement,
): HTMLDialogElement {
  const answer = el('p', 'result-name', name)
  answer.dir = 'auto'
  return modal(
    'result-dialog',
    heading,
    answer,
    el('p', 'result-count', won ? `Solved in ${guesses} of ${MAX_GUESSES} guesses` : `Not solved in ${MAX_GUESSES} guesses`),
    shareLine(shares),
    others,
  )
}

/**
 * Confetti and a few feathers thrown up from both lower corners. The canvas sits inside `dialog`, since a modal
 * dialog covers everything outside it. The library loads on the first win.
 */
export async function confetti(dialog: HTMLDialogElement): Promise<void> {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { default: party } = await import('canvas-confetti')
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.setAttribute('aria-hidden', 'true')
  dialog.append(canvas)
  const fire = party.create(canvas, { resize: true })
  const feather = party.shapeFromText({ text: '🪶', scalar: 3 })
  const corner = (x: number, angle: number): (Promise<unknown> | null)[] => [
    fire({ particleCount: 70, angle, spread: 65, startVelocity: 60, origin: { x, y: 0.95 } }),
    // Flat, because tumbling an emoji shape smears the whole canvas in Safari.
    fire({ particleCount: 6, angle, spread: 50, startVelocity: 50, origin: { x, y: 0.95 }, shapes: [feather], scalar: 3, flat: true }),
  ]
  await Promise.all([...corner(0, 60), ...corner(1, 120)])
  canvas.remove()
}
