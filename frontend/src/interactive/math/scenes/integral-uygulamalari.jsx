import Plot from '../../kit/Plot.jsx';
import { Arrow, Card, Dot, Line, Live, Pills, Range, Stage, T, Tile, say, soft, tone, trace, useAnim } from '../kit.jsx';
import { rat, tex } from '../make.js';
import { PAIR, ROOF, box, cover, covered, race, split, under } from '../topics/integral-uygulamalari.js';

/** k basamağa yuvarlar; tam yarıda kalan hep yukarı gider. */
const cut = (v, k = 2) => Number((v + Math.sign(v) * 1e-9).toFixed(k));
const one = (v, k = 2) => say(cut(v, k));
const less = (v) => (v < 0 ? `(${tex(v)})` : tex(v));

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
    <Live color="green">{`Şeridin boyu $${tex(t)} - ${less(l)} = ${tex(long)}$. Alan $${tex(cut(top))} - ${less(cut(low))} = ${tex(cut(top - low))}$.`}</Live>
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
      <Card x={296} y={14} w={260} h={64} title="üst parça" value={one(up)} color="warn" size={18} /><Card x={296} y={86} w={260} h={64} title="alt parça" value={one(low)} color="green" size={18} /><Card x={296} y={158} w={260} h={64} title="kutu: genişlik × yükseklik" value={`${width} · ${say(h)} = ${one(all)}`} color="slate" size={18} />
      {Array.from({ length: p + q }, (_, i) => <Tile key={`${n}-${i}`} x={14 + i * w} y={246} w={w - 4} h={50} rx={8} strong color={i < p ? 'green' : 'warn'} size={p + q > 4 ? 13 : 15} label={i < p ? 'alt' : 'üst'} />)}
    </Stage>
    <Pills label="eğri" value={n} onChange={(v) => set({ n: v })} options={[['1/2', '$\\sqrt{x}$'], ['1', '$x$'], ['2', '$x^2$'], ['3', '$x^3$'], ['4', '$x^4$']]} /><Range label="kutunun genişliği $b$" value={b} min={1} max={4} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="slate" />
    <Live color="green">{`${p + q} eş paydan ${p === 1 ? '1 pay' : `${p} pay`} altta, ${q} pay üstte. Alt parça $\\dfrac{${tex(cut(all))}}{${tex(e + 1)}} = ${tex(cut(low))}$: kutu bölü üs artı 1.`}</Live>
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
    <Live color={color}>{`${one(t, 1)} saniyede A ${one(r.A)} m, B ${one(r.B)} m gitti. ${met ? 'Yeşil ile kırmızı eşit: **yan yanalar**.' : even ? 'Hızlar eşit: ara **en açık**.' : open ? 'A daha hızlı: ara açılıyor.' : 'B daha hızlı: ara kapanıyor.'}`}</Live>
  </>;
}

export default { ara: Ara, kesis: Kesis, tavan: Tavan, kutu: Kutu, kosu: Kosu };
