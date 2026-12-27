import Plot from '../../kit/Plot.jsx';
import { Arrow, Axis, Card, Dot, Line, Live, Pills, Range, Stage, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace, useAnim } from '../kit.jsx';
import { about, equals, mark, rat, roughly, signed, tex } from '../make.js';
import { Kutular } from './limit.jsx';
import { PAIR, ROOF, box, cover, covered, race, split, under } from '../topics/integral-uygulamalari.js';

/** k basamağa yuvarlar; tam yarıda kalan hep yukarı gider. */
const cut = (v, k = 2) => Number((v + Math.sign(v) * 1e-9).toFixed(k));
const one = (v, k = 2) => say(cut(v, k));
const less = (v) => (v < 0 ? `(${tex(v)})` : tex(v));
/** Yuvarlanan sonuç ≈ ile yazılır. */

/** İki eğri birlikte kayar; mor şeridin boyu ve aradaki alan değişmez. */
function Ara({ s, set }) {
  const { x, k } = s; const [f, g] = [(v) => PAIR.top(v) + k, (v) => PAIR.low(v) + k]; const { top, low } = under(s); const [t, l] = [cut(f(x)), cut(g(x))]; const long = cut(t - l);
  return <>
    <Plot x={[-0.35, 3.45]} y={[-6, 6]} height={360} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Üst eğri 4x − x², alt eğri x; ikisi birlikte ${one(k, 1)} birim kaydırıldı. x = ${one(x)} için şeridin boyu ${say(long)}`} items={[
      { type: 'area', f, base: g, from: 0, to: 3, color: 'green', opacity: 0.32 }, { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2.2 }, { type: 'segment', from: [x, l], to: [x, t], color: tone('purple'), width: 11 }, { type: 'fn', f, domain: [0, 3], color: 'navy', width: 4.6 }, { type: 'fn', f: g, domain: [0, 3], color: 'warn', width: 4.6 },
      { type: 'point', x, y: t, color: 'navy', r: 6 }, { type: 'point', x, y: l, color: 'warn', r: 6 },
    ]} />
    <Stage h={68} label={`Üst eğrinin integrali ${one(top)}, alt eğrinin integrali ${one(low)}, fark ${one(top - low)}`}>
      <Card x={4} y={2} w={178} h={64} title="üst integral" value={one(top)} color="navy" size={18} /><Card x={191} y={2} w={178} h={64} title="alt integral" value={one(low)} color="warn" size={18} /><Card x={378} y={2} w={178} h={64} title="fark: alan" value={one(top - low)} color="green" strong size={18} />
    </Stage>
    <Range label="$x$: şeridin yeri" value={x} min={0} max={3} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="purple" /><Range label="$k$: birlikte kaydır" value={k} min={-5} max={1} onChange={(v) => set({ k: v })} format={(v) => one(v, 1)} color="slate" />
    <Live color="green">{`Şeridin boyu $${tex(t)} - ${less(l)} = ${tex(long)}$. Alan $${tex(cut(top))} - ${less(cut(low))} ${equals(top - low)}$.`}</Live>
  </>;
}

/** x² ile mx arasındaki bölge; a ile b arasında içeride kalan yeşil, taşan kırmızı. */
function Kesis({ s, set }) {
  const { m, a, b } = s; const { inside, whole, spill } = cover(s); const ok = covered(s); const par = (x) => x * x; const line = (x) => m * x; const color = ok ? 'green' : spill > 0.01 ? 'bad' : 'purple'; const [A, B] = [tex(cut(a, 1)), tex(cut(b, 1))]; const right = Math.min(b, 4.25);
  return <>
    <Plot x={[-1.25, 5.25]} y={[-4.5, 18.5]} height={360} xTickStep={1} yTickStep={4} axisLabelsAtEdge xLabel="x" yLabel="y" ariaLabel={`y = x² eğrisi ile y = ${m === 1 ? '' : m}x doğrusu; ${one(a, 1)} ile ${one(b, 1)} arası boyalı. Bölgenin yüzde ${one((100 * inside) / whole, 0)} kadarı kaplandı, taşan ${one(spill)}`} items={[
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'area', f: line, base: par, from: Math.max(0, a), to: Math.min(m, b), color: 'green', opacity: 0.45 }, { type: 'area', f: par, base: line, from: a, to: Math.min(0, b), color: 'red', opacity: 0.45 }, { type: 'area', f: par, base: line, from: Math.max(m, a), to: right, color: 'red', opacity: 0.45 },
      { type: 'fn', f: line, domain: [-1.1, 4.6], color: 'blue', width: 4 }, { type: 'fn', f: par, domain: [-1.25, 4.28], color: 'navy', width: 4.4 }, ...[a, b].map((x) => ({ type: 'vline', x, color: tone('purple'), width: 2.6 })), ...(ok ? [0, m].map((x) => ({ type: 'point', x, y: x * x, color: 'green', r: 8 })) : []),
    ]} />
    <Stage h={68} label={`Kaplanan yüzde ${one((100 * inside) / whole, 0)}, taşan ${one(spill)}`}>
      <Card x={4} y={2} w={178} h={64} title="kaplanan" value={`%${one((100 * inside) / whole, 0)}`} color="green" strong={ok} size={18} /><Card x={191} y={2} w={178} h={64} title="taşan" value={one(spill)} color={spill > 0.01 ? 'bad' : 'slate'} size={18} /><Card x={378} y={2} w={178} h={64} title="bölgenin alanı" value={ok ? say(rat(m ** 3, 6)) : '?'} color="navy" size={18} />
    </Stage>
    <Pills label="doğru" value={m} onChange={(v) => set({ m: v })} options={[1, 2, 3, 4].map((v) => [v, `$y = ${v === 1 ? '' : v}x$`])} /><Range label="$a$: başla" value={a} min={-1} max={5} step={0.5} onChange={(v) => set({ a: v, b: Math.max(v, b) })} format={(v) => one(v, 1)} color="purple" /><Range label="$b$: bitir" value={b} min={-1} max={5} step={0.5} onChange={(v) => set({ b: v, a: Math.min(v, a) })} format={(v) => one(v, 1)} color="purple" />
    <Live color={color}>{ok ? `Tam kapladın. $x^2 = ${m === 1 ? '' : m}x$ denkleminin kökleri 0 ve ${m}: $\\int_0^{${m}} (${m === 1 ? '' : m}x - x^2)\\,dx = ${tex(rat(m ** 3, 6))}$.` : spill > 0.01 ? `$${A}$ ile $${B}$ arası: buluşma noktasını geçtin, eğri ile doğru yer değiştirdi.` : `$${A}$ ile $${B}$ arası: bölgenin bir kısmı dışarıda kaldı.`}</Live>
  </>;
}

/** Yeşil: iki kuralın altında kalan gerçek bölge. Kırmızı: kesim yanlış yerdeyse fazladan alınan. */
function Tavan({ s, set }) {
  const { q, k } = s; const { tex: name, f, meet } = ROOF[q]; const slab = (x) => 6 - x; const { left, right, spill } = split(s); const ok = spill < 0.01; const [lo, hi] = [Math.min(k, meet), Math.max(k, meet)]; const parts = q ? ['\\dfrac{16}{3}', '2', '\\dfrac{22}{3}'] : ['\\dfrac{8}{3}', '8', '\\dfrac{32}{3}'];
  return <>
    <Plot x={[0, 6.5]} y={[0, 6.6]} height={340} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`${q ? 'Kök x' : 'x²'} eğrisi ile 6 − x doğrusu x = ${meet} noktasında buluşuyor; kesim x = ${one(k, 1)}, taşan ${one(spill)}`} items={[
      { type: 'area', f, from: 0, to: meet, color: 'green', opacity: 0.4 }, { type: 'area', f: slab, from: meet, to: 6, color: 'green', opacity: 0.4 }, ...(ok ? [] : [{ type: 'area', f: k > meet ? f : slab, base: k > meet ? slab : f, from: lo, to: hi, color: 'red', opacity: 0.55 }]),
      { type: 'fn', f, domain: [0, q ? 6.3 : 2.56], color: 'navy', width: 4.4 }, { type: 'fn', f: slab, domain: [0, 6], color: 'blue', width: 4.4 }, { type: 'vline', x: k, color: tone('purple'), width: 3.4 }, ...(ok ? [{ type: 'point', x: meet, y: f(meet), color: 'green', r: 8 }] : []),
    ]} />
    <Stage h={68} label={`Sol parça ${one(left)}, sağ parça ${one(right)}, taşan ${one(spill)}`}>
      <Card x={4} y={2} w={178} h={64} title="sol parça" value={one(left)} color="navy" size={18} /><Card x={191} y={2} w={178} h={64} title="sağ parça" value={one(right)} color="blue" size={18} /><Card x={378} y={2} w={178} h={64} title="taşan" value={one(spill)} color={ok ? 'green' : 'bad'} strong size={18} />
    </Stage>
    <Pills label="eğri" value={q} onChange={(v) => set({ q: v })} options={ROOF.map((r, i) => [i, `$y = ${r.tex}$`])} /><Range label="kesim yeri" value={k} min={0} max={6} step={0.5} onChange={(v) => set({ k: v })} format={(v) => one(v, 1)} color="purple" />
    <Live color={ok ? 'green' : 'bad'}>{ok ? `Tavan tam burada değişiyor. $\\int_0^{${meet}} ${name}\\,dx + \\int_{${meet}}^6 (6 - x)\\,dx = ${parts[0]} + ${parts[1]} = ${parts[2]}$.` : k > meet ? 'Eğriyi fazla uzattın: buluşmadan sonra doğru daha alçak.' : 'Erken kestin: buluşmadan önce eğri daha alçak.'}</Live>
  </>;
}

const [L, B] = [16, 222]; const [WIDE, TALL] = [250, 206];
const NAMES = { '1/2': '√x', 1: 'x', 2: 'x²', 3: 'x³', 4: 'x⁴' };
/** Kutu hep aynı boyda çizilir: genişlik değişse de eğrinin kutuyu bölme oranı aynı kalır. */
function Kutu({ s, set }) {
  const { n, b } = s; const { e, all, low, up } = box(s); const E = useAnim(e, 700); const pts = Array.from({ length: 61 }, (_, i) => [L + (WIDE * i) / 60, B - TALL * (i / 60) ** E]); const [p, q] = n === '1/2' ? [2, 1] : [1, Number(n)]; const w = 532 / (p + q); const h = cut(b ** e); const width = one(b, 1);
  return <>
    <Stage h={304} label={`y = ${NAMES[n]} eğrisi, ${width} genişliğinde ve ${say(h)} yüksekliğindeki kutuda; alt parça ${one(low)}, üst parça ${one(up)}, kutu ${one(all)}`}>
      <rect x={L} y={B - TALL} width={WIDE} height={TALL} rx="4" fill={soft('warn', 40)} /><path d={`${trace([...pts, [L + WIDE, B]])}L${L},${B}Z`} fill={soft('green', 62)} /><rect x={L} y={B - TALL} width={WIDE} height={TALL} rx="4" fill="none" stroke={tone('ink')} strokeWidth="2.4" />
      <path d={trace(pts)} fill="none" stroke={tone('navy')} strokeWidth="4.6" /><Dot x={L} y={B} r={6} color="navy" /><Dot x={L + WIDE} y={B - TALL} r={6} color="navy" />
      <Card x={296} y={14} w={260} h={64} title="üst parça" value={one(up)} color="warn" size={18} /><Card x={296} y={86} w={260} h={64} title="alt parça" value={one(low)} color="green" size={18} /><Card x={296} y={158} w={260} h={64} title="kutu: genişlik × yükseklik" value={`${width} · ${say(h)} ${mark(all)}`} color="slate" size={18} />
      {Array.from({ length: p + q }, (_, i) => <Tile key={`${n}-${i}`} x={14 + i * w} y={246} w={w - 4} h={50} rx={8} strong color={i < p ? 'green' : 'warn'} size={p + q > 4 ? 13 : 15} label={i < p ? 'alt' : 'üst'} />)}
    </Stage>
    <Pills label="eğri" value={n} onChange={(v) => set({ n: v })} options={[['1/2', '$\\sqrt{x}$'], ['1', '$x$'], ['2', '$x^2$'], ['3', '$x^3$'], ['4', '$x^4$']]} /><Range label="kutunun genişliği $b$" value={b} min={1} max={4} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="slate" />
    <Live color="green">{`${p + q} eş paydan ${p === 1 ? '1 pay' : `${p} pay`} altta, ${q} pay üstte. Alt parça $\\dfrac{${tex(cut(all))}}{${tex(e + 1)}} ${equals(low)}$: kutu bölü üs artı 1.`}</Live>
  </>;
}

const X0 = 34; const M = 15; const spot = (v) => X0 + v * M;
/** Üstte iki koşucu, altta hız grafikleri; grafiklerin arasındaki alan aradaki mesafeye eşit. */
function Kosu({ s, set }) {
  const { t } = s; const r = race(s); const gap = cut(r.gap); const open = t < 3.95; const even = Math.abs(t - 4) < 0.05; const met = Math.abs(t - 8) < 0.05; const [plus, less2] = [t < 4 ? r.gap : 8, t < 4 ? 0 : 8 - r.gap]; const color = met ? 'ok' : open || even ? 'green' : 'bad';
  return <>
    <Stage h={150} label={`${one(t, 1)}. saniye: A ${one(r.A)} metrede, B ${one(r.B)} metrede, ara ${say(gap)} metre`}>
      {[42, 108].map((y) => <Line key={y} from={[X0, y]} to={[spot(34), y]} color="line" width={3} />)}
      <Line from={[X0, 18]} to={[X0, 132]} color="ink" width={3} /><Line from={[X0, 42]} to={[spot(r.A), 42]} color="blue" width={5} /><Line from={[X0, 108]} to={[spot(r.B), 108]} color="warn" width={5} />
      {gap > 0.6 && <><Line from={[spot(r.A), 58]} to={[spot(r.A), 122]} color={color} width={2} dashed /><Arrow from={[spot(r.B) + 20, 108]} to={[spot(r.A) - 2, 108]} color={color} width={3.4} both /></>}
      <Dot x={spot(r.A)} y={42} r={16} color="blue"><T x={0} y={0} dy=".35em" size={14} bold color="surface">A</T></Dot><Dot x={spot(r.B)} y={108} r={16} color="warn"><T x={0} y={0} dy=".35em" size={14} bold color="surface">B</T></Dot>
    </Stage>
    <Plot x={[0, 8.7]} y={[0, 8.9]} height={270} xTickStep={1} yTickStep={2} xLabel="t (sn)" yLabel="m/sn" ariaLabel={`A’nın hızı hep 4, B’nin hızı t; ${one(t, 1)} saniyeye kadar yeşil alan ${one(plus)}, kırmızı alan ${one(less2)}`} items={[
      { type: 'area', f: () => 4, base: (x) => x, from: 0, to: Math.min(4, t), color: 'green', opacity: 0.45 }, { type: 'area', f: (x) => x, base: () => 4, from: 4, to: t, color: 'red', opacity: 0.45 }, { type: 'fn', f: () => 4, domain: [0, 8.4], color: 'blue', width: 4.2 }, { type: 'fn', f: (x) => x, domain: [0, 8.4], color: 'warn', width: 4.2 }, { type: 'vline', x: t, color: tone('purple'), width: 2.6 },
    ]} />
    <Stage h={68} label={`Yeşil alan ${one(plus)}, kırmızı alan ${one(less2)}, ara ${say(gap)} metre`}>
      <Card x={4} y={2} w={178} h={64} title="yeşil alan" value={`${one(plus)} m`} color="green" size={18} /><Card x={191} y={2} w={178} h={64} title="kırmızı alan" value={`${one(less2)} m`} color="red" size={18} /><Card x={378} y={2} w={178} h={64} title="aradaki mesafe" value={`${say(gap)} m`} color={color} strong size={18} />
    </Stage>
    <Range label="$t$: geçen süre" value={t} min={0} max={8} step={0.5} onChange={(v) => set({ t: v })} format={(v) => `${one(v, 1)} sn`} color="purple" />
    <Live color={color}>{`${one(t, 1)} saniyede A ${about(r.A)} m, B ${about(r.B)} m gitti. ${met ? 'Yeşil ile kırmızı eşit: **yan yanalar**.' : even ? 'Hızlar eşit: ara **en açık**.' : open ? 'A daha hızlı: ara açılıyor.' : 'B daha hızlı: ara kapanıyor.'}`}</Live>
  </>;
}

/** Tabanı g, tepesi h olan parabol parçası kendi kutusunun 2/3’üdür; aşağı çevrilince yalnız integral eksiye döner. */
function Kemer({ s, set }) {
  const { g, h, alt } = s; const H = useAnim(alt ? -h : h, 600); const f = (x) => (4 * H * x * (g - x)) / (g * g); const all = g * h; const area = (2 * all) / 3; const color = alt ? 'red' : 'green'; const w = 544 / 3;
  return <>
    <Plot x={[-0.5, 6.7]} y={[-6.6, 6.6]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Kökleri 0 ile ${one(g, 1)} olan parabol; tepesi eksenin ${one(h, 1)} birim ${alt ? 'altında' : 'üstünde'}. Bölgenin alanı ${one(area)}`} items={[
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'rect', x: 0, y: Math.min(0, H), w: g, h: Math.abs(H), color: 'warn', opacity: 0.14 }, { type: 'poly', points: [[0, 0], [0, H], [g, H], [g, 0]], closed: true, color: 'warn', width: 2.2, dashed: true },
      { type: 'area', f, from: 0, to: g, color, opacity: 0.45 }, { type: 'fn', f, domain: [0, g], color: 'navy', width: 4.6 }, ...[[0, 0], [g, 0], [g / 2, H]].map(([x, y]) => ({ type: 'point', x, y, color: 'navy', r: 6.5 })),
    ]} />
    <Stage h={54} label="Kutu üç eş pay: iki pay kemer, bir pay boşluk">{[0, 1, 2].map((i) => <Tile key={i} x={8 + i * w} y={3} w={w - 6} h={46} rx={9} strong={i < 2} color={i < 2 ? color : 'warn'} label={i < 2 ? 'kemer' : 'boşluk'} size={14} />)}</Stage>
    <Kutular label={`Kutu ${one(all)}, integral ${one(alt ? -area : area)}, alan ${one(area)}`} items={[[`kutu: ${one(g, 1)} · ${one(h, 1)}`, one(all), 'warn', false], ['integral', one(alt ? -area : area), color, false], ['alan: ⅔ kutu', one(area), 'navy', true]]} />
    <Range label="taban: kökler arası" value={g} min={2} max={6} step={0.5} onChange={(v) => set({ g: v })} format={(v) => one(v, 1)} color="slate" /><Range label="tepenin yüksekliği" value={h} min={1} max={6} step={0.5} onChange={(v) => set({ h: v })} format={(v) => one(v, 1)} color="slate" />
    <Tools><Switch label="eksenin altına çevir" checked={alt} onChange={(v) => set({ alt: v })} /></Tools>
    <Live color={alt ? 'bad' : 'green'}>{`Kutu $${tex(cut(g, 1))} \\cdot ${tex(cut(h, 1))} = ${tex(cut(all))}$, kemer $\\dfrac{2}{3} \\cdot ${tex(cut(all))} ${equals(area)}$. ${alt ? 'İntegral eksi çıktı; **alan** yine artı.' : 'Kökler tabanı, tepe yüksekliği verdi.'}`}</Live>
  </>;
}

/** x(x − 2)(x − 4) eğrisinin birikimi; 2 ile 4 arası eksenin altında. */
const LEGS = [[0, 2], [2, 4], [4, 4.5]];
/** Eğri ekseni keserse: bölmeden toplanınca parçalar birbirini götürür, kökte bölünce hepsi artı yazılır. */
function IkiYan({ s, set }) {
  const { b, bol } = s; const k = useAnim(bol ? 1 : 0, 700); const f = (x) => x * (x - 2) * (x - 4); const F = (x) => x ** 4 / 4 - 2 * x ** 3 + 4 * x * x; const parts = LEGS.filter(([l]) => b > l + 0.01).map(([l, r]) => { const end = Math.min(r, b); return { l, r: end, v: F(end) - F(l) }; });
  const net = parts.reduce((t, { v }) => t + v, 0); const whole = parts.reduce((t, { v }) => t + Math.abs(v), 0); const at = scaleOf(-0.6, 9.9, 24, 536); let from = 0; const hops = parts.map(({ v }) => { const to = from + (v < 0 ? v * (1 - 2 * k) : v); const hop = [from, to]; from = to; return hop; }); const result = bol ? whole : net; const list = parts.map(({ v }, i) => { const u = cut(bol ? Math.abs(v) : v); return i ? signed(u) : tex(u); }).join(' ');
  return <>
    <Plot x={[-0.3, 4.9]} y={[-3.9, 6.2]} height={290} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Eğri 0, 2 ve 4 noktalarında ekseni kesiyor. 0 ile ${one(b, 1)} arası boyalı; integral ${one(net)}, alan ${one(whole)}`} items={[
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2.2 }, ...parts.map(({ l, r, v }) => ({ type: 'area', f: v < 0 ? (x) => (1 - 2 * k) * f(x) : f, from: l, to: r, color: v < 0 ? 'red' : 'green', opacity: 0.45 })), ...(parts[1] && k > 0.5 ? [{ type: 'fn', f: (x) => (1 - 2 * k) * f(x), domain: [2, parts[1].r], color: 'red', width: 3, dashed: true }] : []),
      { type: 'fn', f, domain: [0, 4.62], color: 'navy', width: 4.6 }, { type: 'segment', from: [b, 0], to: [b, 6.2], color: tone('purple'), width: 2.6, dashed: true }, ...[0, 2, 4].map((x) => ({ type: 'point', x, y: 0, color: 'navy', r: 6 })),
    ]} />
    <Stage h={108} label={`Parçalar ${bol ? 'uç uca eklendi' : 'işaretiyle toplandı'}: ${one(result)}`}>
      <Axis map={at} min={0} max={9} y={76} size={12} color="slate" />{hops.map(([p, q], i) => <Arrow key={i} from={[at(p), 14 + i * 17]} to={[at(q), 14 + i * 17]} color={parts[i].v < 0 ? 'red' : 'green'} width={5.4} head={8} />)}{hops.length > 0 && <><Line from={[at(from), 6]} to={[at(from), 76]} color="navy" width={1.8} dashed /><Dot x={at(from)} y={76} r={8} color="navy" /></>}
    </Stage>
    <Range label="$b$: nereye kadar" value={b} min={0} max={4.5} step={0.5} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="purple" /><Tools><Switch label="kökte böl, alttakini artı yaz" checked={bol} onChange={(v) => set({ bol: v })} /></Tools>
    <Live color={bol ? 'green' : 'navy'}>{!parts.length ? 'Henüz alan yok.' : `${bol ? 'Alanlar toplamı' : 'İntegral'}: ${parts.length > 1 ? '' : roughly([result])}$${list}${parts.length > 1 ? ` ${equals(result)}` : ''}$. ${parts.length < 2 ? 'Bu aralıkta eğri ekseni kesmiyor; bölmek gerekmez.' : bol ? 'Her kökte böldün, hiçbir parça silinmedi.' : 'Alttaki parça üsttekinden **düşüldü**.'}`}</Live>
  </>;
}

/** Eğri ile doğrunun arasındaki boylar eksene indirilir: kalan şekil hep (x − p)(q − x). */
function Indir({ s, set }) {
  const { p, q } = s; const d = q - p; const m = p + q; const line = (x) => m * x - p * q; const gap = (x) => (x - p) * (q - x); const cuts = Array.from({ length: 8 }, (_, i) => [p + (d * i) / 8, p + (d * (i + 1)) / 8]); const end = Math.min(q + 0.45, m > 0 ? (9.6 + p * q) / m : 9); const root = (v, flipped) => (Math.abs(v) < 0.02 ? (flipped ? '(-x)' : 'x') : flipped ? `(${tex(cut(v, 1))} - x)` : `(x ${signed(-cut(v, 1))})`);
  return <>
    <Plot x={[-2.5, 3.5]} y={[-1.4, 9.8]} height={250} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`y = x² eğrisi ile onu ${one(p, 1)} ve ${one(q, 1)} noktalarında kesen doğru; aradaki bölge sekiz şeride ayrılmış`} items={[
      ...cuts.map(([l, r], i) => ({ type: 'area', f: line, base: (x) => x * x, from: l, to: r, color: 'green', opacity: i % 2 ? 0.62 : 0.32 })), { type: 'fn', f: (x) => x * x, domain: [-2.5, 3.1], color: 'navy', width: 4.4 }, { type: 'fn', f: line, domain: [Math.max(-2.5, p - 0.45), end], color: 'blue', width: 4 }, ...[p, q].map((x) => ({ type: 'point', x, y: x * x, color: 'navy', r: 6.5 })),
    ]} />
    <Plot x={[-2.5, 3.5]} y={[-0.8, 8.8]} height={200} xTickStep={1} yTickStep={2} xLabel="x" yLabel="boy" ariaLabel={`Aynı şeritler eksene indirildi: tabanı ${one(d, 1)}, en uzun boyu ${one((d * d) / 4)} olan bir kemer`} items={[
      ...cuts.map(([l, r], i) => ({ type: 'area', f: gap, from: l, to: r, color: 'green', opacity: i % 2 ? 0.62 : 0.32 })), { type: 'fn', f: gap, domain: [p, q], color: 'green', width: 4.4 }, ...[p, q].map((x) => ({ type: 'point', x, y: 0, color: 'navy', r: 6.5 })),
    ]} />
    <Kutular label={`Genişlik ${one(d, 1)}, en uzun boy ${one((d * d) / 4)}, alan ${one(d ** 3 / 6)}`} items={[['genişlik', one(d, 1), 'slate', false], ['en uzun boy', one((d * d) / 4), 'navy', false], ['alan', one(d ** 3 / 6), 'green', true]]} />
    <Range label="$p$: soldaki buluşma" value={p} min={-2} max={1} step={0.5} onChange={(v) => set({ p: v, q: Math.max(q, v + 1) })} format={(v) => one(v, 1)} color="navy" /><Range label="$q$: sağdaki buluşma" value={q} min={-1} max={3} step={0.5} onChange={(v) => set({ q: v, p: Math.min(p, v - 1) })} format={(v) => one(v, 1)} color="navy" />
    <Live color="green">{`Aradaki boy $${root(p)}${root(q, true)}$. Şeritler eksene inince bir kemer: genişlik ${one(d, 1)}, alan $\\dfrac{${tex(cut(d, 1))}^3}{6} ${equals(d ** 3 / 6)}$.`}</Live>
  </>;
}

/** y = x³ ile y = 4x: 0 noktasında üst ile alt yer değiştirir; sol bölge ters çevrilince sağdakine oturur. */
function Capraz({ s, set }) {
  const { x, don } = s; const c = useAnim(don ? -1 : 1, 900); const cube = (t) => t ** 3; const line = (t) => 4 * t; const net = 2 * x * x - x ** 4 / 4 - 4; const whole = x <= 0 ? -net : 8 + net; const turned = c < 0.98; const bent = (t) => t ** 3 / (c * c); const left = x > -1.99; const right = x > 0.01;
  return <>
    <Plot x={[-2.6, 2.6]} y={[-9.6, 9.6]} height={330} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`y = x³ eğrisi ile y = 4x doğrusu −2, 0 ve 2 noktalarında kesişiyor; −2 ile ${one(x, 1)} arası boyalı${don ? ', sol bölge ters çevrilip sağdakinin üstüne konmuş' : ''}`} items={[
      ...(!turned && left ? [{ type: 'area', f: cube, base: line, from: -2, to: Math.min(0, x), color: 'blue', opacity: 0.45 }] : []), ...(right ? [{ type: 'area', f: line, base: cube, from: 0, to: x, color: 'warn', opacity: 0.5 }] : []),
      ...(turned && Math.abs(c) > 0.03 ? [{ type: 'area', f: bent, base: line, from: Math.min(0, -2 * c), to: Math.max(0, -2 * c), color: 'blue', opacity: 0.45 }] : []), { type: 'fn', f: line, domain: [-2.3, 2.3], color: 'warn', width: 4 }, { type: 'fn', f: cube, domain: [-2.1, 2.1], color: 'navy', width: 4.6 }, ...[-2, 0, 2].map((t) => ({ type: 'point', x: t, y: 4 * t, color: 'navy', r: 6.5 })), ...(don ? [] : [[0, 9.6], [-9.6, -2.4]].map(([l, r]) => ({ type: 'segment', from: [x, l], to: [x, r], color: tone('purple'), width: 2.6, dashed: true }))),
    ]} />
    <Kutular label={`Bölmeden ${one(net)}, parça parça ${one(whole)}`} items={[['bölmeden: doğru − eğri', one(net), Math.abs(net) < 0.005 ? 'bad' : 'slate', false], ['parça parça: üst − alt', one(whole), 'green', true]]} />
    <Range label="$x$: nereye kadar" value={x} min={-2} max={2} step={0.5} onChange={(v) => set({ x: v, don: false })} format={(v) => one(v, 1)} color="purple" /><Tools><Switch label="sol bölgeyi ters çevir" checked={don} onChange={(v) => set(v ? { don: true, x: 2 } : { don: false })} /></Tools>
    <Live color={don ? 'green' : x > 0.01 ? 'warn' : 'blue'}>{don ? 'Sol bölge ters çevrilince sağdakinin tıpkısı: $2 \\cdot 4 = 8$.' : !left ? 'Başlangıç: $x = -2$, eğri ile doğru buluşuyor.' : x > 0.01 ? `0’dan sonra **doğru** üstte: boy $4x - x^3$. ${Math.abs(x - 2) < 0.05 ? 'Bölmeden $-4 + 4 = 0$; parça parça $4 + 4 = 8$.' : ''}` : '−2 ile 0 arasında **eğri** üstte: boy $x^3 - 4x$.'}</Live>
  </>;
}

/** Köklü eğri yana yatırılır: dikey şeridin boyu √x, yatay şeridin uzunluğu y². */
function Yatir({ s, set }) {
  const { c, y } = s; const C = c * c; const all = c ** 3; const n = 9; const strips = Array.from({ length: n }, (_, i) => (y ? { x: 0, y: (c * i) / n, w: ((c * (i + 0.5)) / n) ** 2, h: c / n } : { x: (C * i) / n, y: 0, w: C / n, h: Math.sqrt((C * (i + 0.5)) / n) })); const color = y ? 'blue' : 'green';
  return <>
    <Plot x={[0, 9.7]} y={[0, 3.5]} height={270} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`y = √x eğrisi, ${one(C)} genişliğinde ve ${one(c, 1)} yüksekliğindeki kutuda; ${y ? 'solu yatay' : 'altı dikey'} şeritlerle dolu`} items={[
      { type: 'area', f: (x) => Math.sqrt(x), from: 0, to: C, color: 'green', opacity: 0.16 }, { type: 'area', f: () => c, base: (x) => Math.sqrt(x), from: 0, to: C, color: 'blue', opacity: 0.16 }, ...strips.map((r) => ({ type: 'rect', ...r, color, stroke: color, opacity: 0.42 })),
      { type: 'poly', points: [[0, 0], [C, 0], [C, c], [0, c]], closed: true, color: 'ink', width: 2.2 }, { type: 'fn', f: (x) => Math.sqrt(x), domain: [0, C], color: 'navy', width: 4.8 }, { type: 'point', x: C, y: c, color: 'navy', r: 7 },
    ]} />
    <Kutular label={`Kutu ${one(all)}, solda ${one(all / 3)}, altta ${one((2 * all) / 3)}`} items={[[`kutu: ${one(C)} · ${one(c, 1)}`, one(all), 'slate', false], ['solda: ⅓', one(all / 3), 'blue', Boolean(y)], ['altta: ⅔', one((2 * all) / 3), 'green', !y]]} />
    <Pills label="şerit" value={y} onChange={(v) => set({ y: v })} options={[[0, 'dikey: $\\sqrt{x}$'], [1, 'yatay: $y^2$']]} /><Range label="kutunun yüksekliği" value={c} min={1} max={3} step={0.5} onChange={(v) => set({ c: v })} format={(v) => one(v, 1)} color="slate" />
    <Live color={color}>{y ? `$y = \\sqrt{x}$ ile $x = y^2$ aynı eğri. Solda $\\int_0^{${tex(cut(c, 1))}} y^2\\,dy = \\dfrac{${tex(cut(c, 1))}^3}{3} ${equals(all / 3)}$. Altta kalan: $${tex(cut(all))} - ${tex(cut(all / 3))} ${equals((2 * all) / 3)}$.` : `Dikey şeridin boyu $\\sqrt{x}$: $\\int_0^{${tex(cut(C))}} \\sqrt{x}\\,dx ${equals((2 * all) / 3)}$. Aynı sayıya kökle uğraşmadan da varılır.`}</Live>
  </>;
}

const BENDS = [1, 2, 0.5];
/** Büyük kutu = küçük kutu + eğrinin solu + eğrinin altı. */
function Cikar({ s, set }) {
  const { k, e } = s; const p = useAnim(BENDS[e], 600); const f = (x) => 1 + 3 * Math.max(0, (x - 2) / 3) ** p; const low = 3 + 9 / (BENDS[e] + 1); const left = 18 - low; const [a, b] = [k > 0.5, k > 1.5]; const rest = 20 - (a ? 2 : 0) - (b ? left : 0);
  return <>
    <Plot x={[-0.3, 5.7]} y={[-0.3, 4.6]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`(2, 1) noktasından (5, 4) noktasına çıkan eğri. Büyük kutu 20, küçük kutu 2, eğrinin solu ${one(left)}, altı ${one(low)}`} items={[
      { type: 'rect', x: 0, y: 0, w: 2, h: 1, color: tone('slate'), opacity: a ? 0.07 : 0.55 }, { type: 'rect', x: 0, y: 1, w: 2, h: 3, color: 'warn', opacity: b ? 0.07 : 0.45 }, { type: 'area', f: () => 4, base: f, from: 2, to: 5, color: 'warn', opacity: b ? 0.07 : 0.45 }, { type: 'area', f, from: 2, to: 5, color: 'green', opacity: 0.5 },
      { type: 'poly', points: [[0, 0], [5, 0], [5, 4], [0, 4]], closed: true, color: 'navy', width: 2.6, dashed: a }, { type: 'poly', points: [[0, 1], [2, 1], [2, 0]], color: tone('slate'), width: 2, dashed: true }, { type: 'fn', f, domain: [2, 5], color: 'navy', width: 4.8 }, { type: 'point', x: 2, y: 1, color: 'navy', r: 6.5 }, { type: 'point', x: 5, y: 4, color: 'navy', r: 6.5 },
    ]} />
    <Kutular label={`Kalan ${one(rest)}`} items={[['büyük kutu', '20', 'navy', !a], ['küçük kutu', '2', 'slate', a && !b], ['eğrinin solu', one(left), 'warn', b], ['eğrinin altı', one(low), 'green', b]]} />
    <Range label="kaç parça atıldı" value={k} min={0} max={2} step={1} onChange={(v) => set({ k: v })} format={(v) => one(v, 0)} color="navy" /><Pills label="eğri" value={e} onChange={(v) => set({ e: v })} options={[[0, 'düz'], [1, 'çukur'], [2, 'tümsek']]} />
    <Live color={b ? 'green' : 'navy'}>{b ? `$20 - 2 - ${tex(cut(left))} = ${tex(cut(low))}$: kalan, $\\int_2^5 f(x)\\,dx$.` : a ? 'Küçük kutu gitti: $20 - 2 = 18$. Kalanı eğri **ikiye** ayırıyor: solu ve altı.' : `Büyük kutu üç parçadan oluşuyor: $2 + ${tex(cut(left))} + ${tex(cut(low))} = 20$.`}</Live>
  </>;
}

const ROOT8 = (4 * Math.SQRT2) / 3;
/** Aynı bölge iki yoldan: tabanı bölerek ya da büyükten üçgeni çıkararak. */
function IkiYol({ s, set }) {
  const { yol, k } = s; const r = (x) => Math.sqrt(Math.max(0, x)); const last = k > 1.5; const show = yol ? [['√x’in altı', '5,33', 'green', !last], ['üçgen', last ? '−2' : '?', 'red', last], ['kalan', last ? '3,33' : '?', 'navy', last]] : [['0 ile 2 arası', '1,89', 'green', !last], ['2 ile 4 arası', last ? '1,45' : '?', 'blue', last], ['toplam', last ? '3,33' : '?', 'navy', last]];
  return <>
    <Plot x={[-0.3, 4.7]} y={[-0.5, 2.5]} height={280} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel="y = √x eğrisi, y = x − 2 doğrusu ve x ekseni arasında kalan bölge; doğru ekseni 2 noktasında, eğriyi 4 noktasında kesiyor" items={[
      ...(yol ? [{ type: 'area', f: r, from: 0, to: 4, color: 'green', opacity: 0.45 }, ...(last ? [{ type: 'area', f: (x) => x - 2, from: 2, to: 4, color: tone('surface'), opacity: 0.86 }, { type: 'poly', points: [[2, 0], [4, 2], [4, 0]], closed: true, color: 'red', width: 2.6, dashed: true }] : [])]
        : [{ type: 'area', f: r, from: 0, to: 2, color: 'green', opacity: 0.5 }, { type: 'area', f: r, base: (x) => x - 2, from: 2, to: 4, color: 'blue', opacity: last ? 0.45 : 0.1 }, { type: 'segment', from: [2, 0], to: [2, Math.SQRT2], color: tone('purple'), width: 3 }]),
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2.2 }, { type: 'fn', f: r, domain: [0, 4.5], color: 'navy', width: 4.6 }, { type: 'fn', f: (x) => x - 2, domain: [1.7, 4.4], color: 'warn', width: 4.2 }, { type: 'point', x: 4, y: 2, color: 'navy', r: 6.5 }, { type: 'point', x: 2, y: 0, color: 'warn', r: 6.5 },
    ]} />
    <Kutular label={show.map(([a, b]) => `${a} ${b}`).join(', ')} items={show} />
    <Pills label="yol" value={yol} onChange={(v) => set({ yol: v, k: 1 })} options={[[0, 'böl ve topla'], [1, 'büyükten çıkar']]} /><Range label="adım" value={k} min={1} max={2} step={1} onChange={(v) => set({ k: v })} format={(v) => one(v, 0)} color="navy" />
    <Live color={yol ? 'green' : 'blue'}>{yol ? (last ? 'Fazlası bir dik üçgen: $\\dfrac{2 \\cdot 2}{2} = 2$. Kalan $\\dfrac{16}{3} - 2 = \\dfrac{10}{3}$.' : 'Fazlasıyla al: $\\int_0^4 \\sqrt{x}\\,dx = \\dfrac{16}{3}$.') : (last ? `2’den sonra alt kenar doğru: $\\int_2^4 (\\sqrt{x} - x + 2)\\,dx \\approx ${tex(cut(10 / 3 - ROOT8))}$. Toplam $\\dfrac{10}{3}$.` : 'Alt kenar 2’ye kadar eksen: $\\int_0^2 \\sqrt{x}\\,dx = \\dfrac{4\\sqrt{2}}{3} \\approx 1{,}89$.')}</Live>
  </>;
}

/** Parabol ile teğeti: aradaki boy (x − t)², değme noktasında sıfıra yumuşak iner. */
function Teget({ s, set }) {
  const { t } = s; const line = (x) => 2 * t * x - t * t; const gap = (x) => (x - t) ** 2; const cuts = Array.from({ length: 6 }, (_, i) => [(t * i) / 6, (t * (i + 1)) / 6]); const v = tex(cut(t, 1));
  return <>
    <Plot x={[-0.6, 3.7]} y={[-10, 11]} height={270} xTickStep={1} yTickStep={5} xLabel="x" yLabel="y" ariaLabel={`y = x² eğrisi ve ${one(t, 1)} noktasındaki teğeti; ikisi ile y ekseni arasındaki bölge altı şeride ayrılmış`} items={[
      { type: 'vline', x: 0, color: 'ink', dashed: false, width: 2.2 }, ...cuts.map(([l, r], i) => ({ type: 'area', f: (x) => x * x, base: line, from: l, to: r, color: 'green', opacity: i % 2 ? 0.62 : 0.32 })), { type: 'fn', f: (x) => x * x, domain: [-0.6, 3.28], color: 'navy', width: 4.6 }, { type: 'fn', f: line, domain: [0, Math.min(3.6, t + 0.75)], color: 'warn', width: 4 }, { type: 'point', x: t, y: t * t, color: 'warn', r: 7.5 },
    ]} />
    <Plot x={[-0.6, 3.7]} y={[-0.9, 12.5]} height={190} xTickStep={1} yTickStep={3} xLabel="x" yLabel="boy" ariaLabel={`Aradaki boylar eksene indirildi: ${one(t, 1)} noktasında eksene değen parabol, alanı ${one(t ** 3 / 3)}`} items={[
      ...cuts.map(([l, r], i) => ({ type: 'area', f: gap, from: l, to: r, color: 'green', opacity: i % 2 ? 0.62 : 0.32 })), { type: 'fn', f: gap, domain: [0, 3.35], color: 'green', width: 4.4 }, { type: 'point', x: t, y: 0, color: 'warn', r: 7.5 },
    ]} />
    <Kutular label={`En uzun boy ${one(t * t)}, alan ${one(t ** 3 / 3)}`} items={[['değme noktası', one(t, 1), 'warn', false], ['en uzun boy', one(t * t), 'slate', false], ['alan: t³ ÷ 3', one(t ** 3 / 3), 'green', true]]} />
    <Range label="$t$: değme noktası" value={t} min={1} max={3} step={0.5} onChange={(x) => set({ t: x })} format={(x) => one(x, 1)} color="warn" />
    <Live color="green">{`$x^2 - (${tex(cut(2 * t, 1))}x - ${tex(cut(t * t))}) = (x - ${v})^2$: kök **çift**, çünkü doğru kesmiyor, değiyor. Alan $\\int_0^{${v}} (x - ${v})^2\\,dx ${equals(t ** 3 / 3)}$.`}</Live>
  </>;
}

const WANT = [[4 / 3, '\\dfrac{4}{3}', 2], [9 / 2, '\\dfrac{9}{2}', 3], [32 / 3, '\\dfrac{32}{3}', 4]];
/** Üstte bölge, altta alanın m ile büyümesi; istenen alan yatay çizgi. */
function Kup({ s, set }) {
  const { m, i } = s; const v = m ** 3 / 6; const [want, name, root] = WANT[i]; const ok = Math.abs(m - root) < 0.05; const color = ok ? 'green' : 'purple';
  return <>
    <Plot x={[-0.4, 4.6]} y={[-1.4, 17.5]} height={230} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`y = x² eğrisi ile y = ${one(m, 1)}x doğrusu arasındaki bölge; alanı ${one(v)}`} items={[
      { type: 'area', f: (x) => m * x, base: (x) => x * x, from: 0, to: m, color: ok ? 'green' : tone('purple'), opacity: 0.4 }, { type: 'fn', f: (x) => x * x, domain: [-0.4, 4.14], color: 'navy', width: 4.4 }, { type: 'fn', f: (x) => m * x, domain: [-0.3, Math.min(4.5, 17 / m)], color: 'blue', width: 4 }, { type: 'point', x: m, y: m * m, color: 'navy', r: 6.5 },
    ]} />
    <Plot x={[-0.4, 4.6]} y={[-0.9, 15]} height={220} xTickStep={1} yTickStep={3} xLabel="m" yLabel="alan" ariaLabel={`Alan m³ bölü 6; m = ${one(m, 1)} için ${one(v)}. İstenen ${one(want)}`} items={[
      { type: 'segment', from: [0, want], to: [4.2, want], color: 'warn', width: 3, dashed: true }, { type: 'fn', f: (x) => x ** 3 / 6, domain: [0, 4.2], color: tone('slate'), width: 4 }, { type: 'segment', from: [m, 0], to: [m, v], color: ok ? 'green' : tone('purple'), width: 6 }, { type: 'point', x: m, y: v, color: ok ? 'green' : tone('purple'), r: 8 },
    ]} />
    <Kutular label={`Alan ${one(v)}, istenen ${one(want)}`} items={[['alan: m³ ÷ 6', one(v), color, true], ['istenen alan', one(want), 'warn', false], ['m³ olmalı', one(6 * want), 'slate', false]]} />
    <Pills label="istenen alan" value={i} onChange={(x) => set({ i: x })} options={WANT.map(([, t], j) => [j, `$${t}$`])} /><Range label="$m$: doğrunun eğimi" value={m} min={1} max={4} step={0.5} onChange={(x) => set({ m: x })} format={(x) => one(x, 1)} color={color} />
    <Live color={ok ? 'green' : 'purple'}>{ok ? `Tuttu: $\\dfrac{m^3}{6} = ${name}$, $m^3 = ${tex(cut(6 * want))}$, $m = ${root}$.` : `$m = ${tex(cut(m, 1))}$ için alan $\\dfrac{${tex(cut(m, 1))}^3}{6} ${equals(v)}$; istenen $${name}$. ${v < want ? 'Doğruyu dikleştir.' : 'Fazla dik.'}`}</Live>
  </>;
}

/** y = 4x ile y = x² arasındaki bölgeyi y = kx ikiye ayırır; iki parça da aynı kurala uyar. */
function Bolen({ s, set }) {
  const { k } = s; const all = 32 / 3; const low = k ** 3 / 6; const up = all - low; const w = (540 * low) / all; const par = (x) => x * x;
  return <>
    <Plot x={[-0.4, 4.7]} y={[-1.2, 17.4]} height={320} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`y = x² ile y = 4x arasındaki bölge, y = ${one(k)}x doğrusu ile ikiye ayrılmış; alttaki ${one(low)}, üstteki ${one(up)}`} items={[
      { type: 'area', f: (x) => 4 * x, base: (x) => Math.max(k * x, x * x), from: 0, to: 4, color: 'warn', opacity: 0.5 }, { type: 'area', f: (x) => k * x, base: par, from: 0, to: k, color: 'green', opacity: 0.5 }, { type: 'fn', f: par, domain: [-0.4, 4.14], color: 'navy', width: 4.4 }, { type: 'fn', f: (x) => 4 * x, domain: [-0.25, 4.3], color: 'warn', width: 4 }, { type: 'fn', f: (x) => k * x, domain: [-0.3, 4.6], color: 'green', width: 4 }, ...[k, 4].map((x) => ({ type: 'point', x, y: x * x, color: 'navy', r: 6.5 })),
    ]} />
    <Stage h={52} label={`Alttaki parça bütünün yüzde ${one((100 * low) / all, 0)} kadarı`}><Tile x={10} y={3} w={540} h={44} rx={9} color="warn" strong /><Tile x={10} y={3} w={w} h={44} rx={9} color="green" strong label={w > 70 ? 'alttaki' : ''} /><T x={10 + (w + 540) / 2} y={25} dy=".35em" size={14} bold color="surface">üstteki</T></Stage>
    <Kutular label={`Alttaki ${one(low)}, bütün ${one(all)}, üstteki alttakinin ${one(up / low)} katı`} items={[['alttaki: k³ ÷ 6', one(low), 'green', false], ['bütün: 4³ ÷ 6', one(all), 'navy', false], ['üst ÷ alt', one(up / low), 'warn', true]]} />
    <Range label="$k$: ayıran doğrunun eğimi" value={k} min={1} max={3.5} step={0.5} onChange={(v) => set({ k: v })} format={(v) => one(v)} color="green" />
    <Live color="green">{`Bütün, alttakinin $\\dfrac{4^3}{${tex(cut(k))}^3} ${equals(64 / k ** 3)}$ katı; üstteki bunun **1 eksiği**. ${Math.abs(k - 2) < 0.05 ? 'Ortadaki eğim bölgeyi **yarıya bölmez**.' : ''}`}</Live>
  </>;
}

/** S₁ = S₂ sorusu: ortak parça iki yana da eklenince eğrinin altı ile dikdörtgen kalır. */
function Denk({ s, set }) {
  const { a, ekle } = s; const f = (x) => x * x; const [S2, both] = [a ** 3 / 3, 9 - a ** 3 / 3]; const S1 = 9 * (3 - a) - both; const ok = Math.abs(a - 2) < 0.05; const box = 9 * (3 - a);
  return <>
    <Plot x={[-0.4, 3.8]} y={[-1, 10.6]} height={330} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`y = x² eğrisi, y = 9 ve x = ${one(a)} doğruları; soldaki bölge ${one(S2)}, sağ üstteki ${one(S1)}`} items={[
      { type: 'area', f, from: 0, to: a, color: 'blue', opacity: 0.5 }, { type: 'area', f: () => 9, base: f, from: a, to: 3, color: 'warn', opacity: 0.5 }, ...(ekle ? [{ type: 'area', f, from: a, to: 3, color: tone('purple'), opacity: 0.34 }] : []),
      { type: 'segment', from: [0, 9], to: [3.6, 9], color: 'ink', width: 2.4 }, { type: 'segment', from: [a, 0], to: [a, 9], color: tone('slate'), width: 3 }, { type: 'segment', from: [3, 0], to: [3, 9], color: tone('slate'), width: 2, dashed: true }, { type: 'fn', f, domain: [0, 3.2], color: 'navy', width: 4.6 }, { type: 'point', x: 3, y: 9, color: 'navy', r: 6.5 },
      { type: 'text', x: a * 0.72, y: 0, text: a > 1.8 ? 'S₂' : '', anchor: 'middle', dy: -7 }, { type: 'text', x: a + (3 - a) * 0.36, y: 7, text: a < 2.3 ? 'S₁' : '', anchor: 'middle' }, ...(ekle ? [{ type: 'text', x: a + (3 - a) * 0.62, y: 1.6, text: 'ortak', anchor: 'middle' }] : []),
    ]} />
    <Kutular label={ekle ? `S₂ ile ortak 9, S₁ ile ortak ${one(box)}` : `S₂ ${one(S2)}, S₁ ${one(S1)}`} items={ekle ? [['S₂ + ortak: eğrinin altı', '9', 'blue', true], ['S₁ + ortak: dikdörtgen', one(box), 'warn', true]] : [['S₂', one(S2), 'blue', true], ['S₁', one(S1), 'warn', true]]} />
    <Range label="$a$: dik çizginin yeri" value={a} min={1} max={2.5} step={0.25} onChange={(v) => set({ a: v })} format={(v) => one(v)} color="slate" /><Tools><Switch label="ortak parçayı iki yana da ekle" checked={ekle} onChange={(v) => set({ ekle: v })} /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{ekle ? `Eğrinin altı hep $\\int_0^3 x^2\\,dx = 9$. Dikdörtgen $9 \\cdot (3 - ${tex(cut(a))}) = ${tex(cut(box))}$. ${ok ? '**Eşit**: $S_1 = S_2$.' : box > 9 ? '$S_1$ daha büyük.' : '$S_2$ daha büyük.'}` : ok ? '$S_1 = S_2$: dik çizgi tam yerinde.' : `$S_2 = \\dfrac{a^3}{3} ${equals(S2)}$, $S_1 ${equals(S1)}$: eşit değil.`}</Live>
  </>;
}

const BLOBS = [6, -4, 3];
/** İki eğri üç bölge oluşturur; sıra değişince işaretler döner, mutlak değerde hepsi artı. */
function Dalgalar({ s, set }) {
  const { j, m } = s; const g = (x) => 0.7 * Math.sin((x - 1) / 1.7) + 0.3 * (x - 4); const f = (x) => { const k = x < 3 ? 0 : x < 5 ? 1 : 2; return g(x) + ((BLOBS[k] * Math.PI) / 4) * Math.sin((Math.PI * (x - 1 - 2 * k)) / 2); }; const sign = (v) => (m === 2 ? Math.abs(v) : m === 1 ? -v : v); const list = BLOBS.map(sign); const used = list.slice(0, Math.round(j)); const total = used.reduce((a, b) => a + b, 0); const names = ['a', 'b', 'c', 'd'];
  return <>
    <Plot x={[0.3, 7.9]} y={[-5.4, 6.2]} height={310} xTickStep={100} yTickStep={100} grid={false} xLabel="x" yLabel="y" ariaLabel="f ile g grafikleri a, b, c, d noktalarında kesişiyor; bölgelerin alanları 6, 4 ve 3, üstteki sırayla f, g, f" items={[
      ...BLOBS.map((v, k) => ({ type: 'area', f, base: g, from: 1 + 2 * k, to: 3 + 2 * k, color: k >= j - 0.01 ? 'line' : list[k] > 0 ? 'green' : 'red', opacity: k >= j - 0.01 ? 0.3 : 0.45 })), ...names.map((n, k) => ({ type: 'segment', from: [1 + 2 * k, g(1 + 2 * k)], to: [1 + 2 * k, 0], color: 'line', width: 1.8, dashed: true })), { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 },
      { type: 'fn', f: g, domain: [0.6, 7.5], color: 'red', width: 4 }, { type: 'fn', f, domain: [1, 7], color: 'navy', width: 4.6 }, { type: 'text', x: 2, y: f(2), text: 'f', anchor: 'middle', dy: -9 }, { type: 'text', x: 0.72, y: g(0.7), text: 'g', color: 'red', anchor: 'middle', dy: 19 }, ...names.map((n, k) => ({ type: 'text', x: 1 + 2 * k, y: 0, text: n, anchor: 'middle', dy: g(1 + 2 * k) > 0 ? 18 : -8 })), ...BLOBS.map((v, k) => ({ type: 'text', x: 2 + 2 * k, y: g(2 + 2 * k) + (v * Math.PI) / 8, text: String(Math.abs(v)), anchor: 'middle', dy: 5 })),
    ]} />
    <Kutular label={`Toplam ${say(total)}`} items={[...BLOBS.map((v, k) => [`${names[k]}–${names[k + 1]}`, k < j ? say(list[k]) : '·', k >= j ? 'slate' : list[k] > 0 ? 'green' : 'red', false]), ['toplam', say(total), 'navy', true]]} />
    <Pills label="integralin içi" value={m} onChange={(v) => set({ m: v })} options={[[0, '$f(x) - g(x)$'], [1, '$g(x) - f(x)$'], [2, '$|f(x) - g(x)|$']]} /><Range label="kaç bölge" value={j} min={1} max={3} step={1} onChange={(v) => set({ j: v })} format={(v) => one(v, 0)} color="navy" />
    <Live color="navy">{`$${used.map((v, i) => (i ? signed(v) : tex(v))).join(' ')}${used.length > 1 ? ` = ${tex(total)}` : ''}$. ${m === 2 ? 'Mutlak değer: bütün bölgeler **artı**, bu artık alan.' : `İçeride ilk yazılan $${m ? 'g' : 'f'}$: üstte olduğu yer artı, altta kaldığı yer **eksi**.`}`}</Live>
  </>;
}

const HUMPS = [(x) => 0.28125 * x * (4 - x) ** 2, (x) => 0.5625 * x * (4 - x), (x) => 0.28125 * x * x * (4 - x)];
/** f’nin integrali verilmiş, doğrunun altı yamuk; eğri nasıl kıvrılırsa kıvrılsın aradaki alan değişmez. */
function Eksilt({ s, set }) {
  const { k, e } = s; const E = useAnim(e, 700); const lo = Math.min(1, Math.floor(E)); const mix = E - lo; const line = (x) => x / 2 + 1; const f = (x) => line(x) + (1 - mix) * HUMPS[lo](x) + mix * HUMPS[lo + 1](x); const n = Math.round(k);
  return <>
    <Plot x={[-0.4, 4.7]} y={[-0.6, 5.4]} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel="f eğrisi ile y = x/2 + 1 doğrusu 0 ve 4 noktalarında kesişiyor; f’nin altı 14, doğrunun altı 8, aradaki bölge 6 birimkare" items={[
      { type: 'area', f: line, from: 0, to: 4, color: n === 1 ? 'red' : 'blue', opacity: n === 2 ? 0.05 : 0.38 }, { type: 'area', f, base: line, from: 0, to: 4, color: n === 2 ? 'green' : 'blue', opacity: n === 1 ? 0.1 : n === 2 ? 0.52 : 0.38 }, { type: 'fn', f: line, domain: [0, 4.6], color: 'warn', width: 4 }, { type: 'fn', f, domain: [0, 4], color: 'navy', width: 4.8 }, { type: 'segment', from: [4, 0], to: [4, 3], color: tone('slate'), width: 2, dashed: true }, { type: 'text', x: 2, y: f(2), text: 'f', anchor: 'middle', dy: -10 }, { type: 'point', x: 0, y: 1, color: 'navy', r: 6.5 }, { type: 'point', x: 4, y: 3, color: 'navy', r: 6.5 },
    ]} />
    <Kutular label="f’nin altı 14, doğrunun altı 8, aradaki alan 6" items={[['∫ f: verildi', '14', 'blue', n === 0], ['doğrunun altı', '8', 'red', n === 1], ['aradaki alan', '6', 'green', n === 2]]} />
    <Range label="adım" value={k} min={0} max={2} step={1} onChange={(v) => set({ k: v })} format={(v) => ['f’nin altı', 'doğrunun altı', 'aradaki'][Math.round(v)]} color="navy" /><Pills label="eğrinin biçimi" value={e} onChange={(v) => set({ e: v })} options={[[0, 'sola yığılı'], [1, 'ortada'], [2, 'sağa yığılı']]} />
    <Live color={n === 2 ? 'green' : 'navy'}>{n === 0 ? '$\\int_0^4 f(x)\\,dx = 14$ soruda yazıyor; kuralı bilinmiyor.' : n === 1 ? 'Doğrunun altı bir yamuk: $\\dfrac{1 + 3}{2} \\cdot 4 = 8$.' : 'Üst eksi alt: $14 - 8 = 6$. Eğrinin biçimi değişse de sonuç **aynı**.'}</Live>
  </>;
}

const WRITTEN = [
  ['\\int_{-2}^{1} \\left((4 - x^2) - (x + 2)\\right)\\,dx = \\dfrac{9}{2}', '4,5', 'Boyalı bölgenin tam kendisi.', 'green', 'üst − alt'], ['\\int_{-2}^{1} \\left((x + 2) - (4 - x^2)\\right)\\,dx = -\\dfrac{9}{2}', '−4,5', 'Boylar eksi çıktı: alan olamaz.', 'bad', 'alt − üst'],
  ['\\int_{0}^{1} \\left((4 - x^2) - (x + 2)\\right)\\,dx = \\dfrac{7}{6}', '1,17', 'Bölge $-2$’de başlıyor; sol tarafı yazılmadı.', 'bad', '0’dan başlat'], ['\\int_{-2}^{1} (4 - x^2)\\,dx = 9', '9', 'Eksene kadar indin: doğrunun altı da sayıldı.', 'bad', 'yalnız üst'],
];
/** Şerit −2’den 1’e gezer; yanlış yazılan integral başka bir bölgeyi ölçer. */
function Gezgin({ s, set }) {
  const { x, y } = s; const top = (t) => 4 - t * t; const low = (t) => t + 2; const [code, value, note, color] = WRITTEN[y]; const base = y === 3 ? 0 : low(x);
  return <>
    <Plot x={[-2.7, 2.6]} y={[-0.9, 4.8]} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`y = 4 − x² parabolü ile y = x + 2 doğrusu −2 ve 1 noktalarında kesişiyor; seçilen integralin ölçtüğü bölge boyalı, değeri ${value}`} items={[
      { type: 'area', f: top, base: low, from: -2, to: 1, color: 'line', opacity: 0.5 }, { type: 'area', f: top, base: y === 3 ? () => 0 : low, from: y === 2 ? 0 : -2, to: 1, color: y ? 'red' : 'green', opacity: 0.42 }, { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'segment', from: [x, base], to: [x, top(x)], color: tone('purple'), width: 10 },
      { type: 'fn', f: top, domain: [-2, 2], color: 'navy', width: 4.6 }, { type: 'fn', f: low, domain: [-2.6, 2.4], color: 'warn', width: 4 }, { type: 'point', x, y: top(x), color: 'navy', r: 6 }, { type: 'point', x, y: base, color: y === 3 ? tone('slate') : 'warn', r: 6 },
    ]} />
    <Kutular label={`Üst uç ${one(top(x))}, alt uç ${one(low(x))}, integral ${value}`} items={[['üst uç: 4 − x²', one(top(x)), 'navy', false], ['alt uç: x + 2', one(low(x)), 'warn', false], ['yazılan integral', value, color, true]]} />
    <Pills label="yazım" value={y} onChange={(v) => set({ y: v })} options={WRITTEN.map(([, , , , name], i) => [i, name])} /><Range label="şeridin yeri" value={x} min={-2} max={1} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="purple" />
    <Live color={color}>{`$${code}$. ${note}`}</Live>
  </>;
}

/** Hız 6 − 2t: 3. saniyede durur, sonra geri gelir. Konum işaretli alan, yol bütün alan. */
function Gidis({ s, set }) {
  const { t } = s; const pos = 6 * t - t * t; const go = t < 3 ? pos : 9; const back = t < 3 ? 0 : 9 - pos; const at = scaleOf(0, 10, 40, 520); const car = at(pos); const v = (x) => 6 - 2 * x;
  return <>
    <Stage h={138} label={`${one(t, 1)}. saniyede araç başlangıçtan ${one(pos)} metre uzakta; toplam ${one(go + back)} metre yol aldı`}>
      <Axis map={at} min={0} max={10} y={104} size={12} color="slate" />{go > 0.2 && <Arrow from={[at(0), 74]} to={[at(go), 74]} color="green" width={6} head={9} />}{back > 0.2 && <Arrow from={[at(9), 90]} to={[at(pos), 90]} color="red" width={6} head={9} />}
      <g transform={`translate(${car.toFixed(1)}, 0)`}><rect x={-22} y={24} width={44} height={20} rx={7} fill={tone('navy')} /><path d="M-13,25 L-7,12 H9 L15,25 Z" fill={tone('navy')} /><circle cx={-12} cy={46} r={6} fill={tone('ink')} stroke="var(--surface)" strokeWidth="2" /><circle cx={12} cy={46} r={6} fill={tone('ink')} stroke="var(--surface)" strokeWidth="2" /><Line from={[0, 54]} to={[0, 104]} color="navy" width={1.8} dashed /></g>
    </Stage>
    <Plot x={[-0.3, 6.6]} y={[-7, 9.8]} height={270} xTickStep={1} yTickStep={2} xLabel="t (sn)" yLabel="m/sn" ariaLabel={`Hız 6 eksi 2t; yeşil alan ${one(go)}, kırmızı alan ${one(back)}`} items={[
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'area', f: v, from: 0, to: Math.min(3, t), color: 'green', opacity: 0.45 }, { type: 'area', f: v, from: 3, to: t, color: 'red', opacity: 0.45 }, { type: 'fn', f: v, domain: [0, 6.2], color: 'blue', width: 4.4 }, { type: 'segment', from: [t, 0], to: [t, v(t)], color: tone('purple'), width: 3.6 }, { type: 'point', x: 3, y: 0, color: 'blue', r: 6.5 },
    ]} />
    <Kutular label={`İleri ${one(go)}, geri ${one(back)}, konum ${one(pos)}, yol ${one(go + back)}`} items={[['ileri', one(go), 'green', false], ['geri', one(back), 'red', false], ['uzaklık', one(pos), 'navy', true], ['yol', one(go + back), 'warn', true]]} />
    <Range label="$t$: geçen süre" value={t} min={0} max={6} step={0.5} onChange={(x) => set({ t: x })} format={(x) => `${one(x, 1)} sn`} color="purple" />
    <Live color={t > 3.02 ? 'warn' : 'green'}>{t > 3.02 ? `Hız eksi: araç **geri** geliyor. Uzaklık $${tex(cut(go))} - ${tex(cut(back))} = ${tex(cut(pos))}$ m, yol $${tex(cut(go))} + ${tex(cut(back))} = ${tex(cut(go + back))}$ m.` : t > 2.98 ? 'Hız 0: araç bir an durdu ve en uzak noktada, 9 m.' : `Hız artı: uzaklık ile yol aynı, ${one(pos)} m.`}</Live>
  </>;
}

/** Kesiti parabol olan kanal: bir saniyede geçen dilim, kesit × hız kadar su taşır. */
function Kanal({ s, set }) {
  const { w, v } = s; const h = (w * w) / 4; const still = Number.isInteger(w) && Number.isInteger(v); const [area, flow] = [1, v].map((k) => (still ? rat(k * w ** 3, 6) : cut((k * w ** 3) / 6))); const S = 38; const [cx, base] = [104, 196]; const [dx, dy] = [v * 76, -v * 9]; const face = Array.from({ length: 41 }, (_, i) => { const t = -w / 2 + (w * i) / 40; return [cx + t * S, base - t * t * S]; }); const far = face.map(([x, y]) => [x + dx, y + dy]); const mid = 20; const rim = 2.15; const wall = Array.from({ length: 41 }, (_, i) => { const t = -rim + (2 * rim * i) / 40; return [cx + t * S, base - t * t * S]; });
  return <>
    <Stage h={242} label={`Kesiti parabol olan kanal; su yüzeyi ${one(w, 1)} metre, derinlik ${one(h)} metre, saniyede ${one(v, 1)} metre akıyor`}>
      <path d={`${trace([...face.slice(mid), ...far.slice(mid).reverse()])}Z`} fill={soft('blue', 40)} stroke={tone('blue')} strokeWidth="1.6" /><path d={`${trace([face[0], face[40], far[40], far[0]])}Z`} fill={soft('cyan', 34)} stroke={tone('blue')} strokeWidth="1.6" />
      <path d={trace(wall)} fill="none" stroke={tone('slate')} strokeWidth="5" strokeLinecap="round" /><path d={`${trace(face)}Z`} fill={soft('blue', 66)} stroke={tone('blue')} strokeWidth="2.4" />
      <T x={cx} y={w < 2.5 ? face[0][1] - 40 : face[0][1] + 0.36 * h * S} dy=".35em" size={14} bold color="ink">{`${say(area)} m²`}</T><Arrow from={[cx + 8, base + 13]} to={[cx + dx, base + 13 + dy]} color="warn" width={3.6} /><T x={cx + dx / 2 + 24} y={base + 27 + dy / 2} dy=".35em" size={14} bold color="warn">{`1 sn: ${one(v, 1)} m`}</T>
    </Stage>
    <Kutular label={`Kesit ${say(area)}, hız ${one(v, 1)}, debi ${say(flow)}`} items={[['kesit (m²)', say(area), 'blue', false], ['hız (m/sn)', one(v, 1), 'warn', false], ['debi (m³/sn)', say(flow), 'navy', true]]} />
    <Range label="su yüzeyinin genişliği" value={w} min={2} max={4} step={1} onChange={(x) => set({ w: x })} format={(x) => `${one(x, 1)} m`} color="blue" /><Range label="akış hızı" value={v} min={1} max={4} step={1} onChange={(x) => set({ v: x })} format={(x) => `${one(x, 1)} m/sn`} color="warn" />
    <Live color="navy">{`Kesit bir kemer: genişlik ${one(w, 1)}, derinlik ${one(h)}, alan $\\dfrac{2}{3} \\cdot ${tex(cut(w * h))} = ${tex(area)}$ m². Bir saniyede geçen dilim ${one(v, 1)} m uzun: $${tex(area)} \\cdot ${tex(cut(v, 1))} = ${tex(flow)}$ m³.`}</Live>
  </>;
}

export default {
  ara: Ara, kesis: Kesis, tavan: Tavan, kutu: Kutu, kosu: Kosu, kemer: Kemer, ikiyan: IkiYan, indir: Indir, capraz: Capraz, yatir: Yatir, cikar: Cikar, ikiyol: IkiYol,
  teget: Teget, kup: Kup, bolen: Bolen, denk: Denk, dalgalar: Dalgalar, eksilt: Eksilt, gezgin: Gezgin, gidis: Gidis, kanal: Kanal,
};
