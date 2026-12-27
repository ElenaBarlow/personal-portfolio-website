import React from 'react';
import './Skills.css';
import html from '../../img/html-logo.webp';
import css from '../../img/css-logo.png';
import javascript from '../../img/javascript-logo.png';
import react from '../../img/react-logo.png';
import redux from '../../img/redux-logo.png';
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
import CartoonFrame from '../../fx/CartoonFrame';
import LitText from '../LitText/LitText';

import responsiveCertificate from '../../img/responsive-design-certificate.png';
import frontendCertificate from '../../img/frontend-certificate.png';
import emailCertificate from '../../img/email-certificate.png';

function SkillCard({ img, alt, name }) {
  return (
    <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex material-surface material-fx'>
      <CartoonFrame />
      <img src={img} alt={alt} />
      <p className='skill-name'>{name}</p>
    </span>
  );
}

function GlyphCard({ name, sub, glyph }) {
  return (
    <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex skill-glyph-card material-surface material-fx'>
      <CartoonFrame />
      <span className='skill-glyph' aria-hidden='true'>{glyph}</span>
      <p className='skill-name'>
        {name}
        {sub && <span className='skill-sub'>{sub}</span>}
      </p>
    </span>
  );
}

const glyphCaret = (
  <svg viewBox="0 0 48 48" focusable="false">
    <path d="M18 6v36M14 6h8M14 42h8" />
    <path d="M28 12h14M28 20h10M28 28h14M28 36h8" />
  </svg>
);

const glyphShield = (
  <svg viewBox="0 0 48 48" focusable="false">
    <path d="M24 4l16 6v12c0 10-6.5 18.5-16 22-9.5-3.5-16-12-16-22V10z" />
    <path d="M16 24l6 6 11-12" />
  </svg>
);

const glyphAccess = (
  <svg viewBox="0 0 48 48" focusable="false">
    <circle cx="24" cy="9" r="4" />
    <path d="M8 17c5 1.5 10.5 2 16 2s11-0.5 16-2" />
    <path d="M24 19v11l-7 14M24 30l7 14" />
  </svg>
);

const glyphCheck = (
  <svg viewBox="0 0 48 48" focusable="false">
    <circle cx="24" cy="24" r="18" />
    <path d="M15 24l6 6 12-13" />
  </svg>
);

function CredentialCard({ img, alt, name }) {
  return (
    <span data-fx="edge" className='credential-card material-surface material-fx'>
      <CartoonFrame />
      <img src={img} alt={alt} />
      <p className='credential-name'>{name}</p>
    </span>
  );
}

function Skills() {

   return (
      <>
        <div className='skills-component-container' id='skills'>
        <h1 className="skills-h1 section-heading" data-text="Skills"><LitText text="Skills" delay={-0.6} /></h1>

        <div className='all-skills-container'>

          <section className='skills-group' aria-label='Frontend'>
            <h2 className='skills-group-title'>Frontend</h2>
            <div className='skills-row-flex'>
              <SkillCard img={html} alt='HTML logo' name='HTML' />
              <SkillCard img={css} alt='CSS logo' name='CSS' />
              <SkillCard img={javascript} alt='JavaScript logo' name='JavaScript' />
              <SkillCard img={react} alt='React logo' name='React' />
              <SkillCard img={redux} alt='Redux Toolkit logo' name='Redux Toolkit' />
              <SkillCard img={sass} alt='Sass logo' name='Sass' />
              <SkillCard img={materialui} alt='Material UI logo' name='Material UI' />
              <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex responsive material-surface material-fx'>
                <CartoonFrame />
                <img src={responsive} alt='Responsive design logo' />
                <p className='skill-name'>Responsive design</p>
              </span>
            </div>
          </section>

          <section className='skills-group' aria-label='Backend'>
            <h2 className='skills-group-title'>Backend</h2>
            <div className='skills-row-flex'>
              <SkillCard img={firebase} alt='Firebase logo' name='Firebase' />
            </div>
          </section>

          <section className='skills-group' aria-label='Email'>
            <h2 className='skills-group-title'>Email</h2>
            <div className='skills-row-flex'>
              <SkillCard img={litmus} alt='Litmus logo' name='Litmus' />
              <SkillCard img={emailacid} alt='Email on Acid logo' name='Email on Acid' />
              <SkillCard img={mailchimp} alt='Mailchimp logo' name='Mailchimp' />
              <span data-fx="edge" data-fx-bloom="8" className='skill-logo-name-flex hubspot-flex material-surface material-fx'>
                <CartoonFrame />
                <img src={hubspotacademy} alt='HubSpot logo' />
                <p className='skill-name'>HubSpot</p>
              </span>
            </div>
          </section>

          <section className='skills-group' aria-label='The harder stuff'>
            <h2 className='skills-group-title'>The harder stuff</h2>
            <div className='skills-row-flex'>
              <GlyphCard glyph={glyphCaret} name='Rich Text Editing' sub='ContentEditable, selection and caret handling, paste handling' />
              <GlyphCard glyph={glyphShield} name='HTML Sanitisation' sub='DOMPurify' />
              <GlyphCard glyph={glyphAccess} name='Accessibility' />
              <GlyphCard glyph={glyphCheck} name='Automated Testing' />
            </div>
          </section>

          <section className='skills-group' aria-label='Tooling'>
            <h2 className='skills-group-title'>Tooling</h2>
            <div className='skills-row-flex'>
              <SkillCard img={git} alt='Git logo' name='Git' />
              <SkillCard img={github} alt='GitHub logo' name='GitHub' />
            </div>
          </section>

          <section className='skills-group skills-group--certified' aria-label='Certified in'>
            <h2 className='skills-group-title'>Certified In</h2>
            <div className='certificates-row-flex'>
              <CredentialCard img={responsiveCertificate} alt='Responsive Web Design certificate' name='Responsive Web Design' />
              <CredentialCard img={frontendCertificate} alt='Front End Development certificate' name='Front End Development' />
              <CredentialCard img={emailCertificate} alt='Email Marketing certificate' name='Email Marketing' />
            </div>
          </section>

        </div>
      </div>
    </>
  )
}

export default Skills
