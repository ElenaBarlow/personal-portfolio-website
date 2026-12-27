(() => {
  const wm = document.querySelector('.nav-wordmark');
  const r = wm.getBoundingClientRect();
  const cs = getComputedStyle(wm);
  const items = [...document.querySelectorAll('.nav-item')].map((e) => e.getBoundingClientRect());
  const first = items[0], last = items[items.length - 1];
  const toggle = document.querySelector('.theme-toggle').getBoundingClientRect();
  const ch = document.querySelector('.nav-wordmark .lit__ch');
  const chcs = getComputedStyle(ch);
  return {
    wmWidth: Math.round(r.width), wmFont: cs.fontSize, wmFontFamily: chcs.fontFamily.slice(0, 30),
    gradient: chcs.backgroundImage.slice(0, 40), colorTransparent: chcs.color,
    itemFont: getComputedStyle(document.querySelector('.nav-item')).fontSize,
    wmRight: Math.round(r.right), firstItemLeft: Math.round(first ? first.left : -1),
    lastItemRight: Math.round(last ? last.right : -1), toggleLeft: Math.round(toggle.left),
    scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth,
    srText: document.querySelector('.nav-wordmark .lit-sr')?.textContent
  };
})()
