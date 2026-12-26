import Plot from '../../kit/Plot.jsx';
import { Axis, Handle, Line, Live, Pills, Stage, Stepper, Strip, T, Tile, Tools, say, scaleOf, soft, tone } from '../kit.jsx';
import { coef, range, signed, tex } from '../make.js';
import { AREAS, FIRST, PAIRS, ROWS, above, bands, below, meet, mix } from '../topics/denklem-esitsizlik-sistemleri.js';
import { fac, setTex } from '../topics/ikinci-derece-esitsizlikler.js';

const one = (v) => Number(v.toFixed(2));
const lineTex = (m, n) => (m === 0 ? tex(n) : `${coef(m, 'x')}${n ? ` ${signed(n)}` : ''}`);

/** y = x² ile kayan doğru; kesişimler x eksenine iner. */
function Kesisim({ s, set, go }) {
  const { m, n } = s; const { D, xs } = meet(s); const [mm, nn, d] = [one(m), one(n), one(D)]; const c = d > 0 ? 'green' : d === 0 ? 'warn' : 'bad';
  return <>
    <Plot x={[-4, 5]} y={[-5, 13]} height={330} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`y = x kare parabolü ile doğrunun ${xs.length} ortak noktası var`} items={[
      { type: 'fn', f: (x) => x * x, color: 'blue', width: 3.4 }, { type: 'fn', f: (x) => m * x + n, color: 'red', width: 3.4 },
      ...xs.map((x) => ({ type: 'segment', from: [x, x * x], to: [x, 0], color: tone(c), dashed: true, width: 2.2 })), ...xs.map((x) => ({ type: 'point', x, y: x * x, color: tone(c), r: 8 })), ...xs.map((x) => ({ type: 'point', x, y: 0, color: tone(c), r: 5 })),
    ]} />
    <Tools><Stepper label="eğim $m$" value={mm} min={-3} max={4} onChange={(v) => (go ? go({ ...s, m: v }, 400) : set({ m: v }))} color="red" /><Stepper label="yükseklik $n$" value={nn} min={-5} max={10} onChange={(v) => (go ? go({ ...s, n: v }, 400) : set({ n: v }))} color="red" /></Tools>
    <Live color={c}>{`$x^2 = ${lineTex(mm, nn)}$. $\\Delta = m^2 + 4n = ${tex(d)}$: ${d > 0 ? `iki ortak nokta, $x ${xs.every((x) => Number.isInteger(one(x))) ? '=' : '\\approx'} ${tex(one(xs[0]))}$ ve $${tex(one(xs[1]))}$` : d === 0 ? `**teğet**, $x = ${tex(one(xs[0]))}$` : 'ortak nokta **yok**'}.`}</Live>
  </>;
}

/** Kenarları toplamı sabit dikdörtgen; birim kareleri sayılır. */
function Dikdortgen({ s, set }) {
  const { soru, x } = s; const { S, P } = PAIRS[soru]; const y = S - x; const u = 27; const hit = x * y === P; const c = hit ? 'green' : 'navy';
  return <>
    <Stage h={338} label={`Kenarlar ${x} ve ${y}, alan ${x * y}, hedef ${P}`}>
      {range(0, S - 1).map((i) => <Tile key={i} x={20 + i * 34} y={8} w={30} h={30} color={i < x ? 'blue' : 'red'} rx={6} />)}<T x={34 + S * 34} y={23} dy=".35em" size={16} bold anchor="start">{`${x} + ${y} = ${S}`}</T>
      {range(0, y - 1).flatMap((j) => range(0, x - 1).map((i) => <rect key={`${i}-${j}`} x={56 + i * u} y={62 + j * u} width={u - 2} height={u - 2} rx="4" fill={soft(c, 32)} stroke={tone(c)} strokeWidth="1.2" />))}
      <Line from={[56, 56]} to={[54 + x * u, 56]} color="blue" width={6} /><Line from={[49, 62]} to={[49, 60 + y * u]} color="red" width={6} /><T x={26} y={62 + (y * u) / 2} dy=".35em" size={17} bold color="red">{y}</T><T x={66 + x * u} y={62} dy=".35em" size={17} bold color="blue" anchor="start">{x}</T>
      <Tile x={372} y={92} w={174} h={74} color={c} strong label={`alan ${x * y}`} size={20} rx={13} /><Tile x={372} y={180} w={174} h={52} color="warn" label={`hedef ${P}`} size={17} rx={11} />
    </Stage>
    <Pills label="Sistem" value={soru} onChange={(v) => set({ soru: v, x: 1 })} options={PAIRS.map((q, i) => [i, `$x + y = ${q.S},\\ xy = ${q.P}$`])} />
    <Tools><Stepper label="$x$" value={x} min={1} max={S - 1} onChange={(v) => set({ x: v })} color="blue" /></Tools>
    <Live color={c}>{hit ? `$(${x}, ${y})$ bir çözüm; $(${y}, ${x})$ de öyle. $t^2 - ${S}t + ${P} = 0$ denkleminin kökleri.` : S * S < 4 * P ? `$t^2 - ${S}t + ${P} = 0$ için $\\Delta = ${S * S - 4 * P}$. Alan en çok ${(S * S) / 4} olur; hedefe ulaşılmaz.` : `$${x} \\cdot ${y} = ${x * y}$. Hedef ${P}.`}</Live>
  </>;
}

/** Uzun denklem dikdörtgenin alanı, kısa denklem bir kenarı; sıra ekleyerek öteki kenar aranır. */
function Kenar({ s, set }) {
  const { soru, k } = s; const { known, ask, P, top } = AREAS[soru]; const w = top ? k : 7; const area = w * k; const hit = area === P; const c = hit ? 'green' : 'navy';
  const u = 26; const [x0, y0] = [58, 34]; const cell = (row) => (top && hit ? (row < top / k ? 'blue' : 'red') : c); const names = top ? [`x·(x + y) = ${top}`, `y·(x + y) = ${P - top}`] : [`${known} = 7`, `${ask} = ${k}`];
  return <>
    <Stage h={262} label={`Kenarları ${w} ve ${k} olan dikdörtgen, alanı ${area}, hedef ${P}`}>
      {range(0, k - 1).flatMap((j) => range(0, w - 1).map((i) => <rect key={`${i}-${j}`} x={x0 + i * u} y={y0 + j * u} width={u - 2} height={u - 2} rx="4" fill={soft(cell(j), 34)} stroke={tone(cell(j))} strokeWidth="1.2" />))}
      <Line from={[x0, y0 - 6]} to={[x0 + w * u - 2, y0 - 6]} color={top ? 'red' : 'blue'} width={6} /><T x={x0 + (w * u) / 2} y={y0 - 21} dy=".35em" size={16} bold color={top ? 'red' : 'blue'}>{w}</T>
      <Line from={[x0 - 7, y0]} to={[x0 - 7, y0 + k * u - 2]} color="red" width={6} /><T x={26} y={y0 + (k * u) / 2} dy=".35em" size={17} bold color="red">{k}</T>
      <Tile x={308} y={14} w={240} h={50} color="blue" label={names[0]} size={16} rx={11} /><Tile x={308} y={72} w={240} h={50} color="red" label={names[1]} size={16} rx={11} />
      <Tile x={308} y={134} w={240} h={62} color={c} strong label={`${w} · ${k} = ${area}`} size={20} rx={13} /><Tile x={308} y={206} w={240} h={46} color="warn" label={`hedef alan ${P}`} size={16} rx={11} />
    </Stage>
    <Pills label="Uzun denklem" value={soru} onChange={(v) => set({ soru: v, k: 1 })} options={AREAS.map((q, i) => [i, `$${q.long}$`])} />
    <Tools><Stepper label={`$${ask.replace('−', '-')}$`} value={k} min={1} max={8} onChange={(v) => set({ k: v })} color="red" /></Tools>
    <Live color={c}>{hit ? ['$x + y = 7$ ve $x - y = 3$. Topla: $2x = 10$, $x = 5$, $y = 2$.', '$x + 2 = 6$: $x = 4$. $x + y = 7$: $y = 3$.', '$x + y = 7$. Mavi 28 karo 4 sıra: $x = 4$. Kırmızı 21 karo 3 sıra: $y = 3$.'][soru] : `$${w} \\cdot ${k} = ${area}$. Hedef ${P}: kenarı ${area < P ? 'uzat' : 'kısalt'}.`}</Live>
  </>;
}

/** İki denklemin katlarını toplayan üçüncü satır; 0 olan paket silinir. */
function Yoket({ s, set }) {
  const { k1, k2 } = s; const out = mix(s); const names = ['x²', 'y²']; const colors = ['blue', 'red', 'navy']; const left = out[0] === 0 ? out[1] : out[1] === 0 ? out[0] : 0; const name = out[0] === 0 ? 'y^2' : 'x^2';
  const show = (r) => r.map((v, i) => (i < 2 ? `${v === 1 ? '' : v === -1 ? '−' : say(v)}${names[i]}` : say(v)));
  const Row = ({ y, r, k, strong }) => <g>{k !== undefined && <T x={40} y={y + 29} dy=".35em" size={20} bold color="warn">{`${say(k)} ×`}</T>}{show(r).map((t, i) => { const gone = strong && i < 2 && r[i] === 0; return <g key={i}><Tile x={[86, 246, 420][i]} y={y} w={[130, 130, 128][i]} h={58} color={gone ? 'slate' : colors[i]} strong={strong && !gone} dashed={gone} label={gone ? '0' : t} size={20} rx={12} opacity={gone ? 0.6 : 1} /><T x={[231, 398, 0][i]} y={y + 29} dy=".35em" size={20} bold>{['+', '=', ''][i]}</T></g>; })}</g>;
  return <>
    <Stage h={256} label={`Birleşen satır: ${show(out).join(', ')}`}><Row y={6} r={ROWS[0]} k={k1} /><Row y={82} r={ROWS[1]} k={k2} /><Line from={[14, 160]} to={[548, 160]} color="ink" width={3} /><Row y={180} r={out} strong /><T x={40} y={209} dy=".35em" size={16} bold color="green">topla</T></Stage>
    <Tools><Stepper label="üst satır $\times$" value={k1} min={-3} max={3} onChange={(v) => set({ k1: v })} color="warn" /><Stepper label="alt satır $\times$" value={k2} min={-3} max={3} onChange={(v) => set({ k2: v })} color="warn" /></Tools>
    <Live color={left ? 'green' : 'navy'}>{left ? `Tek paket kaldı: $${coef(left, name)} = ${out[2]}$, buradan $${name} = ${tex(out[2] / left)}$.` : out[0] === 0 ? 'İki paket de silindi; geriye bilgi kalmadı. Katları değiştir.' : 'İki paket de duruyor. Birini 0 yapacak katları ara.'}</Live>
  </>;
}

const OX = scaleOf(-6, 8, 92, 542);
/** İki çözüm şeridi ve ortak parça. */
function Ortak({ s, set }) {
  const { r, t, yon } = s; const [A, B, C] = bands(s); const rows = [['1.', A, 'blue'], ['2.', B, 'red'], ['ortak', C, 'green']];
  return <>
    <Stage h={270} label={`Ortak çözüm ${C.length} parça`}>
      {C.map(([a, b], i) => <rect key={i} x={OX(a) - 6} y="14" width={OX(b) - OX(a) + 12} height="178" rx="8" fill={soft('green', 16)} />)}
      {rows.map(([name, runs, c], i) => <g key={name}><T x={44} y={40 + i * 62} dy=".35em" size={17} bold color={c}>{name}</T><Strip map={OX} min={-6} max={8} y={40 + i * 62} runs={runs} color={c} width={i === 2 ? 13 : 10} /></g>)}
      <Axis map={OX} min={-6} max={8} y={212} step={1} every={2} />
      <Handle x={OX(r)} y={102} color="red" label="r" now={r} min={-5} max={t} text={say(r)} onMove={([x]) => set({ r: Math.max(-5, Math.min(t, Math.round(OX.invert(x)))) })} onStep={(d) => set({ r: Math.max(-5, Math.min(t, r + d)) })} /><Handle x={OX(t)} y={102} color="red" label="t" now={t} min={r} max={7} text={say(t)} onMove={([x]) => set({ t: Math.min(7, Math.max(r, Math.round(OX.invert(x)))) })} onStep={(d) => set({ t: Math.min(7, Math.max(r, t + d)) })} />
    </Stage>
    <Pills label="2. eşitsizlik" value={yon} onChange={(v) => set({ yon: v })} options={[['\\ge', '$\\ge 0$'], ['\\le', '$\\le 0$']]} />
    <Tools><Stepper label="$r$" value={r} min={-5} max={t} onChange={(v) => set({ r: v })} color="red" /><Stepper label="$t$" value={t} min={r} max={7} onChange={(v) => set({ t: v })} color="red" /></Tools>
    <Live color="green">{`$${FIRST.map(fac).join('')} \\le 0$ ve $${fac(r)}${fac(t)} ${yon} 0$. Ortak çözüm: $${setTex(C)}$.`}</Live>
  </>;
}

const PARA = (x) => x * x - 4; const LIN = (x) => x + 2;
/** Parabolün üstü, doğrunun altı; nokta iki ışıkla sınanır. */
function Bolge({ s, set }) {
  const { x, y, boya } = s; const [p, q] = [above(x, y), below(x, y)]; const [xr, yr] = [[-5, 5], [-6, 8]]; const c = p && q ? 'green' : 'bad';
  return <>
    <Plot x={xr} y={yr} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`(${say(x)}, ${say(y)}) noktası; birinci koşul ${p ? 'doğru' : 'yanlış'}, ikinci koşul ${q ? 'doğru' : 'yanlış'}`} items={[
      ...(boya & 1 ? [{ type: 'area', f: PARA, base: () => 8, from: -Math.sqrt(12), to: Math.sqrt(12), color: 'blue', opacity: 0.2 }] : []), ...(boya & 2 ? [{ type: 'area', f: LIN, base: () => -6, color: 'red', opacity: 0.16 }] : []),
      { type: 'fn', f: PARA, color: 'blue', width: 3.4 }, { type: 'fn', f: LIN, color: 'red', width: 3.4 }, ...(boya === 3 ? [[-2, 0], [3, 5]].map(([a, b]) => ({ type: 'point', x: a, y: b, color: 'navy', r: 5 })) : []),
      { type: 'point', x, y, color: tone(c), r: 10, snap: 1, onDrag: (a, b) => set({ x: a, y: b }), ariaLabel: 'Denenecek nokta' },
    ]} />
    <Stage h={56} label="Koşul ışıkları"><Tile x={6} y={4} w={268} h={48} color={p ? 'green' : 'bad'} strong label={`1. koşul ${p ? 'tutuyor' : 'tutmuyor'}`} size={16} rx={12} /><Tile x={286} y={4} w={268} h={48} color={q ? 'green' : 'bad'} strong label={`2. koşul ${q ? 'tutuyor' : 'tutmuyor'}`} size={16} rx={12} /></Stage>
    <Pills label="Boya" value={boya} onChange={(v) => set({ boya: v })} options={[[0, 'yok'], [1, '1.'], [2, '2.'], [3, 'ikisi']]} />
    <Tools><Stepper label="$x$" value={x} min={-5} max={5} onChange={(v) => set({ x: v })} color="navy" /><Stepper label="$y$" value={y} min={-6} max={8} onChange={(v) => set({ y: v })} color="navy" /></Tools>
    <Live color={c}>{`1. koşul $y \\ge x^2 - 4$: $${y} \\ge ${PARA(x)}$ ${p ? 'doğru' : 'yanlış'}. 2. koşul $y \\le x + 2$: $${y} \\le ${LIN(x)}$ ${q ? 'doğru' : 'yanlış'}.`}</Live>
  </>;
}

export default { kesisim: Kesisim, dikdortgen: Dikdortgen, kenar: Kenar, yoket: Yoket, ortak: Ortak, bolge: Bolge };
