import React, { useEffect, useRef, useState } from 'react';
import { createFxController } from './controller';
import '../styles/fx.css';

const BASE = import.meta.env.BASE_URL;
const SOURCES = { fire: `${BASE}fire-loop.mp4`, water: `${BASE}water-loop.mp4` };

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

function FxLayer({ theme }) {
  const hostRef = useRef(null);
  const videoRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    return createFxController({
      host: hostRef.current,
      videos: [videoRef.current],
      theme,
    });
  }, [theme, reduced]);

  const videoProps = { muted: true, loop: true, autoPlay: true, playsInline: true, preload: 'auto', disablePictureInPicture: true, tabIndex: -1 };

  return (
    <div className="fx-host" ref={hostRef} aria-hidden="true">
      {!reduced && <video key={theme} ref={videoRef} className="fx-video" src={SOURCES[theme]} {...videoProps} />}
    </div>
  );
}

export default FxLayer;
