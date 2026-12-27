import { Act, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { about, equals, gcd, lcm, mark, range, say, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));

const Cup = ({ x, y, color }) => <path d={`M${x},${y}h20l-3,30h-14z`} fill={soft(color, 62)} stroke={tone(color)} strokeWidth="1.8" strokeLinejoin="round" />;
/** k paket, her pakette a limon ve b su. */
function Karisim({ s, set }) {
  const { a, b, k } = s;
  return <>
    <Stage h={300} label={`${k} paket: ${a * k} limon, ${b * k} su`}>
      <T x={280} y={32} size={17} bold><tspan fill={tone('warn')}>limon {a * k}</tspan> · <tspan fill={tone('blue')}>su {b * k}</tspan> · toplam {(a + b) * k}</T>
      {range(0, k - 1).map((i) => { const x = 16 + (i % 3) * 178; const y = 62 + Math.floor(i / 3) * 112; return <g key={i}><rect x={x} y={y} width="168" height="92" rx="10" fill={soft('slate', 8)} stroke={tone('line')} strokeWidth="2" />
        {range(0, a - 1).map((j) => <Cup key={`a${j}`} x={x + 12 + j * 26} y={y + 12} color="warn" />)}{range(0, b - 1).map((j) => <Cup key={`b${j}`} x={x + 12 + j * 26} y={y + 50} color="blue" />)}</g>; })}
    </Stage>
    <Range label="Paket sayısı $k$" color="green" value={k} min={1} max={6} onChange={(v) => set({ k: v })} />
    <Tools><Stepper label="Pakette limon" color="warn" value={a} min={1} max={5} onChange={(v) => set({ a: v })} /><Stepper label="Pakette su" color="blue" value={b} min={1} max={5} onChange={(v) => set({ b: v })} /></Tools>
    <Live color="green">{`$\\dfrac{${a * k}}{${b * k}} = \\dfrac{${a / gcd(a, b)}}{${b / gcd(a, b)}}$: tat hep aynı. Limon $${a}k$, su $${b}k$, toplam $${a + b}k$; $k = ${k}$.`}</Live>
  </>;
}

/** y = mx + n: x ve 2x'teki çubuklar. */
function Dogru({ s, set }) {
  const { m, n, x } = s; const f = (t) => m * t + n; const [p, q] = [f(x), f(2 * x)]; const ok = n === 0;
  const items = [{ type: 'fn', f, domain: [0, 9], color: ok ? 'green' : 'navy', width: 3 }, { type: 'rect', x: x - 0.22, y: 0, w: 0.44, h: p, color: 'blue', opacity: 0.55 }, { type: 'rect', x: 2 * x - 0.22, y: 0, w: 0.44, h: q, color: 'warn', opacity: 0.55 },
    { type: 'point', x: 0, y: n, r: 6, color: ok ? 'green' : 'red', label: ok ? '' : `açılış ${n}`, dx: 8, dy: -24 }, { type: 'point', x, y: p, r: 6, color: 'blue', label: say(p), dx: -8, dy: -12, anchor: 'end' }, { type: 'point', x: 2 * x, y: q, r: 6, color: 'warn', label: say(q), dx: -8, dy: -12, anchor: 'end' }];
  return <>
    <Plot x={[0, 9]} y={[0, 42]} height={320} items={items} xTickStep={1} yTickStep={6} ariaLabel="Ücret grafiği" />
    <Tools><Stepper label="Açılış" color="red" value={n} min={0} max={6} onChange={(v) => set({ n: v })} /><Stepper label="1 km" value={m} min={1} max={4} onChange={(v) => set({ m: v })} /><Stepper label="$x$" color="blue" value={x} min={1} max={4} onChange={(v) => set({ x: v })} /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{`Yol $${x} \\to ${2 * x}$: ücret $${p} \\to ${q}$, ${ok ? 'tam 2 kat' : `${about(q / p)} kat`}. $\\dfrac{y}{x}$: $\\dfrac{${p}}{${x}} ${equals(p / x)}$ ve $\\dfrac{${q}}{${2 * x}} ${equals(q / (2 * x))}$${ok ? '. Sabit: doğru orantı.' : '. Değişiyor: orantı değil.'}`}</Live>
  </>;
}

/** n dişli çark çizimi; ilk diş 0° yönünde. */
function gearPath(n, r) {
  const pts = []; const step = (2 * Math.PI) / n;
  for (let i = 0; i < n; i += 1) for (const [k, d] of [[-0.3, -8], [-0.17, 8], [0.17, 8], [0.3, -8]]) { const a = (i + k) * step; pts.push(`${((r + d) * Math.cos(a)).toFixed(2)},${((r + d) * Math.sin(a)).toFixed(2)}`); }
  return `M${pts.join('L')}Z`;
}
/** Diş · tur iki çarkta eşittir. */
function Cark({ s, set, go }) {
  const { p, q, turn } = s; const c = 6.4; const R = p * c; const r = q * c; const cy = 128; const left = 280 - (R + r); const X = left + R; const Y = X + R + r; const small = (p * turn) / q;
  const gear = (x, n, rad, deg, color) => <g transform={`translate(${x},${cy}) rotate(${deg})`}><path d={gearPath(n, rad)} fill={soft(color, 34)} stroke={tone(color)} strokeWidth="2.4" strokeLinejoin="round" /><circle r="9" fill={tone(color)} /><circle cx={rad - 20} cy="0" r="7" fill={tone('warn')} /></g>;
  return <>
    <Stage h={318} label={`${p} dişli çark ${say(nice(turn))} tur, ${q} dişli çark ${say(nice(small))} tur`}>
      {gear(X, p, R, turn * 360, 'blue')}{gear(Y, q, r, 180 + 180 / q - small * 360, 'red')}
      <T x={150} y={262} size={16} bold color="blue">{p} diş</T><T x={150} y={302} size={16} bold color="blue">{say(nice(turn))} tur</T>
      <T x={410} y={262} size={16} bold color="red">{q} diş</T><T x={410} y={302} size={16} bold color="red">{say(nice(small))} tur</T>
    </Stage>
    <Range label="Mavi çarkın turu" color="blue" value={nice(turn)} min={0} max={4} step={0.25} onChange={(v) => set({ turn: v })} />
    <Tools><Stepper label="Mavi diş" color="blue" value={p} min={8} max={16} step={2} onChange={(v) => set({ p: v })} /><Stepper label="Kırmızı diş" color="red" value={q} min={6} max={16} step={2} onChange={(v) => set({ q: v })} /><Act main disabled={turn >= 3.01} onClick={() => go({ ...s, turn: Math.round((turn + 1) * 4) / 4 }, 1400)}>1 tur döndür</Act></Tools>
    <Live color="navy">{`Geçen diş: $${p} \\cdot ${tex(nice(turn))} = ${tex(nice(p * turn))}$ ve $${q} \\cdot ${tex(nice(small))} ${Math.abs(nice(small) - small) < 1e-9 ? '=' : '\\approx'} ${tex(nice(p * turn))}$. Çarpım aynı.`}</Live>
  </>;
}

/** 66 lira: bloklar doğru ya da ters orantıya göre. */
function Paylas({ s, set }) {
  const { p, q, r, ters } = s; const w = [p, q, r]; const L = w.reduce(lcm); const raw = w.map((v) => (ters ? L / v : v)); const g = raw.reduce(gcd); const parts = raw.map((v) => v / g); const sum = parts.reduce((a, b) => a + b, 0); const unit = 66 / sum; const size = Math.min(34, 330 / Math.max(...parts)); const colors = ['blue', 'red', 'green'];
  return <>
    <Stage h={262} label={`Paylar ${parts.map((v) => say(nice(v * unit))).join(', ')}`}>
      <T x={280} y={30} size={16} bold>66 ÷ {sum} blok {mark(unit)} lira</T>
      {parts.map((n, i) => <g key={i}><T x={44} y={84 + i * 66} dy=".35em" size={18} bold color={colors[i]}>{w[i]}</T>
        {range(0, n - 1).map((j) => <Tile key={j} x={78 + j * size} y={62 + i * 66} w={Math.max(3, size - 3)} h={44} rx={size > 14 ? 5 : 1} color={colors[i]} />)}
        <T x={86 + n * size} y={84 + i * 66} dy=".35em" size={17} bold anchor="start" color={colors[i]}>{say(nice(n * unit))}</T></g>)}
    </Stage>
    <Pills label="Orantı" value={ters} onChange={(v) => set({ ters: v })} options={[[false, 'Doğru'], [true, 'Ters']]} />
    <Tools>{[['p', p], ['q', q], ['r', r]].map(([key, v], i) => <Stepper key={key} label={`${i + 1}. sayı`} color={colors[i]} value={v} min={1} max={6} onChange={(n) => set({ [key]: n })} />)}</Tools>
    <Live color="navy">{ters ? `Tersleri $\\dfrac{1}{${p}}, \\dfrac{1}{${q}}, \\dfrac{1}{${r}}$; bloklar $${parts.join(' : ')}$. Sayı · pay hep ${about(w[0] * parts[0] * unit)}.` : `Bloklar $${parts.join(' : ')}$. Pay ÷ sayı hep ${about((parts[0] * unit) / w[0])}.`}</Live>
  </>;
}

const WALL = 120;
/** Her gün bir panel: satır işçi, sütun saat. */
function Is({ s, set }) {
  const { w, h, d } = s; const c = 8.4; const total = w * h * d; const rest = WALL - total; const color = rest === 0 ? 'green' : rest > 0 ? 'warn' : 'red';
  return <>
    <Stage h={236} label={`${w} işçi, ${h} saat, ${d} gün: ${total} kare`}>
      <T x={280} y={32} size={18} bold color={color}>{w} · {h} · {d} = {total}{rest === 0 ? ' ✓' : rest > 0 ? ` · eksik ${rest}` : ` · fazla ${-rest}`}</T>
      {range(0, d - 1).map((g) => { const x = 280 - (d * 90) / 2 + g * 90 + 3; return <g key={g}><rect x={x - 3} y={56} width="90" height="112" rx="6" fill="none" stroke={tone('line')} strokeWidth="1.6" />
        {range(0, w * h - 1).map((i) => { const n = g * w * h + i; return <rect key={i} x={x + (i % h) * c} y={62 + Math.floor(i / h) * (c + 4)} width={c - 1.2} height={c + 2.6} rx="1.5" fill={tone(n < WALL ? 'blue' : 'red')} opacity={n < WALL ? 0.85 : 0.45} />; })}
        <T x={x + 42} y={200} size={13}>{g + 1}. gün</T></g>; })}
    </Stage>
    <Tools><Stepper label="İşçi" color="blue" value={w} min={1} max={8} onChange={(v) => set({ w: v })} /><Stepper label="Saat" value={h} min={1} max={10} onChange={(v) => set({ h: v })} /><Stepper label="Gün" color="green" value={d} min={1} max={6} onChange={(v) => set({ d: v })} /></Tools>
    <Live color={color}>{`Günde $${w} \\cdot ${h} = ${w * h}$ kare; ${d} günde ${total}. ${rest === 0 ? 'Duvar tam bitti.' : rest > 0 ? `120 için ${about(WALL / (w * h))} gün gerekir.` : 'Duvar bitti, fazlası boşa.'}`}</Live>
  </>;
}

export default { karisim: Karisim, dogru: Dogru, cark: Cark, paylas: Paylas, is: Is };
