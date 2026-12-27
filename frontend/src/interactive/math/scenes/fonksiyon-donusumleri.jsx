import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, tone } from '../kit.jsx';
import { range, tex } from '../make.js';
import { TARGETS, V, f, formula, moved } from '../topics/fonksiyon-donusumleri.js';

const one = (v) => Number(v.toFixed(1)) || 0;
const num = (v) => tex(one(v));
const spot = (x, y) => { const [a, b] = [one(x), one(y)]; return `$(${tex(a)}${Number.isInteger(a) && Number.isInteger(b) ? ',' : ';'} ${tex(b)})$`; };
const plus = (v) => `${v < 0 ? '−' : '+'}${say(Math.abs(one(v)))}`;
const GHOST = { type: 'poly', points: V, color: 'blue', width: 2.6, dashed: true };
const solid = (points, color = 'red') => [{ type: 'poly', points, color, width: 3.8 }, ...[points[0], points.at(-1)].map(([x, y]) => ({ type: 'point', x, y, color, r: 4.5 }))];

/** Boru hattı: x girer, sayı f’den önce ya da sonra uygulanır, y çıkar. */
function Boru({ mod, a, b, u }) {
  const out = mod === 'dis'; const y = f(u); const X = (i) => 4 + i * 117;
  const list = out ? [u, 'f', y, plus(b), y + b] : [u + a, plus(-a), u, 'f', y]; const at = out ? 3 : 1;
  return <Stage h={104} label={`Boru: ${list.map((v) => (typeof v === 'number' ? say(one(v)) : v)).join(' → ')}`}>
    {list.slice(1).map((_, i) => <Arrow key={i} from={[X(i) + 89, 70]} to={[X(i + 1) - 5, 70]} color="slate" width={2.4} head={8} />)}
    {list.map((v, i) => (typeof v === 'number' ? <Tile key={i} x={X(i)} y={44} w={84} h={52} color={i === 0 ? 'blue' : i === 4 ? 'red' : 'slate'} label={say(one(v))} size={18} rx={10} />
      : <Tile key={i} x={X(i)} y={44} w={84} h={52} color={i === at ? 'green' : 'navy'} strong label={v} size={19} rx={i === at ? 10 : 26} />))}
    <T x={X(0) + 42} y={28} size={15} bold color="blue">x</T><T x={X(4) + 42} y={28} size={15} bold color="red">y</T><T x={X(at) + 42} y={28} size={13} bold color="green">{out ? 'f’den sonra' : 'f’den önce'}</T>
  </Stage>;
}

/** Dıştaki sayı yukarı, içteki sayı yana taşır; yeşil ok aynı noktayı izler. */
function Kaydir({ s, go }) {
  const { mod, a, b, u } = s; const out = mod === 'dis'; const y = f(u); const eq = `y = ${formula({ a: one(a), b: one(b) })}`; const [n, p] = [one(a), one(b)];
  return <>
    <Plot x={[-7.5, 7.5]} y={[-5.6, 6.6]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`f grafiği ${out ? `${say(p)} birim dikey` : `${say(n)} birim yatay`} kaymış; izlenen nokta (${say(one(u + a))}; ${say(one(y + b))})`} items={[
      GHOST, ...solid(moved({ a, b })), ...(Math.hypot(a, b) > 0.3 ? [{ type: 'arrow', from: [u, y], to: [u + a, y + b], color: 'green', width: 4 }] : []),
      { type: 'point', x: u, y, color: 'blue', r: 6 }, { type: 'point', x: u + a, y: y + b, color: 'red', r: 7.5 },
    ]} />
    <Boru mod={mod} a={a} b={b} u={u} />
    <Tools>{out ? <Stepper label="dışarıdaki $b$" value={Math.round(b)} min={-4} max={4} onChange={(v) => go({ ...s, b: v }, 600)} color="green" /> : <Stepper label="$x - a$ içinde $a$" value={Math.round(a)} min={-4} max={4} onChange={(v) => go({ ...s, a: v }, 600)} color="green" />}
      <Stepper label="$f$’ye giren $u$" value={Math.round(u)} min={-3} max={2} onChange={(v) => go({ ...s, u: v }, 400)} color="blue" /></Tools>
    <Live color="green">{out ? `$${eq}$. $x = ${num(u)}$ girdi, $f(${num(u)}) = ${num(y)}$ çıktı${p ? `; sonra $${num(y)} ${p < 0 ? '-' : '+'} ${tex(Math.abs(p))} = ${num(y + p)}$` : ''}.`
      : `$${eq}$. $x = ${num(u + a)}$ girdi${n ? `; $${num(u + a)} ${n > 0 ? '-' : '+'} ${tex(Math.abs(n))} = ${num(u)}$ oldu` : ''}; $f(${num(u)}) = ${num(y)}$ çıktı.`}</Live>
  </>;
}

/** Dıştaki eksi x eksenine göre, içteki eksi y eksenine göre katlar. */
function Ayna({ s, go }) {
  const { dx, dy } = s; const [inn, out] = [dx < 0, dy < 0]; const eq = `${out ? '-' : ''}f(${inn ? '-x' : 'x'})`;
  return <>
    <Plot x={[-5, 5]} y={[-4, 4]} height={320} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Yansıyan grafik; tepe (${say(one(-dx))}; ${say(one(2 * dy))})`} items={[
      ...(dx < 1 ? [{ type: 'vline', x: 0, color: tone('purple'), width: 6, dashed: false }] : []), ...(dy < 1 ? [{ type: 'hline', y: 0, color: 'green', width: 6, dashed: false }] : []),
      GHOST, ...solid(V.map(([x, y]) => [x * dx, y * dy])), { type: 'segment', from: [-1, 2], to: [-dx, 2 * dy], color: 'ink', dashed: true, width: 1.8 },
      { type: 'point', x: -1, y: 2, color: 'blue', r: 6 }, { type: 'point', x: -dx, y: 2 * dy, color: 'red', r: 8 },
    ]} />
    <Tools><Switch label="dıştaki eksi: $-f(x)$" checked={out} onChange={(v) => go({ ...s, dy: v ? -1 : 1 }, 800)} /><Switch label="içteki eksi: $f(-x)$" checked={inn} onChange={(v) => go({ ...s, dx: v ? -1 : 1 }, 800)} /></Tools>
    <Live color={inn && out ? 'navy' : inn ? 'purple' : out ? 'green' : 'blue'}>{`$y = ${eq}$. Tepe ${spot(-dx, 2 * dy)}. ${inn && out ? 'İki koordinat da işaret değiştirdi: orijine göre simetri.' : inn ? 'Yalnız $x$ işaret değiştirdi: $y$ eksenine göre katlandı.' : out ? 'Yalnız $y$ işaret değiştirdi: $x$ eksenine göre katlandı.' : 'Henüz ayna yok.'}`}</Live>
  </>;
}

const KAT = { 0.5: '\\dfrac{1}{2}', 1: '1', 2: '2', 3: '3' };
/** Dıştaki kat yüksekliği çarpar, içteki kat genişliği böler; çubuklar ölçüyü gösterir. */
function Ger({ s, go }) {
  const { k, c } = s; const [w, h] = [5 / c, 3 * k]; const K = one(k) === 1 ? '' : one(k) === 0.5 ? '\\dfrac{1}{2}' : num(k); const C = one(c) === 1 ? 'x' : one(c) === 0.5 ? '\\tfrac{x}{2}' : `${num(c)}x`;
  return <>
    <Plot x={[-6.8, 5.8]} y={[-5.2, 6.8]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Genişlik ${say(one(w))}, yükseklik farkı ${say(one(h))}`} items={[
      GHOST, ...solid(moved({ k, c })),
      { type: 'segment', from: [-3 / c, -4], to: [2 / c, -4], color: 'green', width: 7 }, { type: 'text', x: -0.5 / c, y: -4, text: say(one(w)), color: 'green', dy: 19, anchor: 'middle' },
      { type: 'segment', from: [4.7, -k], to: [4.7, 2 * k], color: tone('purple'), width: 7 }, { type: 'text', x: 4.7, y: 2 * k, text: say(one(h)), color: tone('purple'), dy: -8, anchor: 'middle' },
    ]} />
    <Pills label="dıştaki kat" value={k} onChange={(v) => go({ ...s, k: v }, 700)} options={[0.5, 1, 2, 3].map((v) => [v, `$${KAT[v]}$`])} />
    <Pills label="içteki kat" value={c} onChange={(v) => go({ ...s, c: v }, 700)} options={[0.5, 1, 2].map((v) => [v, `$${KAT[v]}$`])} />
    <Live color={one(c) !== 1 ? 'green' : 'purple'}>{`$y = ${K}f\\left(${C}\\right)$. Genişlik 5 idi, şimdi **${say(one(w))}**. Yükseklik farkı 3 idi, şimdi **${say(one(h))}**.`}</Live>
  </>;
}

/** Karışık dönüşümün borusu; altta tepe noktasının geçirdiği değerler. */
function Zincir({ a, k, b }) {
  const box = [['x', 8, 44, 'blue'], [plus(-a), 80, 84, 'green'], ['f', 192, 56, 'navy'], [`×${k < 0 ? `(−${say(Math.abs(one(k)))})` : say(one(k))}`, 276, 92, 'purple'], [plus(b), 396, 84, 'green'], ['y', 508, 44, 'red']];
  const values = [-1 + a, -1, 2, 2 * k, 2 * k + b];
  return <Stage h={112} label={`Tepe borudan geçerken: ${values.map((v) => say(one(v))).join(' → ')}`}>
    {box.slice(1).map(([, x], i) => <Arrow key={i} from={[box[i][1] + box[i][2] + 4, 34]} to={[x - 4, 34]} color="slate" width={2.4} head={7} />)}
    {box.map(([t, x, w, c], i) => <Tile key={i} x={x} y={8} w={w} h={52} color={c} strong={i > 0 && i < 5} label={t} size={16} rx={i === 2 ? 26 : 10} />)}
    {values.map((v, i) => <T key={i} x={(box[i][1] + box[i][2] + box[i + 1][1]) / 2} y={92} size={15} bold color={i === 0 ? 'blue' : i === 4 ? 'red' : 'ink'}>{say(one(v))}</T>)}
  </Stage>;
}
function Otur({ s, set, go }) {
  const { hedef, a, k, b } = s; const goal = TARGETS[hedef]; const hit = goal && goal.a === a && goal.k === k && goal.b === b; const eq = formula({ a: one(a), k: one(k), b: one(b) });
  return <>
    <Plot x={[-7, 7]} y={[-6.4, 6.4]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Dolu grafik${hit ? ' hedefin üstünde' : ''}; tepe (${say(one(a - 1))}; ${say(one(2 * k + b))})`} items={[
      ...(goal ? [{ type: 'poly', points: moved(goal), color: 'warn', width: 9, dashed: true }] : []), GHOST, ...solid(moved({ a, k, b }), hit ? 'ok' : 'red'), { type: 'point', x: a - 1, y: 2 * k + b, color: hit ? 'ok' : 'red', r: 8 },
    ]} />
    <Zincir a={a} k={k} b={b} />
    <Pills label="Hedef" value={hedef} onChange={(v) => set({ hedef: v })} options={[[0, '1.'], [1, '2.']]} />
    <Tools><Stepper label="$a$" value={Math.round(a)} min={-4} max={4} onChange={(v) => go({ ...s, a: v }, 500)} color="green" /><Stepper label="$b$" value={Math.round(b)} min={-4} max={4} onChange={(v) => go({ ...s, b: v }, 500)} color="green" /></Tools>
    <Pills label="çarpan" value={k} onChange={(v) => go({ ...s, k: v }, 700)} options={[-2, -1, 1, 2]} />
    <Live color={hit ? 'ok' : 'navy'}>{`$y = ${eq}$. Tepe ${a || b || k !== 1 ? `$(-1, 2)$ idi, şimdi ${spot(a - 1, 2 * k + b)}` : '$(-1, 2)$'}.${hit ? ' Hedefe oturdu.' : ''}`}</Live>
  </>;
}

const FOLD = [
  { ad: '$\\dfrac{x^2}{2} - 2$', g: (x) => (x * x) / 2 - 2, to: 3.3, kind: 'cift' },
  { ad: '$\\dfrac{x^3 - 4x}{3}$', g: (x) => (x ** 3 - 4 * x) / 3, to: 2.8, kind: 'tek' },
  { ad: '$\\dfrac{(x - 1)^2}{2} - 2$', g: (x) => ((x - 1) ** 2) / 2 - 2, to: 2.5, kind: '' },
];
/** Sağ yarı y ekseninden katlanır ya da orijin çevresinde yarım tur döner; sol yarıya oturursa simetri vardır. */
function Katla({ s, set, go }) {
  const { egri, mod, t } = s; const { g, to, kind } = FOLD[egri]; const fold = mod === 'kat'; const A = Math.PI * t; const [C, S] = [Math.cos(A), Math.sin(A)]; const at = (x) => (fold ? [x * C, g(x)] : [x * C - g(x) * S, x * S + g(x) * C]);
  const half = (u) => range(0, 60).map((i) => { const x = (u * to * i) / 60; return [x, g(x)]; }); const done = t > 0.999; const fit = kind === (fold ? 'cift' : 'tek'); const c = done ? (fit ? 'ok' : 'bad') : 'warn'; const mark = to * 0.82; const [px, py] = at(mark);
  return <>
    <Plot equal x={[-6.6, 6.6]} y={[-4.3, 4.3]} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Grafiğin sağ yarısı ${fold ? 'y ekseninden katlanıyor' : 'orijin çevresinde dönüyor'}: yüzde ${Math.round(t * 100)}${done ? (fit ? ', sol yarıya oturdu' : ', sol yarıya oturmadı') : ''}`} items={[
      ...(fold ? [{ type: 'vline', x: 0, color: tone('purple'), width: 6, dashed: false }] : []), { type: 'poly', points: half(-1), color: 'blue', width: 7 }, { type: 'poly', points: half(1), color: 'blue', width: 2.2, dashed: true },
      { type: 'poly', points: half(1).map(([x]) => at(x)), color: c, width: 3.6 }, { type: 'point', x: mark, y: g(mark), color: 'blue', r: 5 }, { type: 'point', x: px, y: py, color: c, r: 8 }, ...(fold ? [] : [{ type: 'point', x: 0, y: 0, color: tone('purple'), r: 8 }]),
    ]} />
    <Pills label="Grafik" value={egri} onChange={(v) => set({ egri: v, t: 0 })} options={FOLD.map(({ ad }, i) => [i, ad])} />
    <Pills label="Hareket" value={mod} onChange={(v) => set({ mod: v, t: 0 })} options={[['kat', '$y$ ekseninden katla'], ['don', 'orijinde yarım tur döndür']]} />
    <Range label="hareketin ne kadarı bitti" value={t} min={0} max={1} step={0.05} onChange={(v) => set({ t: v })} format={(v) => `%${Math.round(v * 100)}`} color="warn" />
    <Tools><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1300)}>{done ? 'Geri al' : fold ? 'Katla' : 'Döndür'}</Act></Tools>
    <Live color={c}>{!done ? `Sağ yarı ${fold ? '$y$ ekseninden katlanıyor' : 'orijin çevresinde dönüyor'}. Kalın mavi sol yarıya oturacak mı?` : fit ? `**Tam oturdu**: ${fold ? '$f(-x) = f(x)$, fonksiyon **çift**.' : '$f(-x) = -f(x)$, fonksiyon **tek**.'}` : `Oturmadı: fonksiyon ${fold ? 'çift' : 'tek'} **değil**.`}</Live>
  </>;
}

export default { kaydir: Kaydir, ayna: Ayna, ger: Ger, otur: Otur, katla: Katla };
