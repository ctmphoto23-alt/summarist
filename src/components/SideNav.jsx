import { useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'
import { pageHref } from '../navigation.js'
import './SideNav.css'

const navigationItems = [{ label: 'Highlights', icon: 'highlights' }]

const supportItems = [
  { label: 'Help & Support', icon: 'help' },
]

function NavIcon({ name }) {
  const paths = {
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5M9 21v-7h6v7" /></>,
    library: <><path d="M4 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2z" /><path d="M4 18a2 2 0 0 1 2-2h12M8 7h6" /></>,
    highlights: <><path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3M4 20h5" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" /><circle cx="12" cy="12" r="8" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4.1 1.92c-1.1.92-1.6 1.33-1.6 2.58M12 17h.01" /></>,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" /></>,
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function UnavailableItem({ item }) {
  return (
    <li>
      <span className="side-nav__item side-nav__item--unavailable">
        <NavIcon name={item.icon} />
        <span>{item.label}</span>
      </span>
    </li>
  )
}

function SideNav({ user, route, onNavigate, onAuthClick, authLabel, authDisabled, fontScale, onFontScaleChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const isForYou = route.name === 'home'
  const isLibrary = route.name === 'library'
  const isSettings = route.name === 'settings'
  const forYouHref = pageHref('home')
  const libraryHref = pageHref('library')
  const settingsHref = pageHref('settings')

  return (
    <nav className={`side-nav${menuOpen ? ' side-nav--open' : ''}`} aria-label="Account navigation" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }}>
      <button
        ref={menuButtonRef}
        type="button"
        className="side-nav__toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="account-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <FiX aria-hidden="true" /> : <span aria-hidden="true">☰</span>}
      </button>
      {menuOpen && (
        <button
          type="button"
          className="side-nav__backdrop"
          aria-label="Close navigation menu"
          tabIndex={-1}
          onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus() }}
        />
      )}
      <div id="account-navigation" className={`side-nav__menu${menuOpen ? ' side-nav__menu--open' : ''}`}>
      <ul className="side-nav__group">
        <li>
          <a className={`side-nav__item${isForYou ? ' side-nav__item--active' : ''}`} href={forYouHref} onClick={(event) => { setMenuOpen(false); onNavigate(event, forYouHref) }} aria-current={isForYou ? 'page' : undefined}>
            <NavIcon name="home" />
            <span>For you</span>
          </a>
        </li>
        <li>
          <a className={`side-nav__item${isLibrary ? ' side-nav__item--active' : ''}`} href={libraryHref} onClick={(event) => {
            setMenuOpen(false)
            if (user) onNavigate(event, libraryHref)
            else { event.preventDefault(); onAuthClick() }
          }} aria-current={isLibrary ? 'page' : undefined}>
            <NavIcon name="library" />
            <span>My Library</span>
          </a>
        </li>
        {navigationItems.map((item) => <UnavailableItem key={item.label} item={item} />)}
        {user && (
          <li>
            <a className="side-nav__item" href="#book-search" onClick={() => setMenuOpen(false)}>
              <NavIcon name="search" />
              <span>Search</span>
            </a>
          </li>
        )}
        {onFontScaleChange && (
          <li>
            <div className="side-nav__font-sizes" role="group" aria-label="Reading text size">
              {[
                { label: 'Small', scale: 1 },
                { label: 'Medium', scale: 1.125 },
                { label: 'Large', scale: 1.25 },
                { label: 'Extra large', scale: 1.375 },
              ].map(({ label, scale }) => (
                <button
                  type="button"
                  className="side-nav__font-size"
                  key={label}
                  aria-label={`${label} text`}
                  aria-pressed={fontScale === scale}
                  onClick={() => onFontScaleChange(scale)}
                >
                  Aa
                </button>
              ))}
            </div>
          </li>
        )}
      </ul>
      <ul className="side-nav__group side-nav__group--bottom">
        <li>
          <a className={`side-nav__item${isSettings ? ' side-nav__item--active' : ''}`} href={settingsHref} onClick={(event) => { setMenuOpen(false); onNavigate(event, settingsHref) }} aria-current={isSettings ? 'page' : undefined}>
            <NavIcon name="settings" />
            <span>Settings</span>
          </a>
        </li>
        {supportItems.map((item) => <UnavailableItem key={item.label} item={item} />)}
        <li>
          <button type="button" className="side-nav__item" onClick={() => { setMenuOpen(false); onAuthClick() }} disabled={authDisabled}>
            <NavIcon name="logout" />
            <span>{authLabel === 'Log out' ? 'Logout' : authLabel}</span>
          </button>
        </li>
      </ul>
      </div>
    </nav>
  )
}

export default SideNav

