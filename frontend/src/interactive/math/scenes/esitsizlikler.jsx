import { Axis, Handle, Line, Live, Pills, Range, Stage, Stepper, T, Tools, scaleOf, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { coef, mark, rat, say, signed, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));

/** Üstte a ve b, altta k·a ve k·b; k < 0 olunca bağlar kesişir. */
function Ayna({ s, set }) {
  const { a, b, k } = s; const map = scaleOf(-15, 15, 26, 534); const y1 = 88; const y2 = 212; const A = nice(k * a); const B = nice(k * b); const flip = A > B; const same = A === B;
  const dot = (v, y, color, text, up) => <g key={text + y}><circle cx={map(v)} cy={y} r="10" fill={tone(color)} /><T x={map(v)} y={up ? y - 20 : y + 46} size={15} bold color={color} halo>{text}</T></g>;
  return <>
    <Stage h={276} label={`${a} ve ${b} sayılarının ${k} katı`}>
      <Axis map={map} min={-15} max={15} step={5} y={y1} /><Axis map={map} min={-15} max={15} step={5} y={y2} />
      <Line from={[map(a), y1 + 12]} to={[map(A), y2 - 12]} color="blue" width={2.6} dashed={flip} /><Line from={[map(b), y1 + 12]} to={[map(B), y2 - 12]} color="red" width={2.6} dashed={flip} />
      {dot(a, y1, 'blue', 'a', true)}{dot(b, y1, 'red', 'b', true)}{same ? dot(A, y2, 'purple', 'ka = kb', false) : <>{dot(A, y2, 'blue', 'ka', false)}{dot(B, y2, 'red', 'kb', false)}</>}
      <T x={280} y={28} size={17} bold color={flip ? 'red' : 'green'}>{same ? 'ayırt edilemiyor' : flip ? 'sıra döndü' : 'sıra aynı'}</T>
    </Stage>
    <Range label="Çarpan k" color="purple" value={k} min={-3} max={3} step={1} onChange={(v) => set({ k: v })} />
    <Tools><Stepper label="$a$" color="blue" value={a} min={-5} max={b - 1} onChange={(v) => set({ a: v })} /><Stepper label="$b$" color="red" value={b} min={a + 1} max={5} onChange={(v) => set({ b: v })} /></Tools>
    <Live color={flip ? 'red' : 'green'}>{`$${a} < ${b}$. Çarpan $${tex(nice(k))}$: $${tex(A)} ${same ? '=' : flip ? '>' : '<'} ${tex(B)}$.${same ? ' 0 ile çarpınca sıra bilgisi kaybolur.' : flip ? ' Eksi çarpan sıfıra göre yansıttı.' : ''}`}</Live>
  </>;
}

/** m·x + n < r: denenen x'ler iz bırakır, istenirse çözüm boyanır. */
function Cozum({ s, set }) {
  const { m, n, r, x, seen, show } = s; const map = scaleOf(-8, 8, 34, 526); const y = 168; const v = m * x + n; const ok = v < r; const edge = (r - n) / m; const right = m < 0; const inside = Math.abs(edge) <= 8;
  const move = (t) => { const next = Math.max(-8, Math.min(8, Math.round(t))); if (next !== x || !(x in seen)) set({ x: next, seen: { ...seen, [x]: ok, [next]: m * next + n < r } }); };
  const change = (patch) => set({ ...patch, seen: {} }); const from = right ? Math.max(edge, -8) : -8; const to = right ? 8 : Math.min(edge, 8);
  return <>
    <Stage h={236} label={`${m}x + ${n} < ${r} eşitsizliği`}>
      <T x={280} y={34} size={18} bold>x = {say(x)}</T><T x={280} y={76} size={22} bold color={ok ? 'green' : v === r ? 'warn' : 'red'}>{say(v)} {ok ? '<' : v === r ? '=' : '>'} {say(r)} {ok ? '✓' : '✗'}</T>
      {show === 1 && to > from && <rect x={map(from)} y={y - 9} width={map(to) - map(from)} height="18" rx="9" fill={soft('green', 46)} />}
      <Axis map={map} min={-8} max={8} step={1} y={y} every={2} />
      {Object.entries(seen).map(([t, good]) => <circle key={t} cx={map(Number(t))} cy={y - 24} r="6" fill={tone(good ? 'green' : 'red')} />)}
      {show === 1 && inside && <><circle cx={map(edge)} cy={y} r="9" fill="var(--surface)" stroke={tone('green')} strokeWidth="3.4" /><T x={map(edge)} y={224} size={14} bold color="green">sınır {say(rat(r - n, m))}</T></>}
      <Handle x={map(x)} y={y} color="warn" label="x değeri" now={x} min={-8} max={8} onMove={([px]) => move(map.invert(px))} onStep={(d) => move(x + d)} />
    </Stage>
    <Tools><Stepper label="$x$ katsayısı" value={m} min={-4} max={4} onChange={(w) => change({ m: w || (m > 0 ? -1 : 1) })} /><Stepper label="Sabit" value={n} min={-9} max={9} onChange={(w) => change({ n: w })} /><Stepper label="Sağ taraf" value={r} min={-12} max={12} onChange={(w) => change({ r: w })} /></Tools>
    <Pills label="Çözüm" value={show} onChange={(w) => set({ show: w })} options={[[0, 'Gizle'], [1, 'Boya']]} />
    <Live color={ok ? 'green' : 'red'}>{`$${coef(m, 'x')} ${n ? signed(n) : ''} < ${r}$ için $x = ${x}$ ${ok ? 'sağlıyor' : v === r ? 'sınırda: eşit, sağlamıyor' : 'sağlamıyor'}.${show ? ` Çözüm: $x ${right ? '>' : '<'} ${tex(rat(r - n, m))}$${m < 0 ? ' (eksiye bölündü, yön döndü)' : ''}.` : ''}`}</Live>
  </>;
}

const OPS = { carp: ['x · y', (x, y) => x * y, '\\cdot'], topla: ['x + y', (x, y) => x + y, '+'], cikar: ['x − y', (x, y) => x - y, '-'] };
const wrap = (v) => (v < 0 ? `(${v})` : v);
/** x ve y aralıklarının dikdörtgeni; köşe değerleri yazılı, nokta sürüklenir. */
function Kose({ s, set }) {
  const { a, b, c, d, op, px, py } = s; const [name, f, sign] = OPS[op]; const list = [[a, c], [a, d], [b, c], [b, d]]; const values = list.map(([x, y]) => f(x, y)); const max = Math.max(...values); const min = Math.min(...values); const v = f(px, py);
  const items = [{ type: 'poly', points: [[a, c], [b, c], [b, d], [a, d]], closed: true, color: 'blue', fill: 'blue', fillOpacity: 0.12 },
    ...list.map(([x, y], i) => ({ type: 'point', x, y, r: 6, color: values[i] === max ? 'green' : values[i] === min ? 'red' : 'navy', label: String(values[i]).replace('-', '−'), dx: x === a ? -8 : 8, dy: y === c ? 20 : -9, anchor: x === a ? 'end' : 'start' })),
    { type: 'point', x: px, y: py, r: 9, color: 'warn', snap: 1, aria: 'Seçilen çift', onDrag: (x, y) => set({ px: Math.max(a, Math.min(b, Math.round(x))), py: Math.max(c, Math.min(d, Math.round(y))) }) }];
  return <>
    <Plot x={[-8, 8]} y={[-8, 8]} height={350} items={items} xTickStep={2} yTickStep={2} ariaLabel="x ve y aralıklarının dikdörtgeni" />
    <Pills label="İşlem" value={op} onChange={(w) => set({ op: w })} options={Object.entries(OPS).map(([k, w]) => [k, w[0]])} />
    <Tools><Stepper label="$x$" color="blue" value={px} min={a} max={b} onChange={(w) => set({ px: w })} /><Stepper label="$y$" color="blue" value={py} min={c} max={d} onChange={(w) => set({ py: w })} /></Tools>
    <Live color={v === max ? 'green' : v === min ? 'red' : 'navy'}>{`$${wrap(px)} ${sign} ${wrap(py)} = ${v}$. ${v === max ? `${name} en büyük değerinde.` : v === min ? `${name} en küçük değerinde.` : 'Köşelere git: uç değerler orada.'}`}</Live>
  </>;
}

const ROWS = [['x', (x) => x, 'blue', 'x'], ['x²', (x) => x * x, 'red', 'x^2'], ['x³', (x) => x ** 3, 'green', 'x^3'], ['1/x', (x) => 1 / x, 'warn', '\\frac{1}{x}']];
/** x, x², x³, 1/x: sıfırdan başlayan dört çubuk. */
function Kuvvet({ s, set }) {
  const { x } = s; const map = scaleOf(-4, 4, 60, 520); const list = ROWS.map(([name, f, color, t]) => ({ name, v: x === 0 && name === '1/x' ? null : f(x), color, t })); const known = list.filter((r) => r.v !== null); const order = [...known].sort((p, q) => p.v - q.v); const parts = order.map((r, i) => (i ? `${Math.abs(r.v - order[i - 1].v) < 1e-9 ? '=' : '<'} ` : '') + r.t).join(' ');
  return <>
    <Stage h={256} label={`x = ${say(nice(x))} için dört değer`}>
      {[-1, 0, 1].map((v) => <Line key={v} from={[map(v), 14]} to={[map(v), 206]} color={v ? 'slate' : 'ink'} dashed={!!v} width={v ? 1.4 : 2} />)}
      {list.map((r, i) => { const y = 34 + i * 46; if (r.v === null) return <T key={r.name} x={map(0) + 60} y={y + 5} size={14} color="warn">1/0 tanımsız</T>; const w = Math.max(-4, Math.min(4, r.v)); return <g key={r.name}><rect x={Math.min(map(0), map(w))} y={y - 13} width={Math.abs(map(w) - map(0))} height="26" rx="4" fill={soft(r.color, 46)} stroke={tone(r.color)} strokeWidth="2" />{Math.abs(r.v) > 4 && <T x={map(w) + (r.v > 0 ? 12 : -12)} y={y + 6} size={18} bold color={r.color}>{r.v > 0 ? '›' : '‹'}</T>}</g>; })}
      {list.map((r, i) => <T key={`n${r.name}`} x={r.v !== null && r.v < 0 ? map(1) + 10 : map(-1) - 10} y={39 + i * 46} size={14} anchor={r.v !== null && r.v < 0 ? 'start' : 'end'} bold color={r.color} halo>{r.name}{r.v === null ? '' : ` ${mark(r.v)}`}</T>)}
      <Line from={[map(-4), 212]} to={[map(4), 212]} width={1.6} />{[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => <T key={v} x={map(v)} y={236} size={13}>{say(v)}</T>)}
    </Stage>
    <Range label="$x$" color="blue" value={nice(x)} min={-2.5} max={2.5} step={0.1} onChange={(v) => set({ x: nice(v) })} />
    <Live>{`Sıra: $${parts}$.`}</Live>
  </>;
}

export default { ayna: Ayna, cozum: Cozum, kose: Kose, kuvvet: Kuvvet };
