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


const ambientShapes = Array.from({ length: 22 }, (_, index) => ({
  id: index,
  left: 4 + ((index * 37) % 91),
  top: 3 + ((index * 29) % 94),
  size: 0.7 + (index % 4) * 0.22,
  opacity: 0.1 + (index % 5) * 0.03,
  duration: 12 + (index % 7) * 1.9,
  delay: -(index * 1.37),
  drift: (index % 2 === 0 ? 1 : -1) * (1.2 + (index % 5) * 0.5),
}));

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
            width: `${shape.size}rem`,
            height: `${shape.size}rem`,
            opacity: shape.opacity,
            animationDuration: `${shape.duration}s`,
            animationDelay: `${shape.delay}s`,
            '--ambient-x': `${shape.drift}vw`,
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
        console.log("stopped Loading")
        setIsLoading(false);
      }
    };

    checkReadyState(); 
    window.addEventListener('load', checkReadyState); 


    return () => {
      window.removeEventListener('load', checkReadyState);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('isFireTheme', JSON.stringify(isFireTheme));
    document.documentElement.dataset.theme = isFireTheme ? 'fire' : 'water';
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