
import React from 'react';
import { useInView } from 'react-intersection-observer';
import './ScrollAnimation.css'; 

const ScrollAnimation = ({ children, animationClass }) => {
  const { ref, inView } = useInView({
    triggerOnce: false, // Trigger animation only once
    threshold: 0.1, // Trigger when 10% of the element is in view
  });

  return (
    <div
      ref={ref}
      className={`scroll-animation ${inView ? animationClass : ''}`}
    >
      {children}
    </div>
  );
};

export default ScrollAnimation;

