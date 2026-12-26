import React, { useState, useEffect } from 'react';
import './ContactForm.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'; 
import { faGithub, faLinkedin,faWhatsapp } from '@fortawesome/free-brands-svg-icons'; 
import { faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../Firebase';
import { ErrorMessage, SuccessMessage } from './MessageComponents';
import CartoonFrame from '../../fx/CartoonFrame';
import blueheart from '../../img/blue-heart.gif';
import burningheart from '../../img/burningheart.gif';


function ContactForm({isFireTheme}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const dbref = collection(db, "userData");

  useEffect(() => {
    sessionStorage.removeItem('prevSubmission');
  }, []);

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

  const send = async () => {
    // Validate form and set errors
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    setLoading(true);

    try {
      await addDoc(dbref, { Name: name, Email: email, Message: message });
      setSuccessMessage('Message sent successfully'); 

      const newSubmission = { name, email, message };
      sessionStorage.setItem('prevSubmission', JSON.stringify(newSubmission));
      
      // Reset the errors after successful submission
      setErrors({});
    } catch (error) {
      alert('Error while sending message');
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
        <h1 className="contact-h1 contact-heading-material section-heading" data-text="Contact">Contact</h1>

        <div className="form-container contact-form-material material-surface material-fx" data-fx="edge">
          <CartoonFrame />
          <div className="form" onSubmit={(e) => e.preventDefault()}>
            <span className="form-heading">Get in touch with me.</span>
            <div className="form-errors-container">
              {Object.keys(errors).map((key) => (
                key === 'submit' ? (
                  <ErrorMessage
                    key={key}
                    error={errors[key]}
                    errorType={key}
                    closeError={closeError}
                  />
                ) : (
                  <ErrorMessage
                    key={key}
                    error={errors[key]}
                    errorType={key}
                    closeError={closeError}
                  />
                )
              ))}
              {successMessage && (
                <SuccessMessage message={successMessage} closeMessage={closeSuccessMessage} />
              )}
            </div>

            <input 
              placeholder="Name" 
              aria-label="Name"
              type="text" 
              className={`material-input ${errors.name ? 'form-input-error' : 'form-input'}`} 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              onClick={() => closeError('name')} 
            />
            <input 
              placeholder="Email" 
              aria-label="Email"
              id="mail" 
              type="email" 
              className={`material-input ${errors.email || errors.emailInvalid ? 'form-input-error' : 'form-input'}`} 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              onClick={() => closeError('email')} 
            />
            <textarea 
              placeholder="Write your message/details here..." 
              aria-label="Write your message/details here"
              rows="10" 
              cols="30" 
              id="message" 
              name="message" 
              className={`material-input ${errors.message ? 'form-textarea-error' : 'form-textarea'}`} 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              onClick={() => closeError('message')} 
            ></textarea>
            <div className="button-container">
              <button type="button" className="send-button material-button elemental-action" onClick={send} disabled={loading}><span className="elemental-motion" aria-hidden="true" /><span className="elemental-action__label">Send</span></button>
              <div className="reset-button-container">
                <button type="button" id="reset-btn" className="reset-button material-button material-button--quiet elemental-action" onClick={resetForm}><span className="elemental-motion" aria-hidden="true" /><span className="elemental-action__label">Reset</span></button>
              </div>
            </div>
          </div>
        </div>

        <div className="social-container">
  <div className="up">
    <button type="button" aria-label="GitHub" className="card1 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <span className="elemental-motion" aria-hidden="true" />
      <FontAwesomeIcon icon={faGithub} className='github'/>
    </button>
    <button type="button" aria-label="LinkedIn" className="card2 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <span className="elemental-motion" aria-hidden="true" />
      <FontAwesomeIcon icon={faLinkedin} className='linkedin' />
    </button>
  </div>
  <div className="down">
    <button type="button" aria-label="Email" className="card3 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <span className="elemental-motion" aria-hidden="true" />
      <FontAwesomeIcon icon={faEnvelope} className='social-envelope'/>
    </button>
    <button type="button" aria-label="WhatsApp" className="card4 social-material material-surface material-fx elemental-action" data-fx="surface" data-fx-bloom="8">
      <CartoonFrame />
      <span className="elemental-motion" aria-hidden="true" />
      <FontAwesomeIcon icon={faWhatsapp} className='whatsapp' />
    </button>
  </div>
</div>


            


            <footer className="footer-flex footer-material">
              <p>Made with<img  className="footer-gif" src={isFireTheme ? burningheart : blueheart} alt='burning Logo'></img>by Elena Barlow.</p>
              <p>&copy; 2024. All rights reserved.</p>
            </footer>
      </div>
    </>
  );
}

export default ContactForm;