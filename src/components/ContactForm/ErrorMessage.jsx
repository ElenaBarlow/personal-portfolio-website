// ErrorMessage.js
import React from 'react';
import { Icon } from './MessageComponents'; // Ensure correct import path

const ErrorMessage = ({ error, errorType, closeError }) => {
  if (!error) return null; // Do not render if there's no error message

  // Define the icon components
  const ErrorIcon = () => <Icon type="error" color="#EF665B" />;
  const CloseIcon = () => <Icon type="close" color="#71192F" />;

  return (
    <div className="error">
      <div className="error__icon"><ErrorIcon /></div>
      <div className="error__title">{error}</div>
      <div className="error__close" onClick={() => closeError(errorType)}><CloseIcon /></div>
    </div>
  );
};

export default ErrorMessage;