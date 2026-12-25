import React, { useState, useEffect } from 'react';
import LoadingSkeleton from './components/LoadingSkeleton/LoadingSkeleton';
import ParticlesComponent from './components/particles';
import BubblesAnimation from './components/BubblesAnimation';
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
  }, [isFireTheme]);

  const handleToggleTheme = () => {
    setIsFireTheme((prevTheme) => !prevTheme);
  };

  return (
    <div className="App theme-root" data-theme={isFireTheme ? 'fire' : 'water'}>
      {isLoading ? ( 
        <LoadingSkeleton isFireTheme={isFireTheme} />
      ) : (
        <>
          <ScrollButton isFireTheme={isFireTheme} />
          <Navbar onToggleTheme={handleToggleTheme} isFireTheme={isFireTheme} />
          {isFireTheme ? (
            <ParticlesComponent id="particles" />
          ) : (
            <BubblesAnimation />
          )}
          <Introduction isFireTheme={isFireTheme} />
          <ScrollAnimation animationClass="fade-in">
        <Skills isFireTheme={isFireTheme} />
      </ScrollAnimation>
      <ScrollAnimation animationClass="zoom-in">
        <Projects isFireTheme={isFireTheme} />
      </ScrollAnimation>
      <ScrollAnimation animationClass="fade-in">
        <Services isFireTheme={isFireTheme} />
      </ScrollAnimation>
      <ScrollAnimation animationClass="zoom-in">
        <ContactForm isFireTheme={isFireTheme} />
      </ScrollAnimation>
        </>
      )}
    </div>
  );
}

export default App;