import logo from '../assets/summarist-logo.png'
import BookSearch from './BookSearch.jsx'

function Navbar({ onAuthClick, authLabel, authDisabled, onNavigate }) {
  return (
    <nav className="nav">
      <div className="nav__wrapper">
        <figure className="nav__img--mask">
          <img className="nav__img" src={logo} alt="Summarist" />
        </figure>
        <div className="nav__search"><BookSearch onNavigate={onNavigate} /></div>
        <ul className="nav__list--wrapper">
          <li className="nav__list nav__list--login">
            <button type="button" onClick={onAuthClick} disabled={authDisabled}>{authLabel}</button>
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
