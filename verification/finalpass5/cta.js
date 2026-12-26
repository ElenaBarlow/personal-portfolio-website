(async () => {
  const c = document.querySelector('.about-cta'); c.focus();
  const r = c.getBoundingClientRect(); const cs = getComputedStyle(c);
  const a = document.querySelector('.about-cta__arrow').getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), arrow: [Math.round(a.width), Math.round(a.height)], tag: c.tagName, ariaHaspopup: c.getAttribute('aria-haspopup'), outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, label: c.textContent.trim(), fontSize: cs.fontSize, color: cs.color, borderBottom: cs.borderBottomWidth + ' ' + cs.borderBottomColor, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth };
})()
