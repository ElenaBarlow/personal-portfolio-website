import React, { useState } from 'react';
import './Navbar.css';
import fireLogo from '../../img/personal-logo-fire.png';
import waterLogo from '../../img/personal-logo-water.png';

const NAV_ITEMS = ['about', 'skills', 'projects', 'services', 'contact'];

function FireToggleIcon() {
  return (
    <svg className="theme-toggle__icon theme-toggle__icon--fire" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        className="fire-icon__outer"
        d="M16.4 2.2c.8 3.8-.4 6.3-2.5 8.9-2.1 2.6-4.8 5-5.1 8.7-.4 4.7 2.7 8.5 7 9.5 4.9 1.1 9.4-2.2 9.8-7.1.3-3.4-1.3-5.9-3-8.1.3 1.9-.5 3.5-2 4.3.8-5.6-.3-10.6-4.2-16.2Z"
      />
      <path
        className="fire-icon__middle"
        d="M17.4 9.1c.9 3.1 3.2 5.2 3.9 8.2.7 3.2-.8 6.3-4 7-3 .7-6-1.3-6.2-4.4-.2-2.7 1.6-4.6 3.1-6.8-.2 1.7.2 3.1 1.3 3.8.7-2.5 1.1-5 1.9-7.8Z"
      />
      <path
        className="fire-icon__core"
        d="M15.8 17.4c1.5 1.7 3 2.9 3 5 0 2-1.5 3.5-3.3 3.4-1.7-.1-3-1.6-2.9-3.4.1-1.8 1.6-3.1 3.2-5Z"
      />
      <path
        className="fire-icon__scratch"
        d="M10.6 21.2c-.5 2.1.3 4 1.9 5.2M20.9 15.1c1.2 1.4 1.9 2.9 1.9 4.6"
      />
    </svg>
  );
}

function WaterToggleIcon() {
  return (
    <svg className="theme-toggle__icon theme-toggle__icon--water" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        className="water-icon__drop"
        d="M16.3 2.3c2.4 3.8 6.6 7.1 8.2 11.5 1.8 4.9-.7 9.8-5.4 11.2-4.7 1.5-10-.9-11.3-5.5-1.2-4.4 2.3-8.5 5.2-12.2 1.1-1.4 2.1-2.8 3.3-5Z"
      />
      <path
        className="water-icon__shade"
        d="M19.4 6.2c2.8 3.5 5.1 6.5 5.6 10.1.5 4.1-2.1 7.7-6.1 8.2 2.3-5 2-10.6.5-18.3Z"
      />
      <path
        className="water-icon__wave"
        d="M10.2 19.2c1.7 1.4 3.4 1.4 5.1 0 1.7-1.4 3.4-1.4 5.1 0 1.2 1 2.3 1.1 3.3.4"
      />
      <path
        className="water-icon__shine"
        d="M12.2 11.2c-1.5 2-2.4 3.8-2.5 5.8M20.9 10.4c.7 1 1.3 2 1.7 3.1"
      />
    </svg>
  );
}

function ThemeToggleShell() {
  return (
    <svg className="theme-toggle__shell" viewBox="0 0 140 72" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        className="theme-toggle__shell-shadow"
        d="M14 31c-3-11 4-20 16-23l9-4 11 4c8 2 13-3 21-2 7-3 16 1 23-1 13-2 28 3 34 13l5 10c-3 7 3 13-2 22-4 10-16 14-27 14l-9 4c-10-4-18-1-26-4-9 4-19 1-27 3-13 0-24-7-27-17l-5-9c5-5 1-8 3-10Z"
      />
      <path
        className="theme-toggle__shell-base"
        d="M12 28c-2-10 5-18 17-21l9-4 11 4c8 2 13-3 21-2 7-3 16 1 23-1 12-2 27 3 33 12l5 10c-3 7 3 12-2 21-4 10-15 14-26 14l-9 4c-10-4-18-1-26-4-9 4-19 1-27 3-12 0-23-7-26-16l-5-9c5-5 1-8 2-11Z"
      />
      <path
        className="theme-toggle__socket theme-toggle__socket--fire"
        d="M16 36c-2-12 7-22 21-23 14-1 24 9 23 23-1 13-10 22-24 21-12-1-18-9-20-21Z"
      />
      <path
        className="theme-toggle__socket theme-toggle__socket--water"
        d="M80 36c-1-14 8-24 22-23 14 1 23 11 21 25-2 13-11 21-24 20-12-1-18-9-19-22Z"
      />
      <path
        className="theme-toggle__seam"
        d="M68 8c4 9-2 18 2 27 4 9-1 19 2 29"
      />
      <path
        className="theme-toggle__shell-lines"
        d="M18 13c6-3 13-4 20-3M101 8c8 0 16 2 22 6M21 60c7 3 15 3 23 2M96 64c9 0 17-2 23-7"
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

          <div className={`theme-toggle theme-toggle--${isFireTheme ? 'fire' : 'water'}`} role="group" aria-label="Theme">
            <ThemeToggleShell />
            <button
              type="button"
              className="theme-toggle__half theme-toggle__half--fire"
              aria-pressed={isFireTheme}
              aria-label="Fire theme"
              title="Let them burn!"
             
              onClick={() => onSetTheme(true)}
            >
              <span className="theme-toggle__aura" aria-hidden="true"></span>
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
              <span className="theme-toggle__aura" aria-hidden="true"></span>
              <WaterToggleIcon />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
