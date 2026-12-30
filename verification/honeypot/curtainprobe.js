(async () => {
  const measure = (html) => {
    document.body.innerHTML = html;
    document.body.style.margin = '0';
    const el = document.querySelector('.match') || document.querySelector('.loading-bubble');
    const r = el.getBoundingClientRect();
    return {
      w: Math.round(r.width), h: Math.round(r.height),
      leftEdge: Math.round(r.x), rightEdge: Math.round(r.x + r.width),
      clippedLeft: r.x < 0, clippedRight: r.x + r.width > innerWidth,
      viewportW: innerWidth,
      centered: Math.abs((r.x + r.width / 2) - innerWidth / 2) < 2,
    };
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fireM = measure('<div class="loading-curtain"><div class="match-background"><div class="match"></div></div></div>');
  const matchAnim = getComputedStyle(document.querySelector('.match')).animationName;
  const waterM = measure('<div class="loading-curtain"><div class="bubble-background"><div class="loading-bubble"><div class="bubble-water"></div></div></div></div>');
  const bw = document.querySelector('.bubble-water');
  const before = getComputedStyle(bw, ':before').animationName;
  return { reducedMotionActive: reduced, fire: fireM, water: waterM, matchAnimation: matchAnim, waveAnimation: before };
})()
