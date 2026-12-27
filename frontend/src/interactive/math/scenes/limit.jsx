import { useId } from 'react';
import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { about, ek, poly, range, tex } from '../make.js';
import { HOLES, ZEROS, broken, top } from '../topics/limit.js';

/** Dört basamağa yuvarlanan değer; yuvarlandıysa başına ≈ gelir. */
const near = (v) => { const r = Number(v.toFixed(4)); return `${Math.abs(r - v) > 1e-9 ? '≈ ' : ''}${say(r)}`; };
/** Büyüteç: merkezde x = 2’deki delik; pencere her adımda 10 kat daralır, eğri hep deliğe gelir ama deliği kapatmaz. */
function Buyutec({ s, set, go }) {
  const id = useId().replace(/:/g, ''); const { k, z } = s; const { f, L, m } = HOLES[k]; const h = 10 ** -z; const W = 1.6 * h; const [cx, cy, R] = [146, 150, 126];
  const X = (x) => cx + ((x - 2) / W) * R; const Y = (y) => cy - ((y - L) / (W * m)) * R * 0.8; const curve = range(-40, 40).map((i) => 2 + (i / 40) * W).map((x) => [X(x), Y(f(x))]); const [l, r] = [2 - h, 2 + h]; const whole = Number.isInteger(z); const gap = Math.max(Math.abs(f(l) - L), Math.abs(f(r) - L));
  return <>
    <Stage h={300} label={`Büyüteç ${say(Math.round(10 ** z))} kat; x = ${say(l)} için ${near(f(l))}, x = ${say(r)} için ${near(f(r))}, x = 2 tanımsız`}>
      <defs><clipPath id={`${id}lens`}><circle cx={cx} cy={cy} r={R - 3} /></clipPath></defs>
      <Line from={[cx + 88, cy + 88]} to={[cx + 126, cy + 126]} color="navy" width={16} /><circle cx={cx} cy={cy} r={R} fill="var(--surface)" stroke={tone('navy')} strokeWidth="7" />
      <g clipPath={`url(#${id}lens)`}>
        {[-1, 0, 1].map((i) => <Line key={i} from={[cx + i * (R / 1.6), cy - R]} to={[cx + i * (R / 1.6), cy + R]} color={i < 0 ? 'blue' : i ? 'red' : 'line'} width={i ? 1.6 : 2} dashed={!!i} />)}
        <Line from={[cx - R, cy]} to={[cx + R, cy]} color="green" width={2.4} dashed />
        <path d={trace(curve)} fill="none" stroke={tone('navy')} strokeWidth="5" />
        <circle cx={X(l)} cy={Y(f(l))} r={11} fill={tone('blue')} stroke="var(--surface)" strokeWidth="2" /><circle cx={X(r)} cy={Y(f(r))} r={11} fill={tone('red')} stroke="var(--surface)" strokeWidth="2" /><circle cx={cx} cy={cy} r={10} fill="var(--surface)" stroke={tone('navy')} strokeWidth="4" />
      </g>
      <T x={346} y={26} size={14} bold color="slate">x</T><T x={486} y={26} size={14} bold color="slate">f(x)</T>
      {[[say(l), near(f(l)), 'blue'], ['2', '0/0', 'slate'], [say(r), near(f(r)), 'red']].map(([a, b, color], i) => <g key={color}><Tile x={296} y={42 + 84 * i} w={100} h={62} rx={12} color={color} size={17} label={a} dashed={i === 1} /><Arrow from={[402, 73 + 84 * i]} to={[418, 73 + 84 * i]} color={color} head={6} /><Tile x={424} y={42 + 84 * i} w={128} h={62} rx={12} color={color} size={17} strong={i !== 1} dashed={i === 1} label={b} /></g>)}
    </Stage>
    <Pills label="büyüteç" value={Math.round(z)} onChange={(x) => go({ ...s, z: x }, 900)} options={[[0, '×1'], [1, '×10'], [2, '×100'], [3, '×1000']]} />
    <Pills label="$f(x)$" value={k} onChange={(x) => set({ k: x })} options={HOLES.map((x, i) => [i, `$${x.name}$`])} />
    <Live color="green">{whole ? `$x$, ${ek(2, 'e')} ${say(h)} kadar yakın. $f(x)$, ${ek(L, 'e')} ${near(gap).replace('≈ ', 'yaklaşık ')} kadar yakın.${z === 3 ? ` Yaklaşılan sayı: **${say(L)}**.` : ''}` : `$x$, 2’ye yaklaşıyor…`}</Live>
  </>;
}

const LEFT = (x, end) => end - 0.35 * (2 - x) + 0.07 * (2 - x) ** 2;
const RIGHT = (x, end) => end + 0.3 * (x - 2) - 0.06 * (x - 2) ** 2;
/** Soldan ve sağdan gelen iki yol; mor nokta f(2). */
function Kopru({ s, set, go }) {
  const { sol, sag, nok, t } = s; const [xl, xr] = [-1.2 + 3.12 * t, 5.2 - 3.12 * t]; const [yl, yr] = [LEFT(xl, sol), RIGHT(xr, sag)]; const meet = sol === sag; const there = t > 0.98;
  return <>
    <Plot x={[-1.6, 5.6]} y={[-1, 7]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Soldan gelen yol ${sol}, sağdan gelen yol ${sag} yüksekliğinde bitiyor; f(2) = ${nok}`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 },
      { type: 'segment', from: [Math.min(xl, 0), yl], to: [Math.max(xl, 0), yl], color: 'blue', dashed: true, width: 1.8 }, { type: 'segment', from: [0, yr], to: [xr, yr], color: 'red', dashed: true, width: 1.8 },
      { type: 'fn', f: (x) => LEFT(x, sol), domain: [-1.6, 2], color: 'blue', width: 4 }, { type: 'fn', f: (x) => RIGHT(x, sag), domain: [2, 5.6], color: 'red', width: 4 },
      ...(meet ? [{ type: 'point', x: 2, y: sol, color: 'green', r: 14, hollow: true }] : []), ...[[sol, 'blue'], [sag, 'red']].filter(([v]) => v !== nok).map(([y, color]) => ({ type: 'point', x: 2, y, color: meet ? 'green' : color, r: 7, hollow: true })),
      { type: 'point', x: 2, y: nok, color: tone('purple'), r: 7 }, { type: 'point', x: xl, y: yl, color: 'blue', r: 9 }, { type: 'point', x: xr, y: yr, color: 'red', r: 9 },
    ]} />
    <Tools><Act main onClick={() => go({ ...s, t: there ? 0 : 1 }, 1500)}>{there ? 'Başa dön' : 'İki yandan yürü'}</Act></Tools>
    <Tools><Stepper label="soldan" value={sol} min={0} max={6} onChange={(x) => set({ sol: x })} color="blue" /><Stepper label="sağdan" value={sag} min={0} max={6} onChange={(x) => set({ sag: x })} color="red" /><Stepper label="$f(2)$" value={nok} min={0} max={6} onChange={(x) => set({ nok: x })} color="purple" /></Tools>
    <Live color={meet ? 'green' : 'bad'}>{meet ? `Soldan da sağdan da ${say(sol)}: limit **${say(sol)}**. ${nok === sol ? `$f(2)$ de ${say(nok)}.` : `$f(2) = ${nok}$ bunu değiştirmez.`}` : `Soldan ${say(sol)}, sağdan ${say(sag)}: iki yol farklı yerde bitiyor, limit **yok**.`}</Live>
  </>;
}

const U = 66;
/** Pay ve payda çubukları: payda hep bir boy, pay onun kaç katıysa o kadar boy. */
function Sadeles({ s, set, go }) {
  const { k, z, sil } = s; const { other, rest, f } = ZEROS[k]; const h = 10 ** -z; const x = 2 + h; const ratio = f(x); const L = f(2); const seen = Number(ratio.toFixed(4));
  const cut = (a, b) => <Line from={[a + 10, b + 38]} to={[a + 98, b + 8]} color="bad" width={3.4} />;
  return <>
    <Stage h={318} label={`Pay (x − 2) çarpı ${other}, payda x − 2; x = ${say(x)} için pay ${say(ratio * h, 6)}, payda ${say(h)}, oran ${say(seen)}${sil ? `; sadeleşince ${rest}, limit ${say(L)}` : ''}`}>
      <Tile x={14} y={8} w={108} h={46} color={sil ? 'slate' : 'blue'} opacity={sil ? 0.45 : 1} size={17} label="x − 2" /><Tile x={130} y={8} w={108} h={46} color="green" strong={sil} size={17} label={other} /><Line from={[10, 66]} to={[242, 66]} width={3} /><Tile x={72} y={78} w={108} h={46} color={sil ? 'slate' : 'blue'} opacity={sil ? 0.45 : 1} size={17} label="x − 2" />
      {sil && <>{cut(14, 8)}{cut(72, 78)}</>}
      <Arrow from={[258, 66]} to={[292, 66]} color={sil ? 'green' : 'slate'} /><T x={302} y={66} dy=".35em" size={15} anchor="start" bold color="slate">x = 2</T><Tile x={400} y={38} w={150} h={56} rx={14} color={sil ? 'green' : 'bad'} strong size={22} label={sil ? say(L) : '0/0'} />
      <T x={14} y={171} dy=".35em" size={14} anchor="start" bold color="blue">payda</T><Tile x={98} y={152} w={U} h={38} color="blue" rx={3} /><T x={98 + U + 12} y={171} dy=".35em" size={15} anchor="start" bold color="blue">{say(h)}</T>
      <T x={14} y={229} dy=".35em" size={14} anchor="start" bold color="green">pay</T><rect x={98} y={210} width={Math.max(2, ratio * U)} height={38} rx="3" fill={soft('green', 40)} stroke={tone('green')} strokeWidth="1.8" />{range(1, Math.ceil(ratio - 0.02) - 1).map((i) => <Line key={i} from={[98 + i * U, 210]} to={[98 + i * U, 248]} color="green" width={1.8} />)}
      <T x={98 + ratio * U + 10} y={229} dy=".35em" size={15} anchor="start" bold color="green">{say(ratio * h, 6)}</T>
      <T x={280} y={292} size={17} bold color="green">{`x = ${say(x)}: pay, paydanın ${say(seen)} katı`}</T>
    </Stage>
    <Pills label="pay" value={k} onChange={(v) => set({ k: v, sil: false })} options={ZEROS.map((v, i) => [i, `$${v.name}$`])} />
    <Pills label="$x$" value={Math.round(z)} onChange={(v) => go({ ...s, z: v }, 800)} options={[[0, '3'], [1, '2,1'], [2, '2,01']]} />
    <Tools><Switch label="ortak $x - 2$ çarpanını sil" checked={sil} onChange={(v) => set({ sil: v })} /></Tools>
    <Live color="green">{sil ? `$x \\neq 2$ olduğu için $x - 2$ sadeleşti. Kalan $${rest}$${k === 2 ? '; $x$’e bağlı değil' : `, $x = 2$ için`}: limit **${say(L)}**.` : `$x = 2$ yazınca $\\dfrac{0}{0}$. Yaklaşınca pay, paydanın ${say(seen)} katı${k === 2 ? ', hep' : ''}.`}</Live>
  </>;
}

/** Limit panosu: soldan ve sağdan gelen iki yolun bittiği yükseklikler. */
export function Pano({ x, name, l, r, max, color, words }) {
  const Y = (v) => 204 - (v * 136) / max; const [m, a, b] = [x + 87, Y(l), Y(r)]; const meet = l === r;
  return <g>
    <rect x={x} y={34} width={174} height={188} rx={12} fill={soft(color, 8)} stroke={tone(color)} strokeWidth="1.8" /><T x={m} y={24} size={17} bold color={color}>{name}</T><Line from={[m, 40]} to={[m, 216]} color="line" width={2} dashed />
    <path d={`M${x + 10},${a + 12}Q${x + 44},${a + 2} ${m - 7},${a}`} fill="none" stroke={tone('blue')} strokeWidth="4.5" strokeLinecap="round" /><path d={`M${x + 164},${b - 10}Q${x + 130},${b - 2} ${m + 7},${b}`} fill="none" stroke={tone('red')} strokeWidth="4.5" strokeLinecap="round" />
    {meet ? <circle cx={m} cy={a} r={11} fill="var(--surface)" stroke={tone('green')} strokeWidth="4" /> : <><circle cx={m} cy={a} r={7} fill="var(--surface)" stroke={tone('blue')} strokeWidth="3" /><circle cx={m} cy={b} r={7} fill="var(--surface)" stroke={tone('red')} strokeWidth="3" /></>}
    <T x={m - 20} y={a - 10} size={17} bold anchor="end" color="blue" halo>{l}</T><T x={m + 20} y={b - 14} size={17} bold anchor="start" color="red" halo>{r}</T>
    <T x={m} y={250} size={15} bold color={meet ? 'green' : 'bad'}>{words ? words[meet ? 0 : 1] : meet ? `limit ${l}` : 'limit yok'}</T>
  </g>;
}
/** f ve g'nin iki yandan limitleri ile toplamın ya da çarpımın iki yandan limiti. */
function Ikili({ s, set }) {
  const { fr, gl, gr, op } = s; const plus = op === '+'; const of = (u, v) => (plus ? u + v : u * v); const [l, r] = [of(1, gl), of(fr, gr)]; const meet = l === r;
  return <>
    <Stage h={264} label={`f soldan 1, sağdan ${fr}; g soldan ${gl}, sağdan ${gr}; f ${plus ? 'artı' : 'çarpı'} g soldan ${l}, sağdan ${r}`}>
      <Pano x={3} name="f" l={1} r={fr} max={6} color="navy" /><Pano x={193} name="g" l={gl} r={gr} max={6} color="navy" /><Pano x={383} name={`f ${op} g`} l={l} r={r} max={12} color={meet ? 'green' : 'bad'} />
    </Stage>
    <Pills label="işlem" value={op} onChange={(x) => set({ op: x })} options={[['+', '$f + g$'], ['·', '$f \\cdot g$']]} />
    <Tools><Stepper label="$g$ soldan" value={gl} min={0} max={6} onChange={(x) => set({ gl: x })} color="blue" /><Stepper label="$g$ sağdan" value={gr} min={0} max={6} onChange={(x) => set({ gr: x })} color="red" /></Tools>
    <Tools><Switch label="$f$’nin de limiti olsun" checked={fr === 1} onChange={(x) => set({ fr: x ? 1 : 2 })} /></Tools>
    <Live color={meet ? 'green' : 'bad'}>{`Soldan $1 ${plus ? '+' : '\\cdot'} ${gl} = ${l}$, sağdan $${fr} ${plus ? '+' : '\\cdot'} ${gr} = ${r}$: ${meet ? `limit **${l}**.` : 'limit **yok**.'}`}</Live>
  </>;
}

/** Payda x = 2’de 0; pay 0 değilse eğri kopar, 0 ise delik kalır. */
function Patlama({ s, set }) {
  const { a, b } = s; const N = top(s); const L = 4 + a; const f = (x) => (x * x + a * x + b) / (x - 2); const rest = poly([a + 2, 1]);
  return <>
    <Plot x={[-2, 6]} y={[-12, 16]} height={320} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={N ? `x = 2’de pay ${say(N)}, payda 0: eğri iki yanda sınırsız uzaklaşıyor` : `x = 2’de yalnız delik var, yüksekliği ${say(L)}`} items={[
      { type: 'vline', x: 2, color: N ? 'bad' : 'line', width: 2.4 }, { type: 'fn', f, color: N ? 'bad' : 'green', width: 4 }, ...(N ? [] : [{ type: 'point', x: 2, y: L, color: 'green', r: 9, hollow: true }, { type: 'text', x: 2, y: L, text: say(L), color: 'green', dx: 14, dy: 20 }]),
    ]} />
    <Tools><Stepper label="$a$" value={a} min={-4} max={4} onChange={(x) => set({ a: x })} color="blue" /></Tools>
    <Range label="$b$" value={b} min={-12} max={8} onChange={(x) => set({ b: x })} color="warn" />
    <Live color={N ? 'bad' : 'green'}>{N ? `$x = 2$’de pay $4 + 2a + b = ${N}$, payda 0. $\\dfrac{${N}}{0{,}001} = ${tex(N * 1000)}$: bölüm sınırsız büyüyor, limit bir sayı değil.` : `Pay da 0: $\\dfrac{(x - 2)(${rest})}{x - 2} = ${rest}$. Yalnız delik kaldı; limit **${say(L)}**.`}</Live>
  </>;
}

/** Yan yana bilgi kutuları: [ad, değer, renk, vurgulu mu]. */
export function Kutular({ items, label }) {
  const w = (552 - 6 * (items.length - 1)) / items.length;
  return <Stage h={88} label={label}>{items.map(([name, value, color, on], i) => { const x = 4 + (w + 6) * i; return <g key={name}><rect x={x} y={4} width={w} height={80} rx={12} fill={soft(color, on ? 26 : 9)} stroke={tone(color)} strokeWidth={on ? 3 : 1.4} /><T x={x + w / 2} y={28} size={13} color={color}>{name}</T><T x={x + w / 2} y={71} size={19} bold color={color}>{value}</T></g>; })}</Stage>;
}

const YOL = [[-4, 1], [[-2, 3, 3, 1], [1, 4, 1, 1], [3, 3, 3, 3]], [5, 1]];
const yolda = (x) => (x < -2 ? x + 5 : x < 1 ? 3 + (x + 2) / 3 : x < 3 ? x : 6 - x);
/** Kopuk grafikte seçilen noktaya bir yandan yürüyüş; varılan yükseklik o yandan limittir. */
function Yuru({ s, set, go }) {
  const { x0, yan, t } = s; const [, l, r, v] = YOL[1].find(([x]) => x === x0); const left = yan === '-'; const end = left ? l : r; const there = t > 0.98; const x = x0 + (left ? -1.7 : 1.7) * (1 - t); const y = there ? end : yolda(x); const color = left ? 'blue' : 'red';
  return <>
    <Plot x={[-4.6, 5.6]} y={[-1, 6]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`x = ${say(x0)} noktasına ${left ? 'soldan' : 'sağdan'} yürüyüş; yükseklik ${say(y, 2)}`} items={[
      { type: 'vline', x: x0, color: 'line', width: 2 }, ...broken(...YOL, 'navy'), { type: 'segment', from: [Math.min(x, 0), y], to: [Math.max(x, 0), y], color, dashed: true, width: 2.4 }, { type: 'point', x, y, color, r: there ? 12 : 10, hollow: there },
    ]} />
    <Kutular label={`Soldan ${l}, sağdan ${r}, noktadaki değer ${v}`} items={[['soldan', say(l), 'blue', left], ['sağdan', say(r), 'red', !left], [`f(${say(x0)})`, say(v), 'purple', false]]} />
    <Pills label="nokta" value={x0} onChange={(k) => set({ x0: k, t: 0 })} options={[[-2, '−2'], [1, '1'], [3, '3']]} />
    <Pills label="yan" value={yan} onChange={(k) => set({ yan: k, t: 0 })} options={[['-', 'soldan'], ['+', 'sağdan']]} />
    <Tools><Act main onClick={() => go({ ...s, t: there ? 0 : 1 }, 1300)}>{there ? 'Başa dön' : 'Yürü'}</Act></Tools>
    <Live color={there ? (l === r ? 'green' : 'bad') : color}>{there ? `${ek(x0, 'e')} ${left ? 'soldan' : 'sağdan'} varınca yükseklik **${end}**. ${l === r ? `Öteki yandan da ${end}: limit var.` : `Öteki yandan ${left ? r : l}: limit yok.`}` : `$x = ${tex(x, 2)}$ iken yükseklik ${about(y)}.`}</Live>
  </>;
}

const INNER = [{ name: 'x + 1', word: 'x + 1', a: 1, u: (x) => x + 1 }, { name: '4 - x', word: '4 − x', a: 2, u: (x) => 4 - x }, { name: 'x^2 - 2x + 3', word: 'x² − 2x + 3', a: 1, u: (x) => (x - 1) ** 2 + 2 }, { name: '2', word: '2', a: 1, u: () => 2 }];
const DIS = (u) => (u < 2 ? 1 + 0.35 * (u - 2) : u > 2 ? 4 - 0.35 * (u - 2) : 3);
/** x yaklaşırken içteki ifadenin 2’ye hangi yandan geldiği; dıştaki f’nin hangi kolu okunacağını o belirler. */
function Zincir({ s, set, go }) {
  const { ic, yan, t } = s; const { name, word, a, u } = INNER[ic]; const left = yan === '-'; const d = (left ? -1 : 1) * (1 - 0.95 * t); const v = u(a + d); const flat = ic === 3; const up = v > 2; const out = flat ? 3 : up ? 4 : 1; const [own, inn] = [left ? 'blue' : 'red', flat ? 'purple' : up ? 'red' : 'blue'];
  const X = (k) => 340 + 150 * k; const H = (y) => 326 - 31 * y; const at = X(v - 2);
  return <>
    <Stage h={336} label={`x, ${a} sayısına ${left ? 'soldan' : 'sağdan'} geliyor; içteki ${word} değeri ${say(v, 2)}; f değeri ${say(DIS(v), 2)}`}>
      <T x={14} y={46} size={15} bold anchor="start" color={own}>x</T><Line from={[X(-1.2), 40]} to={[X(1.2), 40]} color="slate" width={2} /><Line from={[340, 32]} to={[340, 48]} color="slate" width={2.4} /><T x={340} y={22} size={15} bold color="slate">{a}</T>
      <T x={14} y={128} size={15} bold anchor="start" color={inn}>{word}</T><Line from={[X(-1.2), 122]} to={[X(1.2), 122]} color="slate" width={2} /><Line from={[340, 114]} to={[340, 130]} color="slate" width={2.4} />
      <Arrow from={[X(d), 50]} to={[at, 109]} color={inn} head={8} /><circle cx={X(d)} cy={40} r={10} fill={tone(own)} stroke="var(--surface)" strokeWidth="2" /><circle cx={at} cy={122} r={10} fill={tone(inn)} stroke="var(--surface)" strokeWidth="2" />
      <T x={14} y={250} size={15} bold anchor="start" color="navy">f</T><Line from={[X(-1.2), H(0)]} to={[X(1.2), H(0)]} color="line" width={2} /><Line from={[340, 160]} to={[340, H(0)]} color="line" width={2} dashed />
      <Line from={[X(-1.2), H(0.58)]} to={[340, H(1)]} color="blue" width={5} /><Line from={[340, H(4)]} to={[X(1.2), H(3.58)]} color="red" width={5} /><Line from={[at, 134]} to={[at, H(DIS(v)) - 12]} color={inn} width={2.4} dashed />
      <circle cx={340} cy={H(1)} r={7} fill="var(--surface)" stroke={tone('blue')} strokeWidth="3" /><circle cx={340} cy={H(4)} r={7} fill="var(--surface)" stroke={tone('red')} strokeWidth="3" /><circle cx={340} cy={H(3)} r={7} fill={tone('purple')} />
      <T x={318} y={H(1) - 12} size={16} bold anchor="end" color="blue" halo>1</T><T x={362} y={H(4) - 12} size={16} bold anchor="start" color="red" halo>4</T><T x={318} y={H(3) + 6} size={16} bold anchor="end" color="purple" halo>3</T><circle cx={at} cy={H(DIS(v))} r={10} fill={tone(inn)} stroke="var(--surface)" strokeWidth="2" />
    </Stage>
    <Pills label="içteki" value={ic} onChange={(k) => set({ ic: k, t: 0 })} options={INNER.map((k, i) => [i, `$${k.name}$`])} />
    <Pills label="$x$" value={yan} onChange={(k) => set({ yan: k, t: 0 })} options={[['-', 'soldan'], ['+', 'sağdan']]} />
    <Tools><Act main onClick={() => go({ ...s, t: t > 0.98 ? 0 : 1 }, 1300)}>{t > 0.98 ? 'Başa dön' : 'Yaklaştır'}</Act></Tools>
    <Live color={inn}>{flat ? 'İçteki değer 2’ye **yaklaşmıyor**, hep 2. Dolu nokta okunur: $f(2) = 3$.' : `$x$, ${ek(a, 'e')} ${left ? 'soldan' : 'sağdan'}; $${name}$, 2’ye **${up ? 'sağdan' : 'soldan'}** geliyor. $f$ değeri ${ek(out, 'e')} gidiyor.`}</Live>
  </>;
}

/** Payda ve payda kaç tane x − 2 var? Eşler sadeleşir; artan hangi yandaysa sonucu o belirler. */
function Yaris({ s, set }) {
  const { p, q } = s; const cut = Math.min(p, q); const left = p - q; const [text, color] = left > 0 ? ['0', 'blue'] : left < 0 ? ['yok', 'bad'] : ['3', 'green'];
  const row = (n, y) => range(1, n).map((i) => { const x = 14 + 84 * (i - 1); const out = i <= cut; return <g key={i}><Tile x={x} y={y} w={78} h={44} color={out ? 'slate' : 'blue'} opacity={out ? 0.45 : 1} size={16} label="x − 2" />{out && <Line from={[x + 8, y + 36]} to={[x + 70, y + 8]} color="bad" width={3} />}</g>; });
  return <>
    <Stage h={128} label={`Payda ${q}, payında ${p} tane x − 2 çarpanı olan kesir; limit ${text}`}>
      {row(p, 8)}<Tile x={14 + 84 * p} y={8} w={78} h={44} color="green" size={16} label="x + 1" /><Line from={[10, 64]} to={[348, 64]} width={3} />{q ? row(q, 76) : <Tile x={14} y={76} w={78} h={44} color="slate" size={16} label="1" />}
      <Arrow from={[360, 64]} to={[392, 64]} color={color} /><Tile x={402} y={28} w={150} h={72} rx={16} color={color} strong size={24} label={text} />
    </Stage>
    <Plot x={[-1, 5]} y={[-8, 14]} height={230} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`Kalan eğri; x = 2 yakınında ${left < 0 ? 'sınırsız uzaklaşıyor' : `${text} yüksekliğine gidiyor`}`} items={[{ type: 'vline', x: 2, color: left < 0 ? 'bad' : 'line', width: 2.2 }, { type: 'fn', f: (x) => (x - 2) ** left * (x + 1), color, width: 4 }, ...(left < 0 ? [] : [{ type: 'point', x: 2, y: left ? 0 : 3, color, r: 9, hollow: q > 0 }])]} />
    <Tools><Stepper label="üstte kaç $x - 2$" value={p} min={0} max={3} onChange={(k) => set({ p: k })} color="blue" /><Stepper label="altta kaç $x - 2$" value={q} min={0} max={3} onChange={(k) => set({ q: k })} color="blue" /></Tools>
    <Live color={color}>{left < 0 ? `${p ? 'Üsttekiler bitti, altta' : 'Üstte hiç yok, altta'} ${-left} tane $x - 2$ kaldı: bölüm sınırsız büyür, limit **yok**.` : left > 0 ? `${q ? 'Alttakiler bitti, üstte' : 'Altta hiç yok, üstte'} ${left} tane $x - 2$ kaldı: limit **0**.` : p ? `Üstte ${p}, altta ${p} tane: hepsi sadeleşti. Kalan $x + 1$; limit **3**.` : '0 yapan çarpan yok. Doğrudan yaz: $2 + 1$, limit **3**.'}</Live>
  </>;
}

const EN = 42;
/** Alanı x + 4 olan karenin 3 birimlik kareden taşan şeridi: alanı x − 5, uzunluğu √(x + 4) + 3, genişliği √(x + 4) − 3. */
function Serit({ s, set, go }) {
  const { k, ac } = s; const [big, wide, long, area] = [k * EN, (k - 3) * EN, (k + 3) * EN, k * k - 9]; const near2 = (v) => say(v, [4, 3.5, 3.1, 3.01].includes(k) ? 4 : 2); const B = 226;
  return <>
    <Stage h={296} label={`Kenarı ${near2(k)} olan kare; 3 birimlik kareden taşan şeridin alanı ${near2(area)}, uzunluğu ${near2(k + 3)}, genişliği ${near2(k - 3)}`}>
      <rect x={16} y={B - big} width={big} height={big} fill={soft('green', 45)} stroke={tone('green')} strokeWidth="2" /><rect x={16} y={B - 3 * EN} width={3 * EN} height={3 * EN} fill="var(--surface)" stroke={tone('blue')} strokeWidth="2" /><rect x={16} y={B - 3 * EN} width={3 * EN} height={3 * EN} fill={soft('blue', 16)} />
      <T x={16 + 1.5 * EN} y={B - 1.5 * EN} dy=".35em" size={17} bold color="blue">3 × 3</T><T x={16} y={B - big - 14} size={15} bold anchor="start" color="green">{`kenar ${near2(k)}`}</T><T x={16} y={270} size={15} bold anchor="start" color="green">{`alan ${near2(k * k)}`}</T>
      <T x={222} y={34} size={15} bold anchor="start" color="green">{ac ? `genişlik ${near2(k - 3)}` : 'yeşil şerit'}</T>
      {ac ? <><rect x={222} y={52} width={long} height={Math.max(2.4, wide)} fill={soft('green', 45)} stroke={tone('green')} strokeWidth="2" /><Line from={[222, 112]} to={[222 + long, 112]} color="slate" width={2} /><T x={222 + long / 2} y={144} size={15} bold color="slate">{`uzunluk ${near2(k + 3)}`}</T></> : <T x={222} y={80} size={15} anchor="start" color="slate">{`alanı ${near2(area)}`}</T>}
      <T x={384} y={214} size={17} bold color="navy">{`${near2(k - 3)} ÷ ${near2(area)} = 1 ÷ ${near2(k + 3)}`}</T>
    </Stage>
    <Pills label="$x$" value={k} onChange={(v) => go({ ...s, k: v }, 800)} options={[[4, '12'], [3.5, '8,25'], [3.1, '5,61'], [3.01, '5,0601']]} />
    <Tools><Switch label="şeridi düzelt" checked={ac} onChange={(v) => set({ ac: v })} /></Tools>
    <Live color="green">{`$x - 5 = ${tex(area, 4)}$ ve $\\sqrt{x + 4} - 3 = ${tex(k - 3, 4)}$. ${ac ? `Genişlik, alan bölü uzunluktur; kesir $\\dfrac{1}{${tex(k + 3, 4)}}$.` : `Alan ${near2(area)} arttı, kenar ${near2(k - 3)}.`}`}</Live>
  </>;
}

const [ALT, UST, ARA] = [(x) => 2 - x * x, (x) => 2 + x * x, (x) => 2 + x * x * Math.sin(5 * x + 1)];
/** Kuralı bilinmeyen f, iki eğrinin arasında; aralık x = 0’da kapanır. */
function Arada({ s, set }) {
  const { x } = s; const [l, h] = [ALT(x), UST(x)]; const shut = Math.abs(x) < 1e-9;
  return <>
    <Plot x={[-2.6, 2.6]} y={[-4, 8]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`x = ${say(x)} için f, ${say(l)} ile ${say(h)} arasında`} items={[
      { type: 'fn', f: UST, color: 'red', width: 3.4 }, { type: 'fn', f: ALT, color: 'blue', width: 3.4 }, { type: 'fn', f: ARA, color: 'green', width: 2.6 }, ...(shut ? [{ type: 'point', x: 0, y: 2, color: 'green', r: 11, hollow: true }] : [{ type: 'segment', from: [x, l], to: [x, h], color: 'warn', width: 7 }, { type: 'point', x, y: l, color: 'blue', r: 6 }, { type: 'point', x, y: h, color: 'red', r: 6 }, { type: 'point', x, y: ARA(x), color: 'green', r: 8 }]),
    ]} />
    <Range label="$x$" value={x} min={-2} max={2} step={0.25} onChange={(v) => set({ x: v })} color="warn" />
    <Live color={shut ? 'green' : 'warn'}>{shut ? 'Alt da üst de 2. Arada yer kalmadı: $f$’nin limiti **2**.' : `Alt $2 - x^2 = ${tex(l)}$, üst $2 + x^2 = ${tex(h)}$. $f$’nin oynayabileceği yer ${say(h - l)} birim.`}</Live>
  </>;
}

const CIFT = [
  { a: 3, f: (x) => x * x - x - 6, g: (x) => 2 * x - 6, m: 5, names: ['x^2 - x - 6', '2x - 6'], L: 2.5 },
  { a: 0, f: (x) => 8 ** x - 1, g: (x) => 2 ** x - 1, m: 3 * Math.LN2, names: ['8^x - 1', '2^x - 1'], L: 3 },
  { a: 0, f: (x) => Math.sin(2 * x), g: (x) => Math.sin(x), m: 2, names: ['\\sin 2x', '\\sin x'], L: 2 },
];
/** Aynı yerde sıfır olan iki eğri büyüteç altında: ikisi de doğruya benzer, yüksekliklerin oranı bir sayıya oturur. */
function Ikiegri({ s, set, go }) {
  const id = useId().replace(/:/g, ''); const { k, z } = s; const { a, f, g, m, names, L } = CIFT[k]; const h = 10 ** -z; const W = 1.5 * h; const [cx, cy, R] = [146, 150, 126]; const X = (x) => cx + ((x - a) / W) * R; const Y = (y) => cy - (y / (W * m)) * R * 0.8; const curve = (F) => range(-40, 40).map((i) => a + (i / 40) * W).map((x) => [X(x), Y(F(x))]); const x = a + h; const [F, G] = [f(x), g(x)]; const whole = Number.isInteger(z); const r = F / G;
  return <>
    <Stage h={300} label={`x = ${say(x)} için mavi ${near(F)}, kırmızı ${near(G)}, oran ${near(r)}`}>
      <defs><clipPath id={`${id}cift`}><circle cx={cx} cy={cy} r={R - 3} /></clipPath></defs>
      <Line from={[cx + 88, cy + 88]} to={[cx + 126, cy + 126]} color="navy" width={16} /><circle cx={cx} cy={cy} r={R} fill="var(--surface)" stroke={tone('navy')} strokeWidth="7" />
      <g clipPath={`url(#${id}cift)`}><Line from={[cx - R, cy]} to={[cx + R, cy]} color="slate" width={2} /><path d={trace(curve(g))} fill="none" stroke={tone('red')} strokeWidth="4.5" /><path d={trace(curve(f))} fill="none" stroke={tone('blue')} strokeWidth="4.5" />
        <Line from={[X(x) - 7, cy]} to={[X(x) - 7, Y(F)]} color="blue" width={9} /><Line from={[X(x) + 7, cy]} to={[X(x) + 7, Y(G)]} color="red" width={9} /><circle cx={cx} cy={cy} r={8} fill="var(--surface)" stroke={tone('navy')} strokeWidth="4" /></g>
      {[['üstteki', near(F), 'blue'], ['alttaki', near(G), 'red'], ['oran', near(r), 'green']].map(([n, v, color], i) => <g key={n}><T x={306} y={78 + 92 * i} dy=".35em" size={15} bold anchor="start" color={color}>{n}</T><Tile x={400} y={48 + 92 * i} w={152} h={60} rx={12} color={color} strong={i === 2} size={18} label={v} /></g>)}
    </Stage>
    <Pills label="büyüteç" value={Math.round(z)} onChange={(v) => go({ ...s, z: v }, 900)} options={[[0, '×1'], [1, '×10'], [2, '×100'], [3, '×1000']]} />
    <Pills label="kesir" value={k} onChange={(v) => set({ k: v, z: 0 })} options={CIFT.map((c, i) => [i, `$\\dfrac{${c.names[0]}}{${c.names[1]}}$`])} />
    <Live color="green">{whole ? `$x = ${tex(x)}$: üstteki, alttakinin ${near(r).replace('≈ ', 'yaklaşık ')} katı.${z === 3 ? ` Oran **${say(L)}** sayısına oturdu.` : z === 0 ? ' Eğriler henüz eğri.' : ' İkisi de doğruya benziyor.'}` : 'Büyütülüyor…'}</Live>
  </>;
}

/** [0, 3) aralığındaki x + 1 parçası sağa doğru yinelenir. */
function Tekrar({ s, set }) {
  const { n } = s; const r = n % 3; const k = Math.floor(n / 3); const joint = r === 0 && n > 0; const y = r + 1;
  return <>
    <Plot x={[-0.8, 15.8]} y={[-1, 6]} height={280} xTickStep={3} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Üç birimde bir yinelenen parça; seçilen nokta ${n}, kalan ${r}`} items={[
      ...range(0, 4).flatMap((i) => [{ type: 'segment', from: [3 * i, 1], to: [3 * i + 3, 4], color: i ? tone('slate') : 'blue', width: i ? 2.6 : 5 }, { type: 'point', x: 3 * i + 3, y: 4, color: i ? tone('slate') : 'blue', r: 5, hollow: true }, { type: 'point', x: 3 * i, y: 1, color: i ? tone('slate') : 'blue', r: 5 }]),
      { type: 'vline', x: n, color: 'warn', width: 2 }, ...(joint ? [{ type: 'point', x: n, y: 4, color: 'blue', r: 10, hollow: true }, { type: 'point', x: n, y: 1, color: 'red', r: 10, hollow: true }] : [...(n > 2 ? [{ type: 'segment', from: [r, y], to: [n, y], color: 'green', dashed: true, width: 2.4 }] : []), { type: 'point', x: r, y, color: 'green', r: 8 }, { type: 'point', x: n, y, color: 'green', r: 10 }]),
    ]} />
    <Range label="nokta" value={n} min={1} max={14} onChange={(v) => set({ n: v })} color="warn" />
    <Live color={joint ? 'bad' : 'green'}>{joint ? `$${n} = ${k} \\cdot 3$, kalan 0: parçaların eki. Soldan 4 (eski parçanın sonu), sağdan 1 (yeninin başı).` : `$${n} = ${k} \\cdot 3 + ${r}$, kalan ${r}. ${n > 2 ? `$x = ${r}$ noktasıyla aynı yükseklik: limit **${y}**.` : `İlk parçadayız: limit **${y}**.`}`}</Live>
  </>;
}

/** (x² − x − 2)/|x − 2|: 2’nin solunda −(x + 1), sağında x + 1. */
function Kirik({ s, set }) {
  const { x } = s; const g = Math.sign(x - 2); const y = g * (x + 1); const color = g < 0 ? 'blue' : 'red';
  return <>
    <Plot x={[-1.4, 5.4]} y={[-6, 8]} height={310} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={g ? `x = ${say(x)} için değer ${say(y)}` : 'x = 2’de değer yok; soldan −3, sağdan 3'} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'fn', f: (v) => -(v + 1), domain: [-1.4, 2], color: 'blue', width: 4.4 }, { type: 'fn', f: (v) => v + 1, domain: [2, 5.4], color: 'red', width: 4.4 }, { type: 'point', x: 2, y: -3, color: 'blue', r: 8, hollow: true }, { type: 'point', x: 2, y: 3, color: 'red', r: 8, hollow: true }, ...(g ? [{ type: 'point', x, y, color, r: 9 }] : []),
    ]} />
    <Kutular label={`x − 2 = ${say(x - 2)}, mutlak değeri ${say(Math.abs(x - 2))}`} items={[['x − 2', say(x - 2), g < 0 ? 'blue' : g ? 'red' : 'slate', true], ['|x − 2|', say(Math.abs(x - 2)), 'navy', false], ['bölümleri', g ? say(g) : '0/0', 'purple', false]]} />
    <Range label="$x$" value={x} min={0} max={4} step={0.5} onChange={(v) => set({ x: v })} color={g < 0 ? 'blue' : 'red'} />
    <Live color={g ? color : 'bad'}>{g ? `$x ${g < 0 ? '<' : '>'} 2$: $|x - 2| = ${g < 0 ? '-(x - 2)' : 'x - 2'}$. Kesir $${g < 0 ? '-(x + 1)' : 'x + 1'} = ${tex(y)}$.` : 'Tam 2’de $\\dfrac{0}{0}$. Soldan −3, sağdan 3: limit **yok**.'}</Live>
  </>;
}

/** Soldan kx − 1, sağdan 7 − x; x = 2 satırındaki −2 limite karışmaz. */
function Kapi({ s, go }) {
  const { k } = s; const K = Math.round(k); const end = 2 * k - 1; const E = 2 * K - 1; const shut = Math.abs(end - 5) < 1e-6;
  return <>
    <Plot x={[-2, 6]} y={[-4, 9]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Soldan ${say(E)}, sağdan 5, noktadaki değer −2`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'fn', f: (x) => k * x - 1, domain: [-2, 2], color: 'blue', width: 4.4 }, { type: 'fn', f: (x) => 7 - x, domain: [2, 6], color: 'red', width: 4.4 }, ...(shut ? [] : [{ type: 'segment', from: [2, end], to: [2, 5], color: 'bad', dashed: true, width: 4 }]),
      { type: 'point', x: 2, y: end, color: shut ? 'green' : 'blue', r: 8, hollow: true }, { type: 'point', x: 2, y: 5, color: shut ? 'green' : 'red', r: 8, hollow: true }, { type: 'point', x: 2, y: -2, color: tone('purple'), r: 7 },
    ]} />
    <Tools><Stepper label="$k$" value={K} min={-1} max={5} onChange={(v) => go({ ...s, k: v }, 450)} color="blue" /></Tools>
    <Live color={E === 5 ? 'green' : 'bad'}>{`Soldan $2k - 1 = ${E}$, sağdan $7 - 2 = 5$. ${E === 5 ? 'Buluştular: limit **5**. Mor nokta −2’de; karışmıyor.' : `${say(Math.abs(E - 5))} birim açık: limit yok.`}`}</Live>
  </>;
}

/** (a − 3)x² + (2 − b)x + 4: iki katsayı da 0 olunca eğri yatay doğruya iner. */
function Duzle({ s, go }) {
  const { a, b } = s; const [A, B] = [Math.round(a), Math.round(b)]; const [p, q] = [A - 3, 2 - B]; const f = (x) => (a - 3) * x * x + (2 - b) * x + 4; const flat = !p && !q; const at = (x) => p * x * x + q * x + 4;
  return <>
    <Plot x={[-3, 4]} y={[-4, 12]} height={310} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Değerler: −1’de ${say(at(-1))}, 0’da 4, 2’de ${say(at(2))}`} items={[{ type: 'segment', from: [-3, 4], to: [4, 4], color: 'line', dashed: true, width: 2 }, { type: 'fn', f, color: flat ? 'green' : 'blue', width: 4.6 }, ...[-1, 0, 2].map((x) => ({ type: 'point', x, y: f(x), color: flat ? 'green' : 'blue', r: 7 }))]} />
    <Tools><Stepper label="$a$" value={A} min={1} max={5} onChange={(v) => go({ ...s, a: v }, 450)} color="blue" /><Stepper label="$b$" value={B} min={0} max={4} onChange={(v) => go({ ...s, b: v }, 450)} color="blue" /></Tools>
    <Live color={flat ? 'green' : 'blue'}>{flat ? '$f(x) = 4$. Nereye yaklaşırsan yaklaş limit **4**.' : `$f(x) = ${poly([4, q, p])}$: $x \\to -1$ iken ${say(at(-1))}, $x \\to 0$ iken 4, $x \\to 2$ iken ${say(at(2))}. Limit yere göre değişiyor.`}</Live>
  </>;
}

export default { buyutec: Buyutec, kopru: Kopru, sadeles: Sadeles, ikili: Ikili, patlama: Patlama, yuru: Yuru, zincir: Zincir, yaris: Yaris, serit: Serit, arada: Arada, ikiegri: Ikiegri, tekrar: Tekrar, kirik: Kirik, kapi: Kapi, duzle: Duzle };
