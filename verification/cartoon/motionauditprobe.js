(async () => {
  const frames = [...document.querySelectorAll('.cartoon-frame')];
  const layerCounts = frames.map((frame) => frame.querySelectorAll('.cartoon-frame__layer').length);
  const nonOk = [];
  document.getAnimations().forEach((a) => {
    const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
    if (!cls.includes('cartoon-frame') || a.playState !== 'running') return;
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const bad = props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
    if (bad.length) nonOk.push({ name: a.animationName, bad, el: cls.slice(0, 70) });
  });
  const running = document.getAnimations().filter((a) => ((a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString()).includes('cartoon-frame') && a.playState === 'running');
  return {
    frameCount: frames.length,
    allThreeLayers: layerCounts.every((count) => count === 3),
    layerCountSet: [...new Set(layerCounts)],
    flickerCounts: [...new Set(frames.map((frame) => frame.querySelectorAll('.cartoon-frame__tongue-flicker').length))],
    runningCartoonAnimations: running.length,
    runningNames: [...new Set(running.map((a) => a.animationName))],
    nonOk,
    pausedHosts: document.querySelectorAll('.material-motion--paused').length,
  };
})()
