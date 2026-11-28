import { useEffect, useState } from 'react'
import { searchBooks } from '../booksApi.js'
import { pageHref } from '../navigation.js'

export default function BookSearch({ onNavigate }) {
  const [search, setSearch] = useState('')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const searchTerm = search.trim()
  const currentResult = result?.term === searchTerm && result.attempt === attempt ? result : null

  useEffect(() => {
    if (!searchTerm) return
    const controller = new AbortController()
    const timeout = setTimeout(async () => {
      try {
        const books = await searchBooks(searchTerm, controller.signal)
        if (!controller.signal.aborted) setResult({ term: searchTerm, attempt, books, error: '' })
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Could not search books:', error)
        setResult({ term: searchTerm, attempt, books: [], error: 'Could not search books. Please try again.' })
      }
    }, 300)
    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [searchTerm, attempt])

  function selectBook(event, id) {
    onNavigate(event, pageHref('book', id))
    if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      setSearch('')
    }
  }

  return (
    <div className="book-search" role="search">
      <label className="sr-only" htmlFor="book-search">Search books</label>
      <input
        id="book-search"
        type="search"
        placeholder="Search for books"
        value={search}
        onChange={(event) => {
          if (event.target.value.trim() !== searchTerm) setResult(null)
          setSearch(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setSearch('')
            setResult(null)
          }
        }}
      />
      {searchTerm && (
        <div className="book-search__results" aria-live="polite">
          {!currentResult ? (
            <div className="book-search__skeleton" role="status">
              <span className="sr-only">Loading books...</span>
              <div aria-hidden="true">
                {[0, 1, 2].map((item) => (
                  <div className="book-search__skeleton-row" key={item}>
                    <span className="skeleton skeleton__search-cover" />
                    <span className="book-search__skeleton-text">
                      <span className="skeleton skeleton__line" />
                      <span className="skeleton skeleton__line skeleton__line--author" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : currentResult.error ? (
            <div className="book-search__error" role="alert">
              <p>{currentResult.error}</p>
              <button type="button" onClick={() => {
                setResult(null)
                setAttempt((current) => current + 1)
              }}>Try again</button>
            </div>
          ) : currentResult.books.length === 0 ? (
            <p>No matching books found.</p>
          ) : (
            <ul>
              {currentResult.books.map((book) => (
                <li key={book.id}>
                  <a href={pageHref('book', book.id)} onClick={(event) => selectBook(event, book.id)}>
                    <img className="book-cover" src={book.imageLink} alt="" loading="lazy" />
                    <span><strong>{book.title}</strong><small>{book.author}</small></span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
