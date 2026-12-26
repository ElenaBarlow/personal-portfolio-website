import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAngleUp } from "@fortawesome/free-solid-svg-icons";
import './ScrollButton.css';
function ScrollButton() {
    const [backToTopButton, setBackToTopButton] = useState(false);
    const [avoidingContact, setAvoidingContact] = useState(false);

    useEffect(() => {
      const onScroll = () => {
        setBackToTopButton(window.scrollY > 100);
        const contact = document.querySelector('.contact-form-material');
        if (!contact) {
          setAvoidingContact(false);
          return;
        }
        const contactRect = contact.getBoundingClientRect();
        const buttonRect = {
          left: document.documentElement.clientWidth - 20 - 48,
          right: document.documentElement.clientWidth - 20,
          top: window.innerHeight - 20 - 48,
          bottom: window.innerHeight - 20,
        };
        setAvoidingContact(
          contactRect.left < buttonRect.right &&
          contactRect.right > buttonRect.left &&
          contactRect.top < buttonRect.bottom &&
          contactRect.bottom > buttonRect.top
        );
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      };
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
        className={`back-to-top-button material-button ${avoidingContact ? 'back-to-top-button--avoiding' : ''}`}
        tabIndex={avoidingContact ? -1 : 0}
        aria-hidden={avoidingContact || undefined}
        onClick={scrollUp}
      >
        <FontAwesomeIcon icon={faAngleUp} />
      </button>
    )}
    </>
  )
}

export default ScrollButton