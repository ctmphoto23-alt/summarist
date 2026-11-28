import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getBookById, searchBooks } from './booksApi.js'

const book = {
  id: 'book & 1',
  title: 'Test title',
  author: 'Test author',
  imageLink: 'https://example.test/cover.png',
  subTitle: 'Test subtitle',
  bookDescription: 'Description',
  authorDescription: 'Author description',
  summary: 'Summary',
  subscriptionRequired: false,
  tags: [],
}

test('fetches a book using its encoded unique ID', async (t) => {
  const controller = new AbortController()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.searchParams.get('id'), book.id)
    assert.equal(url.pathname, '/getBook')
    assert.equal(options.signal, controller.signal)
    return new Response(JSON.stringify(book))
  })

  assert.deepEqual(await getBookById(book.id, controller.signal), book)
})

test('reports missing books and rejects failed or invalid responses', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response(''))
  assert.equal(await getBookById('missing'), null)

  fetchMock.mock.mockImplementation(async () => new Response('', { status: 503 }))
  await assert.rejects(getBookById('missing'), /HTTP 503/)

  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify(book)))
  await assert.rejects(getBookById('different-id'), /Invalid book response/)

  fetchMock.mock.mockImplementation(async () => new Response('not json'))
  await assert.rejects(getBookById('missing'), SyntaxError)
})

test('searches by title or author with an encoded query and abort signal', async (t) => {
  const controller = new AbortController()
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.pathname, '/getBooksByAuthorOrTitle')
    assert.equal(url.searchParams.get('search'), 'author & title')
    assert.equal(options.signal, controller.signal)
    return new Response(JSON.stringify([book]))
  })

  assert.deepEqual(await searchBooks('author & title', controller.signal), [book])
})

test('rejects failed or invalid search responses', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 503 }))
  await assert.rejects(searchBooks('title'), /HTTP 503/)
  fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify([{ id: 'missing-fields' }])))
  await assert.rejects(searchBooks('title'), /Invalid book search response/)
})
