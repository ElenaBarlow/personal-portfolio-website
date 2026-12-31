(async () => {
  const out = {};
  const before = document.documentElement.dataset.theme;
  out.before = before;
  // click the opposite theme half
  const target = before === 'water' ? '.theme-toggle__half--fire' : '.theme-toggle__half--water';
  document.querySelector(target)?.click();
  await new Promise(r => setTimeout(r, 600));
  out.after1 = document.documentElement.dataset.theme;
  out.flipped = out.after1 !== before;
  out.stored = localStorage.getItem('isFireTheme');
  // flip back
  document.querySelector(before === 'water' ? '.theme-toggle__half--water' : '.theme-toggle__half--fire')?.click();
  await new Promise(r => setTimeout(r, 600));
  out.restored = document.documentElement.dataset.theme === before;
  // check theme-variant markup actually switches (ambient background class)
  out.ambientClass = document.querySelector('.ambient-background')?.className?.slice(0, 60);
  return out;
})()
