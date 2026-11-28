import { useEffect, useState } from 'react'
import { getBookById } from './booksApi.js'

export default function useBook(id) {
  const [result, setResult] = useState({ loading: true, book: null, error: '' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()

    async function loadBook() {
      try {
        const book = await getBookById(id, controller.signal)
        if (!controller.signal.aborted) setResult({ loading: false, book, error: '' })
      } catch (error) {
        if (controller.signal.aborted) return
        console.error('Could not load book:', error)
        setResult({ loading: false, book: null, error: 'Could not load this book. Please try again.' })
      }
    }

    loadBook()
    return () => controller.abort()
  }, [id, attempt])

  function retry() {
    setResult({ loading: true, book: null, error: '' })
    setAttempt((current) => current + 1)
  }

  return { ...result, retry }
}
