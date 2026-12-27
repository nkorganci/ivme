// Matematik sahnelerinin ortak parçaları. Sahne = durumu (s) çizen saf bileşen: ({ s, set }) => JSX.
// Yazılar ekranda hep aynı boyutta kalır (--u ölçeği); renkler yalnız tema değişkenleridir.
import { useEffect, useId, useRef, useState } from 'react';
import { svgPoint } from '../motion/svgKit.js';
import { MathText } from '../../learn/math.jsx';
import { clamp } from '../kit/num.js';
import { say } from './make.js';

export { MathText, say };
export { useClock } from '../physics/labkit.jsx';

export const TONE = {
  blue: 'var(--pen-blue)', red: 'var(--pen-red)', green: 'var(--pen-green)', black: 'var(--pen-black)', navy: 'var(--navy)',
  warn: 'var(--warn)', ok: 'var(--ok)', bad: 'var(--bad)', ink: 'var(--ink)', line: 'var(--line)', tint: 'var(--tint)', surface: 'var(--surface)',
  cyan: 'var(--chart-cyan)', purple: 'var(--chart-purple)', magenta: 'var(--chart-magenta)', olive: 'var(--chart-olive)', slate: 'var(--chart-slate)',
};
export const tone = (name) => TONE[name] ?? name;
/** Rengin açık tonu (dolgu). */
export const soft = (name, percent = 18) => `color-mix(in srgb, ${tone(name)} ${percent}%, var(--surface))`;

const still = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

/** Hedefe yumuşak geçen sayı ya da sayı dizisi. */
export function useAnim(target, ms = 500) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  current.current = value;
  const key = JSON.stringify(target);
  useEffect(() => {
    const goal = JSON.parse(key);
    const from = current.current;
    if (still() || JSON.stringify(from) === key || Array.isArray(from) !== Array.isArray(goal) || (Array.isArray(goal) && goal.length !== from.length)) { setValue(goal); return undefined; }
    const start = performance.now();
    let frame;
    const mix = (a, b, t) => a + (b - a) * t;
    const tick = (now) => {
      const t = ease(clamp((now - start) / ms, 0, 1));
      setValue(Array.isArray(goal) ? goal.map((g, i) => mix(from[i], g, t)) : mix(from, goal, t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);
  return value;
}

/** Durumun smooth alanlarını from → to arasında canlandırır; diğerleri hemen değişir. Durdurma işlevi döndürür. */
export function glide(from, to, smooth = [], onFrame, ms = 900) {
  const keys = smooth.filter((k) => typeof from[k] === 'number' && typeof to[k] === 'number' && from[k] !== to[k]);
  if (!keys.length || still()) { onFrame(to); return () => {}; }
  const start = performance.now();
  let frame;
  const tick = (now) => {
    const p = clamp((now - start) / ms, 0, 1);
    const t = ease(p);
    onFrame(p < 1 ? { ...to, ...Object.fromEntries(keys.map((k) => [k, from[k] + (to[k] - from[k]) * t])) } : to);
    if (p < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

/** Ölçeklenen çizim alanı. */
export function Stage({ w = 560, h = 300, label, children }) {
  const ref = useRef(null);
  const [unit, setUnit] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => setUnit(clamp(w / Math.max(1, entry.contentRect.width), 0.6, 1.75)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [w]);
  return <svg ref={ref} className="mx-svg" viewBox={`0 0 ${w} ${h}`} style={{ '--u': unit }} role="group" aria-label={label}>{children}</svg>;
}

/** Sahne yazısı; size ekran pikselidir. */
export function T({ x, y, dy, children, size = 15, anchor = 'middle', color = 'ink', bold = false, halo = false, opacity, className = '' }) {
  return <text x={x} y={y} dy={dy} textAnchor={anchor} opacity={opacity} className={`mx-t${bold ? ' bold' : ''}${halo ? ' halo' : ''} ${className}`}
    style={{ fontSize: `calc(${size}px * var(--u))`, fill: tone(color) }}>{children}</text>;
}

/** CSS geçişiyle kayan grup: kimliği (key) aynı kalan parça yeni yerine süzülür. */
export function Move({ x, y, scale = 1, rotate = 0, opacity = 1, ms = 600, children }) {
  return <g className="mx-move" style={{ transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`, opacity, transitionDuration: `${ms}ms` }}>{children}</g>;
}

/** Nokta. Çizgilerle birlikte anında yer değiştirir; tek başına yer değiştiren noktalar ms verip süzülür. */
export function Dot({ x, y, r = 11, color = 'blue', hollow = false, opacity = 1, ms = 0, children }) {
  return <Move x={x} y={y} opacity={opacity} ms={ms}><circle r={r} fill={hollow ? 'var(--surface)' : tone(color)} stroke={tone(color)} strokeWidth="2.5" />{children}</Move>;
}

/** Etiketli kutu/karo. */
export function Tile({ x, y, w, h, color = 'blue', label, size = 14, strong = false, rx = 5, opacity = 1, dashed = false, ink }) {
  return <g opacity={opacity}>
    <rect x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={rx} fill={strong ? tone(color) : soft(color)} stroke={tone(color)} strokeWidth="1.8" strokeDasharray={dashed ? '5 4' : undefined} />
    {label !== undefined && label !== '' && <T x={x + w / 2} y={y + h / 2} size={size} bold color={ink ?? (strong ? 'surface' : color)} className="mid">{label}</T>}
  </g>;
}

/** Başlıklı sayı kutusu: üstte küçük ad, altında değer. */
export function Card({ x, y, w, h = 60, title, value, color = 'blue', strong = false, size = 16, dashed = false }) {
  const ink = strong ? 'surface' : color;
  return <g><Tile x={x} y={y} w={w} h={h} rx={11} color={color} strong={strong} dashed={dashed} />
    <T x={x + w / 2} y={y + 15} dy=".35em" size={12} color={ink}>{title}</T><T x={x + w / 2} y={y + 17 + (h - 15) / 2} dy=".35em" size={size} bold color={ink}>{value}</T></g>;
}

export function Line({ from, to, color = 'ink', width = 2, dashed = false, opacity }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={tone(color)} strokeWidth={width} strokeDasharray={dashed ? '6 5' : undefined} strokeLinecap="round" opacity={opacity} />;
}

/** Ok; from → to. */
export function Arrow({ from: [x1, y1], to: [x2, y2], color = 'navy', width = 2.6, head = 9, both = false }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 2) return null;
  const ux = (x2 - x1) / len; const uy = (y2 - y1) / len;
  const tip = (x, y, sx, sy) => `M${x - sx * head - sy * head * 0.55},${y - sy * head + sx * head * 0.55}L${x},${y}L${x - sx * head + sy * head * 0.55},${y - sy * head - sx * head * 0.55}`;
  return <path d={`M${x1},${y1}L${x2},${y2}${tip(x2, y2, ux, uy)}${both ? tip(x1, y1, -ux, -uy) : ''}`} fill="none" stroke={tone(color)} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

/** İki nokta arasındaki sıçrama yayı (sayı doğrusu). up: yayın yüksekliği. */
export function Hop({ from, to, y, up = 34, color = 'blue', label, size = 14, width = 2.4 }) {
  const mid = (from + to) / 2;
  const dir = Math.sign(to - from) || 1;
  return <g>
    <path d={`M${from},${y}Q${mid},${y - up * 2} ${to},${y}`} fill="none" stroke={tone(color)} strokeWidth={width} strokeLinecap="round" />
    <path d={`M${to - dir * 9},${y - 9}L${to},${y}L${to + dir * 2},${y - 12}`} fill="none" stroke={tone(color)} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    {label !== undefined && <T x={mid} y={y - up - 7} size={size} color={color} bold halo>{label}</T>}
  </g>;
}

/** Merkezden r uzakta, x ekseninden saatin tersine deg derece dönülmüş nokta. */
export const polar = (r, deg, [cx, cy]) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
/** Noktalardan geçen çizginin yolu. */
export const trace = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')}`;
/** a derecesinden b derecesine açı dilimi. */
export const wedge = (r, a, b, c) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 4)); return `${trace([c, ...Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n, c))])}Z`; };

/** Süslü ayraç: yatay uzunluk etiketi. */
export function Span({ from, to, y, label, color = 'ink', size = 14, below = false }) {
  const d = below ? 7 : -7;
  return <g><path d={`M${from},${y}v${d}H${to}v${-d}`} fill="none" stroke={tone(color)} strokeWidth="1.8" />
    {label !== undefined && <T x={(from + to) / 2} y={y + (below ? 11 : -13)} dy={below ? '.85em' : undefined} size={size} color={color} bold halo>{label}</T>}</g>;
}

/** Sayı doğrusu: map(v) → x. */
export function scaleOf(min, max, x0, x1) {
  const map = (v) => x0 + ((v - min) * (x1 - x0)) / (max - min);
  map.invert = (x) => min + ((x - x0) * (max - min)) / (x1 - x0);
  return map;
}
export function Axis({ map, min, max, y, step = 1, labels = true, format = say, size = 13, every = 1, color = 'ink' }) {
  const marks = [];
  for (let i = 0; min + i * step <= max + 1e-9; i += 1) marks.push(Number((min + i * step).toFixed(6)));
  return <g>
    <Arrow from={[map(min) - 14, y]} to={[map(max) + 16, y]} color={color} width={2} head={7} both />
    {marks.map((v, i) => <g key={v}><line x1={map(v)} x2={map(v)} y1={y - 6} y2={y + 6} stroke={tone(color)} strokeWidth="1.6" />
      {labels && i % every === 0 && <T x={map(v)} y={y + 23} size={size}>{format(v)}</T>}</g>)}
  </g>;
}

/** Sayı doğrusunda çözüm şeridi. runs: [alt, üst, alt kapalı, üst kapalı]; dolu uç dahil, boş uç hariç. */
export function Strip({ map, min, max, y, runs, color = 'warn', width = 10, r = 9 }) {
  const ends = runs.flatMap(([a, b, l, h]) => [[a, l], [b, h]]).filter(([v]) => v > min && v < max);
  return <g><Line from={[map(min), y]} to={[map(max), y]} color="line" width={3} />
    {runs.map(([a, b], i) => Math.max(a, min) < Math.min(b, max) && <Line key={i} from={[map(Math.max(a, min)), y]} to={[map(Math.min(b, max)), y]} color={color} width={width} />)}
    {ends.map(([v, full], i) => <Dot key={i} x={map(v)} y={y} r={r} color={color} hollow={!full} />)}</g>;
}
/** Aynı şeridin Plot için x ekseni üstündeki karşılığı. */
export const onAxis = (runs, [lo, hi], color = 'warn') => [...runs.filter(([a, b]) => a !== b).map(([a, b]) => ({ type: 'segment', from: [Math.max(a, lo), 0], to: [Math.min(b, hi), 0], color, width: 8 })),
  ...runs.flatMap(([a, b, l, h]) => [[a, l], [b, h]]).filter(([v]) => Number.isFinite(v)).map(([v, full]) => ({ type: 'point', x: v, y: 0, color, r: 7, hollow: !full }))];

/** Sürüklenebilir tutamaç: fare, dokunma ve ok tuşları. onMove([x, y]) sahne koordinatı alır. */
export function Handle({ x, y, onMove, onStep, label, now, min, max, text, color = 'navy', r = 11, children }) {
  const active = useRef(false);
  const stop = () => { active.current = false; };
  return <g className="mx-handle" tabIndex={0} role="slider" aria-label={label} aria-valuenow={now} aria-valuemin={min} aria-valuemax={max} aria-valuetext={text ?? (now === undefined ? undefined : say(now))}
    onPointerDown={(e) => { active.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); }}
    onPointerMove={(e) => { if (active.current) { const p = svgPoint(e.currentTarget.ownerSVGElement, e); onMove([p.x, p.y]); } }}
    onPointerUp={stop} onPointerCancel={stop}
    onKeyDown={(e) => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d && onStep) { e.preventDefault(); onStep(d[0] + d[1], d); } }}>
    <circle cx={x} cy={y} r={r + 13} fill="transparent" />
    <circle className="mx-ring" cx={x} cy={y} r={r + 4} fill={soft(color, 26)} />
    <circle cx={x} cy={y} r={r} fill={tone(color)} stroke="var(--surface)" strokeWidth="2.5" />
    {children}
  </g>;
}

// ---------- Sahne altındaki denetimler ----------
/** Ekran okuyucu için formül işaretsiz etiket. */
const spoken = (label) => (typeof label === 'string' ? label.replace(/\$/g, '') : undefined);
export const Tools = ({ children }) => <div className="mx-tools">{children}</div>;

/** − değer + */
export function Stepper({ label, value, onChange, min = 0, max = 10, step = 1, format = say, color }) {
  const go = (d) => onChange(clamp(Number((value + d * step).toFixed(6)), min, max));
  return <div className="mx-stepper" style={color ? { '--tone': tone(color) } : undefined} role="group" aria-label={spoken(label)}>
    <span className="mx-stepper-label"><MathText text={label} /></span>
    <button type="button" onClick={() => go(-1)} disabled={value <= min} aria-label={`${spoken(label)} azalt`}>−</button>
    <output><MathText text={String(format(value))} /></output>
    <button type="button" onClick={() => go(1)} disabled={value >= max} aria-label={`${spoken(label)} artır`}>+</button>
  </div>;
}

export function Range({ label, value, onChange, min, max, step = 1, format = say, color }) {
  const id = useId();
  const fill = `${(100 * (clamp(value, min, max) - min)) / (max - min || 1)}%`;
  return <div className="mx-range" style={{ '--fill': fill, ...(color ? { '--tone': tone(color) } : {}) }}>
    <label htmlFor={id}><MathText text={label} /><output><MathText text={String(format(value))} /></output></label>
    <input id={id} type="range" min={min} max={max} step={step} value={clamp(value, min, max)} onChange={(e) => onChange(Number(e.target.value))} />
  </div>;
}

export function Pills({ label, options, value, onChange }) {
  return <div className="mx-pills" role="group" aria-label={spoken(label)}>{label && <span className="mx-pills-label"><MathText text={label} /></span>}
    {options.map((o) => { const [v, text] = Array.isArray(o) ? o : [o, say(o)]; return <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}><MathText text={text} /></button>; })}</div>;
}

export function Switch({ label, checked, onChange }) {
  return <label className={`mx-switch${checked ? ' on' : ''}`}><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><MathText text={label} /></label>;
}

export function Act({ children, onClick, disabled, main = false }) {
  return <button type="button" className={`btn ${main ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={onClick} disabled={disabled}>{children}</button>;
}

/** Sahnenin canlı cümlesi: ne görüldüğünü sayılarla söyler. */
export function Live({ children, color }) {
  return <p className="mx-live" style={color ? { '--tone': tone(color) } : undefined} aria-live="polite">{typeof children === 'string' ? <MathText text={children} /> : children}</p>;
}
