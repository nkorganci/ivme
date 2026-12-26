import Plot from '../../kit/Plot.jsx';
import { Arrow, Card, Line, Live, Pills, Range, Span, Stage, Stepper, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { tex } from '../make.js';
import { HILL, RECT, flow, growth, relay, seam, speed, trip } from '../topics/turev.js';

const cut = (v, k = 2) => Number(v.toFixed(k));
const one = (v, k = 2) => say(cut(v, k));

/** Küçük araba; (x, y) tekerleklerin değdiği yer. */
function Car({ x, y, color, ghost = false }) {
  return <g opacity={ghost ? 0.5 : 1}><path d={`M${x - 20},${y - 5}v-9q0,-4 4,-4h5l6,-9h12l6,9h4q4,0 4,4v9z`} fill={tone(color)} /><circle cx={x - 10} cy={y - 5} r={5.5} fill={tone('ink')} /><circle cx={x + 11} cy={y - 5} r={5.5} fill={tone('ink')} /></g>;
}

const ROAD = (m) => 44 + m * 12.6;
/** Yol–zaman eğrisinde kiriş: aralık daraldıkça ortalama hız anlık hıza, kiriş teğete yaklaşır. */
function Sekant({ s, set, go }) {
  const { a, h } = s; const b = a + h; const [p, q] = [trip(a), trip(b)]; const v = speed(s); const wide = h > 0.45; const tiny = h < 0.011;
  return <>
    <Plot x={[0, 6.5]} y={[0, 38]} height={310} xTickStep={1} yTickStep={4} xLabel="t" yLabel="s" ariaLabel={`Yol eğrisi s = t². ${say(a)}. saniye ile ${one(b)}. saniye arasındaki kirişin eğimi ${one(v)}`} items={[
      { type: 'fn', f: trip, color: 'navy', width: 3.8 }, { type: 'line', a: v, b: -1, c: v * a - p, color: 'warn', width: 3 },
      { type: 'segment', from: [a, p], to: [b, p], color: 'blue', width: 4.4 }, { type: 'segment', from: [b, p], to: [b, q], color: 'red', width: 4.4 },
      ...(wide ? [{ type: 'text', x: (a + b) / 2, y: p, text: `${one(h)} sn`, color: 'blue', anchor: 'middle', dy: 19 }, { type: 'text', x: b, y: (p + q) / 2, text: `${one(q - p)} m`, color: 'red', dx: 9, dy: 5 }] : []),
      { type: 'point', x: b, y: q, color: 'warn', r: 8 }, { type: 'point', x: a, y: p, color: 'green', r: 8 },
    ]} />
    <Stage h={166} label={`${one(q - p, 4)} metre bölü ${one(h, 3)} saniye: ortalama hız ${one(v)} metre bölü saniye`}>
      <Line from={[14, 44]} to={[546, 44]} color="slate" width={6} /><Car x={ROAD(q)} y={42} color="warn" ghost /><Car x={ROAD(p)} y={42} color="green" />
      {ROAD(q) - ROAD(p) > 46 && <Span from={ROAD(p)} to={ROAD(q)} y={54} below color="red" label={`${one(q - p)} m`} />}
      <Card x={6} y={98} w={150} h={64} title="yol" value={`${one(q - p, 4)} m`} color="red" /><T x={176} y={130} dy=".35em" size={20} bold>÷</T>
      <Card x={196} y={98} w={130} h={64} title="süre" value={`${one(h)} sn`} color="blue" /><T x={346} y={130} dy=".35em" size={20} bold>=</T>
      <Card x={366} y={98} w={188} h={64} title="ortalama hız" value={`${one(v)} m/sn`} color="warn" strong />
    </Stage>
    <Pills label="aralık (sn)" value={h} onChange={(x) => go({ ...s, h: x }, 1000)} options={[[2, '2'], [1, '1'], [0.5, '0,5'], [0.1, '0,1'], [0.01, '0,01']]} />
    <Tools><Stepper label="an (sn)" value={a} min={1} max={4} onChange={(x) => set({ a: x })} color="green" /></Tools>
    <Live color={tiny ? 'green' : 'warn'}>{tiny ? `Aralık yalnız 0,01 saniye: ortalama hız ${one(v)}. Yaklaşılan sayı, ${a}. saniyedeki **anlık hız**: **${2 * a}** m/sn.` : `${a} ile ${one(b)} arası: $\\dfrac{${tex(cut(q))} - ${p}}{${tex(cut(h))}} = ${tex(cut(v))}$ m/sn. Bu, aralığın **ortalama** hızı.`}</Live>
  </>;
}

/** Üstte eğri ve teğeti, altta her x için teğetin eğimi. */
function Teget({ s, set }) {
  const { x, lo, hi } = s; const { f, m } = HILL; const [y, k] = [f(x), m(x)]; const flat = Math.abs(k) < 1e-6; const full = lo <= -1 && hi >= 3; const to = (v) => { const w = Math.min(3, Math.max(-1, v)); set({ x: w, lo: Math.min(lo, w), hi: Math.max(hi, w) }); }; const side = k < 0 ? 'red' : 'green';
  return <>
    <Plot x={[-1.6, 4.6]} y={[-3, 3.6]} height={280} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`x = ${one(x)} noktasında yükseklik ${one(y)}, teğetin eğimi ${one(k)}`} items={[
      { type: 'vline', x, color: 'line', width: 1.8 }, { type: 'fn', f, color: 'navy', width: 3.8 }, { type: 'line', a: k, b: -1, c: k * x - y, color: 'warn', width: 2.8 },
      { type: 'segment', from: [x, y], to: [x + 1, y], color: 'blue', width: 4 }, ...(flat ? [] : [{ type: 'segment', from: [x + 1, y], to: [x + 1, y + k], color: side, width: 4 }]),
      { type: 'text', x: x + 0.5, y, text: '1', color: 'blue', anchor: 'middle', dy: k < 0 ? -8 : 18 }, { type: 'text', x: x + 1, y: y + k / 2, text: one(k), color: flat ? 'warn' : side, dx: 8, dy: flat ? -8 : 5 },
      { type: 'point', x, y, color: 'warn', r: 8, snap: 0.1, aria: 'Eğri üzerindeki nokta', onDrag: (v) => to(v) },
    ]} />
    <Plot x={[-1.6, 4.6]} y={[-1.7, 3.7]} height={210} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f′" ariaLabel={`Eğim izi ${one(lo)} ile ${one(hi)} arasında çizildi`} items={[
      { type: 'vline', x, color: 'line', width: 1.8 }, { type: 'fn', f: m, domain: [lo, hi], color: 'warn', width: 4 }, { type: 'segment', from: [x, 0], to: [x, k], color: side, width: 4 }, { type: 'point', x, y: k, color: 'warn', r: 8 },
    ]} />
    <Range label="$x$" value={x} min={-1} max={3} step={0.1} onChange={to} format={(v) => one(v, 1)} color="warn" />
    <Live color={flat || full ? 'green' : 'warn'}>{`Teğette 1 birim sağa, ${flat ? '0 birim yukarı: teğet **yatay**' : `${say(Math.abs(cut(k)))} birim ${k < 0 ? 'aşağı' : 'yukarı'}`}. $f'(${tex(cut(x))}) = ${tex(cut(k))}$.${full ? " Turuncu iz tamam: bu, $f'$ fonksiyonunun grafiği." : ''}`}</Live>
  </>;
}

/** Eş ölçülü (izometrik) kutu: o köşesi, s kenarları. */
function Box({ o: [i, j, k], s: [a, b, c], iso, color }) {
  const face = (list, p) => <path d={`${trace(list.map((q) => iso(...q)))}Z`} fill={soft(color, p)} stroke={tone(color)} strokeWidth="1.4" strokeLinejoin="round" />;
  return <g>{face([[i, j + b, k], [i + a, j + b, k], [i + a, j + b, k + c], [i, j + b, k + c]], 46)}{face([[i + a, j, k], [i + a, j + b, k], [i + a, j + b, k + c], [i + a, j, k + c]], 62)}{face([[i, j, k + c], [i + a, j, k + c], [i + a, j + b, k + c], [i, j + b, k + c]], 28)}</g>;
}
/** Kenarı d uzayan kare ve küp: büyümenin asıl payı şeritlerde (yüzlerde), köşe d ile birlikte kaybolur. */
function Kuvvet({ s, set, go }) {
  const { n, x, d } = s; const flat = n === 2; const D = cut(d, 3); const main = flat ? 2 * x * d : 3 * x * x * d; const rest = flat ? d * d : 3 * x * d * d + d ** 3; const goal = flat ? 2 * x : 3 * x * x; const v = growth(s);
  const U = 232 / (x + 1); const [ox, oy, side] = [18, 270, x * U]; const E = 116 / (x + 1); const g = 0.09 * (x + 1); const iso = (i, j, k) => [146 + (i - j) * 0.866 * E, 160 + (i + j) * 0.5 * E - k * E]; const q = x + g;
  return <>
    <Stage h={312} label={`${flat ? 'Kare' : 'Küp'}, kenar ${x}, uzama ${say(D)}: ${flat ? 'şeritler' : 'yüzler'} ${one(main, 3)}, kalan ${one(rest, 4)}, büyüme bölü uzama ${one(v)}`}>
      {flat ? <g>
        <Tile x={ox} y={oy - side} w={side} h={side} rx={0} color="slate" size={18} label={`${x}² = ${x * x}`} />
        <Tile x={ox + side} y={oy - side} w={d * U} h={side} rx={0} color="blue" strong /><Tile x={ox} y={oy - side - d * U} w={side} h={d * U} rx={0} color="blue" strong /><Tile x={ox + side} y={oy - side - d * U} w={d * U} h={d * U} rx={0} color="purple" strong />
        <Span from={ox} to={ox + side} y={oy + 7} below label={`x = ${x}`} color="slate" />
      </g> : <g>
        <Box o={[0, 0, 0]} s={[x, x, x]} iso={iso} color="slate" />
        <Box o={[0, 0, q]} s={[x, x, d]} iso={iso} color="blue" /><Box o={[q, 0, 0]} s={[d, x, x]} iso={iso} color="blue" /><Box o={[0, q, 0]} s={[x, d, x]} iso={iso} color="blue" />
        <Box o={[q, 0, q]} s={[d, x, d]} iso={iso} color="purple" /><Box o={[0, q, q]} s={[x, d, d]} iso={iso} color="purple" /><Box o={[q, q, 0]} s={[d, d, x]} iso={iso} color="purple" /><Box o={[q, q, q]} s={[d, d, d]} iso={iso} color="purple" />
      </g>}
      <Card x={302} y={8} w={252} h={66} title={flat ? 'iki şerit' : 'üç yüz'} value={`${flat ? `2·${x}` : `3·${x * x}`}·${say(D)} = ${one(main, 3)}`} color="blue" />
      <Card x={302} y={84} w={252} h={66} title={flat ? 'köşe' : 'çubuklar ve köşe'} value={one(rest, 4)} color="purple" />
      <Arrow from={[428, 158]} to={[428, 196]} color="green" /><T x={446} y={177} dy=".35em" size={16} bold anchor="start" color="green">÷ d</T>
      <Card x={302} y={204} w={252} h={84} title="büyüme ÷ d" value={one(v)} color="green" strong size={24} />
    </Stage>
    <Pills label="şekil" value={n} onChange={(k) => set({ n: k })} options={[[2, 'kare, $x^2$'], [3, 'küp, $x^3$']]} />
    <Pills label="uzama $d$" value={d} onChange={(k) => go({ ...s, d: k }, 900)} options={[[1, '1'], [0.5, '0,5'], [0.1, '0,1']]} />
    <Tools><Stepper label="kenar $x$" value={x} min={2} max={5} onChange={(k) => set({ x: k })} color="slate" /></Tools>
    <Live color="green">{flat ? `$\\text{büyüme} \\div d = 2x + d = ${goal} + ${tex(D)} = ${tex(cut(v))}$. $d$ küçüldükçe $2x = ${goal}$ sayısına yaklaşıyor.` : `$\\text{büyüme} \\div d = 3x^2 + 3xd + d^2 = ${tex(cut(v))}$. $d$ küçüldükçe $3x^2 = ${goal}$ sayısına yaklaşıyor.`}</Live>
  </>;
}

const K = 36;
/** Kenarları farklı hızla büyüyen dikdörtgen: alanın hızı iki şeridin toplamıdır. */
function Carpim({ s, set, go }) {
  const { du, dv, t } = s; const { u, v } = RECT; const [ox, oy] = [16, 246]; const [w, h, a, b] = [u * K, v * K, du * t * K, dv * t * K]; const time = cut(t, 2); const corner = du * dv * t; const sum = flow(s);
  return <>
    <Stage h={264} label={`Genişlik ${u}, hızı ${du}; yükseklik ${v}, hızı ${dv}. ${say(time)} saniyede mavi şerit ${one(du * v * t)}, kırmızı şerit ${one(u * dv * t)}, köşe ${one(corner * t, 3)}`}>
      <Tile x={ox} y={oy - h} w={w} h={h} rx={0} color="slate" size={17} label={`${u}·${v} = ${u * v}`} />
      {du > 0 && <Tile x={ox + w} y={oy - h} w={a} h={h} rx={0} color="blue" strong />}{dv > 0 && <Tile x={ox} y={oy - h - b} w={w} h={b} rx={0} color="red" strong />}{du > 0 && dv > 0 && <Tile x={ox + w} y={oy - h - b} w={a} h={b} rx={0} color="purple" strong />}
      <Card x={300} y={2} w={254} title="mavi ÷ süre" value={`${du}·${v} = ${du * v}`} color="blue" /><Card x={300} y={68} w={254} title="kırmızı ÷ süre" value={`${u}·${dv} = ${u * dv}`} color="red" /><Card x={300} y={134} w={254} title="köşe ÷ süre" value={`${du}·${dv}·${say(time)} = ${one(corner)}`} color="purple" /><Card x={300} y={200} w={254} title="eklenen alan ÷ süre" value={one(sum + corner)} color="green" strong size={18} />
    </Stage>
    <Tools><Stepper label="genişliğin hızı $u'$" value={du} min={0} max={3} onChange={(x) => set({ du: x })} color="blue" /><Stepper label="yüksekliğin hızı $v'$" value={dv} min={0} max={3} onChange={(x) => set({ dv: x })} color="red" /></Tools>
    <Pills label="süre (sn)" value={t} onChange={(x) => go({ ...s, t: x }, 900)} options={[[1, '1'], [0.5, '0,5'], [0.1, '0,1']]} />
    <Live color="green">{`Alanın anlık hızı $u'v + uv' = ${du} \\cdot ${v} + ${u} \\cdot ${dv} = ${sum}$. ${corner ? `Köşenin payı süre kısaldıkça 0’a gidiyor; $u' \\cdot v' = ${du * dv}$ cevap değil.` : 'Kenarlardan biri sabit: tek şerit var.'}`}</Live>
  </>;
}

const X0 = 158; const PX = 21;
/** Küçük bir adımın iki makineden geçerken kaç kat büyüdüğü. */
function Zincir({ s, go }) {
  const { x } = s; const { u, y, inner, outer } = relay(x); const all = inner * outer; const rows = [['x', x, 1, 'blue'], ['u', u, inner, 'warn'], ['y', y, all, 'green']];
  return <>
    <Stage h={262} label={`x = ${one(x)}, u = ${one(u)}, y = ${one(y)}; x’teki adım u’da ${inner} kat, y’de ${one(all)} kat`}>
      {rows.map(([name, v, k, color], i) => { const cy = 32 + 97 * i; const w = Math.abs(k) * PX; return <g key={name}>
        <Tile x={6} y={cy - 26} w={134} h={52} rx={12} color={color} size={17} label={`${name} = ${one(v)}`} />
        <rect x={X0} y={cy - 13} width={Math.max(w, 2)} height={26} rx="3" fill={tone(color)} /><T x={X0 + w + 9} y={cy} dy=".35em" size={15} bold anchor="start" color={color}>{`${i === 2 ? '≈ ' : ''}+${one(k * 0.01)}`}</T>
      </g>; })}
      <Arrow from={[73, 62]} to={[73, 98]} color="warn" /><T x={92} y={80} dy=".35em" size={16} bold anchor="start" color="warn">×2</T>
      <Arrow from={[73, 159]} to={[73, 195]} color="green" /><T x={92} y={177} dy=".35em" size={16} bold anchor="start" color="green">{`×2u = ×${one(outer)}`}</T>
      <Card x={352} y={30} w={202} h={92} title="toplam büyütme" value={`2 · ${one(outer)} = ${one(all)}`} color="navy" strong size={19} />
    </Stage>
    <Pills label="$x$" value={x} onChange={(v) => go({ ...s, x: v }, 800)} options={[[0.5, '0,5'], [1, '1'], [1.5, '1,5'], [2, '2']]} />
    <Live color={outer ? 'green' : 'bad'}>{`$x$ 0,01 oynadı. İç makine $u = 2x - 1$ adımı 2 kat, dış makine $y = u^2$ adımı $2u = ${tex(cut(outer))}$ kat yaptı: $y' = 2 \\cdot ${tex(cut(outer))} = ${tex(cut(all))}$.`}</Live>
  </>;
}

/** Solda x², sağda ax + b: önce yükseklikler, sonra eğimler eşleşmeli. */
function Kose({ s, set }) {
  const { a, b } = s; const { gap, turn } = seam(s); const end = a + b; const smooth = !gap && !turn; const color = gap ? 'bad' : turn ? 'warn' : 'green';
  return <>
    <Plot x={[-2, 3.4]} y={[-4.4, 7.6]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Solda x kare, sağda ${say(a)}x artı ${say(b)}; x = 1 için solda 1, sağda ${say(end)}; eğimler 2 ve ${say(a)}`} items={[
      { type: 'vline', x: 1, color: 'line', width: 2 }, { type: 'segment', from: [0, -1], to: [2.4, 3.8], color: 'blue', dashed: true, width: 2 }, { type: 'segment', from: [0, b], to: [1, end], color: 'red', dashed: true, width: 2 },
      { type: 'fn', f: (x) => x * x, domain: [-2, 1], color: 'blue', width: 5 }, { type: 'fn', f: (x) => a * x + b, domain: [1, 3.4], color: 'red', width: 5 },
      ...(gap ? [{ type: 'segment', from: [1, 1], to: [1, end], color: 'bad', width: 5 }, { type: 'point', x: 1, y: end, color: 'red', r: 7, hollow: true }, { type: 'point', x: 1, y: 1, color: 'blue', r: 7 }] : [{ type: 'point', x: 1, y: 1, color, r: 9 }]),
    ]} />
    <Stage h={72} label={`Değerler 1 ve ${say(end)}, eğimler 2 ve ${say(a)}`}>
      <Card x={4} y={4} w={270} h={64} title="iki yandan değer" value={`1 ${gap ? '≠' : '='} ${say(end)}`} color={gap ? 'bad' : 'green'} size={18} /><Card x={286} y={4} w={270} h={64} title="iki yandan eğim" value={`2 ${turn ? '≠' : '='} ${say(a)}`} color={turn ? 'bad' : 'green'} size={18} />
    </Stage>
    <Tools><Stepper label="$a$" value={a} min={0} max={4} onChange={(x) => set({ a: x })} color="red" /><Stepper label="$b$" value={b} min={-4} max={3} onChange={(x) => set({ b: x })} color="red" /></Tools>
    <Live color={color}>{gap ? `$x = 1$ için solda 1, sağda $a + b = ${end}$: yol **kopuk**, türev yok.` : smooth ? "Değerler 1, eğimler 2: yol bitişik ve pürüzsüz. $f'(1) = 2$." : `Uçlar birleşti: $f$ sürekli. Ama soldan eğim 2, sağdan ${say(a)}: **köşe** var, türev yok.`}</Live>
  </>;
}

export default { sekant: Sekant, teget: Teget, kuvvet: Kuvvet, carpim: Carpim, zincir: Zincir, kose: Kose };
