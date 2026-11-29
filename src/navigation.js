function basePath() {
  return new URL(import.meta.env.BASE_URL, window.location.origin).pathname
}

export function readRoute() {
  const url = new URL(window.location.href)
  const path = url.pathname.slice(basePath().length)
  const match = /^(book|player|checkout)\/(.+)$/.exec(path)
  if (match) {
    try {
      return { name: match[1], id: decodeURIComponent(match[2]) }
    } catch (error) {
      console.error('Invalid book URL:', error)
      return { name: match[1], id: '' }
    }
  }
  const legacyId = url.searchParams.get('book')
  if (legacyId !== null) return { name: 'book', id: legacyId }
  if (path === 'library' || path === 'settings' || path === 'choose-plan' || path === 'pricing') return { name: path }
  return { name: 'home' }
}

export function pageHref(name, id, mode) {
  const url = new URL(window.location.href)
  const path = name === 'home' ? '' : id ? `${name}/${encodeURIComponent(id)}` : name
  url.pathname = `${basePath()}${path}`
  url.searchParams.delete('book')
  url.searchParams.delete('mode')
  if (mode) url.searchParams.set('mode', mode)
  return `${url.pathname}${url.search}`
}
