import React, { useState } from 'react';
import './Navbar.css';
import { IoWaterSharp } from "react-icons/io5";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFire } from '@fortawesome/free-solid-svg-icons';
import fireLogo from '../../img/personal-logo-fire.png';
import waterLogo from '../../img/personal-logo-water.png';

function Navbar({ onToggleTheme, isFireTheme }) {
  const [isOpen, setIsOpen] = useState(true);

  const handleNavLinkClick = (e, targetId) => {
    e.preventDefault();
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  
  return (
    <>
    <header >
      <div className='navbar-container'>
        <nav className='navbar-nav'>
          <div className='nav-logo'>
            <img title='Brand Logo'  src={isFireTheme ? fireLogo : waterLogo} alt="Brand Logo" />
          </div>

          <span className='hamburger-container'>
  <input 
    id="hamburger-checkbox" 
    type="checkbox" 
    style={{ display: 'none' }} 
    onChange={() => setIsOpen(!isOpen)}
  />
  <label className="hamburger-toggle" htmlFor="hamburger-checkbox">
    <div id="bar4" className="bars"></div>
    <div id="bar5" className="bars"></div>
    <div id="bar6" className="bars"></div>
  </label>
</span>

{/* Single UL Element */}
<ul className="nav-link">
              {['about', 'skills', 'projects', 'services', 'contact'].map((item) => (
                <li key={item}>
                  {isFireTheme ? (
                    <span 
                      onClick={(e) => handleNavLinkClick(e, item)} 
                      className='nav-fire'
                    >
                      {item.charAt(0).toUpperCase() + item.slice(1)}
                    </span>
                  ) : (
                    <span 
                      onClick={(e) => handleNavLinkClick(e, item)} 
                      className='nav-water'
                    >
                      <span className="nav-layer">{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                      <span className="nav-layer">{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>

          <div className='toggle-switch-container'>
            <input type="checkbox" id="theme-toggle" onChange={onToggleTheme} />
            <label className={`label-theme-toggle ${!isFireTheme ? 'water' : ''}`} htmlFor="theme-toggle">
              <FontAwesomeIcon className='fire-icon' title='Let them burn!' icon={faFire} />
              <IoWaterSharp className='water-icon' title='Let them drown!' />
            </label>
            <div className="background"></div>
          </div>
        </nav>

        {/* SVG Filter for Flame Animation */}
        <svg>
          <filter id='flame'>
            <feTurbulence 
              id="turbulence" 
              type="fractalNoise" 
              baseFrequency="0.02 0.02" 
              numOctaves="3" 
              seed="4">
                <animate 
                  attributeName="baseFrequency" 
                  dur="3s" 
                  values='0.02 0.02; 0.08 0.08; 0.02 0.02' 
                  repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="6" />
          </filter>
        </svg>
      </div> 
    </header>
    
        {!isOpen && (
           <ul className={`nav-link ${!isOpen ? 'nav-link-show' : ''}`}>
           {['about', 'skills', 'projects', 'services', 'contact'].map((item) => (
             <li key={item}>
               {isFireTheme ? (
                 <span 
                   onClick={(e) => handleNavLinkClick(e, item)} 
                   className='nav-fire'
                 >
                   {item.charAt(0).toUpperCase() + item.slice(1)}
                 </span>
               ) : (
                 <span 
                   onClick={(e) => handleNavLinkClick(e, item)} 
                   className='nav-water'
                 >
                   <span className="nav-layer">{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                   <span className="nav-layer">{item.charAt(0).toUpperCase() + item.slice(1)}</span>
                 </span>
               )}
             </li>
           ))}
         </ul>
        )}
      
    </>
  );
}

export default Navbar;