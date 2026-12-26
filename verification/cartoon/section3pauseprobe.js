(() => {
  const container = document.querySelector('.download-btn-container');
  const link = document.querySelector('.download-cv-link');
  const clsOf = (el) => ((el?.className?.baseVal || el?.className || '').toString());
  const running = document.getAnimations().filter((a) => {
    const target = a.effect?.target;
    return a.playState === 'running' && target && link && (target === link || link.contains(target));
  });
  return {
    containerPaused: container?.classList.contains('material-motion--paused'),
    linkTop: link?.getBoundingClientRect().top,
    linkBottom: link?.getBoundingClientRect().bottom,
    viewportHeight: innerHeight,
    runningDownloadAnimations: running.length,
    runningNames: [...new Set(running.map((a) => a.animationName))]
  };
})()
