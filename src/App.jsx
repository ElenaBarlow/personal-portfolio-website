import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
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


const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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
  // Always starts fire so the first client render matches the prerendered HTML
  // byte-for-byte; the stored theme is applied in the layout effect below, before
  // the browser paints, so there is no flash of the wrong theme.
  const [isFireTheme, setIsFireTheme] = useState(true);

  useIsomorphicLayoutEffect(() => {
    const savedTheme = localStorage.getItem('isFireTheme');
    const stored = savedTheme !== null ? JSON.parse(savedTheme) : true;
    if (stored !== true) setIsFireTheme(stored);
  }, []);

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

  const appRef = useRef(null);

  useEffect(() => {
    if (!isLoading) return undefined;
    const app = appRef.current;
    if (!app) return undefined;
    const targets = [...app.children].filter((el) => !el.classList.contains('loading-curtain'));
    targets.forEach((el) => {
      el.inert = true;
      el.setAttribute('aria-hidden', 'true');
    });
    return () => targets.forEach((el) => {
      el.inert = false;
      el.removeAttribute('aria-hidden');
    });
  }, [isLoading]);

  // Deep links: the browser tries to scroll to a #hash before React has rendered
  // the sections, so a fresh load with a hash lands at the top. Once the curtain
  // clears and the sections exist, honour the hash.
  useEffect(() => {
    if (isLoading || !window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
  }, [isLoading]);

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
    <div className="App" id="top" ref={appRef}>
      {isLoading && <LoadingSkeleton isFireTheme={isFireTheme} />}
      {/* content is always rendered so the prerendered HTML is complete; the
          curtain above is only an overlay and clears on load */}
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
    </div>
  );
}

export default App;