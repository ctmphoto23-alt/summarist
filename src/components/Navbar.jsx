import { useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'
import logo from '../assets/summarist-logo.png'
import BookSearch from './BookSearch.jsx'

function Navbar({ onAuthClick, authLabel, authDisabled, onNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)

  return (
    <nav className={`nav${menuOpen ? ' nav--open' : ''}`} onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }}>
      <div className="nav__wrapper">
        <figure className="nav__img--mask">
          <img className="nav__img" src={logo} alt="Summarist" />
        </figure>
        <div className="nav__search"><BookSearch onNavigate={onNavigate} /></div>
        <button
          ref={menuButtonRef}
          type="button"
          className="nav__menu-toggle"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          aria-controls="home-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FiX aria-hidden="true" /> : <span aria-hidden="true">☰</span>}
        </button>
        {menuOpen && (
          <button
            type="button"
            className="nav__backdrop"
            aria-label="Close navigation menu"
            tabIndex={-1}
            onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus() }}
          />
        )}
        <ul id="home-navigation" className={`nav__list--wrapper${menuOpen ? ' nav__list--open' : ''}`}>
          <li className="nav__list nav__list--login">
            <button type="button" onClick={() => { setMenuOpen(false); onAuthClick() }} disabled={authDisabled}>{authLabel}</button>
          </li>
          <li className="nav__list nav__list--mobile">About</li>
          <li className="nav__list nav__list--mobile">Contact</li>
          <li className="nav__list nav__list--mobile">Help</li>
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
