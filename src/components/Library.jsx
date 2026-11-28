import { useEffect, useState } from 'react'
import { db, subscribeToLibrary } from '../library.js'
import BookPill from './BookPill.jsx'
import { LibrarySkeleton } from './Skeleton.jsx'

function Library({ user, onOpenAuth, authDisabled, bookHref, onSelect }) {
  const [books, setBooks] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !db) return
    return subscribeToLibrary(user.uid, setBooks, (loadError) => {
      console.error('Could not load your library:', loadError)
      setError('Could not load your library. Please refresh the page.')
    })
  }, [user])

  return (
    <main className="for-you row">
      <section className="for-you__section">
        <h1>My Library</h1>
        {!user ? (
          <button type="button" className="btn library__login" onClick={onOpenAuth} disabled={authDisabled}>Log in to view your library</button>
        ) : error || !db ? (
          <p role="alert">{error || 'Firebase is not configured. See the project README for setup.'}</p>
        ) : !books ? (
          <LibrarySkeleton />
        ) : books.length === 0 ? (
          <p>Your library is empty.</p>
        ) : (
          <div className="book-list">
            {books.map((book) => (
              <a className="book-card" href={bookHref(book.id)} onClick={(event) => onSelect(event, book.id)} key={book.id}>
                <span className="book-cover-wrapper">
                  <img className="book-cover" src={book.imageLink} alt="" loading="lazy" />
                  <BookPill subscriptionRequired={book.subscriptionRequired} />
                </span>
                <span className="book-card__title">{book.title}</span>
                <span className="book-card__author">{book.author}</span>
                <span className="book-card__category">{book.subTitle}</span>
              </a>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Library
