const booksEndpoint = 'https://us-central1-summaristt.cloudfunctions.net/getBooks'
const bookEndpoint = 'https://us-central1-summaristt.cloudfunctions.net/getBook'
const searchEndpoint = 'https://us-central1-summaristt.cloudfunctions.net/getBooksByAuthorOrTitle'

function isBook(book) {
  return book && typeof book.id === 'string' && typeof book.title === 'string' &&
    typeof book.author === 'string' && typeof book.imageLink === 'string' &&
    typeof book.bookDescription === 'string' && typeof book.subTitle === 'string' &&
    typeof book.subscriptionRequired === 'boolean' &&
    Array.isArray(book.tags) && book.tags.every((tag) => typeof tag === 'string')
}

async function getBooks(status, signal) {
  const url = new URL(booksEndpoint)
  url.searchParams.set('status', status)

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Could not load ${status} books (HTTP ${response.status}).`)
  }

  const books = await response.json()
  if (!Array.isArray(books) || books.some((book) => !isBook(book))) {
    throw new Error(`Invalid ${status} books response.`)
  }
  return books
}

export async function getBookById(id, signal) {
  const url = new URL(bookEndpoint)
  url.searchParams.set('id', id)
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Could not load book (HTTP ${response.status}).`)
  }
  const body = await response.text()
  if (!body.trim()) return null
  const book = JSON.parse(body)
  if (!isBook(book) || book.id !== id ||
    typeof book.summary !== 'string' || typeof book.authorDescription !== 'string') {
    throw new Error('Invalid book response.')
  }
  return book
}

export async function getForYouBooks(signal) {
  const [selected, recommended, suggested] = await Promise.all([
    getBooks('selected', signal),
    getBooks('recommended', signal),
    getBooks('suggested', signal),
  ])
  return { selected, recommended, suggested }
}

export async function searchBooks(search, signal) {
  const url = new URL(searchEndpoint)
  url.searchParams.set('search', search)
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Could not search books (HTTP ${response.status}).`)
  }
  const books = await response.json()
  if (!Array.isArray(books) || books.some((book) =>
    !book || typeof book.id !== 'string' || typeof book.title !== 'string' ||
    typeof book.author !== 'string' || typeof book.imageLink !== 'string'
  )) {
    throw new Error('Invalid book search response.')
  }
  return books
}
