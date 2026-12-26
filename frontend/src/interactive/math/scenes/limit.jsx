import { useId } from 'react';
import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { ek, poly, range, tex } from '../make.js';
import { HOLES, ZEROS, top } from '../topics/limit.js';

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
function Pano({ x, name, l, r, max, color }) {
  const Y = (v) => 204 - (v * 136) / max; const [m, a, b] = [x + 87, Y(l), Y(r)]; const meet = l === r;
  return <g>
    <rect x={x} y={34} width={174} height={188} rx={12} fill={soft(color, 8)} stroke={tone(color)} strokeWidth="1.8" /><T x={m} y={24} size={17} bold color={color}>{name}</T><Line from={[m, 40]} to={[m, 216]} color="line" width={2} dashed />
    <path d={`M${x + 10},${a + 12}Q${x + 44},${a + 2} ${m - 7},${a}`} fill="none" stroke={tone('blue')} strokeWidth="4.5" strokeLinecap="round" /><path d={`M${x + 164},${b - 10}Q${x + 130},${b - 2} ${m + 7},${b}`} fill="none" stroke={tone('red')} strokeWidth="4.5" strokeLinecap="round" />
    {meet ? <circle cx={m} cy={a} r={11} fill="var(--surface)" stroke={tone('green')} strokeWidth="4" /> : <><circle cx={m} cy={a} r={7} fill="var(--surface)" stroke={tone('blue')} strokeWidth="3" /><circle cx={m} cy={b} r={7} fill="var(--surface)" stroke={tone('red')} strokeWidth="3" /></>}
    <T x={m - 20} y={a - 10} size={17} bold anchor="end" color="blue" halo>{l}</T><T x={m + 20} y={b - 14} size={17} bold anchor="start" color="red" halo>{r}</T>
    <T x={m} y={250} size={15} bold color={meet ? 'green' : 'bad'}>{meet ? `limit ${l}` : 'limit yok'}</T>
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

export default { buyutec: Buyutec, kopru: Kopru, sadeles: Sadeles, ikili: Ikili, patlama: Patlama };
