import { Component, lazy, Suspense, useEffect, useState } from 'react'
import { getForYouBooks } from '../booksApi.js'
import { pageHref } from '../navigation.js'
import logo from '../assets/summarist-logo.png'
import BookPill from './BookPill.jsx'
import BookSearch from './BookSearch.jsx'
import SideNav from './SideNav.jsx'
import { BookDetailsSkeleton, ForYouSkeleton, LibrarySkeleton } from './Skeleton.jsx'
import Settings from '../pages/Settings.jsx'

const BookDetails = lazy(() => import('../pages/BookDetails.jsx'))
const BookPlayer = lazy(() => import('../pages/BookPlayer.jsx'))
const Library = lazy(() => import('./Library.jsx'))

class ReaderPageErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    console.error('Could not display this page:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="book-details row">
          <div className="for-you__load-error" role="alert">
            <p>Could not load this page. Please refresh and try again.</p>
            <button type="button" className="btn" onClick={() => window.location.reload()}>Refresh page</button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}

function BookCover({ book }) {
  return (
    <img className="book-cover" src={book.imageLink} alt="" loading="lazy" />
  )
}

function BookCoverWithPill({ book }) {
  return (
    <span className="book-cover-wrapper">
      <BookCover book={book} />
      <BookPill subscriptionRequired={book.subscriptionRequired} />
    </span>
  )
}

function BookList({ title, description, books: list, bookHref, onSelect }) {
  return (
    <section className="for-you__section">
      <h2>{title}</h2>
      <p className="for-you__section-description">{description}</p>
      {list.length === 0 ? (
        <p>No books available in this section.</p>
      ) : (
        <div className="book-list">
          {list.map((book) => (
            <a
              className="book-card"
              key={book.id}
              href={bookHref(book.id)}
              onClick={(event) => onSelect(event, book.id)}
            >
              <BookCoverWithPill book={book} />
              <span className="book-card__title">{book.title}</span>
              <span className="book-card__author">{book.author}</span>
              <span className="book-card__category">{book.subTitle}</span>
              {typeof book.averageRating === 'number' && (
                <span className="book-card__rating" aria-label={`Rating ${book.averageRating} out of 5`}>
                  ☆ {book.averageRating}
                </span>
              )}
            </a>
          ))}
        </div>
      )}
    </section>
  )
}

function ForYou({ user, onAuthClick, authLabel, authLoading, authDisabled, route, onNavigate }) {
  const [catalog, setCatalog] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [fontScale, setFontScale] = useState(1)

  useEffect(() => {
    const controller = new AbortController()

    async function loadBooks() {
      try {
        const result = await getForYouBooks(controller.signal)
        if (!controller.signal.aborted) setCatalog(result)
      } catch (loadError) {
        if (controller.signal.aborted) return
        console.error('Could not load the For You books:', loadError)
        setError('Could not load books. Please try again.')
      }
    }

    loadBooks()
    return () => controller.abort()
  }, [attempt])

  function retry() {
    setError('')
    setAttempt((current) => current + 1)
  }

  function bookHref(id) {
    return pageHref(id ? 'book' : 'home', id)
  }

  function navigate(event, id) {
    onNavigate(event, bookHref(id))
  }

  const selectedBook = catalog?.selected[0]

  return (
    <div className="reader">
      <header className="reader__header">
        <img className="reader__logo" src={logo} alt="Summarist" />
        <div className="reader__header-right">
          {user && <span className="reader__user">Signed in {user.isAnonymous ? 'as guest' : `as ${user.email}`}</span>}
          {user && <BookSearch key={`${route.name}:${route.id ?? ''}`} onNavigate={onNavigate} />}
        </div>
      </header>

      <div className="app__signed-in">
        <SideNav
          user={user} route={route} onNavigate={onNavigate}
          onAuthClick={onAuthClick} authLabel={authLabel} authDisabled={authDisabled}
          fontScale={fontScale} onFontScaleChange={route.name === 'player' ? setFontScale : undefined}
        />
        <ReaderPageErrorBoundary key={`${route.name}:${route.id ?? ''}`}>
        <Suspense fallback={
          route.name === 'library' ? (
            <main className="for-you row"><section className="for-you__section"><h1>My Library</h1><LibrarySkeleton /></section></main>
          ) : (
            <main className="book-details row">
              <a className="book-details__back" href={bookHref(null)} onClick={(event) => navigate(event, null)}>← Back to For you</a>
              <BookDetailsSkeleton />
            </main>
          )
        }>
        {route.name === 'book' ? (
          <BookDetails key={`${route.id}:${user?.uid ?? 'signed-out'}`} id={route.id} user={user} onOpenAuth={onAuthClick} authDisabled={authDisabled} backHref={bookHref(null)} onBack={(event) => navigate(event, null)} onNavigate={onNavigate} />
        ) : route.name === 'library' ? (
          <Library key={user?.uid ?? 'signed-out'} user={user} onOpenAuth={onAuthClick} authDisabled={authDisabled} bookHref={bookHref} onSelect={navigate} />
        ) : route.name === 'player' ? (
          <BookPlayer key={route.id} id={route.id} user={user} onOpenAuth={onAuthClick} authDisabled={authDisabled} onNavigate={onNavigate} fontScale={fontScale} />
        ) : route.name === 'settings' ? (
          <Settings user={user} authLoading={authLoading} authDisabled={authDisabled} onOpenAuth={onAuthClick} onNavigate={onNavigate} />
        ) : (
        <main id="for-you" className="for-you row">
          {error ? (
            <div className="for-you__load-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn" onClick={retry}>Try again</button>
            </div>
          ) : !catalog ? (
            <ForYouSkeleton />
          ) : (
            <>
              <section className="for-you__section" aria-labelledby="selected-book-heading">
                <h1 id="selected-book-heading">Selected just for you</h1>
                {selectedBook ? (
                  <>
                    <div className="selected-book">
                      <p className="selected-book__subtitle">{selectedBook.subTitle}</p>
                      <a href={bookHref(selectedBook.id)} onClick={(event) => navigate(event, selectedBook.id)} aria-label={`View ${selectedBook.title}`}>
                        <BookCoverWithPill book={selectedBook} />
                      </a>
                      <div className="selected-book__details" aria-live="polite">
                        <h2><a href={bookHref(selectedBook.id)} onClick={(event) => navigate(event, selectedBook.id)}>{selectedBook.title}</a></h2>
                        <p className="selected-book__author">{selectedBook.author}</p>
                        <a
                          className="selected-book__listen"
                          href={pageHref(selectedBook.subscriptionRequired ? 'choose-plan' : 'player', selectedBook.subscriptionRequired ? null : selectedBook.id, selectedBook.subscriptionRequired ? null : 'listen')}
                          onClick={(event) => user ? onNavigate(event, pageHref(selectedBook.subscriptionRequired ? 'choose-plan' : 'player', selectedBook.subscriptionRequired ? null : selectedBook.id, selectedBook.subscriptionRequired ? null : 'listen')) : (event.preventDefault(), onAuthClick())}
                        >
                          <span className="selected-book__play" aria-hidden="true">▶</span>
                          Listen
                        </a>
                      </div>
                    </div>
                    <details className="selected-book__about">
                      <summary>About this book</summary>
                      <p>{selectedBook.bookDescription}</p>
                      <p>{selectedBook.tags.join(' · ')}</p>
                    </details>
                  </>
                ) : <p>No selected book available. Choose a book below.</p>}
              </section>
              <BookList
                title="Recommended For You"
                description="We think you'll like these"
                books={catalog.recommended}
                bookHref={bookHref}
                onSelect={navigate}
              />
              <BookList
                title="Suggested Books"
                description="Browse these books"
                books={catalog.suggested}
                bookHref={bookHref}
                onSelect={navigate}
              />
            </>
          )}
        </main>
        )}
        </Suspense>
        </ReaderPageErrorBoundary>
      </div>
    </div>
  )
}

export default ForYou
