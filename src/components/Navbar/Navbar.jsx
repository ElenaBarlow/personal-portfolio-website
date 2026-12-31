import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import './Navbar.css';
import fireLogo from '../../img/logo-fire.svg';
import waterLogo from '../../img/logo-water.svg';
import fireLogoStill from '../../img/logo-fire-still.svg';
import waterLogoStill from '../../img/logo-water-still.svg';
import LitText from '../LitText/LitText';
import { headingFor, playTether } from './tether';

const NAV_ITEMS = ['about', 'skills', 'projects', 'services', 'contact'];

const FLAME_LAYERS = [
  { name: 'outer', from: '#ff7a1f', to: '#a8200a', d: 'M22 2C24 10 31 13 34 20C36 17 36 15 35.5 12C41 18 44 25 43 31C41 40 33 46 22 46C11 46 2 40 1 30C0 23 4 18 9 13C9 17 10 21 12 22C12 13 20 10 22 2Z' },
  { name: 'middle', from: '#ffc247', to: '#ff6a14', d: 'M23 12C24 19 31 22 32 30C34 28 34.5 26 34 23C38 28 39 36 34 41C31 45 27 46 22 46C14 46 8 40 9 32C9.5 27 12 24 15 21C15 25 16 27 18 28C17 20 22 18 23 12Z' },
  { name: 'core', from: '#fff6dc', to: '#ffb02e', d: 'M21 22C24 28 30 31 30 37C30 43 26 46 22 46C17 46 14 43 14 38C14 32 20 29 21 22Z' },
];

function FireFill() {
  return (
    <span className="theme-toggle__fill theme-toggle__fill--fire" aria-hidden="true">
      <span className="theme-toggle__element">
        {FLAME_LAYERS.map((layer) => (
          <svg key={layer.name} className={`toggle-flame toggle-flame--${layer.name}`} viewBox="0 0 44 44" focusable="false">
            <defs>
              <linearGradient id={`toggle-flame-${layer.name}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor={layer.from} />
                <stop offset="1" stopColor={layer.to} />
              </linearGradient>
            </defs>
            <path d={layer.d} fill={`url(#toggle-flame-${layer.name})`} />
          </svg>
        ))}
      </span>
    </span>
  );
}

// Two wavelengths per socket width, so sliding by half the layer loops without a seam.
const BACK_WAVE = 'M0 15Q5.5 11 11 15T22 15T33 15T44 15T55 15T66 15T77 15T88 15';
const FRONT_WAVE = 'M0 19Q5.5 14.5 11 19T22 19T33 19T44 19T55 19T66 19T77 19T88 19';

function WaterFill() {
  return (
    <span className="theme-toggle__fill theme-toggle__fill--water" aria-hidden="true">
      <span className="theme-toggle__element">
        <svg className="toggle-wave toggle-wave--back" viewBox="0 0 88 44" preserveAspectRatio="none" focusable="false">
          <path d={`${BACK_WAVE}V44H0Z`} fill="#7fd6ec" />
        </svg>
        <svg className="toggle-wave toggle-wave--front" viewBox="0 0 88 44" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id="toggle-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.35" stopColor="#28b4dc" />
              <stop offset="1" stopColor="#005576" />
            </linearGradient>
          </defs>
          <path d={`${FRONT_WAVE}V44H0Z`} fill="url(#toggle-water)" />
          <path d={FRONT_WAVE} fill="none" stroke="#effbff" strokeWidth="1.6" />
        </svg>
        <span className="toggle-ripple" />
        <span className="toggle-ripple toggle-ripple--late" />
      </span>
    </span>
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

  const cancelTether = useRef(null);

  useEffect(() => () => cancelTether.current?.(), []);

  const handleNavLinkClick = (e, targetId) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (targetElement) {
      const origin = e.currentTarget.getBoundingClientRect();
      flushSync(() => setMenuOpen(false));
      targetElement.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      if (window.location.hash !== `#${targetId}`) window.history.pushState(null, '', `#${targetId}`);
      cancelTether.current?.();
      cancelTether.current = reduced ? null : playTether({ from: origin, target: headingFor(targetId), isFire: isFireTheme });
    }
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className='navbar-container'>
        <nav className='navbar-nav' aria-label="Primary">
          <a className='nav-logo' href="#top" aria-label="Elena Barlow — back to top">
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={isFireTheme ? fireLogoStill : waterLogoStill} />
              <img src={isFireTheme ? fireLogo : waterLogo} alt="" width="610" height="104" />
            </picture>
          </a>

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
            {NAV_ITEMS.map((item, index) => (
              <li key={item}>
                <a className="nav-item" href={`#${item}`} onClick={(e) => handleNavLinkClick(e, item)}>
                  <LitText text={item.charAt(0).toUpperCase() + item.slice(1)} delay={-index * 1.9} />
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
              <FireFill />
            </button>
            <button
              type="button"
              className="theme-toggle__half theme-toggle__half--water"
              aria-pressed={!isFireTheme}
              aria-label="Water theme"
              title="Let them drown!"
             
              onClick={() => onSetTheme(false)}
            >
              <WaterFill />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
