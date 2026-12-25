// SuccessMessage.js
import React from 'react';
import { Icon } from './MessageComponents'; // Ensure correct import path

const SuccessMessage = ({ message, closeMessage }) => {
  if (!message) return null; // Do not render if there's no success message

  // Define the icon components
  const SuccessIcon = () => <Icon type="check" color="#28A745" />;
  const CloseIcon = () => <Icon type="close" color="#155724" />;

  return (
    <div className="success">
      <div className="success__icon"><SuccessIcon /></div>
      <div className="success__title">{message}</div>
      <div className="success__close" onClick={closeMessage}><CloseIcon /></div>
    </div>
  );
};

export default SuccessMessage;