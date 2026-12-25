import React, { useState, useEffect } from 'react';
import LoadingSkeleton from './components/LoadingSkeleton/LoadingSkeleton';
import FxLayer from './fx/FxLayer';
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

const Divider = () => <div className="section-divider" data-fx="surface" aria-hidden="true" />;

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
          <ScrollButton />
          <FxLayer theme={isFireTheme ? 'fire' : 'water'} />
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