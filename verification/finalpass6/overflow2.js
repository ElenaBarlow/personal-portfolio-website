(() => {
  const bad = [];
  document.querySelectorAll('body *').forEach((e) => {
    if (e.closest('.ambient-background')) return;
    const r = e.getBoundingClientRect();
    if ((r.width > 561 || r.right > 561) && r.width > 10) {
      const cls = (e.className?.toString?.() || e.tagName).slice(0, 50);
      bad.push(`${e.tagName}.${cls} L${Math.round(r.left)} R${Math.round(r.right)} W${Math.round(r.width)}`);
    }
  });
  return { count: bad.length, items: bad.slice(0, 15) };
})()
