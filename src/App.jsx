import './App.css'
import { lazy, Suspense, useEffect, useState } from 'react'
import { isSignInWithEmailLink, onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import { pageHref, readRoute } from './navigation.js'
import AuthModal from './components/AuthModal.jsx'
import Navbar from './components/Navbar.jsx'
import Landing from './components/Landing.jsx'
import ForYou from './components/ForYou.jsx'
import Features from './components/Features.jsx'
import Reviews from './components/Reviews.jsx'
import Numbers from './components/Numbers.jsx'
import Footer from './components/Footer.jsx'

const Pricing = lazy(() => import('./pages/Pricing.jsx'))
const Checkout = lazy(() => import('./pages/Checkout.jsx'))

function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(auth))
  const [authError, setAuthError] = useState('')
  const [emailLink, setEmailLink] = useState(() =>
    auth && isSignInWithEmailLink(auth, window.location.href) ? window.location.href : '',
  )
  const [modalOpen, setModalOpen] = useState(() => Boolean(emailLink))
  const [signingOut, setSigningOut] = useState(false)
  const [route, setRoute] = useState(readRoute)
  const isPricing = route.name === 'pricing' || route.name === 'choose-plan'

  useEffect(() => {
    function syncRoute() {
      setRoute(readRoute())
    }
    window.addEventListener('popstate', syncRoute)
    return () => window.removeEventListener('popstate', syncRoute)
  }, [])

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    }, (error) => {
      console.error('Could not read the authentication session:', error)
      setAuthError('Could not read your authentication session. Please refresh the page.')
      setAuthLoading(false)
    })
  }, [])

  async function handleAuthClick() {
    if (authLoading || signingOut) return
    setAuthError('')
    if (!user) {
      setModalOpen(true)
      return
    }
    setSigningOut(true)
    try {
      await signOut(auth)
      window.history.pushState(null, '', pageHref('home'))
      setRoute(readRoute())
    } catch (error) {
      console.error('Could not log out:', error)
      setAuthError('Could not log out. Please try again.')
    } finally {
      setSigningOut(false)
    }
  }

  const authLabel = authLoading ? 'Loading...' : signingOut ? 'Logging out...' : user ? 'Log out' : 'Login'
  const authDisabled = authLoading || signingOut

  function navigate(event, href) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.history.pushState(null, '', href)
    setRoute(readRoute())
    window.scrollTo(0, 0)
  }

  function closeAuthModal() {
    if (emailLink) {
      const url = new URL(window.location.href)
      for (const key of ['apiKey', 'oobCode', 'mode', 'continueUrl', 'lang', 'tenantId', 'link']) {
        url.searchParams.delete(key)
      }
      window.history.replaceState(window.history.state, '', url)
      setEmailLink('')
    }
    setModalOpen(false)
  }

  return (
    <>
      {!user && route.name === 'home' && <Navbar onAuthClick={handleAuthClick} authLabel={authLabel} authDisabled={authDisabled} onNavigate={navigate} />}
      {authError && <p className="auth-status" role="alert">{authError}</p>}
      {isPricing || route.name === 'checkout' ? (
        <Suspense fallback={<main className="row"><p role="status">Loading page...</p></main>}>
          {isPricing ? (
            <Pricing homeHref={pageHref('home')} onHome={(event) => navigate(event, pageHref('home'))} onNavigate={navigate} />
          ) : (
            <Checkout planId={route.id} onNavigate={navigate} />
          )}
        </Suspense>
      ) : user || route.name !== 'home' ? (
        <ForYou
          user={user}
          onAuthClick={handleAuthClick}
          authLabel={authLabel}
          authLoading={authLoading}
          authDisabled={authDisabled}
          route={route}
          onNavigate={navigate}
        />
      ) : (
        <>
          <Landing onAuthClick={handleAuthClick} authLabel={authLabel} authDisabled={authDisabled} />
          <Features />
          <Reviews onAuthClick={handleAuthClick} authLabel={authLabel} authDisabled={authDisabled} />
          <Numbers />
        </>
      )}
      {route.name !== 'player' && <Footer pricingHref={pageHref('pricing')} onPricing={(event) => navigate(event, pageHref('pricing'))} />}
      {modalOpen && <AuthModal emailLink={emailLink} onClose={closeAuthModal} />}
    </>
  )
}

export default App
