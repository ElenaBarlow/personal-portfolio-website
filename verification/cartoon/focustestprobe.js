(async () => {
  const el = document.querySelector('.theme-toggle__half');
  el.focus({ focusVisible: true });
  await new Promise((resolve) => setTimeout(resolve, 60));
  const cs = getComputedStyle(el);
  return { active: document.activeElement === el, matches: el.matches(':focus-visible'), outlineWidth: cs.outlineWidth, outlineStyle: cs.outlineStyle, outlineColor: cs.outlineColor };
})()
