import { useEffect, useRef, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendSignInLinkToEmail,
  signInAnonymously,
  signInWithEmailLink,
  signInWithPopup,
  signInWithEmailAndPassword,
} from 'firebase/auth'
import { auth, authConfigurationError } from '../firebase.js'

function authErrorMessage(error) {
  switch (error.code) {
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password.'
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please log in.'
    case 'auth/weak-password':
      return 'Your password does not meet the password requirements.'
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled in Firebase Authentication.'
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in was cancelled. Please try again.'
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in popup. Allow popups and try again.'
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email. Please use its original sign-in method.'
    case 'auth/unauthorized-domain':
      return 'This site is not authorized for sign-in in Firebase.'
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This sign-in link is invalid or expired. Please request a new link.'
    default:
      console.error('Firebase authentication failed:', error)
      return 'Authentication failed. Please try again or check your Firebase configuration.'
  }
}

function AuthModal({ emailLink, onClose }) {
  const dialogRef = useRef(null)
  const [mode, setMode] = useState(emailLink ? 'completeLink' : 'login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)
  const isLogin = mode === 'login'
  const isRecovery = mode === 'recovery'
  const isLinkCompletion = mode === 'completeLink'
  const isEmailLinkMode = isRecovery || isLinkCompletion
  const submitLabel = isRecovery
    ? 'Send sign-in link'
    : isLinkCompletion ? 'Complete sign-in' : isLogin ? 'Log in' : 'Sign up'
  const title = isRecovery
    ? 'Forgot password?'
    : isLinkCompletion ? 'Confirm your email' : submitLabel

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  function closeModal() {
    dialogRef.current.close()
    onClose()
  }

  async function authenticate(action, onSuccess = closeModal) {
    if (!auth) {
      setError(authConfigurationError)
      return
    }

    setError('')
    setNotice('')
    setPending(true)
    try {
      await action()
      onSuccess()
    } catch (error) {
      setError(authErrorMessage(error))
    } finally {
      setPending(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isRecovery) {
      const actionCodeSettings = {
        url: new URL(import.meta.env.BASE_URL, window.location.origin).href,
        handleCodeInApp: true,
      }
      await authenticate(
        () => sendSignInLinkToEmail(auth, email.trim(), actionCodeSettings),
        () => setNotice('Check your email for a sign-in link. You will need to confirm your email when you open it.'),
      )
      return
    }
    if (isLinkCompletion) {
      await authenticate(() => signInWithEmailLink(auth, email.trim(), emailLink))
      return
    }
    const authenticateWithEmail = isLogin
      ? signInWithEmailAndPassword
      : createUserWithEmailAndPassword
    await authenticate(() => authenticateWithEmail(auth, email.trim(), password))
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setError('')
    setNotice('')
    setPassword('')
  }

  function dismissIfIdle(event) {
    event.preventDefault()
    if (!pending) closeModal()
  }

  return (
    <dialog
      ref={dialogRef}
      className="auth-modal"
      aria-labelledby="auth-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) closeModal()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') dismissIfIdle(event)
      }}
      onCancel={dismissIfIdle}
    >
      <div className="auth-modal__content">
        <button
          type="button"
          className="auth-modal__close"
          aria-label="Close authentication dialog"
          onClick={closeModal}
          disabled={pending}
        >
          &times;
        </button>
        <h2 id="auth-modal-title">{title}</h2>
        <p className="auth-modal__intro">
          {isRecovery
            ? 'Enter your email and we will send you a sign-in link.'
            : isLinkCompletion
              ? 'Enter the email address that received the sign-in link.'
              : 'Welcome to Summarist'}
        </p>

        <form className="auth-modal__form" onSubmit={handleSubmit}>
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={pending}
          />
          {!isEmailLinkMode && (
            <>
              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={pending}
              />
            </>
          )}
          {error && <p className="auth-modal__error" role="alert">{error}</p>}
          {notice && <p className="auth-modal__notice" role="status">{notice}</p>}
          <button type="submit" className="btn" disabled={pending}>
            {pending ? 'Please wait...' : submitLabel}
          </button>
        </form>

        {isLogin && (
          <p className="auth-modal__switch">
            <button type="button" onClick={() => changeMode('recovery')} disabled={pending}>
              Forgot password?
            </button>
          </p>
        )}
        {isEmailLinkMode ? (
          <p className="auth-modal__switch">
            <button
              type="button"
              onClick={() => changeMode(isLinkCompletion ? 'recovery' : 'login')}
              disabled={pending}
            >
              {isLinkCompletion ? 'Request a new link' : 'Back to login'}
            </button>
          </p>
        ) : (
          <>
            <div className="auth-modal__divider">or</div>
            <button
              type="button"
              className="auth-modal__google"
              disabled={pending}
              onClick={() => authenticate(() => signInWithPopup(auth, new GoogleAuthProvider()))}
            >
              Continue with Google
            </button>
            <button
              type="button"
              className="auth-modal__guest"
              disabled={pending}
              onClick={() => authenticate(() => signInAnonymously(auth))}
            >
              Continue as guest
            </button>
            <p className="auth-modal__switch">
              {isLogin ? 'New to Summarist?' : 'Already have an account?'}{' '}
              <button type="button" onClick={() => changeMode(isLogin ? 'register' : 'login')} disabled={pending}>
                {isLogin ? 'Register' : 'Log in'}
              </button>
            </p>
          </>
        )}
      </div>
    </dialog>
  )
}

export default AuthModal
