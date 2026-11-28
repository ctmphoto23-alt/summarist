import { useEffect, useRef, useState } from 'react'

function BookAudio({ book }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState('')
  const [duration, setDuration] = useState(null)

  useEffect(() => {
    const audio = audioRef.current
    return () => audio?.pause()
  }, [])

  async function toggleAudio() {
    if (playing) {
      audioRef.current.pause()
      return
    }
    try {
      setError('')
      await audioRef.current.play()
    } catch (playError) {
      console.error('Could not play book audio:', playError)
      setError('Audio could not be played. Please try again.')
    }
  }

  if (!book.audioLink) return null

  return (
    <div className="selected-book__audio">
      <audio
        ref={audioRef}
        src={book.audioLink}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError('Audio could not be loaded. Please try again later.')}
      />
      <button type="button" className="selected-book__play" onClick={toggleAudio} aria-label={`${playing ? 'Pause' : 'Play'} ${book.title}`}>
        {playing ? 'Ⅱ' : '▶'}
      </button>
      {Number.isFinite(duration) && (
        <span>{Math.floor(duration / 60)} min {Math.floor(duration % 60)} sec</span>
      )}
      {error && <span className="selected-book__audio-error" role="alert">{error}</span>}
    </div>
  )
}

export default BookAudio
