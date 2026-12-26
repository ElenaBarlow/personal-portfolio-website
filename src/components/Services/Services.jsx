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
    { title: "Responsive Web Design and Development", body: "Create fully responsive and mobile-friendly websites that provide a seamless user experience across all devices." },
    { title: "HTML, CSS, and JavaScript Expertise", body: "Utilize modern HTML, CSS, JavaScript and react framework to build dynamic, interactive web pages." },
    { title: "UI/UX Implementation", body: "Collaborate with designers to implement intuitive and visually appealing user interfaces that enhance user experience." },
    { title: "Performance Optimization", body: "Optimize websites for speed and performance, including techniques like lazy loading, image optimization, and minimizing JavaScript and CSS." },
    { title: "Version Control and Collaboration", body: "Use Git and other version control tools for efficient collaboration and project management." },
    { title: "Single Page Application (SPA) Development", body: "Build fast and efficient single-page applications (SPAs) using JavaScript/React." },
    { title: "Testing and Debugging", body: "Perform thorough testing and debugging using Chrome DevTools to ensure flawless performance." },
    { title: "Frontend Build Tools and Workflow", body: "Proficient in using build tools like Webpack and npm scripts for efficient development and deployment workflows." },
    { title: "Firebase Integration", body: "Build full-stack web applications using Firebase integration for backend services, including real-time databases, authentication, hosting, and serverless functions." },
  ];

  const emailServices = [
    { title: "Custom Responsive Email Template Design", body: "Create visually appealing, dynamic, interactive and responsive custom email templates tailored to your brand that display correctly on all devices/email clients and are compliant with industry standards (GDPR, CAN-SPAM)." },
    { title: "Email Campaign Management", body: "Plan, create, and execute email campaigns to maximize engagement and conversions." },
    { title: "Integration with Email Marketing Platforms", body: "Seamlessly integrate email templates with popular platforms like Mailchimp." },
    { title: "Performance Analytics and Reporting", body: "Monitor and analyze email campaign performance with detailed reports and insights, using the data to create targeted email lists and personalize content to improve relevance and engagement." },
    { title: "Automated Email Workflows", body: "Set up automated email sequences for nurturing leads, onboarding, or re-engaging inactive subscribers." },
    { title: "Image and Asset Optimization", body: "Optimize images and other assets to reduce loading times and improve email performance." },
    { title: "Content Creation and Copywriting", body: "Collaborate with content creators or write compelling email copy that drives action." },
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