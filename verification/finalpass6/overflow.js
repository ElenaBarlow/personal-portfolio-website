(() => {
  const vw = document.documentElement.clientWidth;
  const bad = [];
  document.querySelectorAll('body *').forEach((e) => {
    const r = e.getBoundingClientRect();
    if (r.right > vw + 1 || r.left < -1) {
      const cls = (e.className?.toString?.() || e.tagName).slice(0, 60);
      bad.push(`${e.tagName}.${cls} L${Math.round(r.left)} R${Math.round(r.right)} W${Math.round(r.width)}`);
    }
  });
  return { vw, count: bad.length, worst: bad.slice(0, 12) };
})()
