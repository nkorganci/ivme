import { Act, Arrow, Axis, Handle, Line, Live, Pills, Range, Span, Stage, Stepper, T, Tools, scaleOf, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { say, signed } from '../make.js';

const inside = (a) => (a ? `x ${signed(-a)}` : 'x');
const nice = (v) => Number(v.toFixed(2));
const paren = (v) => (v < 0 ? `(${v})` : v);

/** Durak a, yolcu x; uzaklık tam d olunca yer işaretlenir. */
function Uzaklik({ s, set }) {
  const { a, d, x, seen } = s; const map = scaleOf(-10, 10, 32, 528); const y = 176; const far = Math.abs(x - a); const hit = far === d; const found = Object.keys(seen).map(Number);
  const move = (t) => { const v = Math.max(-10, Math.min(10, Math.round(t))); if (v !== x) set({ x: v, ...(Math.abs(v - a) === d ? { seen: { ...seen, [v]: 1 } } : {}) }); };
  return <>
    <Stage h={240} label={`${a} noktasına ${far} uzaklıkta x = ${x}`}>
      <T x={280} y={30} size={16} bold color={hit ? 'green' : 'navy'}>uzaklık {far}{hit ? ' ✓' : ` · aranan ${d}`}</T>
      {far > 0 && <Span from={map(Math.min(a, x))} to={map(Math.max(a, x))} y={y - 58} label={String(far)} color="purple" size={16} />}
      <Axis map={map} min={-10} max={10} step={1} every={2} y={y} />
      {found.map((v) => <circle key={v} cx={map(v)} cy={y} r="17" fill={soft('green', 34)} stroke={tone('green')} strokeWidth="2.4" />)}
      <path d={`M${map(a)},${y - 6}V${y - 40}h22l-6,7l6,7h-22`} fill={soft('red', 60)} stroke={tone('red')} strokeWidth="2.6" strokeLinejoin="round" />
      <Handle x={map(x)} y={y} color="warn" label="Yolcunun yeri" now={x} min={-10} max={10} onMove={([px]) => move(map.invert(px))} onStep={(k) => move(x + k)} />
    </Stage>
    <Tools><Stepper label="Durak" color="red" value={a} min={-5} max={5} onChange={(v) => set({ a: v, x: v, seen: {} })} /><Stepper label="Aranan uzaklık" color="purple" value={d} min={0} max={5} onChange={(v) => set({ d: v, seen: v === far ? { [x]: 1 } : {} })} /></Tools>
    <Live color={hit ? 'green' : 'navy'}>{`$|${paren(x)} ${signed(-a)}| = ${far}$. ${found.length === 2 ? `$|${inside(a)}| = ${d}$ için iki yer: $${Math.min(...found)}$ ve $${Math.max(...found)}$.` : found.length ? 'Bir yer bulundu. Öbür yönde de var mı?' : d === 0 ? 'Uzaklık 0 ise tek yer var: durağın kendisi.' : `Aranan: $|${inside(a)}| = ${d}$.`}`}</Live>
  </>;
}

/** y = x − a doğrusunun eksi parçası eksenden yukarı katlanır. */
function Katlama({ s, set, go }) {
  const { a, x, fold } = s; const f = (t) => (t >= a ? t - a : (t - a) * (1 - 2 * fold)); const v = nice(f(x)); const raw = nice(x - a); const neg = raw < 0; const done = fold === 1;
  const items = [
    fold > 0 && { type: 'fn', f: (t) => t - a, domain: [-6, a], color: 'red', dashed: true, width: 1.6, opacity: 0.5 },
    { type: 'fn', f, domain: [-6, a], color: 'red', width: 4 }, { type: 'fn', f, domain: [a, 9], color: 'blue', width: 4 },
    { type: 'segment', from: [x, 0], to: [x, v], color: neg ? 'red' : 'blue', dashed: true },
    { type: 'point', x: a, y: 0, r: 5, color: 'navy' },
    { type: 'point', x, y: v, r: 9, color: 'warn', snap: 1, aria: 'x değeri', label: say(v), dx: 12, dy: v < 0 ? 24 : -12, onDrag: (t) => set({ x: Math.max(-4, Math.min(9, Math.round(t))) }) },
  ].filter(Boolean);
  return <>
    <Plot x={[-6, 9]} y={[-7, 7]} height={340} items={items} xTickStep={1} yTickStep={2} ariaLabel="x eksi a doğrusu ve katlanmış hâli" />
    <Tools><Stepper label="$x$" color="warn" value={Math.round(x)} min={-4} max={9} onChange={(t) => set({ x: t })} /><Stepper label="$a$" value={a} min={-2} max={5} onChange={(t) => set({ a: t })} /><Act main onClick={() => go({ ...s, fold: done ? 0 : 1 }, 1000)}>{fold > 0 ? 'Geri aç' : 'Katla'}</Act></Tools>
    <Live color={neg ? 'red' : 'blue'}>{`İçi: $${paren(nice(x))} ${signed(-a)} = ${raw}$. ${!done ? (neg ? 'Eksenin altında. Katla.' : 'Eksenin üstünde.') : neg ? `Eksiydi, işareti çevrildi: $|${inside(a)}| = ${raw === 0 ? 0 : -raw}$.` : `Zaten eksi değil, aynı kaldı: $|${inside(a)}| = ${raw}$.`}`}</Live>
  </>;
}

/** Hedef aralık, merkez ve yarıçapla kurulan bant. */
function Bant({ s, set }) {
  const { a, r, lo, hi, out } = s; const map = scaleOf(0, 24, 30, 530); const y = 150; const fit = a - r === lo && a + r === hi; const L = Math.max(0, a - r); const R = Math.min(24, a + r);
  const bar = (p, q) => q > p && <rect x={map(p)} y={y - 10} width={map(q) - map(p)} height="20" rx="4" fill={soft('green', 58)} />;
  return <>
    <Stage h={270} label={`Merkez ${a}, yarıçap ${r}`}>
      <Span from={map(lo)} to={map(hi)} y={y - 46} label={`hedef ${lo} – ${hi}`} color={fit ? 'green' : 'olive'} size={16} />
      {out ? <>{bar(0, L)}{bar(R, 24)}</> : bar(L, R)}
      <Axis map={map} min={0} max={24} step={1} every={4} y={y} />
      {[a - r, a + r].filter((v) => v >= 0 && v <= 24).map((v) => <circle key={v} cx={map(v)} cy={y} r="8" fill={tone('green')} />)}
      <circle cx={map(a)} cy={y} r="8" fill={tone('red')} />
      <Line from={[map(a), y + 34]} to={[map(a), y + 74]} color="red" />{r > 0 && <><Arrow from={[map(a) + 3, y + 54]} to={[map(a + r), y + 54]} color="purple" /><Arrow from={[map(a) - 3, y + 54]} to={[map(a - r), y + 54]} color="purple" /></>}
      <T x={map(a)} y={y + 104} size={15} bold><tspan fill={tone('red')}>merkez {a}</tspan><tspan fill={tone('purple')}> · yarıçap {r}</tspan></T>
    </Stage>
    <Tools><Stepper label="Merkez" color="red" value={a} min={6} max={18} onChange={(v) => set({ a: v })} /><Stepper label="Yarıçap" color="purple" value={r} min={0} max={6} onChange={(v) => set({ r: v })} /></Tools>
    <Pills label="İşaret" value={out} onChange={(v) => set({ out: v })} options={[[false, '$\\le$ içi'], [true, '$\\ge$ dışı']]} />
    <Live color={fit ? 'green' : 'navy'}>{out ? `$|${inside(a)}| \\ge ${r}$: $x \\le ${a - r}$ veya $x \\ge ${a + r}$.` : `$|${inside(a)}| \\le ${r}$: $${a - r} \\le x \\le ${a + r}$.`}</Live>
  </>;
}

const House = ({ x, y, color }) => <path d={`M${x - 13},${y}v-18l13,-12l13,12v18z`} fill={soft(color, 60)} stroke={tone(color)} strokeWidth="2.4" strokeLinejoin="round" />;
/** İki eve uzaklık ve uç uca eklenmiş toplam çubuğu. */
function Toplam({ s, set }) {
  const { a, b, x } = s; const map = scaleOf(-4, 14, 30, 530); const y = 168; const u = 18; const p = Math.abs(x - a); const q = Math.abs(x - b); const min = b - a; const best = Math.abs(p + q - min) < 1e-9; const top = 232;
  const move = (t) => { const v = Math.max(-4, Math.min(14, Math.round(t))); if (v !== x) set({ x: v }); };
  return <>
    <Stage h={306} label={`x = ${x}; uzaklıklar ${p} ve ${q}`}>
      <Axis map={map} min={-4} max={14} step={1} every={2} y={y} />
      <House x={map(a)} y={y - 3} color="blue" /><House x={map(b)} y={y - 3} color="red" />
      {p > 0 && <Span from={map(Math.min(a, x))} to={map(Math.max(a, x))} y={y - 50} color="blue" />}{q > 0 && <Span from={map(Math.min(b, x))} to={map(Math.max(b, x))} y={y - 74} color="red" />}
      <T x={280} y={48} size={17} bold><tspan fill={tone('blue')}>{say(nice(p))}</tspan> + <tspan fill={tone('red')}>{say(nice(q))}</tspan> = <tspan fill={tone(best ? 'green' : 'ink')}>{say(nice(p + q))}</tspan></T>
      <Handle x={map(x)} y={y} color="warn" label="Yolcunun yeri" now={Math.round(x)} min={-4} max={14} onMove={([px]) => move(map.invert(px))} onStep={(k) => move(Math.round(x) + k)} />
      <rect x={34} y={top} width={p * u} height="26" fill={soft('blue', 70)} /><rect x={34 + p * u} y={top} width={q * u} height="26" fill={soft('red', 70)} />
      <Line from={[34 + min * u, top - 10]} to={[34 + min * u, top + 36]} color="green" width={3} /><T x={34 + min * u} y={top + 50} dy=".5em" size={14} bold color="green">evlerin arası {min}</T>
    </Stage>
    <Range label="Yolcu $x$" color="warn" value={Math.round(x)} min={-4} max={14} onChange={(v) => set({ x: v })} />
    <Live color={best ? 'green' : 'navy'}>{best ? `$|${inside(a)}| + |${inside(b)}| = ${min}$: en küçük değer. Evlerin arasındasın.` : `Toplam ${say(nice(p + q))}. Evlerin dışındasın; ${say(nice(p + q - min))} fazla yol var.`}</Live>
  </>;
}

export default { uzaklik: Uzaklik, katlama: Katlama, bant: Bant, toplam: Toplam };
