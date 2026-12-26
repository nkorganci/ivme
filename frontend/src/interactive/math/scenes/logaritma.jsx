import { Dot, Hop, Line, Live, Pills, Range, Span, Stage, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace } from '../kit.jsx';
import { ek, range, rat, tex } from '../make.js';
import { SIDE, SPAN, SPOT, alive, reach, whole } from '../topics/logaritma.js';
import { power } from '../topics/ustel-fonksiyon.js';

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
    <Stage h={300} label={`1’den ${2 ** e}’e: taban 2 ile ${e} adım, taban ${name} ile ${say(R)} adım`}>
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
  const side = (big) => (big > 0 ? '> 1' : big < 0 ? '< 1' : '= 1'); const Value = ({ at, name, value, color }) => <><T x={440} y={at} size={14} bold color={color}>{name}</T><Tile x={356} y={at + 12} w={168} h={46} color={color} strong rx={12} size={18} label={value} /></>;
  return <>
    <Stage h={306} label={`Taban ${say(A)}, sayı ${say(N)}: logaritma ${say(y)}`}>
      <Line from={[AX(LOW), AY(0)]} to={[AX(HIGH), AY(0)]} color="slate" width={1.8} /><Line from={[AX(0), AY(LOW)]} to={[AX(0), AY(HIGH)]} color="slate" width={1.8} /><Line from={[AX(LOW), AY(LOW)]} to={[AX(HIGH), AY(HIGH)]} color="slate" width={1.6} dashed />
      {[1, 4, 8].map((u) => <g key={u}><Line from={[AX(u), AY(0) - 4]} to={[AX(u), AY(0) + 4]} color="slate" width={1.6} /><T x={AX(u)} y={AY(0) + (m > 0 ? 24 : -10)} size={12} halo color="slate">{u}</T></g>)}
      <path d={trace(pts.map(([u, w]) => [AX(w), AY(u)]))} fill="none" stroke={soft('green', 55)} strokeWidth="4" strokeLinecap="round" /><path d={trace(pts.map(([u, w]) => [AX(u), AY(w)]))} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />
      <Line from={[AX(x), AY(v)]} to={[AX(v), AY(x)]} color="ink" width={1.6} dashed /><Point p={[AX(1), AY(0)]} color="warn" r={5} /><Point p={[AX(v), AY(x)]} color="green" r={8} /><Point p={[AX(x), AY(v)]} color="blue" />
      <Value at={28} name={`taban ${side(m)}`} value={say(A)} color="navy" /><Value at={120} name={`sayı ${side(e)}`} value={say(N)} color="navy" /><Value at={212} name={sign > 0 ? 'log pozitif' : sign < 0 ? 'log negatif' : 'log sıfır'} value={say(y)} color={sign > 0 ? 'ok' : sign < 0 ? 'bad' : 'slate'} />
    </Stage>
    <Pills label="taban $a$" value={t} onChange={(k) => set({ t: k })} options={SIDE.map((k, j) => [j, `$${tex(power(rat(2), k))}$`])} />
    <Range label="sayı $x$" value={i} min={0} max={SPOT.length - 1} onChange={(k) => set({ i: k })} format={(k) => `$${tex(power(rat(2), SPOT[k]))}$`} color="blue" />
    <Live color={sign > 0 ? 'ok' : sign < 0 ? 'bad' : 'warn'}>{`$${log(tex(A).replace('dfrac', 'frac'))} ${tex(N)} = ${tex(y)}$. ${sign > 0 ? 'Taban ile sayı 1’in **aynı** yanında: pozitif.' : sign < 0 ? 'Taban ile sayı 1’in **ayrı** yanında: negatif.' : 'Her tabanda böyle: hiç adım atmadan 1’desin.'}`}</Live>
  </>;
}

export default { zincir: Zincir, elek: Elek, cetvel: Cetvel, adimlar: Adimlar, cit: Cit, ayna: Ayna };
