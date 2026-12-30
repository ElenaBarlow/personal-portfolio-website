import React, { useState, useEffect } from 'react';
import LoadingSkeleton from './components/LoadingSkeleton/LoadingSkeleton';
import CartoonFrame from './fx/CartoonFrame';
import Navbar from './components/Navbar/Navbar';
import Introduction from './components/Introduction/Introduction';
import Skills from './components/Skills/Skills';
import Projects from './components/Projects/Projects';
import Services from './components/Services/Services';
import ContactForm from './components/ContactForm/ContactForm';
import './App.css';
import ScrollButton from './components/ScrollButton/ScrollButton';
import ScrollAnimation from './components/ScrollAnimation';
import { observeMaterialMotion } from './utils/materialMotion';


const ambientShapes = Array.from({ length: 80 }, (_, index) => {
  const size = 3 + ((index * 3) % 7);
  const duration = 8 + ((index * 37) % 119) / 10;
  const left = 2 + ((index * 23 + (index % 4) * 9) % 95);
  const top = 1 + ((index * 31 + (index % 5) * 7) % 96);
  return {
    id: index,
    left,
    top,
    size,
    opacity: 0.25 + ((size - 3) / 6) * 0.35,
    duration,
    delay: -(((index * 1.73) + ((index % 6) * 0.41)) % duration),
    drift: (left < 50 ? 1 : -1) * (1.6 + (index % 5) * 0.7),
    turn: (index % 2 === 0 ? 1 : -1) * (8 + (index % 7) * 5),
  };
});

function AmbientBackground({ isFireTheme }) {
  return (
    <div className={`ambient-background ambient-background--${isFireTheme ? 'fire' : 'water'}`} aria-hidden="true">
      {ambientShapes.map((shape) => (
        <span
          key={shape.id}
          className="ambient-shape"
          style={{
            left: `${shape.left}%`,
            top: `${shape.top}%`,
            width: `${shape.size}px`,
            height: `${shape.size}px`,
            animationDuration: `${shape.duration}s`,
            animationDelay: `${shape.delay}s`,
            '--ambient-opacity': shape.opacity,
            '--ambient-x': `${shape.drift}vw`,
            '--ambient-start-y': `calc(${-shape.top}vh + ${shape.size + 1}px)`,
            '--ambient-end-y': `calc(${100 - shape.top}vh - ${shape.size + 1}px)`,
            '--ambient-turn': `${shape.turn}deg`,
          }}
        />
      ))}
    </div>
  );
}

const Divider = () => <div className="section-divider" aria-hidden="true"><CartoonFrame variant="divider" /></div>;

function App() {
  const [isFireTheme, setIsFireTheme] = useState(() => {
    const savedTheme = localStorage.getItem('isFireTheme');
    return savedTheme !== null ? JSON.parse(savedTheme) : true;
  });

  const [isLoading, setIsLoading] = useState(true); 

  useEffect(() => observeMaterialMotion(), []);

  useEffect(() => {
    const checkReadyState = () => {
      if (document.readyState === 'complete') {
        setIsLoading(false);
      }
    };

    checkReadyState(); 
    window.addEventListener('load', checkReadyState); 

    // Safety net: if any subresource hangs, the load event never fires and the
    // curtain would trap the page. Clear it after a maximum elapsed time.
    const failsafe = setTimeout(() => setIsLoading(false), 6000);

    return () => {
      window.removeEventListener('load', checkReadyState);
      clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('isFireTheme', JSON.stringify(isFireTheme));
    const theme = isFireTheme ? 'fire' : 'water';
    document.documentElement.dataset.theme = theme;
    document.getElementById('app-icon-svg')?.setAttribute('href', `/icons/favicon-${theme}.svg`);
    document.getElementById('app-icon-touch')?.setAttribute('href', `/icons/icon-${theme}-180.png`);
  }, [isFireTheme]);

  const handleToggleTheme = () => {
    setIsFireTheme((prevTheme) => !prevTheme);
  };

  const handleSetTheme = (fire) => setIsFireTheme(fire);

  return (
    <div className="App">
      {isLoading ? ( 
        <LoadingSkeleton isFireTheme={isFireTheme} />
      ) : (
        <>
          <AmbientBackground isFireTheme={isFireTheme} />
          <ScrollButton />
          <Navbar onToggleTheme={handleToggleTheme} onSetTheme={handleSetTheme} isFireTheme={isFireTheme} />
          <Introduction isFireTheme={isFireTheme} />
          <Divider />
          <ScrollAnimation animationClass="fade-in">
            <Skills isFireTheme={isFireTheme} />
          </ScrollAnimation>
          <Divider />
          <ScrollAnimation animationClass="zoom-in">
            <Projects isFireTheme={isFireTheme} />
          </ScrollAnimation>
          <Divider />
          <ScrollAnimation animationClass="fade-in">
            <Services isFireTheme={isFireTheme} />
          </ScrollAnimation>
          <Divider />
          <ScrollAnimation animationClass="zoom-in">
            <ContactForm isFireTheme={isFireTheme} />
          </ScrollAnimation>
        </>
      )}
    </div>
  );
}

export default App;