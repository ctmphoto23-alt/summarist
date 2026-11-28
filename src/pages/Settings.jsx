import { FiLock } from 'react-icons/fi'
import { pageHref } from '../navigation.js'
import './Settings.css'

export default function Settings({ user, authLoading, authDisabled, onOpenAuth, onNavigate }) {
  const plansHref = pageHref('choose-plan')

  return (
    <main className="settings row">
      <h1 className="settings__heading">Settings</h1>
      {authLoading ? (
        <p role="status">Loading account details...</p>
      ) : !user ? (
        <div className="settings__gate">
          <FiLock aria-hidden="true" />
          <h2>Log in to your account to see your details.</h2>
          <button type="button" className="btn" onClick={onOpenAuth} disabled={authDisabled}>Login</button>
        </div>
      ) : (
        <div className="settings__details">
          <section className="settings__section">
            <h2>Your Subscription Plan</h2>
            <p>No active subscription</p>
            <p className="settings__notice">Subscriptions and checkout are coming soon.</p>
            <a className="btn settings__upgrade" href={plansHref} onClick={(event) => onNavigate(event, plansHref)}>View plans</a>
          </section>
          <section className="settings__section">
            <h2>Email</h2>
            <p>{user.isAnonymous ? 'Guest account' : user.email || 'No email available'}</p>
          </section>
        </div>
      )}
    </main>
  )
}
