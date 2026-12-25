const fmt = (n) => Math.round(n * 10) / 10;

const arc = ([rx, ry], x, y) => (rx > 0 && ry > 0 ? `A${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(x)} ${fmt(y)}` : `L${fmt(x)} ${fmt(y)}`);

export function roundedRect(x, y, w, h, [tl, tr, br, bl]) {
  return (
    `M${fmt(x + tl[0])} ${fmt(y)}H${fmt(x + w - tr[0])}${arc(tr, x + w, y + tr[1])}` +
    `V${fmt(y + h - br[1])}${arc(br, x + w - br[0], y + h)}` +
    `H${fmt(x + bl[0])}${arc(bl, x, y + h - bl[1])}` +
    `V${fmt(y + tl[1])}${arc(tl, x + tl[0], y)}Z`
  );
}

const grow = (radii, d) => radii.map(([rx, ry]) => [rx > 0 ? Math.max(0, rx + d) : 0, ry > 0 ? Math.max(0, ry + d) : 0]);

function cornerRadii(cs, width, height) {
  const read = (value) => {
    const [h, v = h] = value.split(' ');
    return [
      h.endsWith('%') ? (parseFloat(h) / 100) * width : parseFloat(h) || 0,
      v.endsWith('%') ? (parseFloat(v) / 100) * height : parseFloat(v) || 0,
    ];
  };
  const radii = [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map(read);
  const [tl, tr, br, bl] = radii;
  const f = Math.min(1, width / (tl[0] + tr[0] || Infinity), width / (bl[0] + br[0] || Infinity), height / (tl[1] + bl[1] || Infinity), height / (tr[1] + br[1] || Infinity));
  return f < 1 ? radii.map(([rx, ry]) => [rx * f, ry * f]) : radii;
}

export function measureRegion(el, windowTop, defaultBloom) {
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return null;
  const x = rect.left + window.scrollX;
  const y = rect.top + window.scrollY - windowTop;
  const cs = getComputedStyle(el);
  if (cs.visibility === 'hidden' || cs.display === 'none') return null;

  const radii = cornerRadii(cs, rect.width, rect.height);
  const bt = parseFloat(cs.borderTopWidth) || 0;
  const br = parseFloat(cs.borderRightWidth) || 0;
  const bb = parseFloat(cs.borderBottomWidth) || 0;
  const bl = parseFloat(cs.borderLeftWidth) || 0;
  const [tl, tr, rb, lb] = radii;
  const inner = [
    [Math.max(0, tl[0] - bl), Math.max(0, tl[1] - bt)],
    [Math.max(0, tr[0] - br), Math.max(0, tr[1] - bt)],
    [Math.max(0, rb[0] - br), Math.max(0, rb[1] - bb)],
    [Math.max(0, lb[0] - bl), Math.max(0, lb[1] - bb)],
  ];

  const padding = roundedRect(x + bl, y + bt, rect.width - bl - br, rect.height - bt - bb, inner);
  const bloom = parseFloat(el.dataset.fxBloom ?? defaultBloom);
  const outer = roundedRect(x - bloom, y - bloom, rect.width + bloom * 2, rect.height + bloom * 2, grow(radii, bloom));

  return {
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
    path: el.dataset.fx === 'surface' ? outer : outer + padding,
  };
}
