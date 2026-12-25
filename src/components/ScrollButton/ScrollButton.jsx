import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons";
import './ScrollButton.css';
function ScrollButton() {
    const [backToTopButton, setBackToTopButton] = useState(false);

    useEffect(() => {
      const onScroll = () => setBackToTopButton(window.scrollY > 100);
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }, []); 
    
    const scrollUp = () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  return (
    <>
      {backToTopButton && (
      <button
        type="button"
        aria-label="Back to top"
        className="back-to-top-button material-button"
        onClick={scrollUp}
      >
        <FontAwesomeIcon icon={faAngleUp} />
      </button>
    )}
    </>
  )
}

export default ScrollButton