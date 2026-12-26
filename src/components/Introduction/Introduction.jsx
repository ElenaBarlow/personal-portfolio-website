import React, { useState, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Introduction.css';
import '../../PopupFire.scss';
import '../../PopupWater.scss';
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
      <div className='pic-container'> <div id='intro-profile-pic' className='material-orb material-fx'><CartoonFrame variant="orb" /></div></div>
        <div className='h-intro-wrapper'>
          <div className='name-h1-name-li-flex'>
            <h1 className='name-h1'>Hello, I'm</h1>
            <HeroName />
          </div>
          
            <h2 className='name-h2' data-text="Frontend/Email Web Developer">Frontend/Email Web Developer</h2>
          
          <section className='introduction-description-container material-surface material-fx' data-fx="edge">
            <CartoonFrame />
            <h3 className='introduction-description-h3'>
              I am a passionate British email and frontend web developer (with firebase experience as backend) with over 2 years of experience crafting responsive, user-friendly interfaces. 
              My strong attention to detail, creativity, and problem-solving skills ensure that every project I tackle is both functional and visually appealing. 
              I am an enthusiastic developer who thrives in collaborative environments, always mindful of deadlines, and committed to delivering high-quality work on time. My skills are ever expanding with new technologies, as I'm a fast learner who is willing to put the work and time into adding more skills. I can quickly and easily learn any technology you or your company uses. 
              With a focus on organization and prioritizing tasks, I bring a blend of patience, dedication, and a friendly approach to every team I join.  
              Let's create something amazing together!
            </h3>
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
                <svg className="about-cta__flame" viewBox="0 0 22 28" focusable="false">
                  <path className="about-cta__flame-outer" d="M11 1c1 5 6 7 7.5 12 1.2 4-.4 8.600-3.500 11-1.200 1-2.600 1.600-4 1.600S8.200 25 7 24c-3.200-2.400-5-7-3.700-11 .8-2.400 2.500-3.800 3.500-6 .6 1.600 1.200 2.800 2.400 3.200C9 8.500 10 5 11 1Z" />
                  <path className="about-cta__flame-core" d="M11 13c1.600 2.200 3.800 3.600 3.800 7 0 2.800-1.700 4.600-3.800 4.600S7.200 22.800 7.200 20c0-3.400 2.800-4.800 3.800-7Z" />
                </svg>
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
              <svg className="close__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>

		<div className="content material-scrollbar">
    <main>

      <PopupFigure isFireTheme={isFireTheme} />
      <blockquote className='popup-quote'> “Code with purpose, create with passion and make an impact!” </blockquote>
                  <div className="accordion">
                    <AccordionItem title="How old am I?" description="I'm 26 years old. Like a modern website - I'm adaptive, responsive and scaling to whatever life throws at me." />               
                    <AccordionItem title="Where do I live?" description="I live in the beautiful, vibrant seaside city of Alexandria in Egypt (they call it the mother of the world haha) where I got married. I consider it my second home after my hometown of Brighton in England." />
                    <AccordionItem title="What's my career goals?" description="Employment career goals - build connections, be a valuable addition to whatever company/individual I'm working for, use new technologies, gain more experience and continuously improve my skills day by day (everyone is a student at the end of the day). Personal career goals - working and creating a large scale, full-stack app that will make a huge impact and be beneficial to people all over the world to use. I already have an idea in mind so I need dedicated time and financial means to fund this endeavour to make it come to the world in the near future." />
                    <AccordionItem title="What are my strengths and unique things about me?" description="I'm a fun, friendly, social, team player and easy going individual who tries to bring an interesting twist to whatever I do. I'm a strong willed person, if I want to pursue something I'm fond of then I'll do anything I can to achieve it. I have a good ethic code I stick to and I consider myself a quick minded problem solver. I'm very flexible and open to new possibilities and opportunities, and adapt to them accordingly. I'll be a solid fit to your team and deliver top-notch, high quality products." />
                    <AccordionItem title="Why did I become a web developer?" description="I like things that bring out my creative side that are going to be of good use to other people. I'm always excited to learn and keep up to date with new technologies regarding programming. I like the challenges and problem solving that come from programming, nothing beats the rush I feel after finally fixing a time consuming bug. I have a firmness of purpose, so when I look around and see people asking for an app that can solve their problems it makes me want to create that for them." />
                    <AccordionItem title="Speaking of bugs, how do I handle a bug that I'm having difficulty with?" description="Similar to life's difficulties, bugs can be very frustrating. I believe that they shouldn't stop me from progressing and instead they should be addressed and solved (I believe every problem has a solution). I am a very determined person so if there is a persistently pesky bug I'm having trouble with then I don't rest until I solve it, because I take it as challenge. I will look for any method and think of any solution to solve it." />
                    <AccordionItem 
  title="How do I handle email design and marketing?" 
  description={
    <div>
      I provide comprehensive email design and marketing solutions to help your business thrive. For email design, I create custom templates tailored to your brand, whether you have a specific design in mind or need a fresh concept.
      <ul className='popup-email'>
      In terms of email marketing, I leverage platforms such as HubSpot and Mailchimp to craft and execute strategic email campaigns. This includes:
        <li><strong>*Personalized Campaigns:</strong> Segmenting your audience to send targeted messages that resonate with different customer groups.</li>
        <li><strong>*Automated Workflows:</strong> Setting up automated sequences for welcome emails, follow-ups, and re-engagement to keep your audience engaged and drive conversions.</li>
        <li><strong>*Performance Tracking:</strong> Analyzing campaign performance with detailed reports to continually optimize and improve engagement and ROI.</li>
        <li><strong>*A/B Testing:</strong> Conducting A/B tests on subject lines, content, and calls-to-action to identify what works best and refine strategies accordingly.</li>
        <li><strong>*Lead Nurturing:</strong> Designing drip campaigns that nurture leads through the sales funnel with relevant and timely content.</li>
      </ul>
      My goal is to help you maximize your email marketing potential, increase customer engagement, and ultimately drive business growth through well-crafted and effective email strategies.
    </div>
  }
/>
                    <AccordionItem title="What's the biggest project I'm currently working on?" description="I am currently working on a big E-commerce project that is similar to Ebay. It has very advanced and complex features such as user authentication (login, signup and forget password), selling and buying items with detailed information,  real time chat between users, profile update, detailed search parameters, product reviews from users, payment method and much more. I will add it to my project section as soon as I am done with it, stay tuned!" />
                    <AccordionItem title="What's my method for staying productive?" description="I try to create a fitting environment by eliminating distractions and set goals to accomplish daily. I've spent a lot of time building a daily routine that keeps me productive.. I make sure I do things in an organised and dedicated way, that I can also adapt if something unexpected comes up. I find things to reaffirm my purpose throughout the day and find motivation in what I'm focusing on. " />
                    <AccordionItem title="What are my hobbies? What do I do when I'm not coding?" description="I like learning new languages (I speak Spanish and Arabic), reading comics and self improvement books, writing, playing videogames and finding new recipes from other countries to try and cook." />
                    <AccordionItem title="What other things do I enjoy outside of my career?" description="I enjoy researching about other countries and cultures, as I'm planning to go on a journey to travel the world. I keep a balance of striving every day to build more discpline and strengthen my character while allocating time to spend with family and friends." />
                    <AccordionItem title="What's my general life goals?" description="My goals are to move to a country that satisfies my needs and aligns with my personal morals, build a family with strong bonds, gain financial independence by building my own business and spend every day doing things that help me achieve my aspirations and make my life more enjoyable." />
        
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
                <a className='download-cv-link download-cv-link--fire' href='cv.jpg' download='cv.jpg'>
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
                <a className='download-cv-link download-cv-link--water' href='cv.jpg' download='cv.jpg'>
                  <i className='download-cv-link__water' aria-hidden='true' />
                  <span className='download-cv-link__label'>Download CV</span>
                </a>
              )}
            </div>
    </>
  );
}

export default Introduction;
