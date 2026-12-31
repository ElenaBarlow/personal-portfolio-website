import React, { useState, useEffect, useRef } from 'react';
import './ContactForm.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'; 
import { faGithub, faLinkedin,faWhatsapp } from '@fortawesome/free-brands-svg-icons'; 
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../Firebase';
import { ErrorMessage, SuccessMessage } from './MessageComponents';
import CartoonFrame from '../../fx/CartoonFrame';
import LitText from '../LitText/LitText';
import blueheart from '../../img/blue-heart.gif';
import burningheart from '../../img/burningheart.gif';


function ContactForm({isFireTheme}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [website, setWebsite] = useState('');
  const messageRef = useRef(null);

  const dbref = collection(db, "userData");

  useEffect(() => {
    sessionStorage.removeItem('prevSubmission');
  }, []);

  useEffect(() => {
    if ((successMessage || errors.submit) && messageRef.current) {
      messageRef.current.focus();
    }
  }, [successMessage, errors.submit]);

  useEffect(() => {
    setErrors((prev) => {
      const next = { ...prev };
      let changed = false;
      if (name && next.name) { delete next.name; changed = true; }
      if (email && next.email) { delete next.email; changed = true; }
      if (/\S+@\S+\.\S+/.test(email) && next.emailInvalid) { delete next.emailInvalid; changed = true; }
      if (message && next.message) { delete next.message; changed = true; }
      return changed ? next : prev;
    });
  }, [name, email, message]);

  const lastSubmission = JSON.parse(sessionStorage.getItem('prevSubmission'));

  const validateForm = () => {
    let formErrors = {};

    // Check if fields are empty
    if (!name) formErrors.name = "Please fill in your name!";
    if (!email) {
      formErrors.email = "Please fill in your email!";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      formErrors.emailInvalid = "Please put a valid email!";
    } else {
      // If email is valid, clear the emailInvalid error
      delete formErrors.emailInvalid;
    }
    if (!message) formErrors.message = "Please fill in your message!";
    if (lastSubmission &&
      lastSubmission.name === name &&
      lastSubmission.email === email &&
      lastSubmission.message === message) formErrors.lastSubmission = "Your message has already been sent!";

    // Clear success message if there are errors
    if (Object.keys(formErrors).length > 0) {
      setSuccessMessage('');
    }

    return formErrors;
  };

  const send = async (e) => {
    e.preventDefault();

    // Validate form and set errors
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      const firstInvalid = formErrors.name ? 'name'
        : (formErrors.email || formErrors.emailInvalid) ? 'mail'
        : formErrors.message ? 'message'
        : null;
      if (firstInvalid) document.getElementById(firstInvalid)?.focus();
      return;
    }

    setLoading(true);

    // Honeypot: a person never sees or fills the website field. If it arrives
    // filled, a bot completed it — show the normal success path but write
    // nothing, so the bot gets no signal that it was caught.
    if (website) {
      setSuccessMessage('Message sent successfully');
      setErrors({});
      setName('');
      setEmail('');
      setMessage('');
      setWebsite('');
      setLoading(false);
      return;
    }

    try {
      // If App Check cannot mint a token (reCAPTCHA blocked, bad key, network),
      // Firestore waits on the token forever and the write never reaches the
      // network. Bound the wait so the visitor gets the inline error and can retry.
      await Promise.race([
        addDoc(dbref, { Name: name, Email: email, Message: message }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Message send timed out')), 15000)),
      ]);
      setSuccessMessage('Message sent successfully'); 

      const newSubmission = { name, email, message };
      sessionStorage.setItem('prevSubmission', JSON.stringify(newSubmission));
      
      // Reset the errors after successful submission
      setErrors({});
      setName('');
      setEmail('');
      setMessage('');
    } catch (error) {
      setSuccessMessage('');
      setErrors({ submit: 'Something went wrong while sending. Please try again.' });
    } finally {
      setLoading(false); // Ensure loading state is set to false after completion
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setSuccessMessage(''); 
  };

  const closeError = (errorType) => {
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      delete newErrors[errorType];
      return newErrors;
    });
  };

  const closeSuccessMessage = () => {
    setSuccessMessage('');
  }; 

  return (
    <>
      <div className='contact-component-container' id='contact'>
        <h1 className="contact-h1 contact-heading-material section-heading" data-text="Contact"><LitText text="Contact" delay={-5.7} /></h1>

        <div className="form-container contact-form-material material-surface material-fx" data-fx="edge">
          <CartoonFrame />
          <form className="form" onSubmit={send} noValidate>
            <span className="form-heading">Get in touch with me.</span>
            <div className="form-errors-container" ref={messageRef} tabIndex={-1}>
              {['submit', 'lastSubmission'].filter((key) => errors[key]).map((key) => (
                <ErrorMessage
                  key={key}
                  id={`error-${key}`}
                  error={errors[key]}
                  errorType={key}
                  closeError={closeError}
                />
              ))}
              {successMessage && (
                <SuccessMessage message={successMessage} closeMessage={closeSuccessMessage} />
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="name">Name</label>
              <input 
                placeholder="Name" 
                id="name"
                name="name"
                type="text" 
                required
                aria-required="true"
                aria-invalid={errors.name ? 'true' : undefined}
                aria-describedby={errors.name ? 'error-name' : undefined}
                className={`material-input ${errors.name ? 'form-input-error' : 'form-input'}`} 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                onClick={() => closeError('name')} 
              />
              {errors.name && <span className="form-field-error" id="error-name" role="alert">{errors.name}</span>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="mail">Email</label>
              <input 
                placeholder="Email" 
                id="mail" 
                name="email"
                type="email" 
                required
                aria-required="true"
                aria-invalid={(errors.email || errors.emailInvalid) ? 'true' : undefined}
                aria-describedby={[errors.email && 'error-email', errors.emailInvalid && 'error-emailInvalid'].filter(Boolean).join(' ') || undefined}
                className={`material-input ${errors.email || errors.emailInvalid ? 'form-input-error' : 'form-input'}`} 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                onClick={() => { closeError('email'); closeError('emailInvalid'); }} 
              />
              {errors.email && <span className="form-field-error" id="error-email" role="alert">{errors.email}</span>}
              {errors.emailInvalid && <span className="form-field-error" id="error-emailInvalid" role="alert">{errors.emailInvalid}</span>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="message">Message</label>
              <textarea 
                placeholder="Write your message/details here..." 
                rows="10" 
                cols="30" 
                id="message" 
                name="message"
                required
                aria-required="true"
                aria-invalid={errors.message ? 'true' : undefined}
                aria-describedby={errors.message ? 'error-message' : undefined}
                className={`material-input ${errors.message ? 'form-textarea-error' : 'form-textarea'}`} 
                value={message} 
                onChange={(e) => setMessage(e.target.value)} 
                onClick={() => closeError('message')} 
              ></textarea>
              {errors.message && <span className="form-field-error" id="error-message" role="alert">{errors.message}</span>}
            </div>
            <div className="form-website-wrap" aria-hidden="true">
              <label htmlFor="company_url_confirm">Company URL confirm</label>
              <input
                type="text"
                id="company_url_confirm"
                name="company_url_confirm"
                className="form-website-input"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>
            <div className="button-container">
              <button type="submit" className="send-button material-button elemental-action" disabled={loading}><span className="elemental-motion" aria-hidden="true" /><span className="elemental-action__label">{loading ? "Sending..." : "Send"}</span></button>
              <div className="reset-button-container">
                <button type="button" id="reset-btn" className="reset-button material-button material-button--quiet elemental-action" onClick={resetForm}><span className="elemental-motion" aria-hidden="true" /><span className="elemental-action__label">Reset</span></button>
              </div>
            </div>
          </form>
        </div>

        <div className="social-container">
  <div className="up">
    <a href="https://github.com/ElenaBarlow" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="card1 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <FontAwesomeIcon icon={faGithub} className='github'/>
    </a>
    <a href="https://www.linkedin.com/in/elena-barlow/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="card2 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <FontAwesomeIcon icon={faLinkedin} className='linkedin' />
    </a>
  </div>
  <div className="down">
    <a href="mailto:elena.barlow1998@gmail.com" aria-label="Email" className="card3 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <FontAwesomeIcon icon={faEnvelope} className='social-envelope'/>
    </a>
    <a href="https://wa.me/201128812194" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="card4 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <FontAwesomeIcon icon={faWhatsapp} className='whatsapp' />
    </a>
  </div>
</div>


            


            <footer className="footer-flex footer-material">
              <p>Made with<img  className="footer-gif" src={isFireTheme ? burningheart : blueheart} alt='burning Logo'></img>by Elena Barlow.</p>
              <p>&copy; 2027. All rights reserved.</p>
            </footer>
      </div>
    </>
  );
}

export default ContactForm;