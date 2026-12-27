import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Card, Line, Live, Pills, Range, Span, Stage, Stepper, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { about, coef, equals, range, rat, signed, tex } from '../make.js';
import { HILL, RECT, flow, growth, relay, seam, speed, trip } from '../topics/turev.js';
import { Kutular } from './limit.jsx';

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
      ...(wide && p > 3 ? [{ type: 'text', x: (a + b) / 2, y: p, text: `${one(h)} sn`, color: 'blue', anchor: 'middle', dy: 19 }] : []), ...(wide ? [{ type: 'text', x: b, y: (p + q) / 2, text: `${one(q - p)} m`, color: 'red', dx: 9, dy: 5 }] : []),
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

const BOWL = (x) => (x * x) / 2;
/** Payda h, ama iki nokta arası (p + q)h: limit, eğimin p + q katıdır. */
function Adim({ s, set, go }) {
  const { p, q, h } = s; const k = p + q; const [l, r] = [2 - q * h, 2 + p * h]; const [y, z] = [BOWL(l), BOWL(r)]; const m = (z - y) / (r - l); const tiny = h < 0.11; const name = k === 1 ? 'h' : `${k}h`;
  return <>
    <Plot x={[-1.4, 5.6]} y={[-2, 13]} height={310} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`Eğri üzerinde x = ${one(l)} ve x = ${one(r)}; yatay uzaklık ${one(r - l)}, yükseklik farkı ${one(z - y)}`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'fn', f: BOWL, color: 'navy', width: 3.8 }, { type: 'line', a: m, b: -1, c: m * l - y, color: 'warn', width: 2.6 },
      { type: 'segment', from: [l, y], to: [r, y], color: 'blue', width: 4.6 }, { type: 'segment', from: [r, y], to: [r, z], color: 'red', width: 4.6 }, ...(r - l > 0.9 ? [{ type: 'text', x: (l + r) / 2, y, text: name, color: 'blue', anchor: 'middle', dy: y > 1.5 ? 19 : -9 }] : []),
      { type: 'point', x: l, y, color: 'blue', r: 8 }, { type: 'point', x: r, y: z, color: 'red', r: 8 },
    ]} />
    <Kutular label={`Yatay uzaklık ${name}; yükseklik farkı bölü h ${one(m * k)}`} items={[['yatay uzaklık', name, 'blue', true], ['fark ÷ h', one(m * k), 'warn', true], [`${k} · f′(2)`, say(2 * k), 'green', tiny]]} />
    <Tools><Stepper label="sağa kaç $h$" value={p} min={1} max={3} onChange={(x) => set({ p: x })} color="red" /><Stepper label="sola kaç $h$" value={q} min={0} max={3} onChange={(x) => set({ q: x })} color="blue" /></Tools>
    <Pills label="$h$" value={h} onChange={(x) => go({ ...s, h: x }, 1000)} options={[[1, '1'], [0.5, '0,5'], [0.1, '0,1']]} />
    <Live color={tiny ? 'green' : 'warn'}>{tiny ? `Kirişin eğimi $f'(2) = 2$ sayısına yaklaştı. Payda $h$, yatay yol $${name}$: sonuç $${k} \\cdot 2 = ${2 * k}$.` : `Noktalar $2 ${q ? `- ${q === 1 ? '' : q}h` : ''}$ ile $2 + ${p === 1 ? '' : p}h$. Aralarındaki yatay yol $${name}$; paydada ise yalnız $h$ var.`}</Live>
  </>;
}

const KOK = { '-1': [['x − 1', 'x − 1', -2], ['x − 2', 'x − 2', -3]], 1: [['x + 1', 'x + 1', 2], ['x − 2', 'x − 2', -1]], 2: [['x + 1', 'x + 1', 3], ['x − 1', 'x − 1', 1]] };
/** (x + 1)(x − 1)(x − 2): kökün yanında öteki çarpanlar sabit sayı gibidir; eğri bir doğruya yapışır. */
function Kalan({ s, set, go }) {
  const { r, w } = s; const [A, B] = KOK[r]; const c = A[2] * B[2]; const f = (x) => (x + 1) * (x - 1) * (x - 2); const near = w < 0.15; const step = w > 1 ? 1 : w > 0.3 ? 0.25 : 0.05; const back = r < 0 ? 'x + 1' : `x - ${r}`;
  return <>
    <Plot x={[r - w, r + w]} y={[-7 * w, 7 * w]} height={300} xTickStep={step} yTickStep={w > 1 ? 4 : w > 0.3 ? 1 : 0.25} xLabel="x" yLabel="f" axisLabelsAtEdge ariaLabel={`x = ${say(r)} çevresinde eğri ve eğimi ${say(c)} olan doğru; pencere yarıçapı ${one(w)}`} items={[
      { type: 'line', a: c, b: -1, c: c * r, color: 'warn', width: 2.8, dashed: true }, { type: 'fn', f, color: 'navy', width: 4 }, { type: 'point', x: r, y: 0, color: 'green', r: 9 },
    ]} />
    <Kutular label={`Kalan çarpanlar ${say(A[2])} ve ${say(B[2])}; çarpımları ${say(c)}`} items={[[A[0], say(A[2]), 'blue', true], [B[0], say(B[2]), 'red', true], ['çarpımları', say(c), 'green', true]]} />
    <Pills label="kök" value={r} onChange={(x) => set({ r: x })} options={[[-1, '−1'], [1, '1'], [2, '2']]} />
    <Pills label="büyüteç" value={w} onChange={(x) => go({ ...s, w: x }, 1300)} options={[[2, '×1'], [0.5, '×4'], [0.1, '×20']]} />
    <Live color={near ? 'green' : 'navy'}>{near ? `Bu kadar yakından eğri, $y = ${coef(c, `(${back})`)}$ doğrusundan ayırt edilmiyor: $f'(${r}) = ${c}$.` : `$${back}$ kökte 0. Öteki iki çarpan orada $${A[2]}$ ve $${B[2]}$; çarpımları $${c}$. Büyüteci sıklaştır.`}</Live>
  </>;
}

/** |x² − c|: eksenin altındaki parça yukarı katlanır; o parçada eğimin işareti döner, kat yeri köşe olur. */
function Katla({ s, set }) {
  const { c, x } = s; const u = x * x - c; const r = c > 0 ? Math.sqrt(c) : 0; const y = Math.abs(u); const flat = u === 0 && x === 0; const edge = u === 0 && !flat; const k = u < 0 ? -2 * x : 2 * x; const color = edge ? 'bad' : u < 0 ? 'red' : 'blue'; const f = (v) => v * v - c;
  return <>
    <Plot x={[-3.4, 3.4]} y={[-4.6, 9.4]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Mutlak değerli parabol; x = ${one(x)} için içi ${one(u)}, ${edge ? 'köşe, türev yok' : `türev ${one(k)}`}`} items={[
      ...(c > 0 ? [{ type: 'fn', f, domain: [-r, r], color: 'red', width: 2.2, dashed: true, opacity: 0.6 }, { type: 'fn', f: (v) => -f(v), domain: [-r, r], color: 'red', width: 4.6 }] : []), { type: 'fn', f, domain: [-3.4, -r], color: 'blue', width: 4 }, { type: 'fn', f, domain: [r, 3.4], color: 'blue', width: 4 },
      ...(edge ? [{ type: 'segment', from: [x, 0], to: [x - 1, 2 * r], color: 'bad', width: 3.4 }, { type: 'segment', from: [x, 0], to: [x + 1, 2 * r], color: 'bad', width: 3.4 }] : [{ type: 'segment', from: [x - 0.9, y - 0.9 * k], to: [x + 0.9, y + 0.9 * k], color: 'warn', width: 3.4 }]), { type: 'point', x, y, color, r: 9 },
    ]} />
    <Kutular label={`İçi ${one(u)}, içinin türevi ${one(2 * x)}, mutlak değerin türevi ${edge ? 'yok' : one(k)}`} items={[['içi', one(u), u < 0 ? 'red' : 'blue', true], ['içinin türevi', one(2 * x), 'slate', false], ['mutlağın türevi', edge ? 'yok' : one(k), edge ? 'bad' : 'warn', true]]} />
    <Tools><Stepper label="$x^2 - c$ içinde $c$" value={c} min={-2} max={4} onChange={(v) => set({ c: v })} color="slate" /></Tools>
    <Range label="$x$" value={x} min={-3} max={3} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color={color === 'bad' ? 'warn' : color} />
    <Live color={edge ? 'bad' : u < 0 ? 'red' : 'green'}>{edge ? `Kat yeri: soldan eğim $${-2 * r}$, sağdan $${2 * r}$. **Köşe** var, türev yok.` : flat ? 'Parabol eksene değip dönüyor: katlanacak parça yok, köşe de yok. Türev **0**.' : u < 0 ? `İçi negatif: bu parça **katlandı**. ${x ? `Eğimin işareti döner: $${tex(2 * x)}$ yerine $${tex(k)}$.` : 'Çukur tepeye dönüştü; eğim yine **0**.'}` : `İçi pozitif: mutlak değer buraya dokunmaz. Türev $2x = ${tex(k)}$.${c <= 0 ? ' Hiçbir yerde kat yok: her yerde türevli.' : ''}`}</Live>
  </>;
}

/** Dıştaki A noktasından y = x² eğrisine iki teğet: değme noktaları A’nın iki yanında, eşit uzaklıkta. */
function Distan({ s, set }) {
  const { p, q } = s; const d = Math.sqrt(p * p - q); const [t, u] = [p - d, p + d]; const line = (v) => ({ type: 'line', a: 2 * v, b: -1, c: v * v, color: 'warn', width: 2.6 }); const drop = (v) => ({ type: 'segment', from: [v, v * v], to: [v, 0], color: 'green', dashed: true, width: 2 }); const lone = d < 1e-6;
  return <>
    <Plot x={[-3.8, 3.8]} y={[-5, 12]} height={340} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`A noktası (${one(p)}, ${say(q)}); teğetler x = ${one(t)} ve x = ${one(u)} noktalarında değiyor`} items={[
      { type: 'fn', f: (x) => x * x, color: 'navy', width: 3.8 }, line(t), line(u), drop(t), drop(u), { type: 'segment', from: [p, 0], to: [p, q], color: 'red', dashed: true, width: 2 }, { type: 'segment', from: [t, 0], to: [u, 0], color: 'green', width: 5 },
      { type: 'point', x: t, y: t * t, color: 'green', r: 8 }, { type: 'point', x: u, y: u * u, color: 'green', r: 8 }, { type: 'text', x: p, y: q, text: 'A', color: 'red', dx: 13, dy: 6 }, { type: 'point', x: p, y: q, color: 'red', r: 9, snap: 0.5, aria: 'A noktası', onDrag: (v, w) => set({ p: Math.min(1, Math.max(-1, v)), q: Math.min(0, Math.max(-4, Math.round(w))) }) },
    ]} />
    <Kutular label={`Değme noktaları ${one(t)} ve ${one(u)}, toplamları ${one(2 * p)}`} items={[['değme', one(t), 'green', true], ['değme', one(u), 'green', true], ['toplamı', `2·${p < 0 ? `(${one(p)})` : one(p)} = ${one(2 * p)}`, 'red', true]]} />
    <Range label="$A$’nın apsisi" value={p} min={-1} max={1} step={0.5} onChange={(v) => set({ p: v })} format={(v) => one(v, 1)} color="red" />
    <Range label="$A$’nın ordinatı" value={q} min={-4} max={0} onChange={(v) => set({ q: v })} color="red" />
    <Live color={lone ? 'warn' : 'green'}>{lone ? '$A$ eğrinin tam üstünde: iki teğet üst üste bindi, tek teğet kaldı.' : `Teğetler $x ${equals(t)}$ ve $x ${equals(u)}$ noktalarında değiyor. $A$’nın apsisi ikisinin **tam ortası**; toplamları $${tex(2 * p)}$.`}</Live>
  </>;
}

/** Eğimi m olan doğru yukarı aşağı kayar; eğriye değdiği an tek ortak nokta vardır. */
function Degdir({ s, set }) {
  const { m, p } = s; const x0 = m / 2; const gap = p + x0 * x0; const hit = gap === 0; const r = Math.sqrt(Math.max(0, gap)); const color = hit ? 'green' : gap > 0 ? 'warn' : 'bad'; const common = hit ? [x0] : gap > 0 ? [x0 - r, x0 + r] : [];
  return <>
    <Plot x={[-3.6, 4.4]} y={[-6, 11]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`y = x kare eğrisi ile y = ${say(m)}x ${p < 0 ? 'eksi' : 'artı'} ${Math.abs(p)} doğrusu; ${common.length} ortak nokta`} items={[
      { type: 'fn', f: (x) => x * x, color: 'navy', width: 3.8 }, { type: 'line', a: m, b: -1, c: -p, color, width: 3.2 }, ...(hit ? [] : [{ type: 'segment', from: [x0, x0 * x0], to: [x0, m * x0 + p], color: 'red', width: 4 }]), { type: 'point', x: x0, y: x0 * x0, color: 'blue', r: 8 },
      ...common.filter((x) => x > -3.5 && x * x < 10.8).map((x) => ({ type: 'point', x, y: x * x, color, r: hit ? 10 : 7 })),
    ]} />
    <Kutular label={`Eğrinin eğimi x = ${say(x0)} için ${say(m)}; orada doğru ile eğri arasındaki fark ${say(gap)}`} items={[['eğrinin eğimi m', `x = ${say(x0)}`, 'blue', true], ['oradaki fark', say(gap), hit ? 'green' : 'red', true], ['ortak nokta', say(common.length), color, true]]} />
    <Pills label="eğim $m$" value={m} onChange={(v) => set({ m: v })} options={[[-2, '−2'], [0, '0'], [2, '2'], [4, '4']]} />
    <Range label="doğrunun sabiti $p$" value={p} min={-5} max={3} onChange={(v) => set({ p: v })} color={color === 'bad' ? 'red' : color} />
    <Live color={color}>{hit ? `Değdi. $x = ${x0}$ için eğimler de eşit (${say(m)}), yükseklikler de eşit (${say(x0 * x0)}): doğru **teğet**.` : gap > 0 ? `Doğru eğriyi iki yerden kesiyor. Eğimin ${say(m)} olduğu yerde doğru ${say(gap)} birim yukarıda.` : `Ortak nokta yok. Eğimin ${say(m)} olduğu yerde doğru ${say(-gap)} birim aşağıda.`}</Live>
  </>;
}

/** f’nin teğeti sabit; g yukarı aşağı kayar. İki eğri aynı doğruya farklı noktalarda değebilir. */
function Ortak({ s, set }) {
  const { a, k } = s; const need = -2 * a * a; const gap = k - need; const hit = gap === 0; const r = Math.sqrt(Math.max(0, gap)); const color = hit ? 'green' : gap > 0 ? 'warn' : 'bad'; const g = (x) => k - x * x; const L = (x) => 2 * a * x - a * a; const common = hit ? [-a] : gap > 0 ? [-a - r, -a + r] : [];
  return <>
    <Plot x={[-3.8, 3.8]} y={[-9, 8]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Üstte y = x kare ve x = ${say(a)} noktasındaki teğeti; altta y = eksi x kare artı ${say(k)}; teğetle ${common.length} ortak nokta`} items={[
      { type: 'fn', f: (x) => x * x, color: 'blue', width: 3.8 }, { type: 'fn', f: g, color: 'red', width: 3.8 }, { type: 'line', a: 2 * a, b: -1, c: a * a, color: hit ? 'green' : 'warn', width: 3 }, { type: 'point', x: a, y: a * a, color: 'blue', r: 9 }, ...common.map((x) => ({ type: 'point', x, y: L(x), color: 'red', r: hit ? 9 : 7 })),
    ]} />
    <Kutular label={`Teğet mavi eğriye x = ${say(a)} noktasında değiyor; kırmızı eğriyle ${common.length} ortak noktası var`} items={[['mavi eğri', `x = ${say(a)}`, 'blue', true], ['teğetin eğimi', say(2 * a), 'warn', true], ['kırmızı eğri', hit ? `x = ${say(-a)}` : `${common.length} nokta`, hit ? 'green' : 'red', true]]} />
    <Pills label="mavide değme noktası" value={a} onChange={(v) => set({ a: v })} options={[[-1, '−1'], [0, '0'], [1, '1']]} />
    <Range label="kırmızının sabiti $k$" value={k} min={-5} max={2} onChange={(v) => set({ k: v })} color="red" />
    <Live color={color}>{hit ? `Tek doğru, iki eğriye de değiyor: maviye $x = ${a}$, kırmızıya $x = ${-a || 0}$ noktasında. ${a ? 'Değme noktaları **farklı**.' : 'Burada değme noktası da ortak.'}` : gap > 0 ? 'Doğru kırmızı eğriyi iki yerden kesiyor. $k$’yi küçült.' : 'Doğru kırmızı eğriye ulaşmıyor. $k$’yi büyüt.'}</Live>
  </>;
}

/** Üçüncü derece eğrinin teğeti: değme noktası iki kez, kesme noktası bir kez sayılır; toplam hiç değişmez. */
function Donme({ s, set }) {
  const { t } = s; const { f, m } = HILL; const r = 3 - 2 * t; const k = m(t); const triple = Math.abs(t - r) < 1e-6;
  return <>
    <Plot x={[-2.6, 4.6]} y={[-8, 7]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`Eğriye x = ${one(t)} noktasında değen doğru, eğriyi x = ${one(r)} noktasında yeniden kesiyor`} items={[
      { type: 'fn', f, color: 'navy', width: 3.8 }, { type: 'line', a: k, b: -1, c: k * t - f(t), color: 'warn', width: 3 }, { type: 'point', x: t, y: f(t), color: 'green', r: 14, hollow: true }, { type: 'point', x: r, y: f(r), color: 'red', r: 9 }, { type: 'point', x: t, y: f(t), color: 'green', r: 8, snap: 0.5, aria: 'Değme noktası', onDrag: (v) => set({ t: Math.min(2.5, Math.max(-0.5, v)) }) },
    ]} />
    <Kutular label={`Değme ${one(t)} iki kez, kesme ${one(r)}; toplam 3`} items={[['değme', one(t), 'green', true], ['bir daha', one(t), 'green', true], ['kesme', one(r), 'red', true], ['toplam', '3', 'navy', true]]} />
    <Range label="değme noktası $t$" value={t} min={-0.5} max={2.5} step={0.5} onChange={(v) => set({ t: v })} format={(v) => one(v, 1)} color="green" />
    <Live color={triple ? 'warn' : 'green'}>{triple ? 'Üç nokta üst üste: teğet, eğriyi değdiği yerde **kesip** geçiyor. $1 + 1 + 1 = 3$.' : `$${tex(t)} ${signed(t)} ${signed(r)} = 3$. Değme noktasını nereye götürürsen götür toplam 3; kural $\\dfrac{x^3}{3} - x^2$ içindeki $-\\dfrac{b}{a}$.`}</Live>
  </>;
}

/** y = x²/2: iki teğetin buluşması ya da tek noktada teğet ile normal. */
function Dik({ s, set }) {
  const { p, q, n } = s; const [m, k] = [p, n ? (p ? -1 / p : null) : q]; const C = n ? [p, BOWL(p)] : [(p + q) / 2, (p * q) / 2]; const square = n ? p !== 0 : p * q === -1; const same = !n && p === q; const unit = (v) => (v === null ? [0, 1] : [1 / Math.hypot(1, v), v / Math.hypot(1, v)]); const [d, e] = [unit(m), unit(k)]; const at = (a, b) => [C[0] + 0.32 * (a * d[0] + b * e[0]), C[1] + 0.32 * (a * d[1] + b * e[1])]; const ters = p ? say(rat(-2, 2 * p)) : 'dikey';
  return <>
    <Plot x={[-3.3, 3.3]} y={[-2.5, 3.1]} width={440} equal xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={n ? `x = ${one(p)} noktasında teğetin eğimi ${one(p)}, normalin eğimi ${ters}` : `Teğetlerin eğimleri ${one(p)} ve ${one(q)}; buluşma noktası (${one(C[0])}, ${one(C[1])})`} items={[
      { type: 'fn', f: BOWL, color: 'navy', width: 3.6 }, { type: 'line', a: m, b: -1, c: BOWL(p), color: 'blue', width: 2.8 }, ...(k === null ? [{ type: 'line', a: 1, b: 0, c: 0, color: 'red', width: 2.8 }] : [{ type: 'line', a: k, b: -1, c: k * C[0] - C[1], color: 'red', width: 2.8 }]),
      ...(square && !same ? [{ type: 'poly', points: [at(1, 0), at(1, 1), at(0, 1)], color: 'green', width: 2.6 }] : []), ...(n || same ? [] : [{ type: 'vline', x: C[0], color: 'line', width: 1.8 }, { type: 'point', x: C[0], y: C[1], color: 'warn', r: 9 }, { type: 'point', x: q, y: BOWL(q), color: 'red', r: 8 }]), { type: 'point', x: p, y: BOWL(p), color: 'blue', r: 8 },
    ]} />
    {n ? <Kutular label={`Teğetin eğimi ${one(p)}, normalin eğimi ${ters}`} items={[['teğetin eğimi', one(p), 'blue', true], ['normalin eğimi', ters, 'red', true], ['çarpımları', p ? '−1' : 'yok', 'green', true]]} /> : <Kutular label={`Eğimlerin çarpımı ${one(p * q)}, buluşma x = ${one(C[0])}`} items={[['eğimler', `${one(p)} ; ${one(q)}`, 'slate', false], ['çarpımları', one(p * q), square ? 'green' : 'slate', true], ['buluşma', `x = ${one(C[0])}`, 'warn', true]]} />}
    <Pills label="göster" value={n} onChange={(v) => set({ n: v })} options={[[0, 'iki teğet'], [1, 'teğet ve normal']]} />
    <Range label="mavi nokta" value={p} min={-2} max={2} step={0.5} onChange={(v) => set({ p: v })} format={(v) => one(v, 1)} color="blue" />
    {!n && <Range label="kırmızı nokta" value={q} min={-2} max={2} step={0.5} onChange={(v) => set({ q: v })} format={(v) => one(v, 1)} color="red" />}
    <Live color={square ? 'green' : 'warn'}>{n ? (p ? `Teğetin eğimi ${one(p)}. Normal ona dik: ters çevir, işaretini değiştir: ${ters}.` : 'Teğet yatay; normal dikey. Dikey doğrunun eğimi yazılmaz.') : same ? 'İki nokta üst üste: tek teğet var.' : `Teğetler $x = ${tex(cut(C[0]))}$ üstünde buluşuyor: ${one(p)} ile ${one(q)} sayılarının **tam ortası**. ${square ? 'Eğimler çarpımı $-1$: teğetler **dik**.' : ''}`}</Live>
  </>;
}

const MERD = (x) => Math.sqrt(25 - x * x);
/** Kayan merdiven: alt uç hep 1 m/sn; üst uç aşağı indikçe hızlanır. */
function Bagli({ s, set }) {
  const { x } = s; const y = MERD(x); const v = x / y; const [ox, oy, U] = [58, 258, 43]; const [bx, ty] = [ox + U * x, oy - U * y];
  return <>
    <Stage h={284} label={`Merdiven 5 metre; alt uç duvardan ${one(x)} metre, üst uç yerden ${one(y)} metre; üst ucun hızı ${one(v)} metre bölü saniye`}>
      <rect x={18} y={14} width={40} height={oy - 14} fill={soft('slate', 30)} stroke={tone('slate')} strokeWidth="1.6" /><Line from={[18, oy]} to={[318, oy]} color="slate" width={4} />
      <Line from={[ox, ty]} to={[bx, oy]} color="navy" width={7} /><Arrow from={[bx, oy - 14]} to={[bx + 30, oy - 14]} color="blue" width={4} head={11} /><Arrow from={[ox - 20, ty]} to={[ox - 20, Math.min(oy - 6, ty + 42 * v)]} color="red" width={4} head={Math.min(11, 26 * v)} />
      <T x={(ox + bx) / 2 + 26} y={(ty + oy) / 2 - 14} size={15} bold color="navy" halo anchor="start">5 m</T>
      <Card x={332} y={8} w={222} h={62} title="alt uç: uzaklık x" value={`${one(x)} m · hızı 1`} color="blue" /><Card x={332} y={78} w={222} h={62} title="üst uç: yükseklik y" value={`${one(y)} m`} color="red" /><Card x={332} y={148} w={222} h={84} title="üst ucun hızı x ÷ y" value={`${one(v)} m/sn`} color="green" strong size={20} />
    </Stage>
    <Range label="alt uç $x$" value={x} min={1} max={4.6} step={0.1} onChange={(k) => set({ x: k })} format={(k) => one(k, 1)} color="blue" />
    <Live color={v > 1 ? 'warn' : 'green'}>{`$x^2 + y^2 = 25$ hiç değişmez: $2x \\cdot 1 + 2y \\cdot y' = 0$. Üst uç saniyede ${about(v)} metre iniyor; ${Math.abs(v - 1) < 0.02 ? 'hızı alt uçla **neredeyse aynı**' : `alt uçtan ${v > 1 ? '**hızlı**' : '**yavaş**'}`}.`}</Live>
  </>;
}

const YERLER = [{ x: -3, name: 'yuvarlak tepe', y: 4, l: 0, r: 0 }, { x: -1, name: 'sivri köşe', y: 0, l: -2, r: 2 }, { x: 1, name: 'boşluk', y: 4, l: 1, r: -1, z: 2 }, { x: 3, name: 'delik', y: 0, l: 0, r: 0, dot: 3 }];
const yay = ([x0, y0, m0], [x1, y1, m1]) => range(0, 24).map((i) => { const t = i / 24; const h = x1 - x0; return [x0 + h * t, y0 * (1 + 2 * t) * (1 - t) ** 2 + h * m0 * t * (1 - t) ** 2 + y1 * t * t * (3 - 2 * t) - h * m1 * t * t * (1 - t)]; });
const GEZI = range(0, 4).map((i) => { const [a, b] = [YERLER[i - 1], YERLER[i]]; return yay(a ? [a.x, a.z ?? a.y, a.r] : [-5, 0, 0], b ? [b.x, b.y, b.l] : [5, 4, 0]); });
/** Dört özel yer: iki yandaki kısa teğet parçalarının eğimleri karşılaştırılır. */
function Tara({ s, set }) {
  const { i } = s; const { x, name, y, l, r, z, dot } = YERLER[i]; const right = z ?? y; const ok = i === 0;
  return <>
    <Plot x={[-5.2, 5.2]} y={[-1.6, 6]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`x = ${say(x)}: ${name}. Soldan eğim ${say(l)}, sağdan eğim ${say(r)}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, ...GEZI.map((points) => ({ type: 'poly', points, color: 'navy', width: 3.4 })), { type: 'segment', from: [x - 1, y - l], to: [x, y], color: 'blue', width: 5 }, { type: 'segment', from: [x, right], to: [x + 1, right + r], color: 'red', width: 5 },
      { type: 'point', x: 1, y: 4, color: 'navy', r: 7 }, { type: 'point', x: 1, y: 2, color: 'navy', r: 7, hollow: true }, { type: 'point', x: 3, y: 0, color: 'navy', r: 7, hollow: true }, { type: 'point', x: 3, y: 3, color: 'navy', r: 7 }, ...(i < 2 ? [{ type: 'point', x, y, color: ok ? 'green' : 'bad', r: 9 }] : []),
    ]} />
    <Kutular label={`Soldan eğim ${say(l)}, sağdan eğim ${say(r)}, türev ${ok ? 0 : 'yok'}`} items={[['soldan eğim', say(l), 'blue', true], ['sağdan eğim', say(r), 'red', true], ['türev', ok ? '0' : 'yok', ok ? 'green' : 'bad', true]]} />
    <Pills label="yer" value={i} onChange={(v) => set({ i: v })} options={YERLER.map((k, j) => [j, say(k.x)])} />
    <Live color={ok ? 'green' : 'bad'}>{['**Yuvarlak tepe:** iki yandan da eğim 0. Tek bir teğet var, yatay: türev **0**.', '**Sivri köşe:** soldan eğim $-2$, sağdan 2. Tek bir teğet çizilemez: türev **yok**.', '**Boşluk:** yol 4’ten 2’ye düşüyor. Sürekli olmayan yerde türev **yok**.', `**Delik:** eğri düzgün geçiyor ama nokta ${dot ?? 3} yüksekliğine kaçmış. $f$ sürekli değil: türev **yok**.`][i]}</Live>
  </>;
}

/** f(x) + f′(x) = 2x² + 7x + 5: her sütun ayrı denklem. */
function Sutun({ s, set }) {
  const { b, c } = s; const rows = [['f', [2, b, c], 'blue'], ['f′', [0, 4, b], 'red'], ['toplam', [2, b + 4, b + c], 'navy'], ['istenen', [2, 7, 5], 'green']]; const fit = [true, b === 3, b + c === 5]; const done = b === 3 && c === 2;
  return <>
    <Stage h={272} label={`f = 2x kare artı ${b}x artı ${c}; f artı f türev = 2x kare artı ${b + 4}x artı ${b + c}; istenen 2x kare artı 7x artı 5`}>
      {['x²', 'x', 'sayı'].map((name, j) => <T key={name} x={196 + 136 * j} y={18} dy=".35em" size={15} bold color="slate">{name}</T>)}
      {rows.map(([name, list, color], i) => { const y = 36 + 58 * i + (i > 1 ? 6 : 0); return <g key={name}><T x={112} y={y + 24} dy=".35em" size={15} bold anchor="end" color={color}>{name}</T>{list.map((v, j) => <Tile key={j} x={132 + 136 * j} y={y} w={128} h={48} rx={11} size={18} color={i === 2 ? (fit[j] ? 'green' : 'bad') : color} strong={i === 3} label={say(v)} />)}</g>; })}
      <Line from={[20, 151]} to={[534, 151]} color="slate" width={2} />
    </Stage>
    <Tools><Stepper label="$x$’in katsayısı $b$" value={b} min={0} max={6} onChange={(v) => set({ b: v })} color="blue" /><Stepper label="sabit terim $c$" value={c} min={0} max={6} onChange={(v) => set({ c: v })} color="blue" /></Tools>
    <Live color={done ? 'green' : 'warn'}>{done ? 'Üç sütun da tuttu: $f(x) = 2x^2 + 3x + 2$.' : !fit[1] ? `$x$ sütunu: $b + 4 = ${b + 4}$, istenen 7. Önce burası; içinde yalnız $b$ var.` : `$x$ sütunu tamam. Sabit sütunu: $c + b = ${b + c}$, istenen 5.`}</Live>
  </>;
}

const YOL3 = { s: (t) => t ** 3 - 6 * t * t + 9 * t, v: (t) => 3 * t * t - 12 * t + 9, a: (t) => 6 * t - 12 };
/** s(t) = t³ − 6t² + 9t: aynı anda konum, hız (birinci türev) ve ivme (ikinci türev). */
function Yolculuk({ s, set, go }) {
  const { t } = s; const [p, v, a] = [YOL3.s(t), YOL3.v(t), YOL3.a(t)]; const X = (m) => 112 + 80 * m; const x = X(p); const flat = (k) => Math.abs(k) < 0.05; const speeding = v * a > 0; const end = t > 3.95;
  return <>
    <Stage h={196} label={`${one(t)}. saniye: konum ${one(p)} metre, hız ${one(v)}, ivme ${one(a)}`}>
      <T x={x} y={16} dy=".35em" size={14} bold color="red">{flat(a) ? 'ivme 0' : 'ivme'}</T>{!flat(a) && <Arrow from={[x, 40]} to={[x + 8 * a, 40]} color="red" width={4.4} head={11} />}
      <T x={x} y={70} dy=".35em" size={14} bold color="green">{flat(v) ? 'hız 0' : 'hız'}</T>{!flat(v) && <Arrow from={[x, 94]} to={[x + 12 * v, 94]} color="green" width={4.4} head={11} />}
      <Line from={[84, 146]} to={[X(4) + 28, 146]} color="slate" width={5} /><Car x={x} y={144} color="navy" />
      {range(0, 4).map((m) => <g key={m}><Line from={[X(m), 146]} to={[X(m), 156]} color="slate" width={2} /><T x={X(m)} y={176} dy=".35em" size={13}>{m}</T></g>)}
    </Stage>
    <Kutular label={`Konum ${one(p)}, hız ${one(v)}, ivme ${one(a)}`} items={[['konum s', `${one(p)} m`, 'navy', true], ['hız s′', one(v), 'green', true], ['ivme s″', one(a), 'red', true]]} />
    <Range label="zaman $t$ (sn)" value={t} min={0} max={4} step={0.5} onChange={(k) => set({ t: k })} format={(k) => one(k, 1)} color="navy" />
    <Tools><Act main onClick={() => go({ ...s, t: end ? 0 : 4 }, end ? 900 : 5200)}>{end ? 'Başa dön' : 'Yürüt'}</Act></Tools>
    <Live color="navy">{flat(v) ? 'Hız 0: araba tam **dönüş** yapıyor. Konum 0 olmak zorunda değil.' : flat(a) ? `İvme 0: hız o an değişmiyor. Araba ${v < 0 ? 'geriye' : 'ileriye'} **en hızlı** gittiği anda; hız ${one(v)}.` : `Hız ${v > 0 ? 'artı: **ileri**' : 'eksi: **geri**'} gidiyor. İvme ile hız ${speeding ? 'aynı yönde: hızlanıyor' : 'ters yönde: yavaşlıyor'}.`}</Live>
  </>;
}

/** y = x² + c: sabit terim eğriyi kaldırır, eğime dokunmaz. */
function Kaydir({ s, set }) {
  const { x, c } = s; const y = x * x + c; const k = 2 * x;
  return <>
    <Plot x={[-3.4, 3.4]} y={[-4.4, 9]} height={310} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`Eğri ${say(c)} kadar kaydırılmış; x = ${say(x)} için yükseklik ${say(y)}, eğim ${say(k)}`} items={[
      { type: 'fn', f: (v) => v * v, color: 'line', width: 3, dashed: true }, { type: 'fn', f: (v) => v * v + c, color: 'navy', width: 3.8 }, { type: 'line', a: k, b: -1, c: k * x - y, color: 'warn', width: 2.8 }, ...(c ? [{ type: 'segment', from: [x, x * x], to: [x, y], color: 'blue', width: 4.4 }] : []), { type: 'point', x, y, color: 'warn', r: 9 },
    ]} />
    <Kutular label={`Sabit terim ${say(c)}, değer ${say(y)}, türev ${say(k)}`} items={[['sabit terim c', say(c), 'blue', true], [`f(${say(x)})`, say(y), 'navy', true], [`f′(${say(x)})`, say(k), 'warn', true]]} />
    <Tools><Stepper label="sabit terim $c$" value={c} min={-3} max={4} onChange={(v) => set({ c: v })} color="blue" /><Stepper label="$x$" value={x} min={-2} max={2} onChange={(v) => set({ x: v })} color="warn" /></Tools>
    <Live color="warn">{`$f(${x}) = ${x * x} ${signed(c)} = ${y}$: $c$ yüksekliği değiştiriyor. $f'(${x}) = 2 \\cdot ${x < 0 ? `(${x})` : x} = ${k}$: içinde $c$ **yok**.`}</Live>
  </>;
}

/** y = x²/2 + 1 eğrisinin teğeti: değme noktasından y eksenine adım adım geri yürüyüş. */
function Geri({ s, set }) {
  const { a, k } = s; const y = BOWL(a) + 1; const n = Math.min(k, a); const now = y - a * n; const there = n === a;
  return <>
    <Plot x={[-1.4, 5.4]} y={[-8, 11]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Değme noktası (${a}, ${one(y)}), eğim ${a}; ${n} birim geri yürüyünce yükseklik ${one(now)}`} items={[
      { type: 'fn', f: (x) => BOWL(x) + 1, color: 'navy', width: 3.6 }, { type: 'line', a, b: -1, c: a * a - y, color: 'warn', width: 2.8 }, ...range(1, n).flatMap((i) => { const [x, h] = [a - i + 1, y - a * (i - 1)]; return [{ type: 'segment', from: [x, h], to: [x - 1, h], color: 'blue', width: 4.4 }, { type: 'segment', from: [x - 1, h], to: [x - 1, h - a], color: 'red', width: 4.4 }]; }),
      { type: 'point', x: a, y, color: 'navy', r: 9 }, ...(n ? [{ type: 'point', x: a - n, y: now, color: there ? 'green' : 'warn', r: 9 }] : []),
    ]} />
    <Kutular label={`Değme yüksekliği ${one(y)}, eğim ${a}, şu anki yükseklik ${one(now)}`} items={[['değme yüksekliği', one(y), 'navy', true], ['eğim', say(a), 'red', true], [there ? 'y ekseninde' : 'şimdi', one(now), there ? 'green' : 'warn', true]]} />
    <Tools><Stepper label="değme noktası $a$" value={a} min={1} max={4} onChange={(v) => set({ a: v, k: 0 })} color="slate" /><Stepper label="sola adım" value={n} min={0} max={a} onChange={(v) => set({ k: v })} color="blue" /></Tools>
    <Live color={there ? 'green' : 'warn'}>{there ? `${a} adımda $y$ eksenine geldin; her adımda ${a} indin: $${tex(y)} - ${a} \\cdot ${a} = ${tex(now)}$. Teğet $y$ eksenini burada keser.` : n ? `${n} birim sola, ${n * a} birim aşağı. Yükseklik ${one(now)}.` : `Değme noktası $(${a}${y % 1 ? ';\\ ' : ', '}${tex(y)})$, eğim ${a}: teğet üstünde 1 birim **sola** gidince ${a} birim **inersin**.`}</Live>
  </>;
}

/** y = 1/x: eğim, yalnız yüksekliğe bakarak bulunur: −(yükseklik)². */
function Yuksek({ s, go }) {
  const { x } = s; const y = 1 / x; const k = -y * y;
  return <>
    <Plot x={[-0.6, 5.4]} y={[-0.6, 4.4]} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`x = ${one(x)} için yükseklik ${one(y)}, eğim ${one(k, 4)}`} items={[
      { type: 'fn', f: (v) => (v > 0 ? 1 / v : NaN), domain: [0.2, 5.4], color: 'navy', width: 3.8 }, { type: 'line', a: k, b: -1, c: k * x - y, color: 'warn', width: 2.8 }, { type: 'segment', from: [x, 0], to: [x, y], color: 'blue', width: 5 }, { type: 'point', x, y, color: 'warn', r: 9 },
    ]} />
    <Kutular label={`Yükseklik ${one(y)}, karesi ${one(y * y, 4)}, eğim ${one(k, 4)}`} items={[['yükseklik f', one(y), 'blue', true], ['karesi f²', one(y * y, 4), 'slate', false], ['eğim f′', one(k, 4), 'warn', true]]} />
    <Pills label="$x$" value={x} onChange={(v) => go({ ...s, x: v }, 800)} options={[[0.5, '0,5'], [1, '1'], [2, '2'], [4, '4']]} />
    <Live color="warn">{`Yükseklik ${one(y)}, eğim ${one(k, 4)}. $x$’i bilmesen de olur: $f' = -\\dfrac{1}{x^2} = -\\left(\\dfrac{1}{x}\\right)^2 = -f^2$.`}</Live>
  </>;
}

const KISA = [{ uzun: '(x² − 9) ÷ (x − 3)', kisa: 'x + 3', f: (x) => x + 3, hole: 3, d: '1', yap: '$\\dfrac{(x - 3)(x + 3)}{x - 3} = x + 3$' }, { uzun: '(x³ + 2x) ÷ x', kisa: 'x² + 2', f: (x) => x * x + 2, hole: 0, d: '2x', yap: '$\\dfrac{x(x^2 + 2)}{x} = x^2 + 2$' }, { uzun: '(x − 4) ÷ (√x − 2)', kisa: '√x + 2', f: (x) => Math.sqrt(x) + 2, hole: 4, d: '1 ÷ 2√x', yap: '$\\dfrac{(\\sqrt{x} - 2)(\\sqrt{x} + 2)}{\\sqrt{x} - 2} = \\sqrt{x} + 2$' }];
/** Uzun ve kısa yazılış aynı eğriyi verir; türev kısa olandan alınır. */
function Kisa({ s, set }) {
  const { i, ac } = s; const { uzun, kisa, f, hole, d, yap } = KISA[i];
  return <>
    <Plot x={[-2.4, 6.4]} y={[-1, 11]} height={280} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`${uzun} eğrisi; ${ac ? `${kisa} ile aynı, yalnız x = ${hole} noktasında delik var` : 'kısa yazılışı gizli'}`} items={[
      { type: 'fn', f, domain: i === 2 ? [0, 6.4] : [-2.4, 6.4], color: ac ? 'green' : 'navy', width: 4 }, { type: 'point', x: hole, y: f(hole), color: ac ? 'green' : 'navy', r: 8, hollow: true },
    ]} />
    <Stage h={150} label={`Uzun yazılış ${uzun}; ${ac ? `kısa yazılış ${kisa}, türevi ${d}` : 'kısa yazılış henüz açılmadı'}`}>
      <Card x={6} y={6} w={548} h={64} title="uzun yazılış" value={uzun} color="navy" size={17} />{ac ? <><Card x={6} y={80} w={269} h={64} title="kısa yazılış" value={kisa} color="green" strong size={18} /><Card x={285} y={80} w={269} h={64} title="türevi" value={d} color="warn" strong size={18} /></> : <Tile x={6} y={80} w={548} h={64} rx={11} color="slate" dashed size={16} label="kısa yazılışı bul" />}
    </Stage>
    <Pills label="kural" value={i} onChange={(v) => set({ i: v, ac: 0 })} options={[[0, '1'], [1, '2'], [2, '3']]} />
    <Tools><Act main onClick={() => set({ ac: ac ? 0 : 1 })}>{ac ? 'Gizle' : 'Sadeleştir'}</Act></Tools>
    <Live color={ac ? 'green' : 'navy'}>{ac ? `${yap}. Eğri aynı, yalnız $x = ${hole}$ noktası eksik; türev kısa kuraldan **tek satırda** çıkar.` : 'Bölüm kuralına dalmadan önce bak: pay, paydaya bölünüyor mu?'}</Live>
  </>;
}

export default {
  sekant: Sekant, teget: Teget, kuvvet: Kuvvet, carpim: Carpim, zincir: Zincir, kose: Kose, adim: Adim, kalan: Kalan, katla: Katla, distan: Distan, degdir: Degdir,
  ortak: Ortak, donme: Donme, dik: Dik, bagli: Bagli, tara: Tara, sutun: Sutun, yolculuk: Yolculuk, kaydir: Kaydir, geri: Geri, yuksek: Yuksek, kisa: Kisa,
};
