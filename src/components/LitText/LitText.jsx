import React from 'react';
import './LitText.css';

const letters = (text) => [...text].map((char, index) => (
  <span key={index} className="lit__ch lit-part" style={{ '--i': index }}>{char}</span>
));

function LitText({ text, delay = 0 }) {
  return (
    <>
      <span className="lit-sr">{text}</span>
      <span className="lit lit-part" aria-hidden="true" style={{ '--lit-delay': `${delay}s`, '--n': text.length }}>
        <span className="lit__base lit-part">{letters(text)}</span>
        <span className="lit__sheen lit-part">
          <span className="lit__band lit-part">
            <span className="lit__copy lit-part">{letters(text)}</span>
          </span>
        </span>
      </span>
    </>
  );
}

export default LitText;
