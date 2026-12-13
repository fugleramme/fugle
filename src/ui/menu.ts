import { el } from './dom'

type MenuItem = { readonly value: string; readonly label: (string | Node)[] }

type Menu = { readonly button: HTMLButtonElement; readonly list: HTMLElement }

// Safari 16 and Firefox before 125 have no popover: there the button shows and hides the menu, and nothing more.
const POPOVER = 'popover' in HTMLElement.prototype

/**
 * A header button and the popover menu of `items` it opens, headed by `title`, which says what a choice changes.
 * `pick` gets the chosen item's value.
 */
export function menu(title: string, items: readonly MenuItem[], pick: (value: string) => void): Menu {
  const list = el('div', 'menu')
  if (POPOVER) list.popover = 'auto'
  else list.hidden = true
  const scroll = el('div', 'menu-scroll')
  list.append(el('div', 'menu-title', title), scroll)
  for (const item of items) {
    const option = el('button', 'menu-item', ...item.label, el('span', 'menu-note'))
    option.dataset.value = item.value
    option.addEventListener('click', () => {
      if (POPOVER) list.hidePopover()
      else list.hidden = true
      pick(item.value)
    })
    scroll.append(option)
  }
  // Start on the current choice, so the keyboard begins there and the long language list shows it.
  list.addEventListener('toggle', (e) => {
    if (e.newState === 'open') list.querySelector<HTMLElement>('[aria-current]')?.focus()
  })
  const button = iconButton()
  if (POPOVER) button.popoverTargetElement = list
  else button.addEventListener('click', () => (list.hidden = !list.hidden))
  return { button, list }
}

/** Show `value` as the current choice: `face` on the button, `label` read out for it. */
export function setCurrent(menu: Menu, value: string, face: string, label: string): void {
  menu.button.textContent = face
  menu.button.setAttribute('aria-label', label)
  for (const option of menu.list.querySelectorAll<HTMLElement>('.menu-item')) {
    if (option.dataset.value === value) option.setAttribute('aria-current', 'true')
    else option.removeAttribute('aria-current')
  }
}

/** Write a note beside each item, by its value: `notes[value]`, or nothing. */
export function setNotes(menu: Menu, notes: Readonly<Record<string, string>>): void {
  for (const option of menu.list.querySelectorAll<HTMLElement>('.menu-item')) {
    const note = option.querySelector('.menu-note')
    if (note) note.textContent = notes[option.dataset.value ?? ''] ?? ''
  }
}

export function iconButton(): HTMLButtonElement {
  const button = document.createElement('button')
  button.className = 'icon'
  return button
}
