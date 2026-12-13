export function el(tag: string, className: string, ...children: (Node | string)[]): HTMLElement {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

export function link(href: string, text: string): HTMLAnchorElement {
  const a = document.createElement('a')
  a.href = href
  a.textContent = text
  return a
}

export function newTab(href: string, text: string): HTMLAnchorElement {
  const a = link(href, text)
  a.target = '_blank'
  a.rel = 'noopener'
  return a
}
