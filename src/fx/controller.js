import { measureRegion } from './geometry';

const HOT_ATTR = 'data-hot';

function isActive(el, theme) {
  if (el.dataset.fxTheme && el.dataset.fxTheme !== theme) return false;
  const reveal = el.closest('.scroll-animation');
  if (reveal && reveal.dataset.fxReady !== 'true') return false;
  if (el.dataset.fxWhen === 'hot' && !el.closest(`[${HOT_ATTR}="true"]`)) return false;
  return true;
}

export function createFxController({ host, videos, theme }) {
  const state = { top: 0, height: 0, docHeight: 0, regions: [], frame: 0, playing: null };
  const cssPx = (name, fallback) => parseFloat(getComputedStyle(host).getPropertyValue(name)) * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 10) || fallback;

  const setPlaying = (playing) => {
    if (state.playing === playing) return;
    state.playing = playing;
    videos.forEach((video) => {
      if (!video) return;
      if (playing) video.play().catch(() => {});
      else video.pause();
    });
  };

  const updatePlayback = () => {
    const sy = window.scrollY;
    const visible = !document.hidden && state.regions.some((r) => r.bottom > sy && r.top < sy + window.innerHeight);
    setPlaying(visible);
  };

  const compute = () => {
    state.frame = 0;
    const vh = window.innerHeight;
    const sy = window.scrollY;
    state.docHeight = document.documentElement.scrollHeight;
    state.top = Math.max(0, Math.floor(sy - vh * 0.3));
    const bottom = Math.min(state.docHeight, sy + vh * 1.3);
    state.height = Math.max(0, bottom - state.top);
    host.style.top = `${state.top}px`;
    host.style.height = `${state.height}px`;

    const bloom = cssPx('--fx-bloom', 5);
    const regions = [];
    document.querySelectorAll('[data-fx]').forEach((el) => {
      if (!isActive(el, theme)) return;
      const rect = el.getBoundingClientRect();
      const top = rect.top + sy;
      if (top > state.top + state.height || rect.bottom + sy < state.top) return;
      const region = measureRegion(el, state.top, bloom);
      if (region) regions.push(region);
    });
    state.regions = regions;

    host.style.clipPath = regions.length ? `path(evenodd, "${regions.map((r) => r.path).join('')}")` : 'inset(100%)';
    updatePlayback();
  };

  const schedule = () => {
    if (!state.frame) state.frame = requestAnimationFrame(compute);
  };

  let scrollFrame = 0;
  const onScroll = () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const nearTop = state.top > 0 && sy < state.top + vh * 0.1;
      const nearBottom = state.top + state.height < state.docHeight && sy + vh > state.top + state.height - vh * 0.1;
      if (nearTop || nearBottom) compute();
      else updatePlayback();
    });
  };

  const setHot = (target, hot) => {
    const trigger = target instanceof Element ? target.closest('[data-hot-target]') : null;
    if (!trigger) return;
    if (hot) trigger.setAttribute(HOT_ATTR, 'true');
    else trigger.removeAttribute(HOT_ATTR);
  };
  const onOver = (event) => setHot(event.target, true);
  const onOut = (event) => {
    const trigger = event.target instanceof Element ? event.target.closest('[data-hot-target]') : null;
    if (trigger && !(event.relatedTarget instanceof Node && trigger.contains(event.relatedTarget))) setHot(trigger, false);
  };
  const onFocusIn = (event) => {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) setHot(event.target, true);
  };

  const mutations = new MutationObserver(schedule);
  mutations.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-fx-ready', HOT_ATTR, 'data-fx'],
  });
  const resizes = new ResizeObserver(schedule);
  resizes.observe(document.body);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', updatePlayback);
  document.addEventListener('transitionend', schedule, true);
  document.addEventListener('animationend', schedule, true);
  document.addEventListener('load', schedule, true);
  document.addEventListener('pointerover', onOver);
  document.addEventListener('pointerout', onOut);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onOut);
  document.fonts?.ready.then(schedule);

  compute();

  return () => {
    cancelAnimationFrame(state.frame);
    cancelAnimationFrame(scrollFrame);
    mutations.disconnect();
    resizes.disconnect();
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', schedule);
    document.removeEventListener('visibilitychange', updatePlayback);
    document.removeEventListener('transitionend', schedule, true);
    document.removeEventListener('animationend', schedule, true);
    document.removeEventListener('load', schedule, true);
    document.removeEventListener('pointerover', onOver);
    document.removeEventListener('pointerout', onOut);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onOut);
    setPlaying(false);
  };
}
