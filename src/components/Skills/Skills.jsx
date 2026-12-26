import React from 'react';
import './Skills.css';
import html from '../../img/html-logo.webp';
import css from '../../img/css-logo.png';
import javascript from '../../img/javascript-logo.png';
import react from '../../img/react-logo.png';
import sass from '../../img/sass-logo.png';
import materialui from '../../img/material-ui-logo.png';
import responsive from '../../img/responsive-design-logo.png';
import firebase from '../../img/firebase-logo.png';
import github from '../../img/github-logo.svg';
import git from '../../img/git-logo.png';
import hubspotacademy from '../../img/hubspot-logo.png';
import mailchimp from '../../img/mailchimp-logo.png';
import litmus from '../../img/litmus-logo.png';
import emailacid from '../../img/emailacid-logo.png';
import canva from '../../img/canva-logo.png';
import CartoonFrame from '../../fx/CartoonFrame';
import LitText from '../LitText/LitText';

import responsiveCertificate from '../../img/responsive-design-certificate.png';
import frontendCertificate from '../../img/frontend-certificate.png';
import emailCertificate from '../../img/email-certificate.png';

function Skills() {
   
   return (
      <>
        <div className='skills-component-container' id='skills'>
        <h1 className="skills-h1 section-heading" data-text="Skills"><LitText text="Skills" delay={-0.6} /></h1>
        
        <div className='all-skills-container'>
           <div className='skills-row-flex'>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={html} alt='HTML Logo'></img>
                <p className='skill-name'>HTML</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={css} alt='CSS Logo'></img>
                <p className='skill-name'>CSS</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={javascript} alt='Javascript Logo'></img>
                <p className='skill-name'>Javascript</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={react} alt='React Logo'></img>
                <p className='skill-name'>React</p>
             </span>

             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={sass} alt='React Logo'></img>
                <p className='skill-name'>Sass</p>
             </span>

             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={materialui} alt='Material UI Logo'></img>
                <p className='skill-name'>Material UI</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex responsive material-surface material-fx'>
                <CartoonFrame />
                <img  src={responsive} alt='Responsive UI/UX Design Logo'></img>
                <p className='skill-name'>Responsive UI/UX Design</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={firebase} alt='Firebase Logo'></img>
                <p className='skill-name'>Firebase</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={github} alt='Github Logo'></img>
                <p className='skill-name'>Github</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={git} alt='GIT Logo'></img>
                <p className='skill-name'>Git</p>
             </span>

             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex hubspot-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={hubspotacademy} alt='GIT Logo'></img>
                <p className='skill-name'>Hubspot Academy</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={mailchimp} alt='Mailchimp Logo'></img>
                <p className='skill-name'>Mailchimp</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={litmus} alt='Litmus Logo'></img>
                <p className='skill-name'>Litmus</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={emailacid} alt='Email On Acid Logo'></img>
                <p className='skill-name'>Email on Acid</p>
             </span>
             <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={canva} alt='Canva Logo' ></img>
                <p className='skill-name'>Canva</p>
             </span>
           </div>

           <div className='certificates-row-flex'>
               <span data-fx="edge" className='certificate-logo-name-flex material-surface material-fx'>
                  <CartoonFrame />
                  <img src={responsiveCertificate}></img>
                  <p className='certificate-name'>Responsive Web Design Certificate</p>
               </span>
               <span data-fx="edge" className='certificate-logo-name-flex material-surface material-fx'>
                  <CartoonFrame />
                  <img src={frontendCertificate}></img>
                  <p className='certificate-name'>Front End Development Certificate</p>
               </span>
               <span data-fx="edge" className='certificate-logo-name-flex material-surface material-fx'>
                  <CartoonFrame />
                  <img src={emailCertificate}></img>
                  <p className='certificate-name'>Email Marketing/Design Certificate</p>
               </span>
           </div>
        </div>
      </div>
    </>
  )
}

export default Skills