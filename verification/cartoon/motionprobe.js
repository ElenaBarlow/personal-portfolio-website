(async () => {
  const first = document.querySelector('.project-card .cartoon-frame');
  const layers = first ? [...first.querySelectorAll(':scope .cartoon-frame__layer')] : [];
  const animations = [];
  document.getAnimations().forEach((a) => {
    const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
    if (!cls.includes('cartoon-frame')) return;
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    animations.push({
      name: a.animationName || a.transitionProperty,
      playState: a.playState,
      props: [...new Set(props)],
      el: cls.slice(0, 80),
      duration: a.effect?.getComputedTiming?.().duration,
    });
  });
  return {
    frameCount: document.querySelectorAll('.cartoon-frame').length,
    firstLayerCount: layers.length,
    firstVariantMasks: layers.map((layer) => layer.querySelector('mask path')?.getAttribute('d')?.slice(0, 90)),
    masksDiffer: layers.length === 3 && new Set(layers.map((layer) => layer.querySelector('mask path')?.getAttribute('d'))).size === 3,
    firstFlickerCount: first?.querySelectorAll('.cartoon-frame__tongue-flicker').length ?? 0,
    firstFlickerDelays: first ? [...first.querySelectorAll('.cartoon-frame__tongue-flicker')].map((el) => el.style.animationDelay) : [],
    runningCartoonAnimations: animations.filter((a) => a.playState === 'running').length,
    animations: animations.slice(0, 35),
    pausedHosts: document.querySelectorAll('.material-motion--paused').length,
  };
})()
