import { Live, Move, Pills, Range, Stage, Stepper, T, Tools, tone, soft } from '../kit.jsx';
import { ek, gcd, lcm } from '../make.js';
import { primesOf } from '../topics/ebob-ekok.js';

/** 2^a · 3^b sayısının bölenleri: sütun = kaç tane 2, satır = kaç tane 3. */
function Bolenler({ s, set }) {
  const { a, b } = s; const N = 2 ** a * 3 ** b; const w = 84; const h = 46; const x0 = 280 - ((a + 1) * w) / 2 + 24; const y0 = 62; const count = (a + 1) * (b + 1);
  const root = Math.sqrt(N);
  return <>
    <Stage h={y0 + 4 * h + 14} label={`${N} sayısının bölen tablosu`}>
      {Array.from({ length: a + 1 }, (_, i) => <T key={`c${i}`} x={x0 + i * w + w / 2} y={42} size={16} bold color="blue">{['2⁰', '2¹', '2²', '2³', '2⁴'][i]}</T>)}
      {Array.from({ length: b + 1 }, (_, j) => <T key={`r${j}`} x={x0 - 10} y={y0 + j * h + h / 2 + 5} size={16} bold color="red" anchor="end">{['3⁰', '3¹', '3²', '3³'][j]}</T>)}
      {Array.from({ length: b + 1 }, (_, j) => Array.from({ length: a + 1 }, (_, i) => { const d = 2 ** i * 3 ** j; const mid = d === root; return <g key={`${i}-${j}`}><rect x={x0 + i * w + 3} y={y0 + j * h + 3} width={w - 6} height={h - 6} rx="10" fill={mid ? tone('warn') : soft('green', 20)} stroke={tone(mid ? 'warn' : 'green')} strokeWidth="1.8" /><T x={x0 + i * w + w / 2} y={y0 + j * h + h / 2} size={16} bold color={mid ? 'surface' : 'ink'} className="mid">{d}</T></g>; }))}
    </Stage>
    <Tools><Stepper label="2’nin üssü" color="blue" value={a} min={0} max={4} onChange={(v) => set({ a: v })} /><Stepper label="3’ün üssü" color="red" value={b} min={0} max={3} onChange={(v) => set({ b: v })} /></Tools>
    <Live color="green">{`$${N} = 2^{${a}} \\cdot 3^{${b}}$. Bölen sayısı $${a + 1} \\cdot ${b + 1} = ${count}$. ${count % 2 && N > 1 ? `Turuncu ${root}, kendisiyle eşleşiyor: $${root} \\cdot ${root} = ${N}$.` : ''}`}</Live>
  </>;
}

/** A × B tepsi, kenarı d olan kareler; sığmayan şerit kırmızı. */
function Fayans({ s, set }) {
  const { A, B, d } = s; const u = Math.min(420 / A, 226 / B); const x0 = 280 - (A * u) / 2; const y0 = 40; const nx = Math.floor(A / d); const ny = Math.floor(B / d); const rx = A % d; const ry = B % d; const ok = !rx && !ry; const small = d * u < 13;
  return <>
    <Stage h={284} label={`${A}’ya ${B} tepside ${d} santimlik fayanslar`}>
      <rect x={x0} y={y0} width={A * u} height={B * u} fill={ok ? 'var(--surface)' : soft('red', 34)} stroke={tone('ink')} strokeWidth="2" />
      {small ? <rect x={x0} y={y0} width={nx * d * u} height={ny * d * u} fill={soft('green', 34)} /> : null}
      {small ? <path d={Array.from({ length: nx }, (_, i) => `M${x0 + (i + 1) * d * u},${y0}v${ny * d * u}`).join('') + Array.from({ length: ny }, (_, j) => `M${x0},${y0 + (j + 1) * d * u}h${nx * d * u}`).join('')} stroke={tone('green')} strokeWidth=".7" />
        : Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => <rect key={`${i}-${j}`} x={x0 + i * d * u + 1} y={y0 + j * d * u + 1} width={d * u - 2} height={d * u - 2} rx="3" fill={soft('green', (i + j) % 2 ? 24 : 44)} stroke={tone('green')} strokeWidth="1.2" />))}
      <T x={280} y={26} size={15} bold>{A} cm</T><T x={x0 - 10} y={y0 + (B * u) / 2 + 5} size={15} bold anchor="end">{B} cm</T>
    </Stage>
    <Range label="Fayans kenarı" color="green" value={d} min={1} max={Math.min(A, B)} format={(v) => `${v} cm`} onChange={(v) => set({ d: v })} />
    <Pills label="Tepsi" value={`${A}×${B}`} onChange={(v) => { const [x, y] = v.split('×').map(Number); set({ A: x, B: y, d: Math.min(d, x, y) }); }} options={['36×24', '30×18', '40×25', '28×21']} />
    <Live color={ok ? 'green' : 'red'}>{ok ? `$${A} : ${d} = ${nx}$, $${B} : ${d} = ${ny}$. Tam oturdu: ${nx * ny} fayans.${d === gcd(A, B) ? ' Bu en büyük ortak bölen (EBOB).' : ''}` : [rx ? `Uzun kenarda ${rx} cm` : '', ry ? `${rx ? 'kısa' : 'Kısa'} kenarda ${ry} cm` : ''].filter(Boolean).join(', ') + ' boşta kaldı.'}</Live>
  </>;
}

/** r taşından başlayan p’lik (üstte) ve q’luk (altta) zıplamalar; ortak taş mor. */
function Ziplama({ s, set }) {
  const { p, q, r, x } = s; const map = (v) => 22 + (v / 60) * 516; const y = 132; const L = lcm(p, q); const at = Math.round(x);
  const arcs = (step, up, color) => Array.from({ length: Math.ceil(Math.max(0, x - r) / step) }, (_, i) => { const a = r + i * step; const b = Math.min(a + step, 60); const t = Math.min(1, (x - a) / step); if (a >= 60 || t <= 0) return null; const x1 = map(a); const x2 = map(a + (b - a) * t); const rise = Math.min(66, 13 + step * 4.4) * (up ? -1 : 1); return <path key={`${step}-${i}`} d={`M${x1},${y + (up ? -9 : 9)}Q${(x1 + x2) / 2},${y + rise * (0.4 + 0.6 * t) * 1.6} ${x2},${y + (up ? -9 : 9)}`} fill="none" stroke={tone(color)} strokeWidth="2.4" strokeLinecap="round" />; });
  const marks = Array.from({ length: 61 }, (_, v) => v); const meets = marks.filter((v) => v > r && v <= at && (v - r) % L === 0);
  return <>
    <Stage h={282} label={`${p} ve ${q} adımlık zıplamalar`}>
      <line x1={map(0)} x2={map(60)} y1={y} y2={y} stroke="var(--ink)" strokeWidth="2" />
      {marks.map((v) => { const P = v >= r && v <= at && (v - r) % p === 0; const Q = v >= r && v <= at && (v - r) % q === 0; const both = P && Q; return <circle key={v} cx={map(v)} cy={y} r={both ? 8 : P || Q ? 5.5 : 2.4} fill={both ? tone('purple') : P ? tone('blue') : Q ? tone('red') : 'var(--surface)'} stroke={tone(both ? 'purple' : P ? 'blue' : Q ? 'red' : 'ink')} strokeWidth="1.2" />; })}
      {[0, 10, 20, 30, 40, 50, 60].map((v) => <g key={`t${v}`}><line x1={map(v)} x2={map(v)} y1={y + 72} y2={y + 80} stroke={tone('slate')} strokeWidth="1.5" /><T x={map(v)} y={y + 100} size={12} color="slate">{v}</T></g>)}
      {arcs(p, true, 'blue')}{arcs(q, false, 'red')}
      <T x={22} y={26} size={14} bold color="blue" anchor="start">{ek(p, 'er')} adım</T><T x={22} y={272} size={14} bold color="red" anchor="start">{ek(q, 'er')} adım</T>
      {meets.map((v) => <T key={v} x={map(v)} y={y - 78} size={15} bold color="purple" halo>{v}</T>)}
      {meets.map((v) => <line key={`l${v}`} x1={map(v)} x2={map(v)} y1={y - 72} y2={y - 9} stroke={tone('purple')} strokeWidth="1.5" strokeDasharray="4 4" />)}
      <T x={538} y={272} size={14} bold anchor="end">şu an: {at}</T>
    </Stage>
    <Range label="İlerle" value={at} min={0} max={60} onChange={(v) => set({ x: v })} />
    <Tools><Stepper label="Mavi adım" color="blue" value={p} min={2} max={12} onChange={(v) => set({ p: v })} /><Stepper label="Kırmızı adım" color="red" value={q} min={2} max={12} onChange={(v) => set({ q: v })} /><Stepper label="Kalan" value={r} min={0} max={5} onChange={(v) => set({ r: v, x: Math.max(v, at) })} /></Tools>
    <Live color="purple">{meets.length ? `İlk buluşma **${meets[0]}**${r ? ` = ${L} + ${r}` : ''}. EKOK$(${p}, ${q}) = ${L}$${gcd(p, q) === 1 ? `, tam çarpımları` : `; çarpım ${p * q}, ortak çarpan ${gcd(p, q)}`}.` : `Henüz buluşmadılar. İkisi de ${r}. taştan başladı.`}</Live>
  </>;
}

/** Asal çarpan taşları: yalnız A, ortak, yalnız B. */
function Ortak({ s, set }) {
  const { A, B } = s; const left = primesOf(A); const right = primesOf(B); const both = [];
  for (const p of [...left]) { const i = right.indexOf(p); if (i >= 0) { both.push(p); right.splice(i, 1); left.splice(left.indexOf(p), 1); } }
  const product = (l) => l.reduce((x, y) => x * y, 1);
  const spots = (l, cx, color, key) => l.map((p, i) => { const cols = l.length > 3 ? 2 : 1; const row = Math.floor(i / cols); const rows = Math.ceil(l.length / cols); return <Move key={`${key}${i}`} x={cx + (cols === 2 ? (i % 2 ? 23 : -23) : 0)} y={140 + (row - (rows - 1) / 2) * 48}><circle r="20" fill={tone(color)} /><T x={0} y={0} size={17} bold color="surface" className="mid">{p}</T></Move>; });
  const d = product(both); const L = product(left) * d * product(right);
  return <>
    <Stage h={284} label={`${A} ve ${B} sayılarının asal çarpanları`}>
      <circle cx={206} cy={140} r={122} fill={soft('blue', 14)} stroke={tone('blue')} strokeWidth="2.4" fillOpacity=".75" /><circle cx={354} cy={140} r={122} fill={soft('red', 14)} stroke={tone('red')} strokeWidth="2.4" fillOpacity=".55" />
      {spots(left, 144, 'blue', 'a')}{spots(both, 280, 'purple', 'o')}{spots(right, 416, 'red', 'b')}
      <T x={40} y={34} size={19} bold color="blue">{A}</T><T x={520} y={34} size={19} bold color="red">{B}</T>
      {!both.length && <T x={280} y={145} size={14} color="slate">boş</T>}
    </Stage>
    <Pills label="Mavi" value={A} onChange={(v) => set({ A: v })} options={[12, 18, 24, 30, 45]} /><Pills label="Kırmızı" value={B} onChange={(v) => set({ B: v })} options={[18, 24, 35, 45, 60]} />
    <Live color="purple">{`EBOB (orta) $= ${d}$. EKOK (hepsi) $= ${L}$. $${d} \\cdot ${L} = ${d * L} = ${A} \\cdot ${B}$.${d === 1 ? ' Aralarında asal.' : ''}`}</Live>
  </>;
}

export default { bolenler: Bolenler, fayans: Fayans, ziplama: Ziplama, ortak: Ortak };
