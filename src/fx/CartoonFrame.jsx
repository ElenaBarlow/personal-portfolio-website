import React, { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { buildFrameGeometry } from './frameGeometry';

let themeObserver;
const themeListeners = new Set();

function subscribeTheme(callback) {
  themeListeners.add(callback);
  if (!themeObserver) {
    themeObserver = new MutationObserver(() => themeListeners.forEach((listener) => listener()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
  return () => {
    themeListeners.delete(callback);
    if (!themeListeners.size) {
      themeObserver.disconnect();
      themeObserver = undefined;
    }
  };
}

function readTheme() {
  return document.documentElement.dataset.theme === 'water' ? 'water' : 'fire';
}

function useTheme() {
  return useSyncExternalStore(subscribeTheme, readTheme, () => 'fire');
}

function hashText(text) {
  return [...text].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 997, 7);
}

function cssSize(value, fallback) {
  const raw = value.trim();
  if (!raw) return fallback;
  const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  if (raw.endsWith('rem')) return parseFloat(raw) * rootSize;
  if (raw.endsWith('px')) return parseFloat(raw);
  const numeric = parseFloat(raw);
  return Number.isFinite(numeric) ? numeric : fallback;
}

function radiusFromStyle(style, width, height) {
  const first = style.borderTopLeftRadius.split(' ')[0] || '0px';
  if (first.endsWith('%')) return (parseFloat(first) / 100) * Math.min(width, height);
  return cssSize(first, 0);
}

function useParentSize(ref) {
  const [measure, setMeasure] = useState({ width: 0, height: 0, band: 0, radius: 0 });

  useEffect(() => {
    const frame = ref.current;
    const parent = frame?.parentElement;
    if (!frame || !parent) return undefined;

    const update = () => {
      const rect = parent.getBoundingClientRect();
      const style = getComputedStyle(parent);
      const width = Math.round(rect.width * 10) / 10;
      const height = Math.round(rect.height * 10) / 10;
      const band = cssSize(style.getPropertyValue('--frame-band'), 0);
      const radius = radiusFromStyle(style, width, height);
      setMeasure((current) => (
        Math.abs(current.width - width) > 0.5 || Math.abs(current.height - height) > 0.5 || current.band !== band || current.radius !== radius
          ? { width, height, band, radius }
          : current
      ));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [ref]);

  return measure;
}

function Gradient({ id, width, height, stops }) {
  return (
    <radialGradient
      id={id}
      gradientUnits="userSpaceOnUse"
      cx={width / 2}
      cy={height / 2}
      r={Math.max(width, height) * 0.64}
    >
      {stops.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />)}
    </radialGradient>
  );
}

function FrameSvg({ id, type, geometry, width, height, stops, layerKey, children, outline = false }) {
  const maskId = `${id}-${type}-${layerKey}-mask`;
  const gradientId = `${id}-${type}-${layerKey}-gradient`;

  return (
    <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <defs>
        <Gradient id={gradientId} width={width} height={height} stops={stops} />
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
          <path d={geometry.outer} fill="#fff" />
          {geometry.inner && <path d={geometry.inner} fill="#000" />}
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <rect width={width} height={height} fill={`url(#${gradientId})`} />
        {children}
      </g>
      {outline && <path d={geometry.outer} className={`cartoon-frame__outline cartoon-frame__outline--${type}`} />}
    </svg>
  );
}

function FrameLayer({ className, ...props }) {
  return (
    <div className={`cartoon-frame__layer ${className}`}>
      <FrameSvg {...props} />
    </div>
  );
}

function ThemeArt({ type, geometry, hoverGeometry, id, width, height }) {
  if (!geometry) return null;
  const isFire = type === 'fire';
  const backStops = isFire
    ? [[0, '#ff7a1f'], [0.56, '#b3260d'], [1, '#5a1408']]
    : [[0, '#3fb4d2'], [0.58, '#007a9c'], [1, '#004e68']];
  const frontStops = isFire
    ? [[0, '#ffb347'], [0.52, '#ff7a1f'], [1, '#8f1d08']]
    : [[0, '#d9f6ff'], [0.5, '#3fb4d2'], [1, '#007a9c']];
  const hoverStops = [[0, '#fff3d6'], [0.48, '#ffb347'], [1, '#c3260c']];
  const shared = { id, type, width, height };

  return (
    <>
      <FrameLayer className={`cartoon-frame__layer--${type}-back`} layerKey="back" geometry={geometry} stops={backStops} {...shared} />

      {isFire && hoverGeometry && (
        <FrameLayer className="cartoon-frame__layer--fire-hover" layerKey="hover" geometry={hoverGeometry} stops={hoverStops} {...shared} />
      )}

      {!isFire && (
        <div className="cartoon-frame__droplets" aria-hidden="true">
          <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
            {geometry.droplets.map((drop) => (
              <path key={drop.index} d={drop.d} className={`cartoon-frame__droplet cartoon-frame__droplet--${drop.index % 3}`} />
            ))}
          </svg>
        </div>
      )}

      <FrameLayer className={`cartoon-frame__layer--${type}-front`} layerKey="front" geometry={geometry} stops={frontStops} outline {...shared}>
        {geometry.inner && <path d={geometry.inner} className={`cartoon-frame__core cartoon-frame__core--${type}`} />}
      </FrameLayer>

      {!isFire && geometry.highlights.length > 0 && (
        <div className="cartoon-frame__highlights" aria-hidden="true">
          <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
            <defs>
              <mask id={`${id}-water-highlights-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
                <path d={geometry.outer} fill="#fff" />
                {geometry.inner && <path d={geometry.inner} fill="#000" />}
              </mask>
            </defs>
            <g mask={`url(#${id}-water-highlights-mask)`}>
              {geometry.highlights.map((d, index) => <path key={index} d={d} />)}
            </g>
          </svg>
        </div>
      )}
    </>
  );
}

function CartoonFrame({ variant = 'frame', seed = 0 }) {
  const reactId = useId().replace(/:/g, '');
  const id = `cf${reactId}`;
  const ref = useRef(null);
  const measure = useParentSize(ref);
  const frameSeed = hashText(id) + seed;
  const theme = useTheme();

  const geometry = useMemo(() => buildFrameGeometry({ ...measure, type: theme, seed: frameSeed + (theme === 'water' ? 19 : 0), bandOverride: measure.band, variant }), [measure, frameSeed, theme, variant]);
  const hoverGeometry = useMemo(() => (
    theme === 'fire'
      ? buildFrameGeometry({ ...measure, type: theme, seed: frameSeed + 43, bandOverride: measure.band, variant, energy: 1.32 })
      : null
  ), [measure, frameSeed, theme, variant]);

  return (
    <span ref={ref} className={`cartoon-frame cartoon-frame--${variant} cartoon-frame--${theme}`} aria-hidden="true">
      {measure.width > 8 && measure.height > 8 && (
        <span className="cartoon-frame__grow">
          <ThemeArt type={theme} geometry={geometry} hoverGeometry={hoverGeometry} id={id} width={measure.width} height={measure.height} />
        </span>
      )}
    </span>
  );
}

export default CartoonFrame;
