import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons";
import './ScrollButton.css';
function ScrollButton({isFireTheme}) {
    const [backToTopButton, setBackToTopButton] = useState(false);

    useEffect(() => {
      window.addEventListener("scroll", () => {
        if (window.scrollY > 100) {
          setBackToTopButton(true);
        } else {
          setBackToTopButton(false);
        }
      });
    }, []); 
    
    const scrollUp = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  return (
    <>
      {backToTopButton && (
      <button
        className={`back-to-top-button ${isFireTheme ? 'fire' : 'water'} ${backToTopButton ? "show" : ""}`}
        onClick={scrollUp}
      >
        <FontAwesomeIcon icon={faAngleUp} />
      </button>
    )}
    </>
  )
}

export default ScrollButton