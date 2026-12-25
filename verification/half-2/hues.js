(async () => {
  const props = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'boxShadow', 'textShadow', 'outlineColor', 'fill', 'stroke', 'filter'];
  const hue = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (!d) return [0, 0, mx]; let h; if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h = (h * 60 + 360) % 360; return [h, d / (mx || 1), mx]; };
  const bad = new Map(); let checked = 0; let colors = 0;
  const els = [...document.querySelectorAll('body *')].filter((e) => !e.closest('.skills-row-flex img, img'));
  for (const el of els) for (const pseudo of [null, '::before', '::after']) {
    const cs = getComputedStyle(el, pseudo); checked++;
    for (const p of props) {
      const v = cs[p]; if (!v || v === 'none') continue;
      for (const m of v.matchAll(/rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)(?:[,/ ]+([\d.]+))?\)/g)) {
        const [r, g, b] = [+m[1], +m[2], +m[3]]; const a = m[4] === undefined ? 1 : +m[4];
        if (a < 0.05) continue; colors++;
        const [h, s, v2] = hue(r, g, b);
        if (s > 0.2 && v2 > 0.2 && h >= 255 && h <= 350) { const k = `${m[0]} h=${Math.round(h)} via ${p} on ${(el.className || el.tagName).toString().slice(0, 30)}${pseudo || ''}`; bad.set(k, 1); }
      }
    }
  }
  return { theme: document.documentElement.dataset.theme, elementsChecked: checked, colorsChecked: colors, pinkOrPurple: [...bad.keys()].slice(0, 25) };
})()
