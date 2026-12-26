(() => {
  const all = document.getAnimations().filter((a) => a.effect?.target?.closest?.('.lit'));
  const props = new Set(); const names = new Set();
  all.forEach((a) => { names.add(a.animationName); a.effect.getKeyframes().forEach((k) => Object.keys(k).forEach((p) => { if (!['offset', 'easing', 'composite', 'computedOffset'].includes(p)) props.add(p); })); });
  const lits = [...document.querySelectorAll('.lit')];
  const filters = [...document.querySelectorAll('.lit, .lit *')].map((e) => getComputedStyle(e).filter).filter((f) => f !== 'none').length;
  const bgAnim = all.filter((a) => a.effect.getKeyframes().some((k) => 'backgroundPosition' in k || 'maskPosition' in k)).length;
  const rects = lits.map((l) => { const r = l.getBoundingClientRect(); const s = l.querySelector('.lit__sheen').getBoundingClientRect(); const c = l.querySelector('.lit__copy'); return { host: l.parentElement.className.split(' ')[0], w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, sheenW: Math.round(s.width * 10) / 10, copyFont: getComputedStyle(c).fontFamily.split(',')[0], baseFont: getComputedStyle(l.querySelector('.lit__ch')).fontFamily.split(',')[0] }; });
  const pausedVisible = lits.map((l) => ({ t: l.parentElement.textContent.slice(0, 6), paused: l.classList.contains('material-motion--paused') }));
  return {
    litCount: lits.length,
    running: all.filter((a) => a.playState === 'running').length,
    paused: all.filter((a) => a.playState === 'paused').length,
    names: [...names], keyframeProps: [...props], filtersOnLit: filters, positionAnimations: bgAnim,
    rects, pausedVisible,
    scroll: { sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, cw: document.documentElement.clientWidth },
    colors: { hot: getComputedStyle(lits[0]).getPropertyValue('--lit-hot'), navColor: getComputedStyle(document.querySelector('.nav-item')).color, headColor: getComputedStyle(document.querySelector('.section-heading')).color, pageBg: getComputedStyle(document.body).backgroundColor }
  };
})()
