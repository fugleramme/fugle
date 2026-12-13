import { el } from './dom'

/**
 * A modal dialog: `title` with an x in the corner, then `body`, which scrolls when it is long. It also closes by
 * Escape and by a press on the backdrop.
 */
export function modal(className: string, title: string, ...body: (Node | string)[]): HTMLDialogElement {
  const dialog = document.createElement('dialog')
  dialog.className = `dialog ${className}`
  const close = el('button', 'close', '×')
  close.setAttribute('aria-label', 'Close')
  close.addEventListener('click', () => dialog.close())
  // The backdrop has no element of its own: a press on it lands on the dialog, outside its box.
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom
    if (!inside) dialog.close()
  })
  // Opening focuses the body rather than the first button, so no button is picked out before the player
  // chooses one, and the arrow keys scroll a long body.
  const content = el('div', 'dialog-body', ...body)
  content.tabIndex = -1
  content.autofocus = true
  dialog.append(el('h2', '', title), content, close)
  return dialog
}
