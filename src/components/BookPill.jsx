function BookPill({ subscriptionRequired }) {
  return subscriptionRequired === true ? <span className="book-cover__pill">Premium</span> : null
}

export default BookPill
