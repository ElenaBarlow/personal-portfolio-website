import React, { useRef, useEffect, useCallback } from 'react';

const BubblesAnimation = () => {
  
  const canvasRef = useRef(null);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    drawBubbles(); 
  }, []); 

  const drawBubbles = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const particles = 60;
    const minRadius = 5;
    const maxRadius = 20;
    const speed = 0.01;
    const x = width / particles;
    let Bubbles = [];

    for (let i = 0; i < particles; i++) {
      Bubbles.push({
        x: i * x,
        y: height * Math.random(),
        r: minRadius + Math.random() * (maxRadius - minRadius),
        speed: 10 * Math.random(),
      });
    }

    const bubble = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < Bubbles.length; i++) {
        const b = Bubbles[i];
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, 2 * Math.PI);
        b.alpha = 0.5 * (b.y / height);
        b.speed += speed;

        ctx.strokeStyle = 'rgba(255, 255, 255, .5)';
        ctx.stroke();
        ctx.fillStyle = `hsla(203, 75%, 69%, ${b.alpha})`;
        ctx.fill();

        b.y -= b.speed;
        if (b.y < 0) {
          b.y = height;
          b.speed = Math.random() * 5;
        }
      }
    };

    const draw = () => {
      bubble();
      window.requestAnimationFrame(draw);
    };

    draw(); 
  };

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [resizeCanvas]); 

  return (
    <canvas
      ref={canvasRef}
      style={{
        overflow: 'hidden',
        background: 'linear-gradient(to top, #c8e8f8, #fff)',
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -9999,
      }}
    ></canvas>
  );
};

export default BubblesAnimation;
