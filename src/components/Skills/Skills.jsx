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

import responsiveCertificate from '../../img/responsive-design-certificate.png';
import frontendCertificate from '../../img/frontend-certificate.png';
import emailCertificate from '../../img/email-certificate.png';

function Skills({isFireTheme}) {
   
   return (
      <>
        <div className='skills-component-container' id='skills'>
        <h1 className={`skills-h1 ${!isFireTheme ? 'water' : ''}`}>Skills</h1>
        
        <div className='all-skills-container'>
           <div className='skills-row-flex'>
             <span className='skill-logo-name-flex'>
                <img src={html} alt='HTML Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>HTML</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={css} alt='CSS Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>CSS</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={javascript} alt='Javascript Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Javascript</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={react} alt='React Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>React</p>
             </span>

             <span className='skill-logo-name-flex'>
                <img src={sass} alt='React Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Sass</p>
             </span>

             <span className='skill-logo-name-flex'>
                <img src={materialui} alt='Material UI Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Material UI</p>
             </span>
             <span className='skill-logo-name-flex responsive'>
                <img  src={responsive} alt='Responsive UI/UX Design Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Responsive UI/UX Design</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={firebase} alt='Firebase Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Firebase</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={github} alt='Github Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Github</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={git} alt='GIT Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Git</p>
             </span>

             <span className='skill-logo-name-flex hubspot-flex'>
                <img src={hubspotacademy} alt='GIT Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Hubspot Academy</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={mailchimp} alt='Mailchimp Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Mailchimp</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={litmus} alt='Litmus Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Litmus</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={emailacid} alt='Email On Acid Logo'></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Email on Acid</p>
             </span>
             <span className='skill-logo-name-flex'>
                <img src={canva} alt='Canva Logo' ></img>
                <p className={`skill-name ${!isFireTheme ? 'water' : ''}`}>Canva</p>
             </span>
           </div>

           <div className={`certificates-row-flex ${!isFireTheme ? 'water' : ''}`}>
               <span className='certificate-logo-name-flex'>
                  <img src={responsiveCertificate}></img>
                  <p className={`certificate-name ${!isFireTheme ? 'water' : ''}`}>Responsive Web Design Certificate</p>
               </span>
               <span className='certificate-logo-name-flex'>
                  <img src={frontendCertificate}></img>
                  <p className={`certificate-name ${!isFireTheme ? 'water' : ''}`}>Front End Development Certificate</p>
               </span>
               <span className='certificate-logo-name-flex'>
                  <img src={emailCertificate}></img>
                  <p className={`certificate-name ${!isFireTheme ? 'water' : ''}`}>Email Marketing/Design Certificate</p>
               </span>
           </div>
        </div>
      </div>
    </>
  )
}

export default Skills