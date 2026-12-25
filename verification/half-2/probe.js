(async () => {
  const out = {};
  out.theme = document.documentElement.dataset.theme;
  out.overflowX = document.documentElement.scrollWidth - innerWidth;
  const host = document.querySelector('.fx-host');
  out.videos = [...document.querySelectorAll('.fx-video')].map((v) => ({ cls: v.className, paused: v.paused, rate: v.playbackRate, ready: v.readyState, src: v.currentSrc.split('/').pop(), t: +v.currentTime.toFixed(2) }));
  out.videoCount = document.querySelectorAll('video').length;
  out.canvasCount = document.querySelectorAll('canvas').length;
  out.hostBlend = host && getComputedStyle(host).mixBlendMode;
  out.coreClipLen = (document.querySelector('.fx-clip--core').style.clipPath || '').length;
  out.fxEls = document.querySelectorAll('[data-fx]').length;
  out.svgFilters = document.querySelectorAll('filter, feTurbulence, animate').length;
  out.navFont = getComputedStyle(document.querySelector('.nav-item')).fontFamily;
  out.logoIsImg = !!document.querySelector('.nav-logo img');
  out.toggle = [...document.querySelectorAll('.theme-toggle__half')].map((b) => ({ name: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), tab: b.tabIndex }));
  // animations running that touch non-compositor properties
  const bad = [];
  document.getAnimations().forEach((a) => {
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const nonOk = props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p));
    if (nonOk.length && a.playState === 'running') bad.push({ name: a.animationName || a.transitionProperty, props: [...new Set(nonOk)], el: (a.effect.target?.className || a.effect.target?.tagName || '').toString().slice(0, 40) });
  });
  out.nonCompositorAnimations = bad.slice(0, 20);
  return out;
})()
