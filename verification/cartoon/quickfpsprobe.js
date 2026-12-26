(async () => {
  document.querySelector('.projects-component-container')?.scrollIntoView({ block: 'start' });
  await new Promise((resolve) => setTimeout(resolve, 700));
  const frames = await new Promise((resolve) => {
    let count = 0;
    const start = performance.now();
    const tick = () => {
      count += 1;
      if (performance.now() - start < 2000) requestAnimationFrame(tick);
      else resolve(count);
    };
    requestAnimationFrame(tick);
  });
  return {
    fpsApprox: frames / 2,
    running: document.getAnimations().filter((a) => ((a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString()).includes('cartoon-frame') && a.playState === 'running').length,
  };
})()
