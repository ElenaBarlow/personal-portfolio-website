import React, { useState } from 'react';
import './Navbar.css';
import { IoWaterSharp } from "react-icons/io5";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFire } from '@fortawesome/free-solid-svg-icons';
import fireLogo from '../../img/personal-logo-fire.png';
import waterLogo from '../../img/personal-logo-water.png';
import CartoonFrame from '../../fx/CartoonFrame';

const NAV_ITEMS = ['about', 'skills', 'projects', 'services', 'contact'];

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
            <CartoonFrame />
            <button
              type="button"
              className="theme-toggle__half theme-toggle__half--fire"
              aria-pressed={isFireTheme}
              aria-label="Fire theme"
              title="Let them burn!"
             
              onClick={() => onSetTheme(true)}
            >
              <FontAwesomeIcon className="theme-toggle__icon" icon={faFire} />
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
              <IoWaterSharp className="theme-toggle__icon" />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
