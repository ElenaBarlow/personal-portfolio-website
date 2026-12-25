import React, { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import './ScrollAnimation.css'; 

const ScrollAnimation = ({ children, animationClass }) => {
  const { ref, inView } = useInView({
    triggerOnce: false,
    threshold: 0,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!inView) {
      setReady(false);
      return undefined;
    }
    const timer = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(timer);
  }, [inView]);

  return (
    <div
      ref={ref}
      className={`scroll-animation ${inView ? animationClass : ''}`}
      data-fx-ready={ready ? 'true' : 'false'}
    >
      {children}
    </div>
  );
};

export default ScrollAnimation;
