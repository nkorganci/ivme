import { Dot, Hop, Line, Live, Move, Pills, Range, Span, Stage, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace } from '../kit.jsx';
import { ek, poly, range, rat, signed, tex } from '../make.js';
import { CLIFF, FEET, SIDE, SPAN, SPOT, WALL, alive, primes, reach, whole } from '../topics/logaritma.js';
import { SHIFT, pow, power } from '../topics/ustel-fonksiyon.js';
import { Tur, Value } from './ustel-fonksiyon.jsx';

const Point = ({ p, color = 'green', r = 9, hollow = false }) => <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? tone('surface') : tone(color)} stroke={tone(color)} strokeWidth="3" />;
const log = (b) => (b === 10 ? '\\log' : /^\d$/.test(String(b)) ? `\\log_${b}` : `\\log_{${b}}`);

/** 1'den başlayıp taban kadar çarpa çarpa gidilen yol; adım sayısı logaritmadır. */
function Zincir({ s, set }) {
  const { a, k } = s; const [lo, hi, half] = SPAN[a]; const X = scaleOf(lo, hi, 92, 520); const Y = 116; const v = reach(a, k); const dir = Math.sign(k); const full = Math.floor(Math.abs(k)); const part = !Number.isInteger(k); const kTex = part ? `\\frac{${2 * k}}{2}` : k; const kDisplay = part ? `\\dfrac{${2 * k}}{2}` : k; const marks = [...range(lo, hi), ...(part ? [k] : [])];
  return <>
    <Stage h={222} label={`Taban ${a}: 1’den ${say(k)} adımda ${say(v)}`}>
      <Line from={[76, Y]} to={[540, Y]} color="slate" width={2} />{[['sayı', Y + 38], ['adım', Y + 84]].map(([name, y]) => <T key={name} x={8} y={y} size={13} bold anchor="start" color="slate">{name}</T>)}
      {marks.map((j) => { const on = j === k; return <g key={j}><Line from={[X(j), Y - 6]} to={[X(j), Y + 6]} color="slate" width={2} /><T x={X(j)} y={Y + 38} size={on ? 17 : 13} bold={on} color={on ? 'green' : 'slate'}>{say(reach(a, j))}</T><T x={X(j)} y={Y + 84} size={on ? 17 : 13} bold={on} color={on ? 'purple' : 'slate'}>{Number.isInteger(j) ? say(j) : `${say(2 * j)}/2`}</T></g>; })}
      {range(0, full - 1).map((j) => <Hop key={j} from={X(dir * j)} to={X(dir * (j + 1))} y={Y - 8} up={28} color={dir > 0 ? 'green' : 'red'} label={`${dir > 0 ? '×' : '÷'}${a}`} />)}
      {part && <Hop from={X(dir * full)} to={X(k)} y={Y - 8} up={20} color="warn" label={`${dir > 0 ? '×' : '÷'}${half}`} />}
      <Dot x={X(0)} y={Y} r={7} color="navy" /><Dot x={X(k)} y={Y} r={10} color="green" />
    </Stage>
    <Range label="adım sayısı" value={k} min={lo} max={hi} step={half ? 0.5 : 1} onChange={(x) => set({ k: x })} color="purple" />
    <Pills label="taban" value={a} onChange={(b) => set({ a: b, k: Math.max(SPAN[b][0], Math.min(SPAN[b][1], SPAN[b][2] ? k : Math.trunc(k))) })} options={[2, 4, 9, 10].map((b) => [b, `$${b}$`])} />
    <Live color="green">{`$${a}^{${kTex}} = ${tex(v)}$ demek, $${log(a)} ${tex(v)} = ${kDisplay}$ demek.${part ? ` Yarım adımın katı ${half}, çünkü $${half} \\cdot ${half} = ${a}$.` : k === 0 ? ' Hiç adım atmadın.' : k < 0 ? ' Geri adım: bölmek.' : ''}`}</Live>
  </>;
}

const COL = (x) => 118 + (x + 2) * 29;
/** log_{x-p}(q-x): her satır bir koşul; en altta üçünden de geçen tam sayılar. */
function Elek({ s, set }) {
  const { p, q, ic, tb, bir } = s; const left = alive(s); const rows = [['iç > 0', ic, (x) => x < q], ['taban > 0', tb, (x) => x > p], ['taban ≠ 1', bir, (x) => x !== p + 1]]; const base = p ? `x ${p < 0 ? '+' : '-'} ${Math.abs(p)}` : 'x'; const open = [ic, tb, bir].filter(Boolean).length;
  return <>
    <Stage h={206} label={`log tabanı x eksi ${say(p)}, içi ${say(q)} eksi x: ${open} elek açık, kalan tam sayılar ${left.map((x) => say(x)).join(', ') || 'yok'}`}>
      {rows.map(([name, on, ok], r) => { const y = 10 + r * 42; return <g key={name} opacity={on ? 1 : 0.28}><T x={6} y={y + 15} dy=".35em" size={13} bold anchor="start" color={on ? 'ink' : 'slate'}>{name}</T>{range(-2, 12).map((x) => <Tile key={x} x={COL(x)} y={y} w={26} h={30} rx={6} color={!on ? 'slate' : ok(x) ? 'ok' : 'bad'} label={on && !ok(x) ? '×' : ''} size={14} />)}</g>; })}
      <T x={6} y={172} dy=".35em" size={13} bold anchor="start">kalan x</T>{range(-2, 12).map((x) => { const on = left.includes(x); return <Tile key={x} x={COL(x)} y={152} w={26} h={40} rx={6} color={on ? 'green' : 'slate'} strong={on} dashed={!on} opacity={on ? 1 : 0.45} label={say(x)} size={12} />; })}
    </Stage>
    <Range label="$p$" value={p} min={-3} max={8} onChange={(x) => set({ p: x })} color="warn" /><Range label="$q$" value={q} min={0} max={12} onChange={(x) => set({ q: x })} color="blue" />
    <Tools><Switch label={`iç pozitif: $x < ${q}$`} checked={ic} onChange={(x) => set({ ic: x })} /><Switch label={`taban pozitif: $x > ${p}$`} checked={tb} onChange={(x) => set({ tb: x })} /><Switch label={`taban 1 değil: $x \\neq ${p + 1}$`} checked={bir} onChange={(x) => set({ bir: x })} /></Tools>
    <Live color={open < 3 ? 'warn' : left.length ? 'green' : 'bad'}>{`$\\log_{${base}}(${q} - x)$: ${open < 3 ? `${open} elek açık; hepsini açmadan karar verme.` : left.length ? `üç elekten **${left.length} tam sayı** geçti: ${left.map((x) => say(x)).join(', ')}.` : 'üç elekten hiçbir tam sayı geçmedi.'}`}</Live>
  </>;
}

const RX = (v) => 30 + 250 * Math.log10(v);
const MAIN = [1, 2, 3, 5, 10, 20, 30, 50, 100];
const three = (v) => Number(v.toFixed(3));
/** İki logaritmik cetvel: alttaki a hizasına kayar, altta b, üstte a·b okunur. */
function Cetvel({ s, set }) {
  const { a, b } = s; const [A, B] = [Math.round(a), Math.round(b)]; const [xa, xb] = [RX(a), RX(a * b)]; const far = (x, list) => list.every((o) => Math.abs(o - x) > 25); const [la, lab] = [three(Math.log10(A)), three(Math.log10(A * B))];
  return <>
    <Stage h={216} label={`Alttaki cetvelin 1’i ${A} hizasında; altta ${B}, üstte ${A * B} okunuyor`}>
      {a * b > 1.05 && <Span from={RX(1)} to={xb} y={42} color="green" label={`log ${A * B}`} />}{a > 1.05 && <Span from={RX(1)} to={xa} y={84} color="blue" label={`log ${A}`} />}{b > 1.05 && <Span from={xa} to={xb} y={84} color="red" label={`log ${B}`} />}
      <rect x={10} y={98} width={540} height={50} rx={8} fill={soft('warn', 16)} stroke={tone('warn')} strokeWidth="2" /><rect x={xa - 18} y={152} width={286} height={50} rx={8} fill={soft('purple', 12)} stroke={tone('purple')} strokeWidth="2" />
      {[...range(1, 10), ...range(20, 100, 10)].map((v) => <Line key={v} from={[RX(v), 148]} to={[RX(v), MAIN.includes(v) ? 134 : 140]} color="slate" width={1.6} />)}{range(1, 10).map((v) => <Line key={v} from={[xa + 250 * Math.log10(v), 152]} to={[xa + 250 * Math.log10(v), MAIN.includes(v) ? 166 : 160]} color="slate" width={1.6} />)}
      {MAIN.filter((v) => far(RX(v), [xa, xb])).map((v) => <T key={v} x={RX(v)} y={126} size={12} color="slate">{v}</T>)}{[1, 2, 3, 5, 10].filter((v) => far(RX(v), [RX(1), RX(b)])).map((v) => <T key={v} x={xa + 250 * Math.log10(v)} y={190} size={12} color="slate">{v}</T>)}
      <Line from={[xb, 98]} to={[xb, 202]} color="green" width={3} dashed />{B > 1 && <T x={xa} y={126} size={15} bold halo color="blue">{A}</T>}<T x={xb} y={126} size={16} bold halo color="green">{A * B}</T>{B > 1 && <T x={xa} y={190} size={13} bold halo color="purple">1</T>}<T x={xb} y={190} size={16} bold halo color="red">{B}</T>
    </Stage>
    <Range label="alttaki cetveli kaydır: $a$" value={A} min={1} max={10} onChange={(x) => set({ a: x })} color="blue" />
    <Range label="altta oku: $b$" value={B} min={1} max={10} onChange={(x) => set({ b: x })} color="red" />
    <Live color="green">{`$\\log ${A} + \\log ${B} \\approx ${tex(la)} + ${tex(three(lab - la))} = ${tex(lab)} \\approx \\log ${A * B}$. Uzunluklar toplandı, sayılar çarpıldı.`}</Live>
  </>;
}

const JX = (j) => 40 + 60 * j;
const FOOT = [[1, '2'], [2, '4'], [3, '8'], [4, '16'], [-1, '\\dfrac{1}{2}']];
/** 1'den 2^e'ye: üstte 2'lik küçük adımlar, altta tabanı 2^m olan adımlar. */
function Adimlar({ s, set }) {
  const { e, m } = s; const back = m < 0; const full = back ? 0 : Math.floor(e / m); const over = back ? 0 : e % m; const R = rat(e, m); const name = back ? '1/2' : String(2 ** m); const Row = ({ y, text, color }) => <T x={12} y={y} size={14} bold anchor="start" color={color}>{text}</T>;
  return <>
    <Stage h={300} label={`1 ile ${2 ** e} arası: taban 2 ile ${e} adım, taban ${name} ile ${say(R)} adım`}>
      {[106, 264].map((y) => <Line key={y} from={[20, y]} to={[540, y]} color="slate" width={2} />)}<Row y={24} text={`taban 2: ${e} adım`} color="blue" /><Row y={182} text={`taban ${name}: ${say(R)} adım`} color={back ? 'red' : 'purple'} />
      {range(0, e - 1).map((j) => <Hop key={j} from={JX(j)} to={JX(j + 1)} y={98} up={22} color="blue" label="×2" size={13} />)}
      {range(0, e).map((j) => <g key={j}><Dot x={JX(j)} y={106} r={j === 0 || j === e ? 7 : 4} color={j === e ? 'green' : 'navy'} /><T x={JX(j)} y={132} size={j === e ? 15 : 12} bold={j === e} color={j === e ? 'green' : 'slate'}>{2 ** j}</T></g>)}
      {range(0, full - 1).map((j) => <Hop key={j} from={JX(m * j)} to={JX(m * (j + 1))} y={256} up={m > 1 ? 32 : 22} color="purple" label={`×${2 ** m}`} />)}
      {over > 0 && <><path d={`M${JX(m * full)},256Q${JX(m * full + m / 2)},${256 - 64} ${JX(m * (full + 1))},256`} fill="none" stroke={tone('purple')} strokeWidth="1.8" strokeDasharray="5 5" opacity="0.4" className="may-overflow" /><Line from={[JX(m * full), 264]} to={[JX(e), 264]} color="warn" width={8} /></>}
      {back && range(0, e - 1).map((j) => <Hop key={j} from={JX(j + 1)} to={JX(j)} y={256} up={22} color="red" label="×1/2" size={12} />)}
      <Dot x={JX(0)} y={264} r={7} color="navy" /><Dot x={JX(e)} y={264} r={7} color="green" /><T x={JX(0)} y={290} size={12} color="slate">1</T><T x={JX(e)} y={290} size={15} bold color="green">{2 ** e}</T>
    </Stage>
    <Range label="varılacak sayı" value={e} min={1} max={8} onChange={(x) => set({ e: x })} format={(x) => `$${2 ** x}$`} color="green" />
    <Pills label="taban" value={m} onChange={(x) => set({ m: x })} options={FOOT.map(([k, t]) => [k, `$${t}$`])} />
    <Live color={back ? 'red' : 'purple'}>{m === 1 ? `$\\log_2 ${2 ** e} = ${e}$: ${e} küçük adım.` : back ? `Taban $\\dfrac{1}{2}$ küçültür; ${ek(2 ** e, 'den')} 1’e **${e} adımda** döner. Ters yön: $\\log_{\\frac{1}{2}} ${2 ** e} = -${e}$.` : `$${log(2 ** m)} ${2 ** e} = \\dfrac{\\log_2 ${2 ** e}}{\\log_2 ${2 ** m}} = \\dfrac{${e}}{${m}}${R.d === 1 || R.n !== e ? ` = ${tex(R)}` : ''}$.${over ? ` ${full ? `${full} tam adım ve bir adımın` : 'Bir adımın'} $${tex(rat(over, m))}$ kadarı.` : ''}`}</Live>
  </>;
}

const POSTS = { 2: 7, 3: 5, 10: 3 };
/** Tabanın kuvvetleri çit; sayı hangi iki çitin arasında? */
function Cit({ s, set }) {
  const { a, n } = s; const K = POSTS[a]; const X = (u) => 40 + (480 * u) / K; const k = whole(a, n); const u = Math.log(n) / Math.log(a); const exact = a ** k === n;
  return <>
    <Stage h={232} label={`Taban ${a}: ${n} sayısı ${a ** k} ile ${a ** (k + 1)} arasında, logaritmasının tam kısmı ${k}`}>
      <rect x={X(k)} y={70} width={X(k + 1) - X(k)} height={72} fill={soft('green', 24)} /><Line from={[20, 142]} to={[540, 142]} color="slate" width={2} /><T x={Math.max(90, Math.min(470, X(k + 0.5)))} y={26} size={15} bold color="green">{`tam kısım: ${k}`}</T>
      {range(0, K).map((j) => <g key={j}><Line from={[X(j), 70]} to={[X(j), 142]} color={j === k || j === k + 1 ? 'navy' : 'slate'} width={j === k || j === k + 1 ? 6 : 3} /><T x={X(j)} y={60} size={14} bold color="purple">{j}</T><T x={X(j)} y={172} size={j === k || j === k + 1 ? 14 : 12} bold={j === k || j === k + 1} color={j === k || j === k + 1 ? 'navy' : 'slate'}>{a ** j}</T></g>)}
      <Line from={[X(u), 78]} to={[X(u), 196]} color="red" width={3} /><Point p={[X(u), 106]} color="red" /><T x={X(u)} y={220} size={17} bold color="red">{n}</T>
    </Stage>
    <Range label="sayı $n$" value={n} min={1} max={100} onChange={(x) => set({ n: x })} color="red" />
    <Pills label="taban" value={a} onChange={(x) => set({ a: x })} options={[2, 3, 10].map((b) => [b, `$${b}$`])} />
    <Live color="green">{exact ? `$${log(a)} ${n} = ${k}$: tam çitin üstünde, yeni aralığın **ilk** sayısı.` : `$${a}^{${k}} = ${a ** k} < ${n} < ${a ** (k + 1)} = ${a}^{${k + 1}}$. Öyleyse $${k} < ${log(a)} ${n} < ${k + 1}$.${a === 10 ? ` Basamak sayısı ${k + 1}.` : ''}`}</Live>
  </>;
}

const AX = (v) => 98 + 24 * v;
const AY = (v) => 228 - 24 * v;
const LOW = -3.1; const HIGH = 8.7;
/** y = log_a x (mavi) ile y = a^x (yeşil), y = x aynasında. */
function Ayna({ s, set }) {
  const { t, i } = s; const [m, e] = [SIDE[t], SPOT[i]]; const x = 2 ** e; const y = rat(e, m); const v = e / m; const A = power(rat(2), m); const N = power(rat(2), e); const pts = range(0, 120).map((j) => 2 ** (-3.4 + (6.6 * j) / 120)).map((u) => [u, Math.log2(u) / m]).filter(([u, w]) => u <= HIGH && w >= LOW && w <= HIGH); const sign = Math.sign(v);
  const side = (big) => (big > 0 ? '> 1' : big < 0 ? '< 1' : '= 1');
  return <>
    <Stage h={306} label={`Taban ${say(A)}, sayı ${say(N)}: logaritma ${say(y)}`}>
      <Line from={[AX(LOW), AY(0)]} to={[AX(HIGH), AY(0)]} color="slate" width={1.8} /><Line from={[AX(0), AY(LOW)]} to={[AX(0), AY(HIGH)]} color="slate" width={1.8} /><Line from={[AX(LOW), AY(LOW)]} to={[AX(HIGH), AY(HIGH)]} color="slate" width={1.6} dashed />
      {[1, 4, 8].map((u) => <g key={u}><Line from={[AX(u), AY(0) - 4]} to={[AX(u), AY(0) + 4]} color="slate" width={1.6} /><T x={AX(u)} y={AY(0) + (m > 0 ? 24 : -10)} size={12} halo color="slate">{u}</T></g>)}
      <path d={trace(pts.map(([u, w]) => [AX(w), AY(u)]))} fill="none" stroke={soft('green', 55)} strokeWidth="4" strokeLinecap="round" /><path d={trace(pts.map(([u, w]) => [AX(u), AY(w)]))} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />
      <Line from={[AX(x), AY(v)]} to={[AX(v), AY(x)]} color="ink" width={1.6} dashed /><Point p={[AX(1), AY(0)]} color="warn" r={5} /><Point p={[AX(v), AY(x)]} color="green" r={8} /><Point p={[AX(x), AY(v)]} color="blue" />
      <Value x={440} w={168} y={28} name={`taban ${side(m)}`} value={say(A)} color="navy" /><Value x={440} w={168} y={120} name={`sayı ${side(e)}`} value={say(N)} color="navy" /><Value x={440} w={168} y={212} name={sign > 0 ? 'log pozitif' : sign < 0 ? 'log negatif' : 'log sıfır'} value={say(y)} color={sign > 0 ? 'ok' : sign < 0 ? 'bad' : 'slate'} />
    </Stage>
    <Pills label="taban $a$" value={t} onChange={(k) => set({ t: k })} options={SIDE.map((k, j) => [j, `$${tex(power(rat(2), k))}$`])} />
    <Range label="sayı $x$" value={i} min={0} max={SPOT.length - 1} onChange={(k) => set({ i: k })} format={(k) => `$${tex(power(rat(2), SPOT[k]))}$`} color="blue" />
    <Live color={sign > 0 ? 'ok' : sign < 0 ? 'bad' : 'warn'}>{`$${log(tex(A).replace('dfrac', 'frac'))} ${tex(N)} = ${tex(y)}$. ${sign > 0 ? 'Taban ile sayı 1’in **aynı** yanında: pozitif.' : sign < 0 ? 'Taban ile sayı 1’in **ayrı** yanında: negatif.' : 'Her tabanda böyle: hiç adım atmadan 1’desin.'}`}</Live>
  </>;
}

const BRICK = { 2: 'blue', 3: 'red', 5: 'green' };
/** Tuğlanın boyu: log p; ya da 2'lik (3'lük) tuğla 1 sayılır, ötekiler harf olur. */
const UNIT = { 0: { 2: '\\log 2', 3: '\\log 3', 5: '\\log 5' }, 2: { 2: '1', 3: 'a', 5: 'b' }, 3: { 2: 'a', 3: '1', 5: 'b' } };
const boy = (n, o) => [2, 3, 5].map((p) => [UNIT[o][p], primes(n).filter((q) => q === p).length]).filter(([, k]) => k).map(([u, k]) => (u === '1' ? k : `${k > 1 ? k : ''}${u}`)).join(' + ');
const asal = (n) => [2, 3, 5].map((p) => [p, primes(n).filter((q) => q === p).length]).filter(([, k]) => k).map(([p, k]) => (k > 1 ? `${p}^${k}` : p)).join(' \\cdot ');
/** Sayı ile taban asal tuğlalardan kurulur; tuğlanın boyu logaritması. Üst boy ÷ alt boy = logaritma. */
function Tugla({ s, set }) {
  const { n, b, o } = s; const wide = (m) => 240 * Math.log10(m); const lay = (m) => primes(m).reduce((L, p) => [...L, { p, x: L.length ? L.at(-1).x + wide(L.at(-1).p) : 40 }], []);
  const u = Math.log(n) / Math.log(b); const whole = Math.abs(u - Math.round(u)) < 1e-9; const more = range(1, Math.ceil(u - 1e-9) - 1).filter((j) => 40 + (j + 1) * wide(b) < 556); const small = o ? `log${o === 2 ? '₂' : '₃'}` : 'log'; const letters = [[2, 'a'], [3, 'a'], [5, 'b']].filter(([p]) => o && p !== o && (n * b) % p === 0).map(([p, v]) => `$${v} = \\log_${o} ${p}$`).join(', ');
  const row = (m, y) => lay(m).map(({ p, x }, i) => <g key={i}><Tile x={x} y={y} w={wide(p)} h={58} rx={8} color={BRICK[p]} strong /><T x={x + wide(p) / 2} y={y + 20} dy=".35em" size={17} bold color="surface">{p}</T><T x={x + wide(p) / 2} y={y + 43} dy=".35em" size={12} color="surface">{UNIT[o][p].replace('\\', '')}</T></g>);
  return <>
    <Stage h={248} label={`${n} sayısının tuğlaları ${primes(n).join(', ')}; ${b} tabanının tuğlaları ${primes(b).join(', ')}. Boyların oranı ${say(u, 2)}`}>
      <Span from={40} to={40 + wide(n)} y={44} color="navy" label={`${small} ${n}`} />{row(n, 52)}
      {more.map((j) => <Tile key={j} x={40 + j * wide(b)} y={136} w={wide(b)} h={58} rx={8} color="slate" dashed opacity={0.55} label={`${small} ${b}`} size={12} />)}{row(b, 136)}<Span from={40} to={40 + wide(b)} y={202} below color="warn" label={`${small} ${b}`} />
    </Stage>
    <Range label="sayı" value={WALL.indexOf(n)} min={0} max={WALL.length - 1} onChange={(i) => set({ n: WALL[i] })} format={(i) => `$${WALL[i]}$`} color="navy" />
    <Pills label="taban" value={b} onChange={(x) => set({ b: x })} options={FEET.map((x) => [x, `$${x}$`])} />
    <Pills label="ölçü" value={o} onChange={(x) => set({ o: x })} options={[[0, '$\\log$'], [2, '2’lik tuğla 1'], [3, '3’lük tuğla 1']]} />
    <Live color="navy">{`${primes(n).length > 1 ? `$${n} = ${asal(n)}$` : `${n} asal: tek tuğla`}. ${o ? `${letters ? `Ölçü ${o === 2 ? '2’lik' : '3’lük'} tuğla: ${letters}. Oran: ` : ''}$${log(b)} ${n} = ${boy(b, o) === '1' ? boy(n, o) : `\\dfrac{${boy(n, o)}}{${boy(b, o)}}`}$${whole && boy(b, o) !== '1' ? ` $= ${Math.round(u)}$` : ''}.` : b === 10 ? `Boyu: $\\log ${n} ${primes(n).length > 1 ? `= ${boy(n, 0)}${n === 10 ? ' = 1' : ''}` : `\\approx ${tex(Math.log10(n), 3)}`}$.${n % 5 === 0 && n !== 10 ? ' Altta 2 ile 5 yan yana tam 1 boy: $\\log 5 = 1 - \\log 2$.' : ''}` : `Üst boy ÷ alt boy: $${log(b)} ${n} = \\dfrac{${boy(n, 0)}}{${boy(b, 0)}} ${whole ? `= ${Math.round(u)}` : `\\approx ${tex(u, 2)}`}$.`}`}</Live>
  </>;
}

/** Her kare bir 2 çarpanı: satır taban, satır sayısı üs. Dikdörtgen dönünce taban ile içteki sayı yer değiştirir. */
function Alan({ s, set }) {
  const { p, q, d } = s; const [a, b] = [2 ** p, 2 ** q]; const [base, inner, wide, tall] = d ? [b, a, q, p] : [a, b, p, q];
  return <>
    <Stage h={268} label={`${base} üzeri log₂ ${inner}: ${tall} satır, her satırda ${wide} tane 2; hepsi ${2 ** (p * q)}`}>
      {range(0, 3).flatMap((i) => range(0, 3).map((j) => { const on = i < p && j < q; return <Move key={`${i}-${j}`} x={36 + 52 * (d ? j : i)} y={26 + 54 * (d ? i : j)} opacity={on ? 1 : 0}><Tile x={0} y={0} w={46} h={48} rx={9} color={j % 2 ? 'purple' : 'blue'} strong label="2" size={18} /></Move>; }))}
      {range(0, tall - 1).map((r) => <T key={r} x={36 + 52 * wide + 8} y={50 + 54 * r} dy=".35em" size={16} bold anchor="start" color="navy">{`= ${base}`}</T>)}
      <Value y={26} name="taban" value={String(base)} color="navy" /><Value y={108} name={`satır: log₂ ${inner}`} value={String(tall)} color="warn" /><Value y={190} name="hepsi çarpılınca" value={say(2 ** (p * q))} color="green" />
    </Stage>
    <Range label="$a$" value={p} min={1} max={4} onChange={(x) => set({ p: x })} format={(x) => `$${2 ** x}$`} color="blue" /><Range label="$b$" value={q} min={1} max={4} onChange={(x) => set({ q: x })} format={(x) => `$${2 ** x}$`} color="purple" />
    <Tools><Switch label="dikdörtgeni çevir" checked={d} onChange={(x) => set({ d: x })} /></Tools>
    <Live color="green">{`$${base}^{\\log_2 ${inner}} = ${base}^{${tall}}$: $${p} \\cdot ${q} = ${p * q}$ tane 2, yani $${2 ** (p * q)}$.${p === q ? ` Taban ile iç aynı: üs kendine çarptı, $2^{${p} \\cdot ${p}}$.` : d ? ` $${a}^{\\log_2 ${b}}$ ile aynı kareler.` : ''}`}</Live>
  </>;
}

const EX = scaleOf(-0.6, 9.8, 24, 392);
const EY = (v) => 132 - 32 * v;
/** Logaritma eğrisi ile y = k çizgisi: çözüm x ekseninde görünür ve hiçbir zaman 0'ın soluna geçmez. */
function Esik({ s, set }) {
  const { t, k, y } = s; const a = CLIFF[t]; const A = a.n / a.d; const K = Math.round(k); const most = t === 1 || t === 2 ? 3 : 2; const edge = power(a, K); const E = A ** k; const up = A > 1; const low = (y === '<') === up; const pts = range(-66, 66).map((j) => j / 20).map((v) => [A ** v, v]).filter(([x]) => x <= 9.8); const hit = pts.filter(([, v]) => (y === '<' ? v <= k : v >= k)); const aTex = tex(a).replace('dfrac', 'frac'); const draw = (L) => trace(L.map(([x, v]) => [EX(x), EY(v)]));
  return <>
    <Stage h={268} label={`y = log taban ${say(a)} x eğrisi, y = ${say(K)} çizgisi; çözüm ${low ? `0 ile ${say(edge)} arası` : `${say(edge)} sayısından büyükler`}`}>
      <rect x={EX(-0.6)} y={16} width={EX(0) - EX(-0.6)} height={222} fill={soft('bad', 22)} />{range(0, 9).map((u) => <g key={u}><Line from={[EX(u), 16]} to={[EX(u), 238]} color={u ? 'line' : 'slate'} width={u ? 1 : 2} /><T x={EX(u)} y={260} size={12} color="slate">{u}</T></g>)}
      <Line from={[EX(-0.6), EY(0)]} to={[EX(9.8), EY(0)]} color="slate" width={2} /><path d={draw(pts)} fill="none" stroke={tone('blue')} strokeWidth="4" strokeLinecap="round" />{hit.length > 1 && <path d={draw(hit)} fill="none" stroke={tone('green')} strokeWidth="8" strokeLinecap="round" opacity="0.75" />}
      <Line from={[EX(0), EY(k)]} to={[EX(9.8), EY(k)]} color="warn" width={3} dashed /><Line from={[EX(E), EY(k)]} to={[EX(E), EY(0)]} color="warn" width={2.4} dashed /><Point p={[EX(E), EY(k)]} color="warn" r={8} />
      <Line from={[EX(low ? 0 : E), EY(0)]} to={[low ? EX(E) : EX(9.8), EY(0)]} color="green" width={9} />{low && <Point p={[EX(0), EY(0)]} color="green" r={8} hollow />}<Point p={[EX(E), EY(0)]} color="green" r={8} hollow />
      <Value y={42} name={`y = ${say(K)} çizgisi`} value={`x = ${say(edge)}`} color="warn" /><Value y={150} name="çözüm" value={low ? `0 < x < ${say(edge)}` : `x > ${say(edge)}`} color="green" size={14} />
    </Stage>
    <Pills label="taban" value={t} onChange={(i) => set({ t: i, k: Math.max(i === 1 || i === 2 ? -3 : -2, Math.min(i === 1 || i === 2 ? 3 : 2, K)) })} options={CLIFF.map((v, i) => [i, `$${tex(v)}$`])} />
    <Range label="çizginin yüksekliği $k$" value={K} min={-most} max={most} onChange={(x) => set({ k: x })} color="warn" /><Pills label="logaritma $k$’den" value={y} onChange={(x) => set({ y: x })} options={[['<', 'küçük'], ['>', 'büyük']]} />
    <Live color={up ? 'green' : 'red'}>{`$${log(aTex)} x ${y} ${K}$. Sınır $${pow(tex(a), K)} = ${tex(edge)}$. Taban ${up ? '1’den büyük, yön **aynı**' : '1’den küçük, yön **döner**'}: $x ${low ? '<' : '>'} ${tex(edge)}$.${low ? ` İç pozitif olmalı: $0 < x < ${tex(edge)}$.` : ''}`}</Live>
  </>;
}

const IX = scaleOf(-4, 6, 40, 520);
/** Kökler t ekseninde toplanır; x = a^t ekseninde aynı adımlar çarpma olur. */
function Ikiz({ s, set }) {
  const { a, p, q } = s; const [P, Q] = [Math.round(p), Math.round(q)]; const sum = P + Q; const val = (t) => say(power(rat(a), t)); const mark = { [P]: 'blue', [Q]: 'purple', [sum]: 'green' };
  return <>
    <Stage h={286} label={`t kökleri ${say(P)} ve ${say(Q)}, toplamları ${say(sum)}; x kökleri ${val(P)} ve ${val(Q)}, çarpımları ${val(sum)}`}>
      {[P, Q, sum].map((t, i) => <Line key={i} from={[IX(t), 96]} to={[IX(t), 172]} color={mark[t]} width={2.4} dashed />)}
      {[96, 172].map((y) => <Line key={y} from={[24, y]} to={[540, y]} color="slate" width={2} />)}<T x={6} y={96} dy=".35em" size={16} bold anchor="start" color="slate">t</T><T x={6} y={172} dy=".35em" size={16} bold anchor="start" color="slate">x</T>
      {range(-4, 6).map((t) => <g key={t}><Line from={[IX(t), 91]} to={[IX(t), 101]} color="slate" width={1.8} /><Line from={[IX(t), 167]} to={[IX(t), 177]} color="slate" width={1.8} /><T x={IX(t)} y={122} size={mark[t] ? 15 : 12} bold={!!mark[t]} halo color={mark[t] ?? 'slate'}>{say(t)}</T><T x={IX(t)} y={200} size={mark[t] ? 14 : 11} bold={!!mark[t]} halo color={mark[t] ?? 'slate'}>{val(t)}</T></g>)}
      {P !== 0 && <Hop from={IX(0)} to={IX(p)} y={88} up={18} color="blue" label="t₁" />}{Q !== 0 && <Hop from={IX(p)} to={IX(p + q)} y={88} up={P * Q < 0 ? 32 : 18} color="purple" label="t₂" />}
      {[p, q, p + q].map((t, i) => { const c = ['blue', 'purple', 'green'][i]; return <g key={c}><Point p={[IX(t), 96]} color={c} r={7} /><Point p={[IX(t), 172]} color={c} r={7} /></g>; })}
      {[['x₁', P, 'blue'], ['x₂', Q, 'purple'], ['x₁ · x₂', sum, 'green']].map(([name, t, c], i) => <Tile key={c} x={24 + 176 * i} y={226} w={160} h={48} rx={12} color={c} strong size={17} label={`${name} = ${val(t)}`} />)}
    </Stage>
    <Pills label="taban" value={a} onChange={(x) => set({ a: x })} options={[2, 3].map((x) => [x, `$${x}$`])} />
    <Range label="$t_1$" value={P} min={-2} max={3} onChange={(x) => set({ p: x })} color="blue" /><Range label="$t_2$" value={Q} min={-2} max={3} onChange={(x) => set({ q: x })} color="purple" />
    <Live color="green">{`$${poly([P * Q, -sum, 1], 't')} = 0$, $t = \\log_${a} x$. Üstte **toplam** $${P} ${signed(Q)} = ${sum}$, altta **çarpım** $${a}^{${sum}} = ${tex(power(rat(a), sum))}$.`}</Live>
  </>;
}

const GX = scaleOf(-3, 8, 26, 392);
const GY = (v) => 130 - 26 * v;
/** y = log_a(x − b) + c: iç 0 iken duvar, iç 1 iken yükseklik c, iç taban iken c + 1. */
function Kayma({ s, set }) {
  const { t, b, c } = s; const a = SHIFT[t]; const A = a.n / a.d; const [B, C] = [Math.round(b), Math.round(c)]; const next = rat(B * a.d + a.n, a.d); const inner = B ? `(x ${signed(-B)})` : 'x'; const aTex = tex(a).replace('dfrac', 'frac'); const plus = (v) => (C ? ` $${v} ${signed(C)} = ${v + C}$` : ` ${v}`);
  return <>
    <Stage h={268} label={`Taban ${say(a)}; duvar x = ${say(B)}; x = ${say(B + 1)} iken yükseklik ${say(C)}; x = ${say(next)} iken yükseklik ${say(C + 1)}`}>
      {range(-3, 8).map((u) => <g key={u}><Line from={[GX(u), 16]} to={[GX(u), 240]} color="line" width={1} />{u % 2 === 0 && <T x={GX(u)} y={262} size={12} color="slate">{say(u)}</T>}</g>)}{[-4, -2, 0, 2, 4].map((v) => <g key={v}><Line from={[GX(-3), GY(v)]} to={[GX(8), GY(v)]} color="line" width={1} /><T x={20} y={GY(v)} dy=".35em" size={12} anchor="end" color="slate">{say(v)}</T></g>)}
      <Line from={[GX(-3), GY(0)]} to={[GX(8), GY(0)]} color="slate" width={2} /><Line from={[GX(0), 16]} to={[GX(0), 240]} color="slate" width={2} /><Line from={[GX(b), 16]} to={[GX(b), 240]} color="purple" width={3} dashed />
      <path d={trace(range(-84, 84).map((j) => j / 20).map((v) => [b + A ** (v - c), v]).filter(([x]) => x <= 8).map(([x, v]) => [GX(x), GY(v)]))} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />
      <Point p={[GX(b + 1), GY(c)]} color="warn" /><Point p={[GX(b + A), GY(c + 1)]} color="green" />
      <Value y={26} name="iç 0: duvar" value={`x = ${say(B)}`} color="purple" /><Value y={108} name="iç 1" value={`(${say(B + 1)}, ${say(C)})`} color="warn" /><Value y={190} name={`iç ${say(a)}: taban`} value={`(${say(next)}, ${say(C + 1)})`} color="green" />
    </Stage>
    <Pills label="taban" value={t} onChange={(v) => set({ t: v })} options={SHIFT.map((v, i) => [i, `$${tex(v)}$`])} />
    <Range label="sağa–sola $b$" value={B} min={-2} max={4} onChange={(v) => set({ b: v })} color="purple" /><Range label="yukarı–aşağı $c$" value={C} min={-2} max={2} onChange={(v) => set({ c: v })} color="warn" />
    <Live color="blue">{`$f(x) = ${log(aTex)} ${inner}${C ? ` ${signed(C)}` : ''}$. $x = ${B}$: iç 0, duvar. $x = ${B + 1}$: iç 1, yükseklik${plus(0)}. $x = ${tex(next)}$: iç taban kadar, yükseklik${plus(1)}.`}</Live>
  </>;
}

const GAUGE = [{ name: 'Richter', of: 'sarsıntı', step: 1, unit: '' }, { name: 'desibel', of: 'ses şiddeti', step: 10, unit: ' dB' }, { name: 'pH', of: 'asitlik', step: 1, unit: '', flip: true }];
const OX = scaleOf(0, 9, 40, 520);
const ten = (k) => `10${k < 0 ? '⁻' : ''}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[Math.abs(k)]}`;
/** Ölçekte bir adım, gerçekte 10 kat. pH'ta eksi işaret yönü çevirir. */
function Olcek({ s, set }) {
  const { t, p, q } = s; const G = GAUGE[t]; const far = Math.abs(q - p); const name = (v) => (t === 1 ? `${v * 10} dB` : `${G.name} ${v}`); const more = G.flip ? q < p : q > p; const dir = Math.sign(q - p);
  return <>
    <Stage h={226} label={`${name(p)} ile ${name(q)} arası ${far} adım, ${10 ** far} kat`}>
      <T x={24} y={24} size={14} bold anchor="start" color="navy">{t === 1 ? 'desibel: 10 dB = 1 adım' : `${G.name}: 1 birim = 1 adım`}</T><Line from={[22, 116]} to={[540, 116]} color="slate" width={2} />
      {range(0, 9).map((v) => { const c = v === p ? 'blue' : v === q ? 'green' : 'slate'; const k = G.flip ? p - v : v - p; return <g key={v}><Line from={[OX(v), 110]} to={[OX(v), 122]} color="slate" width={2} /><T x={OX(v)} y={144} size={c === 'slate' ? 12 : 16} bold={c !== 'slate'} color={c}>{v * G.step}</T><T x={OX(v)} y={186} size={c === 'slate' ? 12 : 16} bold={c !== 'slate'} color={c}>{ten(k)}</T></g>; })}
      {range(0, far - 1).map((j) => <Hop key={j} from={OX(p + dir * j)} to={OX(p + dir * (j + 1))} y={108} up={22} color={more ? 'green' : 'red'} label={more ? '×10' : '÷10'} size={13} />)}
      <Point p={[OX(p), 116]} color="blue" r={8} />{far > 0 && <Point p={[OX(q), 116]} color="green" r={9} />}<T x={24} y={216} size={13} anchor="start" color="slate">{`alt satır: ${G.of}, mavinin kaç katı`}</T>
    </Stage>
    <Pills label="ölçek" value={t} onChange={(x) => set({ t: x })} options={GAUGE.map((g, i) => [i, g.name])} />
    <Range label="mavi ölçüm" value={p} min={0} max={9} onChange={(x) => set({ p: x })} format={(x) => `${x * G.step}${G.unit}`} color="blue" /><Range label="yeşil ölçüm" value={q} min={0} max={9} onChange={(x) => set({ q: x })} format={(x) => `${x * G.step}${G.unit}`} color="green" />
    <Live color={more ? 'green' : far ? 'red' : 'blue'}>{far ? `${t === 1 ? `Fark ${far * 10} dB, yani $${far * 10} \\div 10 = ${far}$ adım.` : `Fark ${far} adım.`}${G.flip ? ' pH’ta eksi işaret var: sayı küçüldükçe asitlik artar.' : ''} ${more ? 'Yeşilde' : 'Mavide'} ${G.of} öbürünün $10^{${far}}${far > 1 && far < 6 ? ` = ${tex(10 ** far)}` : ''}$ katı.` : 'Ölçümler aynı: fark 0 adım, $10^0 = 1$ kat.'}</Live>
  </>;
}

const UX = (v) => 36 + 488 * Math.log10(v);
/** log(2/1) + log(3/2) + …: sıçramalar uç uca gelir, ara duraklar silinir. */
function Ucuca({ s, set }) {
  const { n } = s; const jump = (j) => `\\log \\dfrac{${j + 1}}{${j}}`; const terms = n < 5 ? range(1, n - 1).map(jump) : [jump(1), jump(2), '\\dots', jump(n - 1)];
  return <>
    <Stage h={190} label={`1 ile ${n} arasında ${n - 1} sıçrama; toplam yol log ${n}`}>
      <Line from={[20, 100]} to={[544, 100]} color="slate" width={2} />{range(1, 10).map((v) => <g key={v}><Line from={[UX(v), 94]} to={[UX(v), 106]} color="slate" width={2} />{(v !== 9 || n !== 10) && <T x={UX(v)} y={128} size={v === 1 || v === n ? 16 : 12} bold={v === 1 || v === n} color={v === 1 || v === n ? 'green' : 'slate'}>{v}</T>}</g>)}
      {range(1, n - 1).map((j) => <Hop key={j} from={UX(j)} to={UX(j + 1)} y={92} up={Math.max(9, (UX(j + 1) - UX(j)) / 4)} color={j % 2 ? 'blue' : 'purple'} label={j < 5 ? `${j + 1}/${j}` : undefined} size={13} />)}
      <Span from={UX(1)} to={UX(n)} y={142} below color="green" label={`log ${n}`} />
    </Stage>
    <Range label="son durak $n$" value={n} min={2} max={10} onChange={(x) => set({ n: x })} color="green" />
    <Live color="green">{`$${terms.join(' + ')} = \\log ${n}${n === 10 ? ' = 1' : ''}$. ${n === 2 ? 'Tek sıçrama.' : 'Ara duraklar hem üstte hem altta: silindi.'}`}</Live>
  </>;
}

const DX = scaleOf(-4, 4, 26, 392);
const DY = (v) => 170 - 37 * v;
/** log₂(x² − 1) iki dallı; log₂(x − 1) + log₂(x + 1) yalnız sağ dal. Sahte kök silinen daldan gelir. */
function Dal({ s, set }) {
  const { k, b } = s; const R = Math.sqrt(1 + 2 ** k); const root = k === 3 ? '3' : `\\sqrt{${1 + 2 ** k}}`; const near = `${k === 3 ? '=' : '≈'} `; const arm = (side) => trace(range(-40, 78).map((j) => j / 20).map((v) => [DX(side * Math.sqrt(1 + 2 ** v)), DY(v)]));
  return <>
    <Stage h={268} label={`y = ${k} çizgisi; sağ dalda kök ${say(R, 2)}, sol dalda ${b ? 'geçerli kök yok' : `kök ${say(-R, 2)}`}`}>
      <rect x={DX(b ? -4 : -1)} y={16} width={DX(1) - DX(b ? -4 : -1)} height={228} fill={soft('bad', 16)} />{range(-4, 4).map((u) => <g key={u}><Line from={[DX(u), 16]} to={[DX(u), 244]} color={u ? 'line' : 'slate'} width={u ? 1 : 2} /><T x={DX(u)} y={264} size={12} color="slate">{say(u)}</T></g>)}
      <Line from={[DX(-4), DY(0)]} to={[DX(4), DY(0)]} color="slate" width={2} /><Line from={[DX(-4), DY(k)]} to={[DX(4), DY(k)]} color="warn" width={3} dashed />
      <path d={arm(1)} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" /><path d={arm(-1)} fill="none" stroke={tone(b ? 'slate' : 'blue')} strokeWidth={b ? 3 : 5} strokeDasharray={b ? '4 8' : undefined} strokeLinecap="round" />
      <Point p={[DX(R), DY(k)]} color="green" /><Point p={[DX(-R), DY(k)]} color={b ? 'bad' : 'green'} hollow={b} />
      <Value y={42} name="sağ dal" value={`x ${near}${say(R, 2)}`} color="green" /><Value y={150} name={b ? 'silinen dal' : 'sol dal'} value={b ? 'sahte kök' : `x ${near}${say(-R, 2)}`} color={b ? 'bad' : 'green'} />
    </Stage>
    <Pills label="yazılış" value={b} onChange={(x) => set({ b: x })} options={[[true, '$\\log_2(x - 1) + \\log_2(x + 1)$'], [false, '$\\log_2(x^2 - 1)$']]} /><Range label="sağ yan $k$" value={k} min={0} max={3} onChange={(x) => set({ k: x })} color="warn" />
    <Live color={b ? 'red' : 'green'}>{`$${b ? '\\log_2(x - 1) + \\log_2(x + 1)' : '\\log_2(x^2 - 1)'} = ${k}$: ${b ? 'birleştir, ' : ''}$x^2 - 1 = ${2 ** k}$, $x = \\pm ${root}$. ${b ? `$x = -${root}$ ilk logaritmanın içini eksi yapar: **sahte**.` : `İki kökte de iç ${2 ** k}: ikisi de geçerli.`}`}</Live>
  </>;
}

/** Kat verilince tur sayısı logaritmadır. */
const Sure = (props) => <Tur {...props} log />;

export default { zincir: Zincir, elek: Elek, cetvel: Cetvel, adimlar: Adimlar, cit: Cit, ayna: Ayna, tugla: Tugla, alan: Alan, esik: Esik, ikiz: Ikiz, kayma: Kayma, olcek: Olcek, ucuca: Ucuca, dal: Dal, tur: Sure };
