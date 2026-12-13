// How the hidden plate is shown during play. Everything about the reveal style lives here,
// so a different style is a change to this file alone.
import { MAX_GUESSES } from '../game/game'
import type { Plate } from '../game/types'

// The first step shows this share of the bird box's longer side.
const START = 0.25

const zooms = new WeakMap<HTMLElement, (step: number) => void>()

/**
 * The whole of `plate` in a square frame, on the paper `tile` px square that the plate's halo is textured with.
 * `reveal` then zooms in on its bird.
 */
export function picture(plate: Plate, src: string, tile: number): HTMLElement {
  // The frame's side stands for this many of the plate's pixels, the plate centred in it.
  const side = Math.max(plate.w, plate.h)
  const left = (side - plate.w) / 2
  const top = (side - plate.h) / 2
  const share = (px: number): string => `${(px / side) * 100}%`

  const img = new Image()
  img.src = src
  img.alt = 'The bird to guess'
  Object.assign(img.style, {
    position: 'absolute',
    maxWidth: 'none',
    // Dragging the image, or opening it from its context menu, would show the whole plate.
    pointerEvents: 'none',
    left: share(left),
    top: share(top),
    width: share(plate.w),
    height: share(plate.h),
  })

  // The paper runs on from the plate's own: its tile starts at the plate's corner, at the plate's
  // scale. In the stage, 100cqw is the frame's side.
  const cqw = (px: number): string => `${(px / side) * 100}cqw`
  const stage = document.createElement('div')
  stage.className = 'reveal-stage'
  Object.assign(stage.style, {
    position: 'absolute',
    inset: '0',
    transition: 'transform 0.6s ease',
    background: `url(/paper.png) ${cqw(left)} ${cqw(top)} / ${cqw(tile)}`,
  })
  stage.append(img)

  const frame = document.createElement('div')
  Object.assign(frame.style, { position: 'relative', aspectRatio: '1', overflow: 'hidden', containerType: 'inline-size' })
  frame.append(stage)

  const [x0, y0, x1, y1] = plate.box
  const bird = {
    x: left + ((x0 + x1) / 2) * plate.w,
    y: top + ((y0 + y1) / 2) * plate.h,
    side: Math.max((x1 - x0) * plate.w, (y1 - y0) * plate.h),
  }
  zooms.set(frame, (step) => {
    // The same factor wider at every step, from a patch of the bird to the whole plate.
    const first = Math.min(bird.side * START, side)
    const shown = first * (side / first) ** ((step - 1) / (MAX_GUESSES - 1))
    // The window's middle moves from the bird's to the plate's as it widens, which keeps the bird inside it.
    const drift = side === first ? 1 : (shown - first) / (side - first)
    const x = bird.x + (side / 2 - bird.x) * drift
    const y = bird.y + (side / 2 - bird.y) * drift
    const scale = side / shown
    stage.style.transform = `translate(${(0.5 - x / side) * scale * 100}%, ${(0.5 - y / side) * scale * 100}%) scale(${scale})`
  })
  return frame
}

/** Zoom: step 1 shows a quarter of the bird's longer side, the last step the whole plate. */
export function reveal(frame: HTMLElement, step: number): void {
  zooms.get(frame)?.(step)
}
