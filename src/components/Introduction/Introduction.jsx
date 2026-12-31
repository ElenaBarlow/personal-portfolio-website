import React, { useState, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Introduction.css';
import '../../PopupFire.scss';
import CartoonFrame from '../../fx/CartoonFrame';


function PopupFigure({ isFireTheme }) {
  return (
    <div className={`popup-figure popup-figure--${isFireTheme ? 'fire' : 'water'}`} aria-hidden="true">
      {isFireTheme ? (
        <div className="fire">
          <div className="fire-left"><div className="main-fire" /><div className="particle-fire" /></div>
          <div className="fire-center"><div className="main-fire" /><div className="particle-fire" /></div>
          <div className="fire-right"><div className="main-fire" /><div className="particle-fire" /></div>
          <div className="fire-bottom"><div className="main-fire" /></div>
        </div>
      ) : (
        <div className="water-wrapper">
          <div className="water-droplet">
            <ul className="eye"><li className="eye-li" /><li className="eye-li" /></ul>
            <div className="mouth" />
          </div>
          <ul className="water-ripple"><li /><li /><li /><li /><li /><li /></ul>
        </div>
      )}
    </div>
  );
}

// Covers the slowest theme: the longest ash fleck on the last letter plus its stagger.
const NAME_BURST_MS = 2800;

// Light ash: dull greys and browns, a couple slightly warm. Travel is in em of the letter size.
// px/py: where it peaks, fx: where it ends sideways, drop: how far it arcs back down.
const FLECKS = [
  { left: 24, top: 66, w: 4, h: 3, shape: 0, color: '#8a8078', px: -0.18, py: -0.7, fx: -0.5, drop: 0.35, rot: 150, delay: 40, dur: 1500, op: 0.95 },
  { left: 68, top: 48, w: 3, h: 2, shape: 1, color: '#a39a91', px: 0.22, py: -0.95, fx: 0.62, drop: 0.28, rot: -120, delay: 170, dur: 1350, op: 0.9 },
  { left: 46, top: 78, w: 2, h: 2, shape: 2, color: '#6c625b', px: -0.05, py: -0.55, fx: 0.18, drop: 0.4, rot: 90, delay: 300, dur: 1200, op: 0.95 },
  { left: 32, top: 38, w: 3, h: 2.5, shape: 3, color: '#93684a', px: -0.3, py: -1.1, fx: -0.85, drop: 0.45, rot: -180, delay: 90, dur: 1550, op: 0.85 },
  { left: 80, top: 70, w: 2, h: 3, shape: 1, color: '#776d66', px: 0.12, py: -0.6, fx: 0.55, drop: 0.5, rot: 60, delay: 460, dur: 1300, op: 0.9 },
  { left: 56, top: 30, w: 1.5, h: 1.5, shape: 0, color: '#a8704a', px: 0.28, py: -1.25, fx: 0.9, drop: 0.3, rot: 170, delay: 600, dur: 1250, op: 0.8 },
  { left: 14, top: 56, w: 3.5, h: 2, shape: 2, color: '#857a72', px: -0.24, py: -0.8, fx: -0.4, drop: 0.55, rot: -70, delay: 240, dur: 1450, op: 0.9 },
];

const SHAPES = [
  'polygon(10% 30%, 55% 0, 100% 40%, 70% 100%, 20% 85%)',
  'polygon(0 20%, 60% 5%, 95% 55%, 45% 100%, 15% 70%)',
  'polygon(25% 0, 100% 25%, 80% 90%, 30% 100%, 0 50%)',
  'polygon(0 40%, 40% 0, 90% 15%, 100% 70%, 50% 100%)',
];

function fleckStyle(fleck, index) {
  const flip = index % 2 ? -0.85 : 1;
  const lift = 1 + (index % 3) * 0.1;
  const em = (value) => `${value.toFixed(2)}em`;
  return {
    left: `${fleck.left}%`,
    top: `${fleck.top}%`,
    '--w': `${fleck.w}px`,
    '--h': `${fleck.h}px`,
    '--c': fleck.color,
    '--clip': SHAPES[(fleck.shape + index) % SHAPES.length],
    '--fo': fleck.op,
    '--px': em(fleck.px * flip),
    '--py': em(fleck.py * lift),
    '--fx': em(fleck.fx * flip),
    '--drop': em(fleck.drop),
    '--rot': `${Math.round(fleck.rot * (index % 2 ? -1 : 1))}deg`,
    '--fdelay': `${fleck.delay + (index % 4) * 35}ms`,
    '--fdur': `${fleck.dur}ms`,
  };
}

function HeroName() {
  const [isBursting, setIsBursting] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // One shot per hover: re-entering while it runs does nothing.
  const burst = () => {
    if (timerRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setIsBursting(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setIsBursting(false);
    }, NAME_BURST_MS);
  };

  return (
    <span className={`name-ul ${isBursting ? 'name-ul--burst' : ''}`} onPointerEnter={burst}>
      <span className="name-sr">Elena</span>
      {[...'Elena'].map((letter, index) => (
        <span key={index} className="name-li" aria-hidden="true" style={{ '--i': index }}>
          <span className="name-glyph">{letter}</span>
          {FLECKS.map((fleck, flickIndex) => (
            <span key={flickIndex} className="name-fleck" style={fleckStyle(fleck, index + flickIndex)} />
          ))}
        </span>
      ))}
    </span>
  );
}

function Introduction({ isFireTheme}) {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const popupLinkRef = useRef(null);
  const popupRef = useRef(null);
  const closeButtonRef = useRef(null);


  useEffect(() => {
    if (isPopupOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto'; 
    };
  }, [isPopupOpen]);

  useEffect(() => {
    if (!isPopupOpen) return undefined;

    closeButtonRef.current?.focus();
    const handleDialogKeys = (event) => {
      if (event.key === 'Escape') {
        togglePopup();
        return;
      }
      if (event.key !== 'Tab' || !popupRef.current) return;

      const focusable = [...popupRef.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')]
        .filter((element) => !element.disabled && element.getClientRects().length > 0);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleDialogKeys);
    return () => document.removeEventListener('keydown', handleDialogKeys);
  }, [isPopupOpen]);

  function AccordionItem({ title, description }) {
    const [isOpen, setIsOpen] = useState(false);
    const descriptionId = useId();
  
    const toggleAccordion = () => {
      setIsOpen(!isOpen);
    };
  
    return (
      <div className={`accordion-item material-surface ${isOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="accordion-item-header material-focus"
          aria-expanded={isOpen}
          aria-controls={descriptionId}
          onClick={toggleAccordion}
        >
          <span className="accordion-item-header-title">{title}</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-chevron-down accordion-item-header-icon"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className="accordion-item-description-wrapper" id={descriptionId}>
          <div className="accordion-item-description">
            <hr />
            {typeof description === 'string' ? <p>{description}</p> : <div className="accordion-item-description-rich">{description}</div>}
          </div>
        </div>
      </div>
    );
  }
  
  const togglePopup = (event) => {
    if (event) event.preventDefault(); 
  
    if (isPopupOpen) {
      setIsClosing(true);
      setTimeout(() => {
        setIsPopupOpen(false);
        setIsClosing(false);
        popupLinkRef.current?.focus();
      }, 300); 
    } else {
      setIsPopupOpen(true);
    }
  };
  
    return (
    <> 
      
      <div className='All-intro-Container' id='about'>
 <div className='pic-container'> <div id='intro-profile-pic' className='material-orb material-fx'><CartoonFrame variant="orb" /><span className='orb-monogram' aria-hidden='true'>EB</span></div></div>
        <div className='h-intro-wrapper'>
          <div className='name-h1-name-li-flex'>
            <h1 className='name-h1'>Hello, I'm</h1>
            <HeroName />
          </div>
          
            <h2 className='name-h2' data-text="Frontend & Email Developer">Frontend &amp; Email Developer</h2>
          
          <section className='introduction-description-container material-surface material-fx' data-fx="edge">
            <CartoonFrame />
            <div className='introduction-description-h3'>
              <p>I'm a frontend developer, and most of what I build ends up in an inbox.</p>
              <p>I also co-founded <a className='bio-link' href='https://inksert.dev' target='_blank' rel='noopener noreferrer'>Inksert</a>, a professional rich text editor for developers, which taught me more about the DOM than any other project I've worked on.</p>
              <p>I've been building for over five years. These days that means responsive web apps in React, and HTML emails that have to look the same in every client, including the older ones that still ignore half of CSS. Newsletters, transactional, promotional. The kind of work where a layout looks perfect in one place and collapses in another, and figuring out why is the job.</p>
              <p>When a project needs a backend, I use Firebase. I like being able to take something from an empty folder to working without waiting on anyone else.</p>
            </div>
          </section>
          <div id="pop-textcontainer">
          <div className="about-cta-wrap">
            <button type="button" className="about-cta" ref={popupLinkRef} aria-haspopup="dialog" onClick={togglePopup}>
              <span className="about-cta__heat" aria-hidden="true" />
              <span className="about-cta__label">Interested to know more about me?</span>
              <span className="about-cta__arrow" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false"><path d="M5 9.5c2.4 1 4.9 4.1 7 6.6 2.1-2.5 4.6-5.6 7-6.6M12 16.4V4.5" /></svg>
              </span>
              <span className="about-cta__run about-cta__run--fire" aria-hidden="true">
                <svg className="about-cta__tongues about-cta__tongues--back" viewBox="0 0 242 40" preserveAspectRatio="none" focusable="false"><path d="M0 40L0 34C-1 20 10 14 4.4 0C15.4 12 13.2 28 11 34L11 34C10 32 21 29 15.4 23C26.4 28 24.2 35 22 34L22 34C21 25 32 20 26.4 10C37.4 19 35.2 31 33 34L33 34C32 29 43 26 37.4 18C48.4 25 46.2 33 44 34L44 34C43 20 54 14 48.4 0C59.4 12 57.2 28 55 34L55 34C54 32 65 29 59.4 23C70.4 28 68.2 35 66 34L66 34C65 25 76 20 70.4 10C81.4 19 79.2 31 77 34L77 34C76 29 87 26 81.4 18C92.4 25 90.2 33 88 34L88 34C87 20 98 14 92.4 0C103.4 12 101.2 28 99 34L99 34C98 32 109 29 103.4 23C114.4 28 112.2 35 110 34L110 34C109 25 120 20 114.4 10C125.4 19 123.2 31 121 34L121 34C120 29 131 26 125.4 18C136.4 25 134.2 33 132 34L132 34C131 20 142 14 136.4 0C147.4 12 145.2 28 143 34L143 34C142 32 153 29 147.4 23C158.4 28 156.2 35 154 34L154 34C153 25 164 20 158.4 10C169.4 19 167.2 31 165 34L165 34C164 29 175 26 169.4 18C180.4 25 178.2 33 176 34L176 34C175 20 186 14 180.4 0C191.4 12 189.2 28 187 34L187 34C186 32 197 29 191.4 23C202.4 28 200.2 35 198 34L198 34C197 25 208 20 202.4 10C213.4 19 211.2 31 209 34L209 34C208 29 219 26 213.4 18C224.4 25 222.2 33 220 34L220 34C219 20 230 14 224.4 0C235.4 12 233.2 28 231 34L231 34C230 32 241 29 235.4 23C246.4 28 244.2 35 242 34L242 40Z" /></svg>
                <svg className="about-cta__tongues about-cta__tongues--mid" viewBox="0 0 243 40" preserveAspectRatio="none" focusable="false"><path d="M0 40L0 34C-1 31 8 28 3.6 22C12.6 27 10.8 35 9 34L9 34C8 20 17 15 12.6 1C21.6 13 19.8 28 18 34L18 34C17 33 26 31 21.6 26C30.6 30 28.8 36 27 34L27 34C26 26 35 22 30.6 12C39.6 20 37.8 32 36 34L36 34C35 31 44 28 39.6 22C48.6 27 46.8 35 45 34L45 34C44 20 53 15 48.6 1C57.6 13 55.8 28 54 34L54 34C53 33 62 31 57.6 26C66.6 30 64.8 36 63 34L63 34C62 26 71 22 66.6 12C75.6 20 73.8 32 72 34L72 34C71 31 80 28 75.6 22C84.6 27 82.8 35 81 34L81 34C80 20 89 15 84.6 1C93.6 13 91.8 28 90 34L90 34C89 33 98 31 93.6 26C102.6 30 100.8 36 99 34L99 34C98 26 107 22 102.6 12C111.6 20 109.8 32 108 34L108 34C107 31 116 28 111.6 22C120.6 27 118.8 35 117 34L117 34C116 20 125 15 120.6 1C129.6 13 127.8 28 126 34L126 34C125 33 134 31 129.6 26C138.6 30 136.8 36 135 34L135 34C134 26 143 22 138.6 12C147.6 20 145.8 32 144 34L144 34C143 31 152 28 147.6 22C156.6 27 154.8 35 153 34L153 34C152 20 161 15 156.6 1C165.6 13 163.8 28 162 34L162 34C161 33 170 31 165.6 26C174.6 30 172.8 36 171 34L171 34C170 26 179 22 174.6 12C183.6 20 181.8 32 180 34L180 34C179 31 188 28 183.6 22C192.6 27 190.8 35 189 34L189 34C188 20 197 15 192.6 1C201.6 13 199.8 28 198 34L198 34C197 33 206 31 201.6 26C210.6 30 208.8 36 207 34L207 34C206 26 215 22 210.6 12C219.6 20 217.8 32 216 34L216 34C215 31 224 28 219.6 22C228.6 27 226.8 35 225 34L225 34C224 20 233 15 228.6 1C237.6 13 235.8 28 234 34L234 34C233 33 242 31 237.6 26C246.6 30 244.8 36 243 34L243 40Z" /></svg>
                <svg className="about-cta__tongues about-cta__tongues--front" viewBox="0 0 248 40" preserveAspectRatio="none" focusable="false"><path d="M0 40L0 34C-1 25 7 20 3.2 10C11.2 19 9.6 31 8 34L8 34C7 34 15 32 11.2 28C19.2 32 17.6 36 16 34L16 34C15 21 23 15 19.2 2C27.2 13 25.6 29 24 34L24 34C23 32 31 30 27.2 24C35.2 29 33.6 35 32 34L32 34C31 28 39 24 35.2 16C43.2 23 41.6 33 40 34L40 34C39 25 47 20 43.2 10C51.2 19 49.6 31 48 34L48 34C47 34 55 32 51.2 28C59.2 32 57.6 36 56 34L56 34C55 21 63 15 59.2 2C67.2 13 65.6 29 64 34L64 34C63 32 71 30 67.2 24C75.2 29 73.6 35 72 34L72 34C71 28 79 24 75.2 16C83.2 23 81.6 33 80 34L80 34C79 25 87 20 83.2 10C91.2 19 89.6 31 88 34L88 34C87 34 95 32 91.2 28C99.2 32 97.6 36 96 34L96 34C95 21 103 15 99.2 2C107.2 13 105.6 29 104 34L104 34C103 32 111 30 107.2 24C115.2 29 113.6 35 112 34L112 34C111 28 119 24 115.2 16C123.2 23 121.6 33 120 34L120 34C119 25 127 20 123.2 10C131.2 19 129.6 31 128 34L128 34C127 34 135 32 131.2 28C139.2 32 137.6 36 136 34L136 34C135 21 143 15 139.2 2C147.2 13 145.6 29 144 34L144 34C143 32 151 30 147.2 24C155.2 29 153.6 35 152 34L152 34C151 28 159 24 155.2 16C163.2 23 161.6 33 160 34L160 34C159 25 167 20 163.2 10C171.2 19 169.6 31 168 34L168 34C167 34 175 32 171.2 28C179.2 32 177.6 36 176 34L176 34C175 21 183 15 179.2 2C187.2 13 185.6 29 184 34L184 34C183 32 191 30 187.2 24C195.2 29 193.6 35 192 34L192 34C191 28 199 24 195.2 16C203.2 23 201.6 33 200 34L200 34C199 25 207 20 203.2 10C211.2 19 209.6 31 208 34L208 34C207 34 215 32 211.2 28C219.2 32 217.6 36 216 34L216 34C215 21 223 15 219.2 2C227.2 13 225.6 29 224 34L224 34C223 32 231 30 227.2 24C235.2 29 233.6 35 232 34L232 34C231 28 239 24 235.2 16C243.2 23 241.6 33 240 34L240 34C239 25 247 20 243.2 10C251.2 19 249.6 31 248 34L248 40Z" /></svg>
              </span>
              <span className="about-cta__run about-cta__run--water" aria-hidden="true">
                <svg className="about-cta__wave about-cta__wave--back" viewBox="0 0 80 12" preserveAspectRatio="none" focusable="false"><path d="M0 6Q5 1 10 6T20 6T30 6T40 6T50 6T60 6T70 6T80 6V12H0Z" /></svg>
                <svg className="about-cta__wave about-cta__wave--front" viewBox="0 0 80 12" preserveAspectRatio="none" focusable="false"><path d="M0 7Q5 3 10 7T20 7T30 7T40 7T50 7T60 7T70 7T80 7V12H0Z" /></svg>
              </span>
              <span className="about-cta__ripple" aria-hidden="true" />
              <span className="about-cta__ripple about-cta__ripple--late" aria-hidden="true" />
            </button>
          </div>
          </div>
          {isPopupOpen && createPortal(
            <div className="overlay" onClick={togglePopup}>
              <div
                className={`popup material-surface material-fx material-scrollbar ${isClosing ? 'popup-closing' : ''}`}
                role="dialog"
                ref={popupRef}
                aria-modal="true"
                aria-label="About Elena Barlow"
                onClick={(e) => e.stopPropagation()}
              >
            <CartoonFrame />
            <div className="popup-inner-panel">
            <button className='close material-button material-button--quiet' type="button" aria-label="Close about popup" ref={closeButtonRef} onClick={togglePopup}>
              <span className={`close__ring close__ring--${isFireTheme ? 'fire' : 'water'}`} aria-hidden="true">
                <svg viewBox="-32 -32 64 64" focusable="false">
                  {Array.from({ length: 12 }, (_, i) => (
                    <g key={i} transform={`rotate(${i * 30})`}>
                      {isFireTheme
                        ? <path style={{ animationDelay: `${(i % 4) * -0.13}s` }} d={i % 2 ? "M-5 -22C-6 -26 -1 -27 -2 -30C2 -28 6 -26 5 -22Z" : "M-6 -22C-8 -28 1 -29 -2 -36C6 -31 8 -27 6 -22Z"} />
                        : <circle style={{ animationDelay: `${(i % 4) * -0.3}s` }} cy={i % 2 ? -26 : -25} r={i % 2 ? 2.4 : 3.6} />}
                    </g>
                  ))}
                  <circle className="close__rim" r="22.5" />
                </svg>
              </span>
              <svg className="close__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>

		<div className="content material-scrollbar">
    <main>

      <PopupFigure isFireTheme={isFireTheme} />
      <blockquote className='popup-quote'> “Code with purpose, create with passion and make an impact!” </blockquote>
                  <div className="accordion">
                    <AccordionItem title="How old am I?" description="I'm 28 years old, and I've been writing code for over five of them." />               
                    <AccordionItem title="Where do I live?" description="I'm British, currently based in Egypt, and I'm open to remote work anywhere." />
                    <AccordionItem
                      title="What's my career goals?"
                      description={
                        <div>
                          <p>To keep building things people actually use and make an impact, with people who care whether they work.</p>
                          <p>In a job that means real problems, a team I can learn from, and work I can point at when it's done. I'm not chasing a title.</p>
                          <p>Long term it's Inksert. I'm already building it and it's live, and it's the thing I most want to see succeed. Everything I learn on a job goes into it, which makes me better at the job.</p>
                        </div>
                      }
                    />
                    <AccordionItem title="What are my strengths and unique things about me?" description={
                      <div>
                        <p>I'm stubborn in the useful way. I've spent over two years on one rich text editor, and most of that work is invisible, fixing things nobody will ever see. Most people don't finish projects like that. I did.</p>
                        <p>The other one is detail. In email work a layout can look perfect in one place and collapse in another, and the difference is usually four pixels and one padding value. I notice those, and honestly it's the part of the job I enjoy.</p>
                        <p>What makes that useful to a team is that I don't need to be managed closely. Give me the problem and I'll come back with it working.</p>
                      </div>} 
                    />
                    <AccordionItem title="Why did I become a web developer?" description={
                      <div>
                        <p>The first real thing I built was a kidney stone checker. You answered a few questions and it told you how likely it was, how bad, and what to do next. Nobody ever used it except me. It was not good, and it was the first thing I had ever made.</p>
                        <p>It still hooked me, because I had taken a real question and turned it into something that answered it. That has been the shape of everything I have built since.</p>
                        <p>Nothing beats the rush I feel after finally fixing a time consuming bug. Hours of being stuck, and then it turns out to be one line.</p>
                        <p>So I stayed for the bugs. Which sounds strange when I say it out loud, but it is true.</p>
                      </div>}/>
                    <AccordionItem title="Speaking of bugs, how do I handle a bug that I'm having difficulty with?" description={
                      <div>
                        <p>First I try to make it happen on purpose. If I can't reproduce it by hand, I write a test that does it for me, which is worth the time because then I have the repro forever.</p>
                        <p>If it worked before, I go back through the commits until I find the one that broke it. Git usually answers that faster than staring at the code does. If it never worked, I shrink it instead, cutting code until the only thing left is the part that breaks. Half the time the bug disappears while I'm cutting, and that tells me where it was.</p>
                        <p>Then the boring things before the clever ones. What version is running, what's different between the place it works and the place it doesn't. In email work that's usually the whole answer, because the code is fine and the client isn't.</p>
                        <p>And if I'm still stuck after a few hours, I stop and ask someone. Sitting on a bug out of pride is the most expensive thing a developer can do.</p>
                      </div>}/>
                    <AccordionItem 
                      title="How do I handle email design and marketing?" 
                      description={
                        <div>
                          <p>I build emails. That means writing the HTML by hand, making it survive the clients that still ignore half of CSS, and testing it until it looks the same everywhere.</p>
                          <p>I can also handle the sending side when a project needs it. I'm HubSpot certified and I work in Mailchimp, so I can set the flows up and tell you what happened afterwards.</p>
                          <p>Most people who can design an email can't build one that works, and most people who can build one can't design it. I do both.</p>
                        </div>
                      }
                    />
                    <AccordionItem title="What's the biggest project I have worked on, what was hard about it, and what did I learn?" description={
                        <div>
                          <p>Inksert, a rich text editor for developers. Two years, and still the hardest thing I've worked on.</p>
                          <p>The sensible thing to do is use an existing library, and most people do. I built it anyway, because I wanted to understand the part everyone hides behind a dependency. That's the difference between using an editor and knowing how one works.</p>
                          <p>The hard part isn't the toolbar. It's the cursor. In a rich text editor the browser owns the caret, and every browser owns it slightly differently, so half the work is negotiating with behaviour you didn't write and can't change. Every feature that touches the document has to leave the selection where the user expects it, or the editor feels broken even when nothing is broken.</p>
                          <p>The other hard part is paste. People paste from Word, from web pages, from other editors, and it arrives as a mess of inline styles and markup you didn't ask for. You have to decide what to keep, what to throw away, and what's actually dangerous, without stripping the formatting the user wanted.</p>
                          <p>What I learned is that the invisible decisions matter more than the visible features. A lot of the work isn't making something appear on screen, it's making sure the saved document is still clean six features later.</p>
                        </div>
                      } 
                    />
                    <AccordionItem title="What's my method for staying productive?" description={
                        <div>
                          <p>One thing at a time, and finish it before starting the next one. On a project this size the temptation is to have six things open, and then nothing moves.</p>
                          <p>I break the work down until the next step is small enough that I know exactly what to do when I sit down. If I spend the first twenty minutes deciding what to work on, I've already lost them.</p>
                          <p>And I try to end every session with something working. Not perfect, working. Two years of that is how Inksert exists.</p>
                        </div>
                      } 
                    />
                    <AccordionItem title="What are my hobbies? What do I do when I'm not coding?"description={
                        <div>
                          <p>I like learning new languages, and I speak Spanish and Arabic (currently learning Indonesian and Vietnamese).</p><p>I also read comics and self-improvement books, I write, I play video games, and I like finding recipes from other countries to try and cook.</p></div>

                      }
                    />
                    <AccordionItem title="What other things do I enjoy outside of my career?" description={
                        <div>
                          <p>Travel is the big one. I want to see a lot of the world, and until I can, I read about places instead. That's where the recipes come from.</p>
                          <p>The rest is quieter. Time with family and friends, and trying to keep some discipline in my days, which is easier said than done.</p>
                        </div>
                      } 
                    />
                    <AccordionItem title="What's my general life goals?" description={
                        <div>
                          <p>Settle somewhere that I can live comfortably with my family that fits our morals and get to the point where my own work pays for my life.</p>
                          <p>Inksert is the first step. The next step is a social platform for Muslims, which is the project I would most like to be remembered for. It's early and it isn't built yet, but it's the reason I keep learning the things I learn.</p>
                          <p>I'd like to spend my days on things that matter to me. Which is a grand way of saying I want to enjoy my work, but it's true.</p>
                        </div>
                      } 
                    />
        
                  </div>
                </main>
		</div>
            </div>
	</div>
</div>,
            document.body
          )}
        </div> 
      </div>
      
  
            <div className={`download-btn-container ${!isFireTheme ? 'water' : ''}`}> 
              {isFireTheme ? (
                <a className='download-cv-link download-cv-link--fire' href='/cv.pdf' download='Elena-Barlow-CV.pdf'>
                  <svg className='effects' xmlns='http://www.w3.org/2000/svg' width='0' height='0' aria-hidden='true' focusable='false'>
                    <defs>
                      <filter id='fire'>
                        <feGaussianBlur in='SourceGraphic' stdDeviation='6' result='blur' />
                        <feColorMatrix in='blur' mode='matrix' values='1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7' result='fire' />
                        <feBlend in='SourceGraphic' in2='fire' />
                      </filter>
                    </defs>
                  </svg>
                  <span className='download-cv-link__flame' aria-hidden='true'>
                    {Array.from({ length: 20 }, (_, index) => {
                      const progress = index / 19;
                      return (
                        <span
                          key={index}
                          className='btn__p'
                          style={{
                            '--x': (4 + progress * 92).toFixed(2),
                            '--y': (68 - Math.sin(progress * Math.PI) * 14).toFixed(2),
                          }}
                        />
                      );
                    })}
                  </span>
                  <span className='download-cv-link__label'>Download CV</span>
                </a>
              ) : (
                <a className='download-cv-link download-cv-link--water' href='/cv.pdf' download='Elena-Barlow-CV.pdf'>
                  <i className='download-cv-link__water' aria-hidden='true' />
                  <span className='download-cv-link__label'>Download CV</span>
                </a>
              )}
            </div>
    </>
  );
}

export default Introduction;
