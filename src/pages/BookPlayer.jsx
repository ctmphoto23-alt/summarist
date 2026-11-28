import { useEffect, useRef, useState } from 'react'
import { FaPause, FaPlay } from 'react-icons/fa'
import { MdForward10, MdReplay10 } from 'react-icons/md'
import { FiLock } from 'react-icons/fi'
import useBook from '../useBook.js'
import { pageHref } from '../navigation.js'
import './BookPlayer.css'

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

function AudioPlayer({ book, canPlay }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState('')
  const hasAudio = typeof book.audioLink === 'string' && book.audioLink.trim().length > 0
  const enabled = canPlay && hasAudio

  useEffect(() => {
    const audio = audioRef.current
    return () => audio?.pause()
  }, [])

  async function toggleAudio() {
    const audio = audioRef.current
    if (!audio) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      setError('')
      await audio.play()
    } catch (playError) {
      console.error('Could not play book audio:', playError)
      setError('Audio could not be played. Please try again.')
    }
  }

  function seek(time) {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(audio.duration)) return
    audio.currentTime = Math.max(0, Math.min(time, audio.duration))
    setCurrentTime(audio.currentTime)
  }

  return (
    <div className="player__bar" aria-label="Book audio player">
      {enabled && (
        <audio
          ref={audioRef}
          src={book.audioLink}
          preload="metadata"
          onLoadedMetadata={(event) => {
            const value = event.currentTarget.duration
            setDuration(Number.isFinite(value) ? value : 0)
          }}
          onDurationChange={(event) => {
            const value = event.currentTarget.duration
            setDuration(Number.isFinite(value) ? value : 0)
          }}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onError={() => {
            console.error('Could not load book audio.')
            setError('Audio could not be loaded. Please try again later.')
          }}
        />
      )}
      <div className="player__book">
        <img src={book.imageLink} alt="" />
        <div>
          <div className="player__book-title">{book.title}</div>
          <div className="player__book-author">{book.author}</div>
        </div>
      </div>
      <div className="player__controls">
        <button type="button" onClick={() => seek(currentTime - 10)} disabled={!enabled || !duration} aria-label="Back 10 seconds"><MdReplay10 aria-hidden="true" /></button>
        <button type="button" className="player__play" onClick={toggleAudio} disabled={!enabled} aria-label={playing ? 'Pause audio' : 'Play audio'}>
          {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
        </button>
        <button type="button" onClick={() => seek(currentTime + 10)} disabled={!enabled || !duration} aria-label="Forward 10 seconds"><MdForward10 aria-hidden="true" /></button>
      </div>
      <div className="player__progress">
        <span>{formatTime(currentTime)}</span>
        <input type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration)} onChange={(event) => seek(Number(event.target.value))} disabled={!enabled || !duration} aria-label="Audio position" aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`} />
        <span>{formatTime(duration)}</span>
      </div>
      {canPlay && !hasAudio && <p className="player__audio-error" role="status">Audio is not available for this book.</p>}
      {error && <p className="player__audio-error" role="alert">{error}</p>}
    </div>
  )
}

export default function BookPlayer({ id, user, onOpenAuth, authDisabled, onNavigate, fontScale = 1 }) {
  const { book, loading, error, retry } = useBook(id)
  const detailsHref = pageHref('book', id)
  const canPlay = Boolean(user && book && !book.subscriptionRequired)

  return (
    <main className="player row">
      <a className="book-details__back" href={detailsHref} onClick={(event) => onNavigate(event, detailsHref)}>← Back to book details</a>
      {!id ? (
        <p role="alert">Invalid book URL.</p>
      ) : loading ? (
        <div role="status">
          <span className="sr-only">Loading book player...</span>
          <div aria-hidden="true">
            <span className="skeleton skeleton__heading skeleton__heading--details" />
            <span className="skeleton skeleton__paragraph" />
            <span className="skeleton skeleton__paragraph" />
            <span className="skeleton skeleton__paragraph skeleton__paragraph--short" />
          </div>
        </div>
      ) : error ? (
        <div className="for-you__load-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn" onClick={retry}>Try again</button>
        </div>
      ) : !book ? (
        <p role="status">Book not found.</p>
      ) : (
        <>
          <h1 className="player__heading">{book.title}</h1>
          {!user ? (
            <div className="player__gate">
              <FiLock aria-hidden="true" />
              <h2>Log in to your account to read and listen to the book</h2>
              <button type="button" className="btn" onClick={onOpenAuth} disabled={authDisabled}>Login</button>
            </div>
          ) : book.subscriptionRequired ? (
            <div className="player__gate">
              <FiLock aria-hidden="true" />
              <h2>Choose a plan to read and listen to this book</h2>
              <a className="btn" href={pageHref('choose-plan')} onClick={(event) => onNavigate(event, pageHref('choose-plan'))}>View plans</a>
            </div>
          ) : (
            <div className="player__summary" style={{ '--player-font-scale': fontScale }}>{book.summary || 'No summary is available for this book.'}</div>
          )}
          <AudioPlayer key={`${book.id}:${canPlay}`} book={book} canPlay={canPlay} />
        </>
      )}
    </main>
  )
}
