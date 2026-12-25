(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const out = { nonCompositor: {}, paused: {} };
  const bad = () => document.getAnimations().flatMap((a) => {
    if (a.playState !== 'running') return [];
    const props = (a.effect?.getKeyframes?.() || []).flatMap((k) => Object.keys(k)).filter((p) => !['offset', 'easing', 'composite', 'computedOffset'].includes(p));
    const nonOk = [...new Set(props.filter((p) => !['opacity', 'transform', 'translate', 'rotate', 'scale'].includes(p)))];
    return nonOk.length ? [`${a.animationName || a.transitionProperty}:${nonOk.join('+')}`] : [];
  });
  for (const sel of ['#about', '#skills', '.certificates-row-flex', '#projects', '#services', '#contact']) {
    const el = document.querySelector(sel);
    scrollTo(0, el.getBoundingClientRect().top + scrollY - 80);
    await sleep(900);
    out.nonCompositor[sel] = bad();
  }
  const v = document.querySelector('.fx-video');
  out.videoPlaying = v ? !v.paused : null;
  if (v) {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    await sleep(200);
    out.pausedWhenHidden = v.paused;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
    await sleep(300);
    out.resumedWhenVisible = !v.paused;
  }
  out.videoCount = document.querySelectorAll('video').length;
  out.canvases = document.querySelectorAll('canvas').length;
  const unnamed = [...document.querySelectorAll('button, a[href], input, textarea, [role=button]')].filter((el) => !(el.getAttribute('aria-label') || el.textContent.trim() || el.getAttribute('placeholder') || el.title));
  out.unnamedControls = unnamed.map((e) => e.outerHTML.slice(0, 80));
  out.hiddenCheckboxes = [...document.querySelectorAll('input[type=checkbox]')].map((e) => e.id);
  return out;
})()
