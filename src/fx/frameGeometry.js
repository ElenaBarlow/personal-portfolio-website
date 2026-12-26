const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const fmt = (value) => Math.round(value * 10) / 10;

function capsulePath(x, y, width, height) {
  const radius = Math.min(height / 2, width / 2);
  const right = x + width;
  const bottom = y + height;
  return `M${fmt(x + radius)} ${fmt(y)}` +
    `H${fmt(right - radius)}` +
    `A${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(right)} ${fmt(y + radius)}` +
    `V${fmt(bottom - radius)}` +
    `A${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(right - radius)} ${fmt(bottom)}` +
    `H${fmt(x + radius)}` +
    `A${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x)} ${fmt(bottom - radius)}` +
    `V${fmt(y + radius)}` +
    `A${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(x + radius)} ${fmt(y)}Z`;
}

function noise(seed, index) {
  const value = Math.sin(seed * 91.17 + index * 37.31) * 10000;
  return value - Math.floor(value);
}

export function roundedRectPath(x, y, width, height, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (width <= 0 || height <= 0) return '';
  if (r < 0.5) return `M${fmt(x)} ${fmt(y)}H${fmt(x + width)}V${fmt(y + height)}H${fmt(x)}Z`;
  return (
    `M${fmt(x + r)} ${fmt(y)}H${fmt(x + width - r)}` +
    `Q${fmt(x + width)} ${fmt(y)} ${fmt(x + width)} ${fmt(y + r)}` +
    `V${fmt(y + height - r)}Q${fmt(x + width)} ${fmt(y + height)} ${fmt(x + width - r)} ${fmt(y + height)}` +
    `H${fmt(x + r)}Q${fmt(x)} ${fmt(y + height)} ${fmt(x)} ${fmt(y + height - r)}` +
    `V${fmt(y + r)}Q${fmt(x)} ${fmt(y)} ${fmt(x + r)} ${fmt(y)}Z`
  );
}

function contour(length, type, amplitude, seed) {
  const points = [[0, amplitude * 0.08]];
  let position = 0;
  let index = 0;

  while (position < length - 1) {
    const r1 = noise(seed, index * 5 + 1);
    const r2 = noise(seed, index * 5 + 2);
    const r3 = noise(seed, index * 5 + 3);
    const r4 = noise(seed, index * 5 + 4);
    const width = type === 'fire' ? 13 + r1 * 17 : 25 + r1 * 27;
    const end = Math.min(length, position + width);
    const span = Math.max(2, end - position);
    const valley = amplitude * (0.04 + r2 * 0.12);

    if (type === 'fire') {
      const lean = (r3 - 0.5) * span * 0.54;
      const peakAt = clamp(position + span * 0.5 + lean, position + 1.5, end - 1.5);
      const peak = amplitude * (0.58 + r4 * 0.42);
      points.push([peakAt, peak], [end, valley]);
    } else {
      const peak = amplitude * (0.52 + r4 * 0.34);
      const shoulderA = amplitude * (0.28 + r2 * 0.14);
      const shoulderB = amplitude * (0.3 + r3 * 0.16);
      points.push(
        [position + span * 0.2, shoulderA],
        [position + span * 0.48, peak],
        [position + span * 0.75, shoulderB],
        [end, valley]
      );
    }

    position = end;
    index += 1;
  }

  points[points.length - 1] = [length, amplitude * 0.08];
  return points;
}

function mapEdge(points, edge, width, height, base) {
  return points.map(([u, out]) => {
    if (edge === 'top') return [u, base - out];
    if (edge === 'right') return [width - base + out, u];
    if (edge === 'bottom') return [width - u, height - base + out];
    return [base - out, height - u];
  });
}

function polygonPath(points) {
  return `M${points.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join('L')}Z`;
}

function smoothClosedPath(points) {
  if (points.length < 3) return polygonPath(points);
  const parts = [`M${fmt(points[0][0])} ${fmt(points[0][1])}`];
  for (let index = 0; index < points.length; index += 1) {
    const previous = points[(index - 1 + points.length) % points.length];
    const current = points[index];
    const next = points[(index + 1) % points.length];
    const after = points[(index + 2) % points.length];
    const c1x = current[0] + (next[0] - previous[0]) / 6;
    const c1y = current[1] + (next[1] - previous[1]) / 6;
    const c2x = next[0] - (after[0] - current[0]) / 6;
    const c2y = next[1] - (after[1] - current[1]) / 6;
    parts.push(`C${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(next[0])} ${fmt(next[1])}`);
  }
  return `${parts.join('')}Z`;
}

function edgeMapper(edge, width, height, base) {
  return ([u, out]) => {
    if (edge === 'top') return [u, base - out];
    if (edge === 'right') return [width - base + out, u];
    if (edge === 'bottom') return [width - u, height - base + out];
    return [base - out, height - u];
  };
}

function edgeCommands(length, type, amplitude, seed, map, energy = 1) {
  const point = (x, y) => `${fmt(x)} ${fmt(y)}`;
  const mapped = ([x, y]) => point(...map([x, y]));
  const start = [0, amplitude * 0.07];
  const features = [];
  let commands = '';
  let position = 0;
  let index = 0;

  while (position < length - 1) {
    const r1 = noise(seed, index * 6 + 1);
    const r2 = noise(seed, index * 6 + 2);
    const r3 = noise(seed, index * 6 + 3);
    const r4 = noise(seed, index * 6 + 4);
    const r5 = noise(seed, index * 6 + 5);
    const width = type === 'fire' ? (11 + r1 * 29) / energy : 42 + r1 * 38;
    const end = Math.min(length, position + width);
    const span = Math.max(2, end - position);
    const valley = amplitude * (0.03 + r2 * 0.13);

    if (type === 'fire') {
      const lean = (r3 - 0.5) * span * 0.72;
      const peakAt = clamp(position + span * (0.42 + r5 * 0.2) + lean, position + 1.5, end - 1.5);
      const peak = amplitude * (0.48 + r4 * 0.52);
      const firstControl = [position + span * (0.12 + r5 * 0.12), valley * 0.7];
      const secondControl = [peakAt + span * (0.13 + r2 * 0.12), peak * (0.72 + r3 * 0.14)];
      commands += `Q${mapped(firstControl)} ${mapped([peakAt, peak])}Q${mapped(secondControl)} ${mapped([end, valley])}`;
      features.push({ position: peakAt, valley, peak, span, index });
    } else {
      const peak = amplitude * (0.5 + r4 * 0.38);
      const shoulderA = amplitude * (0.24 + r2 * 0.15);
      const shoulderB = amplitude * (0.25 + r3 * 0.15);
      commands +=
        `Q${mapped([position + span * 0.16, valley])} ${mapped([position + span * 0.3, shoulderA])}` +
        `Q${mapped([position + span * 0.39, peak])} ${mapped([position + span * 0.52, peak])}` +
        `Q${mapped([position + span * 0.66, peak * 0.94])} ${mapped([position + span * 0.77, shoulderB])}` +
        `Q${mapped([position + span * 0.9, valley])} ${mapped([end, valley])}`;
      features.push({ position: position + span * 0.52, valley, peak, span, index });
    }

    position = end;
    index += 1;
  }

  return { start, commands, end: [length, amplitude * 0.07], features };
}

function finishFlickers(candidates, seed, count = 6) {
  return candidates
    .sort((a, b) => b.strength - a.strength)
    .slice(0, count)
    .map((feature, index) => ({
      ...feature,
      delay: 1.4 + noise(seed, index + 91) * 1,
      duration: 1.4 + noise(seed, index + 121) * 1,
      index,
    }));
}

function edgeFlickerTransform(edge) {
  if (edge === 'top') return { angle: 0, inward: [0, 1] };
  if (edge === 'right') return { angle: 90, inward: [-1, 0] };
  if (edge === 'bottom') return { angle: 180, inward: [0, -1] };
  return { angle: 270, inward: [1, 0] };
}

function normalizeRadii(radii, width, height, base) {
  const fallback = [[0, 0], [0, 0], [0, 0], [0, 0]];
  const source = Array.isArray(radii) && radii.length === 4 ? radii : fallback;
  const effective = source.map(([rx, ry]) => [
    Math.max(rx || 0, base),
    Math.max(ry || 0, base),
  ]);
  const [tl, tr, br, bl] = effective;
  const scale = Math.min(
    1,
    width / Math.max(1, tl[0] + tr[0]),
    width / Math.max(1, bl[0] + br[0]),
    height / Math.max(1, tl[1] + bl[1]),
    height / Math.max(1, tr[1] + br[1])
  );
  return effective.map(([rx, ry]) => [rx * scale, ry * scale]);
}

function segmentMapper(edge, width, height, base, radii) {
  const [tl, tr, br, bl] = radii;
  if (edge === 'top') {
    const startX = tl[0];
    return ([u, out]) => [startX + u, base - out];
  }
  if (edge === 'right') {
    const startY = tr[1];
    return ([u, out]) => [width - base + out, startY + u];
  }
  if (edge === 'bottom') {
    const startX = width - br[0];
    return ([u, out]) => [startX - u, height - base + out];
  }
  const startY = height - bl[1];
  return ([u, out]) => [base - out, startY - u];
}

function cornerControl(corner, width, height, base) {
  if (corner === 'tr') return [width - base, base];
  if (corner === 'br') return [width - base, height - base];
  if (corner === 'bl') return [base, height - base];
  return [base, base];
}

function cornerCommand(corner, width, height, base, start) {
  const control = cornerControl(corner, width, height, base);
  return `Q${fmt(control[0])} ${fmt(control[1])} ${fmt(start[0])} ${fmt(start[1])}`;
}

function irregularRectDetails(width, height, type, amplitude, seed, energy = 1, hostRadii = null, baseOverride = 0) {
  const requestedBase = baseOverride || amplitude + 12;
  const base = Math.min(requestedBase, Math.max(5, Math.min(width, height) * 0.4));
  const radii = normalizeRadii(hostRadii, width, height, base);
  const [tl, tr, br, bl] = radii;
  const edges = [
    { edge: 'top', length: Math.max(2, width - tl[0] - tr[0]), seed, corner: 'tl' },
    { edge: 'right', length: Math.max(2, height - tr[1] - br[1]), seed: seed + 3, corner: 'tr' },
    { edge: 'bottom', length: Math.max(2, width - br[0] - bl[0]), seed: seed + 7, corner: 'br' },
    { edge: 'left', length: Math.max(2, height - bl[1] - tl[1]), seed: seed + 11, corner: 'bl' },
  ];
  const flickerCandidates = [];
  const crestCandidates = [];
  let path = '';
  let firstStart = null;

  edges.forEach((spec, edgeIndex) => {
    const mapper = segmentMapper(spec.edge, width, height, base, radii);
    const part = edgeCommands(spec.length, type, amplitude, spec.seed, mapper, energy);
    const start = mapper(part.start);
    if (edgeIndex === 0) {
      path = `M${fmt(start[0])} ${fmt(start[1])}`;
      firstStart = start;
    } else {
      path += cornerCommand(spec.corner, width, height, base, start);
    }
    path += part.commands;

    part.features.forEach((feature) => {
      const peakPoint = mapper([feature.position, feature.peak]);
      const valleyPoint = mapper([feature.position, feature.valley]);
      if (type === 'fire') {
        const { angle, inward } = edgeFlickerTransform(spec.edge);
        const strength = Math.max(3, feature.peak - feature.valley);
        const minimumSize = clamp(amplitude * 0.48, 2, 5);
        const maximumSize = Math.max(minimumSize, clamp(amplitude * 1.25, 5, 13));
        const size = clamp(strength * 0.52 + feature.span * 0.05, minimumSize, maximumSize);
        flickerCandidates.push({
          x: (peakPoint[0] + valleyPoint[0]) / 2 + inward[0] * size * 0.56,
          y: (peakPoint[1] + valleyPoint[1]) / 2 + inward[1] * size * 0.56,
          angle,
          size,
          strength,
        });
      } else {
        crestCandidates.push({
          x: peakPoint[0],
          y: peakPoint[1],
          edge: spec.edge,
          strength: feature.peak,
          order: crestCandidates.length,
          size: clamp(feature.span * 0.24, clamp(amplitude * 0.5, 2, 5), Math.max(5, clamp(amplitude * 1.28, 5, 11))),
        });
      }
    });
  });

  if (firstStart) path += cornerCommand('tl', width, height, base, firstStart);

  return {
    path: `${path}Z`,
    flickers: type === 'fire' ? finishFlickers(flickerCandidates, seed) : [],
    crests: type === 'water' ? crestCandidates : [],
    bleed: base,
  };
}

function irregularRectPath(width, height, type, amplitude, seed, energy = 1) {
  return irregularRectDetails(width, height, type, amplitude, seed, energy).path;
}

function fitInnerRadii(hostRadii, width, height, inset) {
  const fallback = [[0, 0], [0, 0], [0, 0], [0, 0]];
  const source = Array.isArray(hostRadii) && hostRadii.length === 4 ? hostRadii : fallback;
  const radii = source.map(([rx, ry]) => [
    rx > 0 ? Math.max(2, rx - inset) : 0,
    ry > 0 ? Math.max(2, ry - inset) : 0,
  ]);
  const [tl, tr, br, bl] = radii;
  const scale = Math.min(
    1,
    width / Math.max(1, tl[0] + tr[0]),
    width / Math.max(1, bl[0] + br[0]),
    height / Math.max(1, tl[1] + bl[1]),
    height / Math.max(1, tr[1] + br[1])
  );
  return radii.map(([rx, ry]) => [rx * scale, ry * scale]);
}

function inwardSegmentMapper(edge, x, y, width, height, radii) {
  const [tl, tr, br, bl] = radii;
  if (edge === 'top') {
    const startX = x + tl[0];
    return ([u, out]) => [startX + u, y + out];
  }
  if (edge === 'right') {
    const startY = y + tr[1];
    return ([u, out]) => [x + width - out, startY + u];
  }
  if (edge === 'bottom') {
    const startX = x + width - br[0];
    return ([u, out]) => [startX - u, y + height - out];
  }
  const startY = y + height - bl[1];
  return ([u, out]) => [x + out, startY - u];
}

function inwardCornerControl(corner, x, y, width, height) {
  if (corner === 'tr') return [x + width, y];
  if (corner === 'br') return [x + width, y + height];
  if (corner === 'bl') return [x, y + height];
  return [x, y];
}

function inwardCornerCommand(corner, x, y, width, height, start) {
  const control = inwardCornerControl(corner, x, y, width, height);
  return `Q${fmt(control[0])} ${fmt(control[1])} ${fmt(start[0])} ${fmt(start[1])}`;
}

function irregularInnerRectPath(width, height, inset, type, amplitude, seed, hostRadii = null) {
  const x = inset;
  const y = inset;
  const innerWidth = Math.max(4, width - inset * 2);
  const innerHeight = Math.max(4, height - inset * 2);
  const radii = fitInnerRadii(hostRadii, innerWidth, innerHeight, inset);
  const [tl, tr, br, bl] = radii;
  const edges = [
    { edge: 'top', length: Math.max(2, innerWidth - tl[0] - tr[0]), seed: seed + 31, corner: 'tl' },
    { edge: 'right', length: Math.max(2, innerHeight - tr[1] - br[1]), seed: seed + 37, corner: 'tr' },
    { edge: 'bottom', length: Math.max(2, innerWidth - br[0] - bl[0]), seed: seed + 41, corner: 'br' },
    { edge: 'left', length: Math.max(2, innerHeight - bl[1] - tl[1]), seed: seed + 43, corner: 'bl' },
  ];
  let path = '';
  let firstStart = null;

  edges.forEach((spec, edgeIndex) => {
    const mapper = inwardSegmentMapper(spec.edge, x, y, innerWidth, innerHeight, radii);
    const part = edgeCommands(spec.length, type, amplitude, spec.seed, mapper, 1);
    const start = mapper(part.start);
    if (edgeIndex === 0) {
      path = `M${fmt(start[0])} ${fmt(start[1])}`;
      firstStart = start;
    } else {
      path += inwardCornerCommand(spec.corner, x, y, innerWidth, innerHeight, start);
    }
    path += part.commands;
  });

  if (firstStart) path += inwardCornerCommand('tl', x, y, innerWidth, innerHeight, firstStart);
  return `${path}Z`;
}

function dividerFlickers(width, height, amplitude, seed) {
  const base = amplitude + 2;
  const candidates = [];
  const collect = (points, edge, edgeSeed) => {
    for (let index = 1; index < points.length - 1; index += 1) {
      const [u, out] = points[index];
      if (out <= points[index - 1][1] || out < points[index + 1][1]) continue;
      const strength = Math.max(3, out - Math.min(points[index - 1][1], points[index + 1][1]));
      const size = clamp(strength * 0.58, 5, 12);
      candidates.push({
        x: edge === 'top' ? u : width - u,
        y: edge === 'top' ? base - out + size * 0.28 : height - base + out - size * 0.28,
        angle: edge === 'top' ? 0 : 180,
        size,
        strength: strength + noise(edgeSeed, index) * 0.01,
      });
    }
  };
  collect(contour(width, 'fire', amplitude, seed), 'top', seed);
  collect(contour(width, 'fire', amplitude, seed + 9), 'bottom', seed + 9);
  return finishFlickers(candidates, seed);
}

function orbFlickers(width, height, amplitude, seed) {
  const cx = width / 2;
  const cy = height / 2;
  const reserve = Math.min(amplitude + 12, Math.min(width, height) * 0.32);
  const rx = width / 2 - reserve;
  const ry = height / 2 - reserve;
  const candidates = [];
  for (let index = 0; index < 9; index += 1) {
    const angle = (index / 9) * Math.PI * 2 + noise(seed, index + 160) * 0.28;
    const outward = amplitude * (0.48 + noise(seed, index + 170) * 0.32);
    const size = clamp(outward * 0.58, 5, 12);
    candidates.push({
      x: cx + Math.cos(angle) * (rx + outward * 0.58),
      y: cy + Math.sin(angle) * (ry + outward * 0.58),
      angle: (angle * 180) / Math.PI + 90,
      size,
      strength: outward,
    });
  }
  return finishFlickers(candidates, seed);
}

function dropletPath(cx, cy, radius) {
  return (
    `M${fmt(cx)} ${fmt(cy - radius * 1.55)}` +
    `C${fmt(cx + radius * 0.9)} ${fmt(cy - radius * 0.55)} ${fmt(cx + radius)} ${fmt(cy + radius * 0.15)} ${fmt(cx + radius)} ${fmt(cy + radius * 0.55)}` +
    `C${fmt(cx + radius)} ${fmt(cy + radius * 1.25)} ${fmt(cx + radius * 0.55)} ${fmt(cy + radius * 1.65)} ${fmt(cx)} ${fmt(cy + radius * 1.65)}` +
    `C${fmt(cx - radius * 0.55)} ${fmt(cy + radius * 1.65)} ${fmt(cx - radius)} ${fmt(cy + radius * 1.25)} ${fmt(cx - radius)} ${fmt(cy + radius * 0.55)}` +
    `C${fmt(cx - radius)} ${fmt(cy + radius * 0.15)} ${fmt(cx - radius * 0.9)} ${fmt(cy - radius * 0.55)} ${fmt(cx)} ${fmt(cy - radius * 1.55)}Z`
  );
}

function waterDroplets(width, height, band, seed) {
  const positions = [0.24, 0.52, 0.78];
  return positions.map((fraction, index) => {
    const r = 1.8 + noise(seed, index + 30) * 0.8;
    return {
      d: dropletPath(width * fraction, Math.max(r * 1.8, band * 0.18), r),
      index,
    };
  });
}

function waterRipples(width, height, band, variant = 'frame') {
  if (variant === 'divider') {
    return [0.24, 0.5, 0.76].map((fraction, index) => ({
      cx: width * fraction,
      cy: height * 0.52,
      rx: height * 0.25,
      ry: height * 0.085,
      index,
    }));
  }
  if (variant === 'orb') {
    const cx = width / 2;
    const cy = height / 2;
    return [0.12, 0.38, 0.64, 0.88].map((fraction, index) => {
      const angle = fraction * Math.PI * 2;
      return {
        cx: cx + Math.cos(angle) * (width / 2 - band * 0.52),
        cy: cy + Math.sin(angle) * (height / 2 - band * 0.52),
        rx: band * 0.28,
        ry: band * 0.11,
        index,
      };
    });
  }
  const inset = band + 6;
  return [
    { cx: width * 0.52, cy: inset + 1.5, rx: band * 0.42, ry: band * 0.13, index: 0 },
    { cx: width - inset - 1.5, cy: height * 0.5, rx: band * 0.13, ry: band * 0.42, index: 1 },
    { cx: width * 0.46, cy: height - inset - 1.5, rx: band * 0.42, ry: band * 0.13, index: 2 },
    { cx: inset + 1.5, cy: height * 0.54, rx: band * 0.13, ry: band * 0.42, index: 3 },
  ];
}

function waterHighlights(width, height, band) {
  const yTop = band * 0.58;
  const yBottom = height - band * 0.58;
  const xLeft = band * 0.58;
  const xRight = width - band * 0.58;
  const topA = width * 0.16;
  const topB = width * 0.58;
  const bottomA = width * 0.28;
  const bottomB = width * 0.68;
  return [
    `M${fmt(topA)} ${fmt(yTop)}q${fmt(width * 0.06)} ${fmt(-band * 0.15)} ${fmt(width * 0.13)} 0`,
    `M${fmt(topB)} ${fmt(yTop + band * 0.05)}q${fmt(width * 0.05)} ${fmt(-band * 0.14)} ${fmt(width * 0.11)} 0`,
    `M${fmt(bottomA)} ${fmt(yBottom)}q${fmt(width * 0.06)} ${fmt(band * 0.13)} ${fmt(width * 0.13)} 0`,
    `M${fmt(bottomB)} ${fmt(yBottom - band * 0.04)}q${fmt(width * 0.05)} ${fmt(band * 0.12)} ${fmt(width * 0.11)} 0`,
    `M${fmt(xLeft)} ${fmt(height * 0.25)}q${fmt(-band * 0.12)} ${fmt(height * 0.05)} 0 ${fmt(height * 0.12)}`,
    `M${fmt(xRight)} ${fmt(height * 0.58)}q${fmt(band * 0.12)} ${fmt(height * 0.05)} 0 ${fmt(height * 0.12)}`,
  ];
}

function ellipsePath(cx, cy, rx, ry) {
  return `M${fmt(cx + rx)} ${fmt(cy)}A${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}A${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}Z`;
}

function irregularEllipsePath(width, height, type, amplitude, seed, energy = 1) {
  const cx = width / 2;
  const cy = height / 2;
  const reserve = Math.min(amplitude + 12, Math.min(width, height) * 0.32);
  const baseRx = width / 2 - reserve;
  const baseRy = height / 2 - reserve;
  const points = [];
  const tau = Math.PI * 2;
  let angle = 0;
  let index = 0;

  const polar = (a, amount) => [
    cx + Math.cos(a) * (baseRx + amount),
    cy + Math.sin(a) * (baseRy + amount),
  ];
  const point = ([x, y]) => `${fmt(x)} ${fmt(y)}`;

  if (type === 'fire') {
    let path = '';
    while (angle < tau - 0.001) {
      const r1 = noise(seed, index * 5 + 1);
      const r2 = noise(seed, index * 5 + 2);
      const r3 = noise(seed, index * 5 + 3);
      const r4 = noise(seed, index * 5 + 4);
      const span = Math.min(tau - angle, (0.13 + r1 * 0.08) / energy);
      const end = angle + span;
      const valley = amplitude * (0.03 + r2 * 0.1);
      const peak = amplitude * (0.68 + r3 * 0.32);
      const peakAngle = angle + span * (0.58 + r4 * 0.28);
      const startPoint = polar(angle, valley);
      const endPoint = polar(end, valley);
      const firstControl = polar(angle + span * 0.18, peak * 0.22);
      const secondControl = polar(peakAngle + span * 0.12, peak * 0.72);

      if (!path) path = `M${point(startPoint)}`;
      else path += `L${point(startPoint)}`;
      path += `Q${point(firstControl)} ${point(polar(peakAngle, peak))}Q${point(secondControl)} ${point(endPoint)}`;
      angle = end;
      index += 1;
    }
    return `${path}Z`;
  }

  while (angle < tau - 0.001) {
    const r1 = noise(seed, index * 5 + 1);
    const r2 = noise(seed, index * 5 + 2);
    const r3 = noise(seed, index * 5 + 3);
    const r4 = noise(seed, index * 5 + 4);
    const span = Math.min(tau - angle, 0.24 + r1 * 0.17);
    const end = angle + span;
    const valley = amplitude * (0.04 + r2 * 0.12);
    const peak = amplitude * (0.46 + r3 * 0.4);
    const shoulderA = amplitude * (0.2 + r2 * 0.13);
    const shoulderB = amplitude * (0.22 + r4 * 0.13);
    points.push(
      polar(angle, valley),
      polar(angle + span * 0.23, shoulderA),
      polar(angle + span * 0.5, peak),
      polar(angle + span * 0.76, shoulderB),
      polar(end, valley)
    );
    angle = end;
    index += 1;
  }

  return smoothClosedPath(points);
}

function orbWaterDetails(width, height, band, seed) {
  const cx = width / 2;
  const cy = height / 2;
  const droplets = [0.12, 0.48, 0.82].map((fraction, index) => {
    const angle = fraction * Math.PI * 2;
    const r = 2.4 + noise(seed, index + 70) * 1.5;
    return {
      d: dropletPath(cx + Math.cos(angle) * (width / 2 - band * 0.35), cy + Math.sin(angle) * (height / 2 - band * 0.35), r),
      index,
    };
  });
  const highlights = [
    `M${fmt(cx - width * 0.22)} ${fmt(cy - height * 0.34)}q${fmt(width * 0.08)} ${fmt(-band * 0.16)} ${fmt(width * 0.17)} 0`,
    `M${fmt(cx + width * 0.08)} ${fmt(cy + height * 0.35)}q${fmt(width * 0.07)} ${fmt(band * 0.13)} ${fmt(width * 0.15)} 0`,
  ];
  return { droplets, highlights };
}

export function buildFrameGeometry({ width, height, type, seed = 1, bandOverride = 0, radius = 0, radii = null, variant = 'frame', energy = 1 }) {
  if (!width || !height || width < 8 || height < 8) return null;

  const minDimension = Math.min(width, height);
  const minimumBand = Math.min(20, Math.max(8, minDimension * 0.08));
  const maximumBand = 40;

  if (variant === 'orb') {
    const band = clamp(bandOverride || minDimension * 0.085, minimumBand, maximumBand);
    const amplitude = band * (type === 'fire' ? 0.68 * energy : 0.44);
    const details = type === 'water' ? orbWaterDetails(width, height, band, seed) : { droplets: [], highlights: [] };
    return {
      band,
      outer: irregularEllipsePath(width, height, type, amplitude, seed, energy),
      inner: ellipsePath(width / 2, height / 2, Math.max(4, width / 2 - band), Math.max(4, height / 2 - band)),
      highlights: details.highlights,
      droplets: details.droplets,
      flickers: type === 'fire' ? orbFlickers(width, height, amplitude, seed) : [],
      ripples: type === 'water' ? waterRipples(width, height, band, 'orb') : [],
    };
  }

  if (variant === 'pill') {
    const band = clamp(bandOverride || minDimension * 0.125, minimumBand, maximumBand);
    const inset = band + 4;
    const outerInset = 1;
    return {
      band,
      outer: capsulePath(outerInset, outerInset, width - outerInset * 2, height - outerInset * 2),
      inner: capsulePath(inset, inset, Math.max(4, width - inset * 2), Math.max(4, height - inset * 2)),
      highlights: type === 'water' ? [
        `M${fmt(width * 0.2)} ${fmt(band * 0.62)}q${fmt(width * 0.08)} ${fmt(-band * 0.14)} ${fmt(width * 0.16)} 0`,
        `M${fmt(width * 0.58)} ${fmt(height - band * 0.6)}q${fmt(width * 0.07)} ${fmt(band * 0.13)} ${fmt(width * 0.14)} 0`,
      ] : [],
      droplets: [],
      flickers: [],
      crests: [],
      ripples: [],
    };
  }

  if (variant === 'divider') {
    const amplitude = clamp(height * (type === 'fire' ? 0.34 : 0.28), 4, 6);
    const base = Math.min(amplitude + 8, height * 0.42);
    const top = contour(width, type, amplitude, seed).map(([u, out]) => [u, base - out]);
    const bottom = contour(width, type, amplitude, seed + 9).map(([u, out]) => [width - u, height - base + out]);
    const points = [...top, ...bottom.slice(1)];
    return {
      band: height,
      outer: type === 'water' ? smoothClosedPath(points) : polygonPath(points),
      inner: '',
      highlights: type === 'water' ? [
        `M${fmt(width * 0.18)} ${fmt(height * 0.52)}q${fmt(width * 0.06)} ${fmt(-height * 0.16)} ${fmt(width * 0.13)} 0`,
        `M${fmt(width * 0.58)} ${fmt(height * 0.56)}q${fmt(width * 0.06)} ${fmt(-height * 0.15)} ${fmt(width * 0.13)} 0`,
      ] : [],
      droplets: type === 'water' ? waterDroplets(width, height, height, seed).slice(0, 4) : [],
      flickers: type === 'fire' ? dividerFlickers(width, height, amplitude, seed) : [],
      ripples: type === 'water' ? waterRipples(width, height, height, 'divider') : [],
    };
  }

  const naturalBand = clamp(minDimension * 0.1, minimumBand, maximumBand);
  const band = clamp(bandOverride || naturalBand, minimumBand, maximumBand);
  const amplitude = band * (type === 'fire' ? 0.52 * energy : 0.43);
  const panelOverlap = 4;
  const innerInset = band + panelOverlap;
  const innerWidth = Math.max(4, width - innerInset * 2);
  const innerHeight = Math.max(4, height - innerInset * 2);
  const innerAmplitude = clamp(band * (type === 'fire' ? 0.18 : 0.15), 3, 7);

  const smallBase = band < 20 ? innerInset * (type === 'fire' ? 0.93 : 0.86) : 0;
  const rect = irregularRectDetails(width, height, type, amplitude, seed, energy, radii, smallBase);

  return {
    band,
    outer: rect.path,
    inner: irregularInnerRectPath(width, height, innerInset, type, innerAmplitude, seed, radii),
    highlights: type === 'water' ? waterHighlights(width, height, band) : [],
    droplets: type === 'water' ? waterDroplets(width, height, band, seed) : [],
    flickers: rect.flickers,
    crests: rect.crests,
    ripples: type === 'water' ? waterRipples(width, height, band, 'frame') : [],
    bleed: rect.bleed,
  };
}
