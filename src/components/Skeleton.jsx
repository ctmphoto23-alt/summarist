function Skeleton({ className = '' }) {
  return <span className={`skeleton ${className}`} />
}

export function ForYouSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading For You books...</span>
      <div aria-hidden="true">
        <section className="for-you__section">
          <Skeleton className="skeleton__heading" />
          <div className="selected-book skeleton__selected">
            <Skeleton className="skeleton__selected-subtitle" />
            <Skeleton className="skeleton__selected-cover" />
            <div className="skeleton__selected-details">
              <Skeleton className="skeleton__line skeleton__line--title" />
              <Skeleton className="skeleton__line skeleton__line--author" />
              <Skeleton className="skeleton__button" />
            </div>
          </div>
        </section>
        {[0, 1].map((section) => (
          <section className="for-you__section" key={section}>
            <Skeleton className="skeleton__heading skeleton__heading--small" />
            <Skeleton className="skeleton__description" />
            <BookListSkeleton />
          </section>
        ))}
      </div>
    </div>
  )
}

function BookListSkeleton() {
  return (
    <div className="book-list">
      {[0, 1, 2, 3, 4].map((card) => (
        <div className="book-card skeleton__card" key={card}>
          <Skeleton className="skeleton__book-cover" />
          <Skeleton className="skeleton__line skeleton__line--card-title" />
          <Skeleton className="skeleton__line skeleton__line--card-author" />
          <Skeleton className="skeleton__line skeleton__line--card-category" />
        </div>
      ))}
    </div>
  )
}

export function BookDetailsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading book details...</span>
      <div aria-hidden="true">
        <div className="book-details__intro">
          <div className="book-details__text">
            <Skeleton className="skeleton__heading skeleton__heading--details" />
            <Skeleton className="skeleton__description" />
            <Skeleton className="skeleton__description skeleton__description--short" />
            <div className="book-details__facts">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div key={item}>
                  <Skeleton className="skeleton__line skeleton__line--fact-label" />
                  <Skeleton className="skeleton__line skeleton__line--fact" />
                </div>
              ))}
            </div>
            <Skeleton className="skeleton__button skeleton__button--details" />
          </div>
          <Skeleton className="book-details__cover skeleton__details-cover" />
        </div>
        {[0, 1].map((section) => (
          <section className="book-details__section" key={section}>
            <Skeleton className="skeleton__heading skeleton__heading--section" />
            <Skeleton className="skeleton__paragraph" />
            <Skeleton className="skeleton__paragraph skeleton__paragraph--short" />
          </section>
        ))}
      </div>
    </div>
  )
}

export function LibrarySkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading your library...</span>
      <div aria-hidden="true">
        <BookListSkeleton />
      </div>
    </div>
  )
}
