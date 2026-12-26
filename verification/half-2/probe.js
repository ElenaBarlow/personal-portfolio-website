(async () => {
  const out = {};
  try {
  out.theme = document.documentElement.dataset.theme;
  out.overflowX = document.documentElement.scrollWidth - innerWidth;
  out.frames = document.querySelectorAll('.cartoon-frame').length;
  out.frameThemes = [...document.querySelectorAll('.cartoon-frame')].reduce((acc, el) => {
    const key = el.className.includes('cartoon-frame--water') ? 'water' : 'fire';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  out.videoCount = document.querySelectorAll('video').length;
  out.canvasCount = document.querySelectorAll('canvas').length;
  out.svgFilters = document.querySelectorAll('filter, feTurbulence, animate').length;
  out.navFont = getComputedStyle(document.querySelector('.nav-item')).fontFamily;
  out.headingFont = getComputedStyle(document.querySelector('.section-heading')).fontFamily;
  out.bodyFont = getComputedStyle(document.body).fontFamily;
  out.logoIsImg = !!document.querySelector('.nav-logo img');
  out.toggle = [...document.querySelectorAll('.theme-toggle__half')].map((b) => ({ name: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), tab: b.tabIndex }));
  const firstToggle = document.querySelector('.theme-toggle__half');
  firstToggle?.focus();
  const toggleFocus = firstToggle ? getComputedStyle(firstToggle) : null;
  out.toggleFocus = toggleFocus && { outlineWidth: toggleFocus.outlineWidth, outlineStyle: toggleFocus.outlineStyle, outlineColor: toggleFocus.outlineColor };
  out.frameAnimationsRunning = document.getAnimations().filter((a) => {
    const cls = (a.effect?.target?.className?.baseVal || a.effect?.target?.className || '').toString();
    return cls.includes('cartoon-frame') && a.playState === 'running';
  }).length;
  out.pausedMaterialElements = document.querySelectorAll('.material-motion--paused').length;
  out.images = { total: document.images.length, incomplete: [...document.images].filter((img) => !img.complete || !img.naturalWidth).map((img) => img.src.split('/').pop()).slice(0, 20) };
  const bad = [];
  document.getAnimations().forEach((a) => {
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const nonOk = props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
    if (nonOk.length && a.playState === 'running') bad.push({ name: a.animationName || a.transitionProperty, props: [...new Set(nonOk)], el: (a.effect.target?.className?.baseVal || a.effect.target?.className || a.effect.target?.tagName || '').toString().slice(0, 50) });
  });
  out.nonCompositorAnimations = bad.slice(0, 20);
  } catch (error) {
    out.error = String(error && error.stack || error);
  }
  return out;
})()
