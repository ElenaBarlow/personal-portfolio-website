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

function radiusComponent(value, width, height) {
  const raw = (value || '0px').trim().split(' ');
  const horizontal = raw[0] || '0px';
  const vertical = raw[1] || horizontal;
  const read = (part, basis) => (part.endsWith('%') ? (parseFloat(part) / 100) * basis : cssSize(part, 0));
  return [read(horizontal, width), read(vertical, height)];
}

function cornerRadiiFromStyle(style, width, height) {
  const radii = [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map((value) => radiusComponent(value, width, height));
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

function useParentSize(ref) {
  const [measure, setMeasure] = useState({ width: 0, height: 0, band: 0, radius: 0, radii: null });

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
      const radii = cornerRadiiFromStyle(style, width, height);
      const radius = radii[0][0];
      const radiiKey = radii.flat().map((value) => Math.round(value * 10) / 10).join(',');
      setMeasure((current) => {
        const currentKey = current.radii?.flat().map((value) => Math.round(value * 10) / 10).join(',');
        return Math.abs(current.width - width) > 0.5 || Math.abs(current.height - height) > 0.5 || current.band !== band || currentKey !== radiiKey
          ? { width, height, band, radius, radii }
          : current;
      });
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

function FrameSvg({ id, type, geometry, width, height, stops, layerKey, outline = false }) {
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
      </g>
      {outline && <path d={geometry.outer} className={`cartoon-frame__outline cartoon-frame__outline--${type}`} />}
    </svg>
  );
}

function FrameLayer({ className, style, ...props }) {
  return (
    <div className={`cartoon-frame__layer ${className}`} style={style}>
      <FrameSvg {...props} />
    </div>
  );
}

function FireHotCore({ id, geometry, width, height }) {
  if (!geometry) return null;
  return (
    <div className="cartoon-frame__hot-core" aria-hidden="true">
      <FrameSvg
        id={`${id}-hot`}
        type="fire"
        layerKey="hover-core"
        geometry={geometry}
        width={width}
        height={height}
        stops={[[0, '#fff3d6'], [0.48, '#ffb347'], [1, '#ff5a12']]}
      />
    </div>
  );
}

function CoreOverlay({ type, geometry, width, height }) {
  if (!geometry?.inner) return null;
  return (
    <div className="cartoon-frame__core-layer" aria-hidden="true">
      <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        <path d={geometry.inner} className={`cartoon-frame__core cartoon-frame__core--${type}`} />
      </svg>
    </div>
  );
}

function FireFlickers({ geometry, width, height }) {
  if (!geometry?.flickers?.length) return null;
  return (
    <div className="cartoon-frame__flickers" aria-hidden="true">
      <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        {geometry.flickers.map((flicker) => (
          <g
            key={flicker.index}
            transform={`translate(${flicker.x} ${flicker.y}) rotate(${flicker.angle}) scale(${flicker.size})`}
          >
            <path
              className="cartoon-frame__tongue-flicker"
              d="M0 -1.18C0.25 -0.82 0.54 -0.48 0.44 -0.08L0.28 0.42C0.12 0.58 -0.12 0.58 -0.28 0.42L-0.44 -0.08C-0.54 -0.48 -0.25 -0.82 0 -1.18Z"
              style={{ animationDelay: `${-flicker.delay}s`, animationDuration: `${flicker.duration}s` }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function WaterHighlightLayer({ geometry, id, width, height, suffix, className = '', shift = null }) {
  const maskId = `${id}-water-highlights-${suffix}-mask`;
  return (
    <div className={`cartoon-frame__highlights ${className}`} aria-hidden="true">
      <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
            <path d={geometry.outer} fill="#fff" />
            {geometry.inner && <path d={geometry.inner} fill="#000" />}
          </mask>
        </defs>
        <g mask={`url(#${maskId})`}>
          <g transform={shift ? `translate(${shift[0]} ${shift[1]})` : undefined}>
            {geometry.highlights.map((d, index) => <path key={index} d={d} />)}
          </g>
        </g>
      </svg>
    </div>
  );
}

function WaterCrests({ geometry, width, height }) {
  if (!geometry?.crests?.length) return null;
  const angles = { top: 0, right: 90, bottom: 180, left: 270 };
  return (
    <div className="cartoon-frame__crests" aria-hidden="true">
      <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        {geometry.crests.map((crest) => (
          <g key={`${crest.edge}-${crest.order}`} transform={`translate(${crest.x} ${crest.y})`}>
            <g
              className="cartoon-frame__crest-bob"
              style={{
                animationDelay: `${(crest.order * 0.1).toFixed(2)}s`,
                animationDuration: `${(2.7 + (crest.order % 4) * 0.18).toFixed(2)}s`,
                '--crest-bob': `${(2 + (crest.order % 3) * 0.8).toFixed(1)}px`,
              }}
            >
              <g transform={`rotate(${angles[crest.edge] ?? 0}) scale(${crest.size})`}>
                <path d="M-1 0.35Q-0.55 -0.45 0 -0.72Q0.55 -0.45 1 0.35Q0.45 0.18 0 0.22Q-0.45 0.18 -1 0.35Z" />
              </g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function WaterRipples({ geometry, width, height }) {
  if (!geometry?.ripples?.length) return null;
  const delays = [0, 0.6, 1.2, 1.8];
  return (
    <div className="cartoon-frame__ripples" aria-hidden="true">
      <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
        {geometry.ripples.slice(0, 4).map((ripple, index) => (
          <ellipse
            key={ripple.index}
            className="cartoon-frame__ripple"
            cx={ripple.cx}
            cy={ripple.cy}
            rx={ripple.rx}
            ry={ripple.ry}
            style={{
              animationDelay: `${delays[index % delays.length]}s`,
              animationDuration: `${(3 + (index % 2) * 0.4).toFixed(1)}s`,
            }}
          />
        ))}
      </svg>
    </div>
  );
}

function WaterDetails({ geometry, id, width, height }) {
  return (
    <>
      <div className="cartoon-frame__droplets" aria-hidden="true">
        <svg className="cartoon-frame__svg" viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
          {geometry.droplets.map((drop) => (
            <path key={drop.index} d={drop.d} className={`cartoon-frame__droplet cartoon-frame__droplet--${drop.index % 3}`} />
          ))}
        </svg>
      </div>

      {geometry.highlights.length > 0 && (
        <>
          <WaterHighlightLayer geometry={geometry} id={id} width={width} height={height} suffix="primary" />
          <WaterHighlightLayer geometry={geometry} id={id} width={width} height={height} suffix="secondary" className="cartoon-frame__highlights--secondary" shift={[18, 4]} />
        </>
      )}
      <WaterRipples geometry={geometry} width={width} height={height} />
      <WaterCrests geometry={geometry} width={width} height={height} />
    </>
  );
}

function ThemeArt({ type, geometries, id, width, height }) {
  if (!geometries.length) return null;
  const isFire = type === 'fire';
  const stops = isFire
    ? [[0, '#ffb347'], [0.52, '#ff7a1f'], [1, '#8f1d08']]
    : [[0, '#d9f6ff'], [0.5, '#3fb4d2'], [1, '#007a9c']];
  const shared = { id, type, width, height };
  const phaseBase = (hashText(id) % 97) / 97;
  const crossfadeDurations = [2.6, 3.4, 4.1];
  const driftDurations = isFire ? [4.6, 5.6, 6.8] : [5.0, 6.0, 7.0];

  return (
    <>
      {geometries.map((geometry, index) => {
        const crossfadePhase = ((phaseBase + index * 0.29) % 1) * crossfadeDurations[index];
        const driftPhase = ((phaseBase + 0.17 + index * 0.31) % 1) * driftDurations[index];
        return (
          <FrameLayer
            key={index}
            className={`cartoon-frame__layer--variant-${index} cartoon-frame__layer--${type}-${index}`}
            layerKey={`variant-${index}`}
            geometry={geometry}
            stops={stops}
            outline={index === 2}
            style={{ animationDelay: `${-crossfadePhase}s, ${-driftPhase}s` }}
            {...shared}
          />
        );
      })}

      {isFire && <FireHotCore id={id} geometry={geometries[2]} width={width} height={height} />}
      {isFire && <FireFlickers geometry={geometries[0]} width={width} height={height} />}
      {!isFire && <WaterDetails geometry={geometries[0]} id={id} width={width} height={height} />}
      <CoreOverlay type={type} geometry={geometries[0]} width={width} height={height} />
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

  const geometries = useMemo(() => {
    if (measure.width <= 8 || measure.height <= 8) return [];
    const baseSeed = frameSeed + (theme === 'water' ? 19 : 0);
    return [0, 1, 2]
      .map((index) => buildFrameGeometry({
        ...measure,
        type: theme,
        seed: baseSeed + index,
        bandOverride: measure.band,
        variant,
      }))
      .filter(Boolean);
  }, [measure, frameSeed, theme, variant]);

  return (
    <span ref={ref} className={`cartoon-frame cartoon-frame--${variant} cartoon-frame--${theme}`} aria-hidden="true">
      {geometries.length > 0 && (
        <span className="cartoon-frame__grow">
          <ThemeArt type={theme} geometries={geometries} id={id} width={measure.width} height={measure.height} />
        </span>
      )}
    </span>
  );
}

export default CartoonFrame;
