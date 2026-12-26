const NS = 'http://www.w3.org/2000/svg';
const DURATION = 850;
const EXTEND = 0.26;
const RELEASE = 0.7;

const ease = (t) => 1 - (1 - t) * (1 - t) * (1 - t);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
  if (parent) parent.appendChild(node);
  return node;
}

export function headingFor(id) {
  const section = document.getElementById(id);
  if (!section) return null;
  return section.querySelector(id === 'about' ? '.name-h1' : '.section-heading') || section;
}

// A decorative tether from the nav item to the section heading. It only draws; scrolling stays native.
export function playTether({ from, target, isFire }) {
  if (!target || !from || !from.width) return () => {};

  const svg = el('svg', { 'aria-hidden': 'true', focusable: 'false' });
  svg.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:900;pointer-events:none;overflow:visible;';

  const layers = isFire
    ? [
        ['glow', { stroke: '#ff5a12', 'stroke-width': 20, opacity: 0.2 }],
        ['mid', { stroke: '#ff7a1f', 'stroke-width': 8, opacity: 0.95 }],
        ['rope', { stroke: '#ffe2a0', 'stroke-width': 3, 'stroke-dasharray': '5 4', opacity: 1 }],
      ]
    : [
        ['glow', { stroke: '#004e68', 'stroke-width': 13, opacity: 0.95 }],
        ['mid', { stroke: '#3fb4d2', 'stroke-width': 8, opacity: 1 }],
        ['rope', { stroke: '#effbff', 'stroke-width': 2.4, 'stroke-dasharray': '14 9', opacity: 0.95 }],
      ];
  const paths = layers.map(([, attrs]) => el('path', { fill: 'none', 'stroke-linecap': 'round', ...attrs }, svg));
  const measure = paths[0];

  const beads = Array.from({ length: isFire ? 7 : 6 }, (_, index) => el(
    'circle',
    isFire
      ? { r: 2 + (index % 3) * 0.9, fill: index % 3 === 0 ? '#ffd166' : '#ff7a1f' }
      : { r: 3.4 + (index % 3) * 1.1, fill: '#d9f6ff', stroke: '#007a9c', 'stroke-width': 1.4 },
    svg,
  ));
  const ringStroke = isFire ? '#ffb347' : '#007a9c';
  const ring = el('ellipse', { fill: 'none', stroke: ringStroke, 'stroke-width': 3, opacity: 0 }, svg);
  const ring2 = el('ellipse', { fill: 'none', stroke: isFire ? '#ff7a1f' : '#3fb4d2', 'stroke-width': 2.4, opacity: 0 }, svg);
  const sparks = isFire ? Array.from({ length: 8 }, () => el('circle', { r: 2.2, fill: '#ff9f2e', opacity: 0 }, svg)) : [];

  document.body.appendChild(svg);

  const start = { x: from.left + from.width / 2, y: from.top + from.height * 0.75 };
  let raf = 0;
  let finished = false;
  const t0 = performance.now();
  let landedAt = null;

  const endpoint = () => {
    const rect = target.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x = clamp(rect.left + Math.min(rect.width, vw) / 2, 24, vw - 24);
    const rawY = rect.top + rect.height * 0.5;
    return { x, y: clamp(rawY, 24, vh - 24), clamped: rawY < 24 || rawY > vh - 24 };
  };

  function finish() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(raf);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => window.removeEventListener(type, cancel, true));
    svg.remove();
  }

  let cancelling = false;
  function cancel() {
    if (finished || cancelling) return;
    cancelling = true;
    cancelAnimationFrame(raf);
    svg.style.transition = 'opacity 90ms linear';
    svg.style.opacity = '0';
    setTimeout(finish, 100);
  }

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => window.addEventListener(type, cancel, { capture: true, passive: true }));

  function frame(now) {
    const t = clamp((now - t0) / DURATION, 0, 1);
    const end = endpoint();
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy) || 1;
    const nx = -dy / dist;
    const ny = dx / dist;
    const wobble = Math.sin(t * 38) * (1 - t) * (isFire ? 3.2 : 9);

    let d;
    if (isFire) {
      const sag = 6 + wobble;
      d = `M${start.x} ${start.y}Q${(start.x + end.x) / 2 + nx * sag} ${(start.y + end.y) / 2 + ny * sag} ${end.x} ${end.y}`;
    } else {
      const bend = dist * 0.22 + wobble;
      d = `M${start.x} ${start.y}C${start.x + dx * 0.3 + nx * bend} ${start.y + dy * 0.3 + ny * bend} ${start.x + dx * 0.7 - nx * bend} ${start.y + dy * 0.7 - ny * bend} ${end.x} ${end.y}`;
    }
    paths.forEach((path) => path.setAttribute('d', d));

    const total = measure.getTotalLength();
    let fraction;
    if (t < EXTEND) fraction = ease(t / EXTEND);
    else if (t < RELEASE) fraction = 1;
    else fraction = 1 - ease((t - RELEASE) / (1 - RELEASE));
    const visible = total * fraction;
    paths[0].setAttribute('stroke-dasharray', `${visible} ${total + 20}`);
    paths[1].setAttribute('stroke-dasharray', `${visible} ${total + 20}`);
    const on = isFire ? 5 : 14;
    const off = isFire ? 4 : 9;
    const count = Math.max(0, Math.floor(visible / (on + off)));
    paths[2].setAttribute('stroke-dasharray', count ? `${Array(count).fill(`${on} ${off}`).join(' ')} ${on} ${total * 2}` : `0 ${total * 2}`);
    paths[2].setAttribute('stroke-dashoffset', String(-((t * (isFire ? 40 : 90)) % (on + off))));
    const fade = t > RELEASE ? 1 - ease((t - RELEASE) / (1 - RELEASE)) * 0.4 : 1;
    svg.style.opacity = String(fade);

    beads.forEach((bead, index) => {
      const lane = (index + 1) / (beads.length + 1);
      const travel = isFire ? (t * 1.3 + lane) % 1 : (t * 2 + lane * 0.8) % 1;
      const length = Math.min(visible, total * travel);
      if (visible < 6 || length < 2) { bead.setAttribute('opacity', 0); return; }
      const point = measure.getPointAtLength(length);
      if (isFire) {
        const rise = ((t * 1.3 + lane) % 1) * 26 + (index % 2 ? 4 : 0);
        bead.setAttribute('cx', point.x + Math.sin(index * 5 + t * 12) * 3);
        bead.setAttribute('cy', point.y - rise);
        bead.setAttribute('opacity', String(clamp(1 - rise / 30, 0, 1)));
      } else {
        bead.setAttribute('cx', point.x);
        bead.setAttribute('cy', point.y);
        bead.setAttribute('opacity', String(clamp(visible / 30, 0, 1)));
      }
    });

    if (landedAt === null && t >= EXTEND * 0.8 && !end.clamped) landedAt = t;
    if (landedAt !== null) {
      const land = clamp((t - landedAt) / 0.3, 0, 1);
      if (land < 1) {
        ring.setAttribute('cx', end.x);
        ring.setAttribute('cy', end.y);
        ring.setAttribute('rx', 6 + land * 36);
        ring.setAttribute('ry', (6 + land * 36) * (isFire ? 1 : 0.45));
        ring.setAttribute('opacity', String((1 - land) * 0.95));
      } else {
        ring.setAttribute('opacity', 0);
      }
    }
    const burst = t >= RELEASE ? (t - RELEASE) / (1 - RELEASE) : 0;
    if (burst > 0 && landedAt !== null) {
      ring2.setAttribute('cx', end.x);
      ring2.setAttribute('cy', end.y);
      ring2.setAttribute('rx', 10 + burst * 34);
      ring2.setAttribute('ry', (10 + burst * 34) * (isFire ? 1 : 0.45));
      ring2.setAttribute('opacity', String((1 - burst) * 0.8));
      sparks.forEach((spark, index) => {
        const angle = (index / sparks.length) * Math.PI * 2 + 0.4;
        const radius = 6 + burst * 26 + (index % 3) * 5;
        spark.setAttribute('cx', end.x + Math.cos(angle) * radius);
        spark.setAttribute('cy', end.y + Math.sin(angle) * radius - burst * 10);
        spark.setAttribute('opacity', String((1 - burst) * 0.95));
      });
    }

    if (t >= 1) finish();
    else raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  return cancel;
}
