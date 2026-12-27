import React, { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import './Services.css';
import { ServiceCard } from '../Projects/Cards';
import LitText from '../LitText/LitText';

function Services() {
  const [screenSize, setScreenSize] = useState('large');

  const [frontendVisibleIndices, setFrontendVisibleIndices] = useState([0, 1, 2, 3]);
  const [emailVisibleIndices, setEmailVisibleIndices] = useState([0, 1, 2, 3]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [frontendAnimating, setFrontendAnimating] = useState(false);
  const [emailAnimating, setEmailAnimating] = useState(false);
  

  const frontendServices = [
    { title: "Responsive Web Design and Development", body: "I build for the desktop first, then take it all the way down to a 320px phone. It has to hold at every width in between, not just the two ends." },
    { title: "React web applications", body: "Interfaces that do real work in the browser rather than just displaying content. State that survives a reload, keyboard and focus handled properly, and components that stay predictable as the app grows." },
    { title: "Custom text editors", body: "I built a rich text editor from scratch and sell it as a product. If your app needs real text input, an email builder, notes, or a CMS field that has to do more than a textarea, that is the work I know best." },
    { title: "Design implementation", body: "The design you drew is the page that ships. Spacing, type scale, focus and hover states, plus the empty and loading cases nobody drew, handled without you having to ask." },
    { title: "Fixing existing sites", body: "Someone else built it, it mostly works, and nobody can tell you why the thing you need changed is the way it is. I go into code I did not write, find the actual cause, and fix it without rebuilding the parts that already work." },
    { title: "Accessibility", body: "Sites that work with a keyboard, a screen reader and a zoomed browser, not just a mouse. It is a legal requirement for public sector work and for a lot of larger companies, and most sites fail it without anyone noticing." },
    { title: "Performance Optimization", body: "Speed work that starts with measuring instead of a checklist. Smaller images and lazy loading are the easy half, and your build tool already minifies everything. The rest is finding the one thing on the page that is actually costing you, which no checklist will tell you." },
    { title: "Maintenance and support", body: "Sites rot quietly. A dependency updates, something upstream changes, and a page that worked last month stops working. I keep it running, handle the small fixes, and tell you when something needs real work instead of a patch." },
    { title: "Firebase Integration", body: "The whole app, not just the front of it. Accounts, a database, file storage and hosting, without you having to set up a server or hire a backend developer as well." },
  ];

  const emailServices = [
    { title: "Responsive email templates", body: "Emails that look the same in Outlook as they do in Gmail. Outlook renders with Word, so there is no flexbox, no grid, and a lot of modern CSS silently breaks. Getting a design to survive that is most of the job, and it is the part clients usually find out about after launch." },
    { title: "Email platform integration", body: "The template gets built inside Mailchimp or HubSpot properly, not pasted in as one block of HTML. Merge tags, repeatable product blocks and conditional content, so the marketing team can edit it themselves without coming back to you every time." },
    { title: "Email client testing", body: "Every send checked across Outlook, Gmail, Apple Mail and the rest before it goes out, using Litmus and Email on Acid. Outlook alone breaks layouts that look perfect everywhere else, and you find out when the campaign is already in someone's inbox." },
    { title: "Automated Email Workflows", body: "Welcome sequences, onboarding and win-back flows, built in Mailchimp or HubSpot so they run without anyone having to remember to send them. Triggers, delays and conditions, tested before they go live, because a broken automation fires at three in the morning and nobody notices for a week." },
    { title: "Email deliverability", body: "SPF and DKIM records set up correctly, so the sending domain is trusted and the emails land in the inbox instead of the spam folder. Most campaigns that fail are not badly designed, they are missing records that were never set up in the first place." },
  ];

  const handleNextClick = (setVisibleIndices, services, setAnimating) => {
    setAnimating(true);
    setSlideIndex((prevIndex) => {
      const nextIndex = (prevIndex + 1) % services.length;
      setVisibleIndices(
        [nextIndex, (nextIndex + 1) % services.length, (nextIndex + 2) % services.length, (nextIndex + 3) % services.length].slice(
          0,
          screenSize === 'large'
            ? 4
            : screenSize === 'medium'
            ? 3
            : screenSize === 'small'
            ? 2
            : 1
        )
      );
      return nextIndex;
    });
    setTimeout(() => setAnimating(false), 500); 
  };

  const handlePrevClick = (setVisibleIndices, services, setAnimating) => {
    setAnimating(true);
    setSlideIndex((prevIndex) => {
      const prevIndexLooped = (prevIndex - 1 + services.length) % services.length;
      setVisibleIndices(
        [prevIndexLooped, (prevIndexLooped + 1) % services.length, (prevIndexLooped + 2) % services.length, (prevIndexLooped + 3) % services.length].slice(
          0,
          screenSize === 'large'
            ? 4
            : screenSize === 'medium'
            ? 3
            : screenSize === 'small'
            ? 2
            : 1
        )
      );
      return prevIndexLooped;
    });
    setTimeout(() => setAnimating(false), 500);
  };


 
useEffect(() => {
  const handleResize = () => {
    if (window.innerWidth > 1845) {
      setScreenSize('large');
      setFrontendVisibleIndices([0, 1, 2, 3]);
      setEmailVisibleIndices([0, 1, 2, 3]);
    } else if (window.innerWidth > 1367) {
      setScreenSize('medium');
      setFrontendVisibleIndices([0, 1, 2]);
      setEmailVisibleIndices([0, 1, 2]);
    } else if (window.innerWidth > 963) {
      setScreenSize('small');
      setFrontendVisibleIndices([0, 1]);
      setEmailVisibleIndices([0, 1]);
    } else if (window.innerWidth <= 961) {
      setScreenSize('always-two');
      setFrontendVisibleIndices([0]);
      setEmailVisibleIndices([0]);
    }
  };

  window.addEventListener('resize', handleResize);
  handleResize(); 

  return () => window.removeEventListener('resize', handleResize);
}, []);


  return (
    <div className='services-component-container' id='services'>
      <h1 className="services-h1 section-heading" data-text="Services"><LitText text="Services" delay={-4.1} /></h1>

      <h2 className="services-h2">Frontend/Backend Development</h2>
      <div className="slider">
        <button type="button" className="slider-arrow prev-btn material-button" aria-label="Previous frontend services" onClick={() => handlePrevClick(setFrontendVisibleIndices, frontendServices, setFrontendAnimating)}>
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <div className={`slides ${frontendAnimating ? 'animate' : ''}`}>
          {frontendVisibleIndices.map(index => (
            <ServiceCard key={index} title={frontendServices[index].title} body={frontendServices[index].body} />
          ))}
        </div>
        <button type="button" className="slider-arrow next-btn material-button" aria-label="Next frontend services" onClick={() => handleNextClick(setFrontendVisibleIndices, frontendServices, setFrontendAnimating)}>
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>

      <h2 className="services-h2">Email Development</h2>
      <div className="slider">
        <button type="button" className="slider-arrow prev-btn material-button" aria-label="Previous email services" onClick={() => handlePrevClick(setEmailVisibleIndices, emailServices, setEmailAnimating)}>
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <div className={`slides ${emailAnimating ? 'animate' : ''}`}>
          {emailVisibleIndices.map(index => (
            <ServiceCard key={index} title={emailServices[index].title} body={emailServices[index].body} />
          ))}
        </div>
        <button type="button" className="slider-arrow next-btn material-button" aria-label="Next email services" onClick={() => handleNextClick(setEmailVisibleIndices, emailServices, setEmailAnimating)}>
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>
    </div>
  );
}

export default Services;