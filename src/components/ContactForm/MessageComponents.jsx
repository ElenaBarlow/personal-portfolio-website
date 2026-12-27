// MessageComponents.js
import React from 'react';
import './ContactForm.css'; // Ensure CSS file is correctly imported

// Icon Component
const Icon = ({ type, color }) => {
  const getPath = () => {
    if (type === 'close') {
      return (
        <path
          d="m15.8333 5.34166-1.175-1.175-4.6583 4.65834-4.65833-4.65834-1.175 1.175 4.65833 4.65834-4.65833 4.6583 1.175 1.175 4.65833-4.6583 4.6583 4.6583 1.175-1.175-4.6583-4.6583z"
          fill={color}
        />
      );
    }
    if (type === 'error') {
      return (
        <path
          d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm-1 4h2v7h-2V6zm0 9h2v2h-2v-2z"
          fill={color}
          fillRule="evenodd"
        />
      );
    }
    // Default path for check icon
    return (
      <path
        d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm-1 15-4-4 1.414-1.414L11 14.586l5.586-5.586L18 10l-7 7z"
        fill={color}
      />
    );
  };

  return (
    <svg
      fill="none"
      height="24"
      viewBox="0 0 24 24"
      width="24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {getPath()}
    </svg>
  );
};

// Message Component
const Message = ({ message, icon: IconComponent, titleClass, closeIcon: CloseIconComponent, closeMessage, id }) => {
  if (!message) return null; // Do not render if there's no message

  return (
    <div id={id} className={`message ${titleClass}`} role={titleClass.includes('error') ? 'alert' : 'status'}>
      <div className="message__icon"><IconComponent /></div>
      <div className="message__title">{message}</div>
      <button type="button" className="message__close" aria-label="Dismiss message" onClick={closeMessage}><CloseIconComponent /></button>
    </div>
  );
};

// ErrorMessage Component
const ErrorMessage = ({ error, errorType, closeError, id }) => {
  const ErrorIcon = () => (
    <Icon type="error" color="currentColor" />
  );
  const CloseIcon = () => (
    <Icon type="close" color="currentColor" />
  );
  
  return (
    <Message
      id={id}
      message={error}
      icon={ErrorIcon}
      titleClass="error__title material-error"
      closeIcon={CloseIcon}
      closeMessage={() => closeError(errorType)}
    />
  );
};

// SuccessMessage Component
const SuccessMessage = ({ message, closeMessage }) => {
  const SuccessIcon = () => (
    <Icon type="check" color="currentColor" />
  );
  const CloseIcon = () => (
    <Icon type="close" color="currentColor" />
  );

  return (
    <Message
      message={message}
      icon={SuccessIcon}
      titleClass="success__title material-success"
      closeIcon={CloseIcon}
      closeMessage={closeMessage}
    />
  );
};

export { ErrorMessage, SuccessMessage };