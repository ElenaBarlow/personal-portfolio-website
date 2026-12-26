(async () => document.getAnimations().filter((a) => {
  const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
  return cls.includes('cartoon-frame') && a.playState === 'running';
}).map((a) => ({
  name: a.animationName || a.transitionProperty || 'unknown',
  type: a.constructor.name,
  playState: a.playState,
  el: (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString(),
  duration: String(a.effect?.getComputedTiming?.().duration),
  iterations: String(a.effect?.getComputedTiming?.().iterations),
  startTime: a.startTime,
  currentTime: a.currentTime
})))()
