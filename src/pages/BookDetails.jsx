import { useEffect, useState } from 'react'
import useBook from '../useBook.js'
import { db, saveBook, subscribeToSavedBook } from '../library.js'
import { pageHref } from '../navigation.js'
import { BookDetailsSkeleton } from '../components/Skeleton.jsx'

function BookDetails({ id, user, onOpenAuth, authDisabled, onBack, backHref, onNavigate }) {
  const { book, loading, error, retry } = useBook(id)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    if (!user || !id || !db) return
    return subscribeToSavedBook(user.uid, id, setSaved, (error) => {
      console.error('Could not check the saved book:', error)
      setSaveError('Could not check your library. Please try adding the book again.')
    })
  }, [user, id])

  function openBook(event, mode) {
    if (!user) {
      onOpenAuth()
      return
    }
    const href = book.subscriptionRequired
      ? pageHref('choose-plan')
      : pageHref('player', book.id, mode)
    onNavigate(event, href)
  }

  async function addToLibrary() {
    if (!user) {
      onOpenAuth()
      return
    }
    setSaving(true)
    setSaveError('')
    try {
      await saveBook(user.uid, book)
      setSaved(true)
    } catch (error) {
      console.error('Could not save this book:', error)
      setSaveError('Could not save this book. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="book-details row">
      <a className="book-details__back" href={backHref} onClick={onBack}>← Back to For you</a>
      {!id ? (
        <p role="alert">Invalid book URL.</p>
      ) : loading ? (
        <BookDetailsSkeleton />
      ) : error ? (
        <div className="for-you__load-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={retry}>Try again</button>
        </div>
      ) : !book ? (
        <p role="status">Book not found.</p>
      ) : (
        <>
          <div className="book-details__intro">
            <div className="book-details__text">
              <h1>{book.title}{book.subscriptionRequired ? ' (Premium)' : ''}</h1>
              <p className="book-details__subtitle">{book.subTitle}</p>
              <p>By {book.author}</p>
              <dl className="book-details__facts">
                {typeof book.averageRating === 'number' && <div><dt>Rating</dt><dd>{book.averageRating} / 5{typeof book.totalRating === 'number' && ` (${book.totalRating} ratings)`}</dd></div>}
                {typeof book.keyIdeas === 'number' && <div><dt>Key ideas</dt><dd>{book.keyIdeas}</dd></div>}
                {book.type && <div><dt>Type</dt><dd>{book.type}</dd></div>}
                {typeof book.subscriptionRequired === 'boolean' && <div><dt>Access</dt><dd>{book.subscriptionRequired ? 'Subscription required' : 'Free'}</dd></div>}
                {book.status && <div><dt>Collection</dt><dd>{book.status}</dd></div>}
                <div><dt>Book ID</dt><dd>{book.id}</dd></div>
              </dl>
              <div className="book-details__actions">
                <button type="button" onClick={(event) => openBook(event, 'read')} disabled={authDisabled}>Read</button>
                <button type="button" onClick={(event) => openBook(event, 'listen')} disabled={authDisabled}>Listen</button>
              </div>
              <button type="button" className="book-details__save" onClick={addToLibrary} disabled={authDisabled || saving || saved}>
                {saving ? 'Saving...' : saved ? 'Added to My Library' : 'Add title to My Library'}
              </button>
              {(saveError || (user && !db)) && <p className="book-details__save-error" role="alert">{saveError || 'Firebase is not configured. See the project README for setup.'}</p>}
            </div>
            <img className="book-details__cover" src={book.imageLink} alt={`Cover of ${book.title}`} />
          </div>
          <section className="book-details__section">
            <h2>About this book</h2>
            <p>{book.bookDescription}</p>
            {book.tags.length > 0 && <p className="book-details__tags">{book.tags.join(' · ')}</p>}
          </section>
          <section className="book-details__section">
            <h2>About the author</h2>
            <p>{book.authorDescription}</p>
          </section>
        </>
      )}
    </main>
  )
}

export default BookDetails
