(async () => {
  document.querySelector('.theme-toggle__half')?.focus();
  await new Promise((resolve) => setTimeout(resolve, 30));
  return document.getAnimations().filter((a) => {
    const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
    return cls.includes('cartoon-frame') && a.playState === 'running';
  }).map((a) => ({
    name: a.animationName || a.transitionProperty || 'unknown',
    type: a.constructor.name,
    playState: a.playState,
    el: (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString(),
    duration: String(a.effect?.getComputedTiming?.().duration),
    iterations: String(a.effect?.getComputedTiming?.().iterations)
  }));
})()
