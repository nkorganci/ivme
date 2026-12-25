import { Act, Line, Live, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { range, say } from '../make.js';

const nice = (v) => Number(v.toFixed(2));

/** ax, bx, ay, by: aralıklar (gx, gy) kapanınca tek dikdörtgen. */
function Parcalar({ s, set, go }) {
  const { a, b, x, y, gx, gy } = s; const u = 34; const x0 = 74; const y0 = 62; const X = x * u; const Y = y * u; const A = a * u; const B = b * u; const dx = 34 * gx; const dy = 30 * gy;
  const step = gy > 0 ? 0 : gx > 0 ? 1 : 2; const text = ['ax + bx + ay + by', 'x(a + b) + y(a + b)', '(a + b)(x + y)'][step];
  return <>
    <Stage h={334} label={text}>
      <T x={280} y={32} size={18} bold color={step === 2 ? 'green' : 'navy'}>{text}</T>
      <Tile x={x0} y={y0} w={X} h={A} rx={0} color="blue" label="ax" size={16} /><Tile x={x0} y={y0 + A + dy} w={X} h={B} rx={0} color="blue" label="bx" size={16} />
      <Tile x={x0 + X + dx} y={y0} w={Y} h={A} rx={0} color="red" label="ay" size={16} /><Tile x={x0 + X + dx} y={y0 + A + dy} w={Y} h={B} rx={0} color="red" label="by" size={16} />
      <T x={x0 - 16} y={y0 + A / 2} dy=".35em" size={16} bold>a</T><T x={x0 - 16} y={y0 + A + dy + B / 2} dy=".35em" size={16} bold>b</T>
      <T x={x0 + X / 2} y={y0 + A + dy + B + 10} dy=".8em" size={16} bold color="blue">x</T><T x={x0 + X + dx + Y / 2} y={y0 + A + dy + B + 10} dy=".8em" size={16} bold color="red">y</T>
    </Stage>
    <Tools><Act main disabled={gy === 0} onClick={() => go({ ...s, gy: 0 }, 800)}>Alt alta birleştir</Act><Act main disabled={gy > 0 || gx === 0} onClick={() => go({ ...s, gx: 0 }, 800)}>Yan yana birleştir</Act><Act disabled={gx === 1 && gy === 1} onClick={() => go({ ...s, gx: 1, gy: 1 }, 800)}>Ayır</Act></Tools>
    <Tools><Stepper label="$a$" value={a} min={1} max={3} onChange={(v) => set({ a: v })} /><Stepper label="$b$" value={b} min={1} max={3} onChange={(v) => set({ b: v })} /><Stepper label="$x$" color="blue" value={x} min={1} max={7} onChange={(v) => set({ x: v })} /><Stepper label="$y$" color="red" value={y} min={1} max={5} onChange={(v) => set({ y: v })} /></Tools>
    <Live color={step === 2 ? 'green' : 'navy'}>{step === 0 ? `$${a * x} + ${b * x} + ${a * y} + ${b * y} = ${(a + b) * (x + y)}$.` : step === 1 ? `$${x} \\cdot ${a + b} + ${y} \\cdot ${a + b} = ${(a + b) * (x + y)}$. İki parçanın yüksekliği aynı: ${a + b}.` : `$${a + b} \\cdot ${x + y} = ${(a + b) * (x + y)}$. Alan değişmedi, kenarları göründü.`}</Live>
  </>;
}

/** Birim karelere bölünmüş dikdörtgen (sol üst köşe 0,0). */
function Cells({ w, h, u, color, strength = 40 }) {
  return <>{range(0, w - 1).flatMap((i) => range(0, h - 1).map((j) => <rect key={`${i}-${j}`} x={i * u} y={j * u} width={u} height={u} fill={soft(color, strength)} stroke={tone(color)} strokeWidth="1.2" />))}</>;
}
/** a² − b²: üst parça döner, dikdörtgen olur. */
function Lkes({ s, set, go }) {
  const { a, b, t } = s; const u = 32; const d = a - b; const x0 = 50; const y0 = 52; const mix = (p, q) => p + (q - p) * t; const cx = mix(x0 + (d * u) / 2, x0 + a * u + (b * u) / 2); const cy = mix(y0 + (b * u) / 2, y0 + b * u + (d * u) / 2); const done = t === 1; const low = y0 + a * u;
  return <>
    <Stage h={322} label={`${a} kare eksi ${b} kare = ${a * a - b * b}`}>
      <T x={280} y={28} size={17} bold color={done ? 'green' : 'navy'}>{done ? `(${a} − ${b}) · (${a} + ${b}) = ${d} · ${a + b} = ${d * (a + b)}` : `${a * a} − ${b * b} = ${a * a - b * b}`}</T>
      <rect x={x0 + d * u} y={y0} width={b * u} height={b * u} fill="none" stroke={tone('slate')} strokeWidth="2" strokeDasharray="6 5" />
      <g transform={`translate(${x0},${y0 + b * u})`}><Cells w={a} h={d} u={u} color="blue" /></g>
      <g transform={`translate(${cx},${cy}) rotate(${90 * t}) translate(${(-d * u) / 2},${(-b * u) / 2})`}><Cells w={d} h={b} u={u} color="warn" strength={50} /></g>
      {done ? <Span from={x0} to={x0 + (a + b) * u} y={low + 8} below color="green" label={`a + b = ${a + b}`} size={15} /> : <Span from={x0} to={x0 + a * u} y={low + 8} below color="blue" label={`a = ${a}`} size={15} />}
      {done && <T x={x0 - 8} y={y0 + b * u + (d * u) / 2} dy=".35em" size={15} anchor="end" bold color="green">{d}</T>}
    </Stage>
    <Tools><Stepper label="$a$" color="blue" value={a} min={b + 1} max={7} onChange={(v) => set({ a: v })} /><Stepper label="$b$" value={b} min={1} max={a - 1} onChange={(v) => set({ b: v })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1200)}>{t > 0 ? 'Geri koy' : 'Döndür'}</Act></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `Kısa kenar $a - b = ${d}$, uzun kenar $a + b = ${a + b}$. Alan $${d} \\cdot ${a + b} = ${d * (a + b)}$.` : `$${a}^2 - ${b}^2 = ${a * a - b * b}$ birim kare kaldı. Turuncu parçayı döndür.`}</Live>
  </>;
}

/** (a + b)² = a² + ab + ab + b² */
function Kare({ s, set }) {
  const { a, b } = s; const u = 32; const x0 = 46; const y0 = 24; const A = a * u; const B = b * u; const n = a + b;
  return <>
    <Stage h={322} label={`${n} kare = ${a * a} + ${2 * a * b} + ${b * b}`}>
      <Tile x={x0} y={y0} w={A} h={A} rx={0} color="blue" label={a * a} size={18} /><Tile x={x0 + A} y={y0} w={B} h={A} rx={0} color="purple" label={a * b} size={15} />
      <Tile x={x0} y={y0 + A} w={A} h={B} rx={0} color="purple" label={a * b} size={15} /><Tile x={x0 + A} y={y0 + A} w={B} h={B} rx={0} color="red" label={b * b} size={15} />
      {range(1, n - 1).map((i) => <g key={i} opacity=".35"><Line from={[x0 + i * u, y0]} to={[x0 + i * u, y0 + n * u]} color="slate" width={1} /><Line from={[x0, y0 + i * u]} to={[x0 + n * u, y0 + i * u]} color="slate" width={1} /></g>)}
      <Span from={x0} to={x0 + n * u} y={y0 + n * u + 8} below label={`a + b = ${n}`} size={15} />
      <T x={440} y={76} size={16} bold color="blue">a² = {a * a}</T><T x={440} y={122} size={16} bold color="purple">2ab = {2 * a * b}</T><T x={440} y={168} size={16} bold color="red">b² = {b * b}</T><Line from={[380, 190]} to={[500, 190]} /><T x={440} y={228} size={18} bold>{n * n}</T>
    </Stage>
    <Tools><Stepper label="$a$" color="blue" value={a} min={1} max={6} onChange={(v) => set({ a: v, b: Math.min(b, 8 - v) })} /><Stepper label="$b$" color="red" value={b} min={1} max={Math.min(6, 8 - a)} onChange={(v) => set({ b: v })} /></Tools>
    <Live color="purple">{`$(${a} + ${b})^2 = ${n * n}$. $${a}^2 + ${b}^2 = ${a * a + b * b}$; aradaki $${2 * a * b}$ iki mor dikdörtgen.`}</Live>
  </>;
}

const TARGETS = [[7, 12], [8, 12], [6, 9], [5, 6]];
/** Cebir karoları: x², b çubuk, c birim. m çubuk sağda, b − m çubuk altta. */
function Karo({ s, set }) {
  const { b, c, m } = s; const n = b - m; const X = 92; const u = 25; const x0 = 34; const y0 = 26; const need = m * n; const put = Math.min(need, c); const rest = c - put; const ok = need === c;
  return <>
    <Stage h={340} label={`x kare artı ${b} x artı ${c}; sağda ${m}, altta ${n} çubuk`}>
      <Tile x={x0} y={y0} w={X} h={X} rx={0} color="blue" label="x²" size={18} />
      {range(0, m - 1).map((i) => <Tile key={`v${i}`} x={x0 + X + i * u} y={y0} w={u} h={X} rx={0} color="purple" />)}{range(0, n - 1).map((i) => <Tile key={`h${i}`} x={x0} y={y0 + X + i * u} w={X} h={u} rx={0} color="purple" />)}
      {range(0, need - 1).map((i) => <rect key={i} x={x0 + X + (i % m) * u} y={y0 + X + Math.floor(i / m) * u} width={u} height={u} fill={i < put ? soft('green', 55) : 'none'} stroke={tone(i < put ? 'green' : 'red')} strokeWidth="1.6" strokeDasharray={i < put ? undefined : '4 4'} />)}
      <T x={440} y={48} size={16} bold color="purple">{m} + {n} = {b}</T><T x={440} y={92} size={16} bold color={ok ? 'green' : 'ink'}>{m} · {n} = {need}</T>
      <T x={440} y={140} size={15} bold color={ok ? 'green' : 'red'}>{ok ? 'tam doldu ✓' : rest > 0 ? `${rest} kare arttı` : `${need - c} boşluk kaldı`}</T>
      {range(0, rest - 1).map((i) => <rect key={`r${i}`} x={366 + (i % 6) * u} y={166 + Math.floor(i / 6) * u} width={u - 3} height={u - 3} fill={soft('green', 55)} stroke={tone('green')} strokeWidth="1.6" />)}
    </Stage>
    <Pills label="İfade" value={`${b},${c}`} onChange={(v) => { const [p, q] = v.split(',').map(Number); set({ b: p, c: q, m: 1 }); }} options={TARGETS.map(([p, q]) => [`${p},${q}`, `$x^2 + ${p}x + ${q}$`])} />
    <Range label="Sağa konan çubuk" color="purple" value={m} min={0} max={b} onChange={(v) => set({ m: v })} />
    <Live color={ok ? 'green' : 'navy'}>{ok ? `Kenarlar $x + ${m}$ ve $x + ${n}$: $x^2 + ${b}x + ${c} = (x + ${m})(x + ${n})$.` : `Çubuklar ${m} ve ${n}: köşe ${need} kare ister, elde ${c} var.`}</Live>
  </>;
}

/** (x² − 9) / (x − 3): x + 3 doğrusu, x = 3'te delik. */
function Delik({ s, set }) {
  const { x, wrong } = s; const bad = x === 3; const v = nice(x + 3);
  const items = [wrong && { type: 'fn', f: (t) => t - 3, color: 'red', dashed: true, width: 2.2 }, { type: 'fn', f: (t) => t + 3, color: 'blue', width: 3.4 }, { type: 'segment', from: [x, 0], to: [x, bad ? 6 : v], color: 'warn', dashed: true },
    { type: 'point', x: 3, y: 6, r: 8, hollow: true, color: bad ? 'red' : 'blue' }, !bad && { type: 'point', x, y: v, r: 8, color: 'warn', snap: 1, label: say(v), dx: -14, dy: -10, anchor: 'end', aria: 'x değeri', onDrag: (t) => set({ x: Math.max(-4, Math.min(8, Math.round(t))) }) }].filter(Boolean);
  return <>
    <Plot x={[-5, 9]} y={[-3, 12]} height={340} items={items} xTickStep={1} yTickStep={3} ariaLabel="x kare eksi 9 bölü x eksi 3 grafiği" />
    <Range label="$x$" color="warn" value={x} min={-4} max={8} onChange={(t) => set({ x: t })} />
    <Tools><Switch label="Terimleri silenin çizgisi: $x - 3$" checked={wrong} onChange={(v2) => set({ wrong: v2 })} /></Tools>
    <Live color={bad ? 'red' : 'blue'}>{bad ? '$x = 3$: $\\dfrac{9 - 9}{3 - 3} = \\dfrac{0}{0}$. Payda 0; ifade tanımsız. Çizgide delik var.' : `$x = ${nice(x)}$: $\\dfrac{${nice(x * x)} - 9}{${nice(x)} - 3} = \\dfrac{${nice(x * x - 9)}}{${nice(x - 3)}} = ${v}$${wrong ? `. Yanlış çizgi $${nice(x - 3)}$ diyor.` : `. $x + 3$ de $${v}$.`}`}</Live>
  </>;
}

export default { parcalar: Parcalar, lkes: Lkes, kare: Kare, karo: Karo, delik: Delik };
