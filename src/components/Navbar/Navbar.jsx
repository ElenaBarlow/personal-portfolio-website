import React, { useState } from 'react';
import './Navbar.css';
import fireLogo from '../../img/personal-logo-fire.png';
import waterLogo from '../../img/personal-logo-water.png';
import CartoonFrame from '../../fx/CartoonFrame';

const NAV_ITEMS = ['about', 'skills', 'projects', 'services', 'contact'];

function FireToggleIcon() {
  return (
    <svg className="theme-toggle__icon theme-toggle__icon--fire" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        className="theme-toggle__icon-main"
        d="M16.1 2.8c1.4 4.4-.5 7-2.8 9.7-2 2.3-3.8 4.5-3.8 7.3 0 4.2 3 7.4 6.9 7.4 4 0 7-3.1 7-7.5 0-2.7-1.2-4.8-2.6-6.7-.2 1.4-.9 2.6-2.1 3.2.3-3.8-.8-8.5-2.6-13.4Z"
      />
      <path
        className="theme-toggle__icon-detail"
        d="M16.2 14.4c.8 2.2 2.5 3.7 2.5 6a2.7 2.7 0 0 1-5.4.1c0-2 1.5-3.4 2.9-6.1Z"
      />
    </svg>
  );
}

function WaterToggleIcon() {
  return (
    <svg className="theme-toggle__icon theme-toggle__icon--water" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        className="theme-toggle__icon-main"
        d="M16 2.8c3.2 4.8 7.2 8.8 7.2 13.4a7.2 7.2 0 1 1-14.4 0c0-4.6 4-8.6 7.2-13.4Z"
      />
      <path
        className="theme-toggle__icon-detail"
        d="M11.2 18.2c1.3 1.1 2.7 1.1 4.1 0 1.3-1.1 2.7-1.1 4.1 0"
      />
      <path
        className="theme-toggle__icon-detail theme-toggle__icon-detail--soft"
        d="M13.4 12.4c-.9 1.5-1.5 2.8-1.5 4"
      />
    </svg>
  );
}


function Navbar({ onSetTheme, isFireTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavLinkClick = (e, targetId) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className='navbar-container'>
        <nav className='navbar-nav' aria-label="Primary">
          <div className='nav-logo'>
            <img title='Brand Logo' src={isFireTheme ? fireLogo : waterLogo} alt="Brand Logo" />
          </div>

          <button
            type="button"
            className="hamburger-toggle material-button material-button--quiet"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="primary-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="bars" aria-hidden="true"></span>
            <span className="bars" aria-hidden="true"></span>
            <span className="bars" aria-hidden="true"></span>
          </button>

          <ul className={`nav-link ${menuOpen ? 'nav-link-show' : ''}`} id="primary-nav">
            {NAV_ITEMS.map((item) => (
              <li key={item}>
                <a className="nav-item" href={`#${item}`} onClick={(e) => handleNavLinkClick(e, item)}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </a>
              </li>
            ))}
          </ul>

          <div className="theme-toggle material-surface material-fx" role="group" aria-label="Theme">
            <CartoonFrame variant="pill" />
            <button
              type="button"
              className="theme-toggle__half theme-toggle__half--fire"
              aria-pressed={isFireTheme}
              aria-label="Fire theme"
              title="Let them burn!"
             
              onClick={() => onSetTheme(true)}
            >
              <FireToggleIcon />
            </button>
            <button
              type="button"
              className="theme-toggle__half theme-toggle__half--water"
              aria-pressed={!isFireTheme}
              aria-label="Water theme"
              title="Let them drown!"
             
              onClick={() => onSetTheme(false)}
            >
              <span className="theme-toggle__ripple" aria-hidden="true"></span>
              <span className="theme-toggle__ripple" aria-hidden="true"></span>
              <WaterToggleIcon />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
