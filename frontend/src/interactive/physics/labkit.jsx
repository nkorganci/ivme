// Fizik stüdyoları için ortak parçalar: zaman saati, oynatma çubuğu, çubuk grafik ve sahne çizim yardımcıları.
// Sahneler kit/Plot öğeleriyle (veri koordinatı) çizilir; renkler yalnız tema değişkenleridir.
import { useEffect, useRef, useState } from 'react';
import { Toggle } from '../kit/controls.jsx';
import { COLORS } from '../kit/Plot.jsx';
import { fmt } from '../kit/num.js';

export { fmt };
export const G = 10;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const rad = (d) => (d * Math.PI) / 180;
/** Sınav açıları: 37°/53° için 0,6–0,8; 30°, 45°, 60° tam değer. */
export function sinCos(angle) {
  const a = ((angle % 360) + 360) % 360;
  const table = { 0: [0, 1], 30: [0.5, Math.sqrt(3) / 2], 37: [0.6, 0.8], 45: [Math.SQRT1_2, Math.SQRT1_2], 53: [0.8, 0.6], 60: [Math.sqrt(3) / 2, 0.5], 90: [1, 0], 120: [Math.sqrt(3) / 2, -0.5], 127: [0.8, -0.6], 143: [0.6, -0.8], 150: [0.5, -Math.sqrt(3) / 2], 180: [0, -1], 270: [-1, 0] };
  if (table[a]) return { sin: table[a][0], cos: table[a][1] };
  return { sin: Math.sin(rad(a)), cos: Math.cos(rad(a)) };
}
/** Değer + birim, ondalık virgüllü. */
export const u = (v, unit = '', d = 2) => `${fmt(v, d)}${unit ? ` ${unit}` : ''}`;

/** Oynatılabilir zaman: [t, setT, playing, setPlaying]. reset listesi değişince t = 0. */
export function useClock(T, reset = [], speed = 1, loop = false) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(0);
  ref.current = t;
  useEffect(() => { setT(0); setPlaying(false); }, reset); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!playing) return undefined;
    let last = performance.now(); let frame;
    const tick = (now) => {
      let next = ref.current + ((now - last) / 1000) * speed;
      last = now;
      if (next >= T) { if (loop) next %= T; else { setT(T); setPlaying(false); return; } }
      setT(next);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, T, speed, loop]);
  return [Math.min(t, T), setT, playing, setPlaying];
}

/** Oynat / durdur + zaman çubuğu + isteğe bağlı katman düğmeleri. */
export function PlayBar({ clock, T, unit = 's', label = '▶ Başlat', children }) {
  const [t, setT, playing, setPlaying] = clock;
  const done = t >= T - 1e-9;
  return <div className="kit-row">
    <button type="button" className="btn btn-primary btn-sm ml-play" onClick={() => { if (done) setT(0); setPlaying((v) => !v); }}>
      {playing ? '⏸ Durdur' : done ? '↻ Yeniden' : label}</button>
    <label className="ml-time"><span>t = <strong>{fmt(t, 2)}</strong> {unit}</span>
      <input type="range" min="0" max={T} step={T / 400 || 0.01} value={t} onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} aria-label="Zaman" /></label>
    {children}
  </div>;
}

export function Layers({ items }) {
  return <div className="ml-layers">{items.map(([label, checked, onChange]) => <Toggle key={label} label={label} checked={checked} onChange={onChange} />)}</div>;
}

/** Yatay çubuk grafik: [etiket, değer, renk]. Negatif değerler sola uzar. */
export function Bars({ title, items, unit = '', max, digits = 1 }) {
  const top = max ?? Math.max(1e-9, ...items.map(([, v]) => Math.abs(v)));
  const anyNeg = items.some(([, v]) => v < -1e-9);
  return <section className="kit-panel ph-bars" aria-label={title}>
    {title && <h4>{title}</h4>}
    {items.map(([label, value, color]) => {
      const w = Math.min(1, Math.abs(value) / top) * (anyNeg ? 50 : 100);
      const left = anyNeg ? (value < 0 ? 50 - w : 50) : 0;
      return <div key={label} className="ph-bar"><span>{label}</span>
        <span className="ph-bar-track">{anyNeg && <i className="ph-bar-fill" style={{ left: '50%', width: 1, background: 'var(--ink)' }} />}
          <i className="ph-bar-fill" style={{ left: `${left}%`, width: `${w}%`, background: COLORS[color ?? 'navy'] ?? color }} /></span>
        <span className="ph-bar-value">{fmt(value, digits)}{unit ? ` ${unit}` : ''}</span></div>;
    })}
  </section>;
}

/** Yay çizgisi: from → to arasında n sarım, genlik a (veri birimi). */
export function springPoints([x0, y0], [x1, y1], n = 10, a = 0.25) {
  const dx = x1 - x0; const dy = y1 - y0; const L = Math.hypot(dx, dy) || 1e-9;
  const ux = dx / L; const uy = dy / L; const px = -uy; const py = ux;
  const pts = [[x0, y0]];
  const lead = 0.08;
  pts.push([x0 + dx * lead, y0 + dy * lead]);
  const m = n * 2;
  for (let i = 1; i < m; i += 1) {
    const f = lead + ((1 - 2 * lead) * i) / m;
    const s = i % 2 ? a : -a;
    pts.push([x0 + dx * f + px * s, y0 + dy * f + py * s]);
  }
  pts.push([x0 + dx * (1 - lead), y0 + dy * (1 - lead)], [x1, y1]);
  return pts;
}

/** Blok (dikdörtgen) + ortadaki etiket. Döndürülmüş blok için angle (derece) ve alt-orta tabanı (bx, by) verilir. */
export function block({ x, y, w, h, label, color = 'blue', angle = 0, fillOpacity = 0.22 }) {
  if (!angle) return [
    { type: 'rect', x, y, w, h, color, opacity: fillOpacity, stroke: color },
    { type: 'poly', points: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], closed: true, color, width: 2 },
    ...(label ? [{ type: 'text', x: x + w / 2, y: y + h / 2, text: label, anchor: 'middle', dy: 5, color: 'ink' }] : []),
  ];
  const { sin, cos } = sinCos(angle);
  const c = ([px, py]) => [x + px * cos - py * sin, y + px * sin + py * cos];
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(c);
  const mid = c([0, h / 2]);
  return [
    { type: 'poly', points: pts, closed: true, color, width: 2, fill: color, fillOpacity },
    ...(label ? [{ type: 'text', x: mid[0], y: mid[1], text: label, anchor: 'middle', dy: 5, color: 'ink' }] : []),
  ];
}

/** Kuvvet oku: başlangıç, yön (birim değil) ve ölçek; etiket ucun yanında. */
export function force(from, [fx, fy], scale, color, label, minLen = 0) {
  const len = Math.hypot(fx, fy) * scale;
  if (len < 1e-6) return [];
  const k = len < minLen ? minLen / len : 1;
  const to = [from[0] + fx * scale * k, from[1] + fy * scale * k];
  return [
    { type: 'arrow', from, to, color, width: 2.6 },
    ...(label ? [{ type: 'text', x: to[0], y: to[1], text: label, color, dx: fx >= 0 ? 6 : -6, dy: fy > 0 ? -6 : 14, anchor: fx >= 0 ? 'start' : 'end' }] : []),
  ];
}

/** Zemin çizgisi ve taralı yüzey. */
export function ground(x0, x1, y = 0, color = 'black') {
  const hatch = [];
  for (let x = x0; x < x1; x += (x1 - x0) / 40) hatch.push({ type: 'segment', from: [x, y], to: [x - (x1 - x0) / 80, y - (x1 - x0) / 80], color: 'line', width: 1.2 });
  return [{ type: 'segment', from: [x0, y], to: [x1, y], color, width: 2.4 }, ...hatch];
}

/** Daire (dolu); Plot 'circle' öğesi kısaltması. */
export const disc = (cx, cy, r, color = 'blue', label, fillOpacity = 0.25) => [
  { type: 'circle', cx, cy, r, color, fill: color, fillOpacity },
  ...(label ? [{ type: 'text', x: cx, y: cy, text: label, anchor: 'middle', dy: 5, color: 'ink' }] : []),
];

/** Sabit dizi üretimi: n+1 nokta [x, f(x)]. */
export const sample = (f, a, b, n = 160) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });

/** Sınav sorusu kısaltması: ModuleUnit soru biçimi. */
export const q = (o) => ({ exam: 'AYT', ...o });

/** Dönme oku: merkez, yarıçap, başlangıç ve bitiş açısı (derece, saat yönünün tersi +). */
export function arcArrow(cx, cy, r, from, to, color = 'warn', label) {
  const pts = sample((a) => a, from, to, 30).map(([a]) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))]);
  const end = pts.at(-1); const prev = pts.at(-3) ?? pts[0];
  return [
    { type: 'poly', points: pts, color, width: 2.4 },
    { type: 'arrow', from: prev, to: end, color, width: 2.4, head: 9 },
    ...(label ? [{ type: 'text', x: cx + (r + 0.25) * Math.cos(rad((from + to) / 2)), y: cy + (r + 0.25) * Math.sin(rad((from + to) / 2)), text: label, color, anchor: 'middle' }] : []),
  ];
}
/** Nokta (cx, cy) çevresinde açı kadar döndürme. */
export const rotate = ([x, y], [cx, cy], deg) => { const c = Math.cos(rad(deg)); const s = Math.sin(rad(deg)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
/** n·p = c doğrusunu [x0, x1] × [y0, y1] dikdörtgenine kırpar; parça yoksa null. */
export function clipLine([nx, ny], c, [x0, x1, y0, y1]) {
  const pts = [];
  const add = (x, y) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9 && !pts.some(([a, b]) => Math.abs(a - x) < 1e-7 && Math.abs(b - y) < 1e-7)) pts.push([x, y]); };
  if (Math.abs(ny) > 1e-12) { add(x0, (c - nx * x0) / ny); add(x1, (c - nx * x1) / ny); }
  if (Math.abs(nx) > 1e-12) { add((c - ny * y0) / nx, y0); add((c - ny * y1) / nx, y1); }
  return pts.length >= 2 ? [pts[0], pts[1]] : null;
}
/** Görünür ışık dalga boyunu (nm) yaklaşık [r, g, b] (0–1) bileşenlerine çevirir. */
export function waveRGB(nm) {
  let r = 0; let g = 0; let b = 0;
  if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else { r = 1; }
  const f = nm < 420 ? 0.4 + (0.6 * (nm - 380)) / 40 : nm > 700 ? 0.4 + (0.6 * (780 - nm)) / 80 : 1;
  return [r * f, g * f, b * f].map((v) => Math.max(0, Math.min(1, v)));
}
export const rgbCss = ([r, g, b]) => `rgb(${[r, g, b].map((v) => Math.round(255 * Math.max(0, Math.min(1, v)) ** 0.8)).join(', ')})`;
/** Görünür ışık dalga boyunu (nm) yaklaşık renge çevirir. */
export const waveColor = (nm) => rgbCss(waveRGB(nm));
/** Üs gösterimi: 3·10⁸ biçimi. */
export const sup = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export const sci = (x, digits = 2) => { if (!x) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); const m = x / 10 ** e; return e === 0 ? fmt(x, digits) : `${fmt(m, digits)}·10${sup(e)}`; };
