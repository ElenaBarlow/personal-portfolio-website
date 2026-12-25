import React, { useState } from 'react';

const ReadMore = ({ children, initialVisibleCount = 4 }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleReadMore = () => {
    setIsExpanded(!isExpanded);
  };

  const visibleItems = isExpanded ? children : children.slice(0, initialVisibleCount);

  return (
    <div>
      <ul className='services-ul'>
        {visibleItems}
      </ul>
      {children.length > initialVisibleCount && (
        <button onClick={toggleReadMore} style={{ color: 'orange', cursor: 'pointer', background: 'none', border: 'none', fontSize: '3rem', fontFamily: 'fontIntro', marginTop:' 2rem', marginBottom:' 2rem', textDecoration:'underline' }}>
          {isExpanded ? 'Read Less' : 'Read More'}
        </button>
      )}
    </div>
  );
};

export default ReadMore;
