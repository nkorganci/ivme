import Plot from '../../kit/Plot.jsx';
import { Arrow, Axis, Card, Line, Live, Move, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, scaleOf, soft, tone, useAnim } from '../kit.jsx';
import { about, rat, roughly, signed, tex } from '../make.js';
import { Kutular } from './limit.jsx';
import { GOALS, INNER, LINES, OUTER, PARTS, drop, fits, member, ratios, rise, steady, tank, times } from '../topics/belirsiz-integral.js';

const cut = (v, k = 2) => Number(v.toFixed(k));
const one = (v, k = 2) => say(cut(v, k));
const near = (a, b) => Math.abs(a - b) < 0.05;

const KIN = [-4, -2, 0, 2, 4, 6];
/** Eğimi 2x olan eğriler: c kaydırır; aynı x’teki teğetlerin hepsi paralel kalır. */
function Aile({ s, set }) {
  const { c, x } = s; const m = rise(x); const y = member(s); const C = cut(c, 1);
  const touch = (v, k, color, width) => ({ type: 'segment', from: [x - k, v - k * m], to: [x + k, v + k * m], color, width });
  return <>
    <Plot x={[-2.7, 2.7]} y={[-5, 8.6]} height={350} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`y = x² ${C < 0 ? 'eksi' : 'artı'} ${say(Math.abs(C))} eğrisi; x = ${one(x)} noktasında eğim ${one(m)}, yükseklik ${one(y)}`} items={[
      { type: 'vline', x, color: 'line', width: 1.8 }, ...KIN.map((k) => ({ type: 'fn', f: (v) => v * v + k, color: 'line', width: 2.6 })), ...KIN.map((k) => touch(x * x + k, 0.32, 'warn', 3)),
      ...(Math.abs(c) > 0.3 ? [{ type: 'arrow', from: [0, 0], to: [0, c], color: tone('purple'), width: 5 }] : []),
      { type: 'fn', f: (v) => v * v + c, color: 'navy', width: 5 }, touch(y, 0.62, 'warn', 5), { type: 'point', x, y, color: 'green', r: 8 },
    ]} />
    <Stage h={68} label={`Eğim ${one(m)}, yükseklik ${one(y)}, kaydırma ${say(C)}`}>
      <Card x={4} y={2} w={178} h={64} title="eğim: 2x" value={one(m)} color="warn" size={18} /><Card x={191} y={2} w={178} h={64} title="yükseklik: x² + c" value={one(y)} color="green" size={18} /><Card x={378} y={2} w={178} h={64} title="kaydırma: c" value={say(C)} color="purple" size={18} />
    </Stage>
    <Range label="$c$" value={c} min={-4} max={4} onChange={(v) => set({ c: v })} format={(v) => one(v, 1)} color="purple" /><Range label="$x$" value={x} min={-2} max={2} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color="navy">{`$y = x^2${C ? ` ${signed(C)}` : ''}$ eğrisinin $x = ${tex(cut(x, 1))}$ noktasında eğimi $${tex(cut(m, 1))}$, yüksekliği $${tex(cut(y))}$. Aynı $x$ için bütün eğrilerin teğetleri paralel.`}</Live>
  </>;
}

const plain = (r) => (r.d === 1 ? say(r.n) : `${say(r.n)}/${r.d}`);
/** k·xⁿ yazısı: üs küçük ve yukarıda; 1 olan katsayı ve üs gizlenir. */
function Term({ k, n }) {
  const K = plain(k); const flat = n.n === 0; const head = flat ? K : { 1: '', '−1': '−' }[K] ?? `${K}·`;
  return <>{head}{!flat && 'x'}{!flat && (n.n !== 1 || n.d !== 1) && <tspan dy="-.45em" fontSize=".74em">{plain(n)}</tspan>}</>;
}
const COEFS = [['-1', '$-1$'], ['1/3', '1/3'], ['1/2', '1/2'], ['2/3', '2/3'], ['1', '1'], ['2', '2'], ['3', '3']];
const POWERS = [['-1', '$-1$'], ['1/2', '1/2'], ['1', '1'], ['3/2', '3/2'], ['2', '2'], ['3', '3']];
/** Öğrencinin kurduğu fonksiyonun türevi iki adımda alınır ve hedefle üst üste çizilir. */
function Geri({ s, set }) {
  const d = drop(s); const goal = GOALS[s.q]; const ok = fits(s); const color = ok ? 'green' : 'bad'; const right = d.n.n === goal.p.n && d.n.d === goal.p.d; const N = numericOf(d.N); const [k, p, g] = [numericOf(d.k), numericOf(d.n), numericOf(goal.p)];
  const hint = ok ? 'Türev hedefle aynı.' : !right ? `Üs tutmuyor: türevin üssü $${tex(d.n)}$, hedefin üssü $${tex(goal.p)}$.` : `Üs tuttu, katsayı tutmadı: türev hedefin $${tex(d.k)}$ katı.`;
  return <>
    <Stage h={264} label={`Kurduğun fonksiyon ${plain(d.K)} çarpı x üssü ${plain(d.N)}. Türevi ${plain(d.k)} çarpı x üssü ${plain(d.n)}. Hedef x üssü ${plain(goal.p)}`}>
      <Card x={165} y={2} w={230} h={80} title="kurduğun fonksiyon" value={<Term k={d.K} n={d.N} />} color="navy" strong size={17} />
      <Arrow from={[210, 86]} to={[150, 104]} color="purple" /><Arrow from={[350, 86]} to={[410, 104]} color="blue" />
      <Card x={20} y={108} w={240} h={60} title="katsayı üsle çarpılır" value={`${plain(d.K)} · ${N < 0 ? `(${plain(d.N)})` : plain(d.N)} = ${plain(d.k)}`} color="purple" /><Card x={300} y={108} w={240} h={60} title="üs 1 azalır" value={`${plain(d.N)} − 1 = ${plain(d.n)}`} color="blue" />
      <Card x={20} y={182} w={230} h={80} title="türevi" value={<Term k={d.k} n={d.n} />} color={color} strong={ok} size={17} /><T x={280} y={222} dy=".35em" size={22} bold color={color}>{ok ? '=' : '≠'}</T><Card x={310} y={182} w={230} h={80} title="hedef" value={<Term k={rat(1)} n={goal.p} />} color="warn" size={17} />
    </Stage>
    <Plot x={[0, 4]} y={[-1.4, 5]} height={210} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={ok ? 'Türevin grafiği hedefin üstüne oturuyor' : 'Türevin grafiği hedeften ayrı'} items={[
      { type: 'fn', f: (x) => x ** g, domain: [0.05, 4], color: 'warn', width: 11, opacity: 0.35 }, { type: 'fn', f: (x) => k * x ** p, domain: [0.05, 4], color, width: 3.8 },
    ]} />
    <Pills label="hedef" value={s.q} onChange={(q) => set({ q })} options={GOALS.map((t, i) => [i, `$${t.tex}$`])} /><Pills label="katsayı" value={s.k} onChange={(v) => set({ k: v })} options={COEFS} /><Pills label="üs" value={s.n} onChange={(v) => set({ n: v })} options={POWERS} />
    <Live color={color}>{hint}</Live>
  </>;
}
const numericOf = (r) => r.n / r.d;

const L = 9; const FLOOR = 226;
/** Baştaki su ile musluktan eklenen su; altta toplamın zamana göre grafiği. */
function Depo({ s, set }) {
  const { c, t } = s; const add = t * t; const all = tank(s); const base = Math.round(c); const full = near(t, Math.round(t));
  return <>
    <Stage h={234} label={`${one(t, 1)}. dakika: başta ${base} litre, eklenen ${one(add)} litre, depoda ${one(all)} litre`}>
      <path d="M72,6h48v12h-16v10h-16v-10h-16z" fill={tone('slate')} />{t > 0.05 && <rect x={96 - 1.2 - t * 1.6} y={28} width={2.4 + t * 3.2} height={FLOOR - 28 - all * L} fill={soft('blue', 60)} />}
      <rect x={12} y={FLOOR - c * L} width={168} height={c * L} fill={soft('slate', 46)} /><rect x={12} y={FLOOR - all * L} width={168} height={add * L} fill={tone('blue')} opacity=".78" />
      <path d={`M12,${FLOOR - 188}V${FLOOR}H180V${FLOOR - 188}`} fill="none" stroke={tone('ink')} strokeWidth="3" strokeLinejoin="round" />
      <Card x={214} y={6} w={340} h={66} title="başta: c" value={`${base} litre`} color="slate" size={18} /><Card x={214} y={84} w={340} h={66} title="eklenen: t²" value={`${one(add)} litre`} color="blue" size={18} /><Card x={214} y={162} w={340} h={66} title={full ? `${Math.round(t)}. dakikada depoda` : 'depoda'} value={`${one(add)} + ${base} = ${one(add + base)} litre`} color="navy" strong size={18} />
    </Stage>
    <Plot x={[0, 4.4]} y={[0, 26]} height={210} xTickStep={1} yTickStep={5} xLabel="t" yLabel="litre" ariaLabel={`Depodaki su grafiği t² + ${base}; t = ${one(t, 1)} için ${one(all)} litre`} items={[
      { type: 'fn', f: (v) => v * v, color: 'line', width: 3 }, { type: 'fn', f: (v) => v * v + c, color: 'navy', width: 4.4 }, ...(c > 0.3 ? [{ type: 'segment', from: [t, add], to: [t, all], color: tone('slate'), width: 5 }] : []), { type: 'segment', from: [t, 0], to: [t, add], color: 'blue', width: 5 }, { type: 'point', x: t, y: all, color: 'navy', r: 8 },
    ]} />
    <Range label="dakika $t$" value={t} min={0} max={4} step={0.5} onChange={(v) => set({ t: v })} format={(v) => one(v, 1)} color="blue" /><Tools><Stepper label="baştaki su $c$" value={base} min={0} max={8} onChange={(v) => set({ c: v })} color="slate" /></Tools>
    <Live color="navy">{`$m(${tex(cut(t, 1))}) = ${tex(cut(add))} + ${base} = ${tex(cut(add + base))}$ litre. Musluk ${one(add)} litre ekledi; baştaki su değişse de bu sayı aynı kalır.`}</Live>
  </>;
}

const U = 31; const O = 158;
/** (ax + b)ⁿ⁺¹ türevinin bıraktığı çarpanlar ve bölünce kalan kat sayısı. */
function Borc({ s, set }) {
  const { q, m } = s; const { tex: goal, base, up, a } = LINES[q]; const v = times(s); const w = useAnim(v * U, 600); const ok = v === 1; const color = ok ? 'green' : 'bad'; const name = (k) => (k < 0 ? `(${say(k)})` : say(k)); const box = (x, title, value, tint, strong) => <Card x={x} y={2} w={116} h={64} title={title} value={value} color={tint} strong={strong} size={19} />;
  return <>
    <Stage h={214} label={`Üs ${up}, içteki katsayı ${say(a)}, bölen ${say(m)}: türev istenenin ${one(v)} katı`}>
      {box(2, 'yeni üs', up, 'blue')}<T x={133} y={35} dy=".35em" size={19} bold>×</T>{box(148, 'içteki', name(a), 'purple')}<T x={279} y={35} dy=".35em" size={19} bold>÷</T>{box(294, 'bölen', name(m), 'slate')}<T x={425} y={35} dy=".35em" size={19} bold>=</T>{box(442, 'kaç kat', one(v), color, true)}
      <T x={O - 12} y={112} dy=".35em" size={14} bold anchor="end" color="green">istenen</T><Tile x={O} y={96} w={U} h={32} rx={3} color="green" strong /><T x={O - 12 + Math.min(0, w)} y={166} dy=".35em" size={14} bold anchor="end" color={color}>türev</T>
      <Tile x={w < 0 ? O + w : O} y={150} w={Math.abs(w)} h={32} rx={3} color={color} strong /><Line from={[O, 84]} to={[O, 194]} color="ink" width={2} />
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => <Line key={k} from={[O + k * U, 184]} to={[O + k * U, 192]} color="slate" width={1.6} />)}
    </Stage>
    <Pills label="integral" value={q} onChange={(i) => set({ q: i })} options={LINES.map((l, i) => [i, `$${l.tex}$`])} /><Pills label="kaça böl" value={m} onChange={(k) => set({ m: k })} options={[[1, '1'], [2, '2'], [3, '3'], [4, '4'], [8, '8'], [12, '12'], [-4, '$-4$']]} />
    <Live color={color}>{ok ? `$\\int ${goal}\\,dx = ${m < 0 ? '-' : ''}\\dfrac{(${base})^${up}}{${Math.abs(m)}} + c$. Sağlama: türevi tam $${goal}$.` : `$(${base})^${up}$ türevinden $${up} \\cdot ${a < 0 ? `(${a})` : a} = ${up * a}$ çarpanı çıkıyor. ${m === 1 ? 'Bölünmediği için' : `$${m}$ sayısına bölününce`} $${tex(rat(up * a, m))}$ kat kalıyor.`}</Live>
  </>;
}

const COL = [214, 308, 402, 496]; const TALL = 50;
/** İçteki ifadenin türevi ile dışarıdaki çarpan dört x değerinde karşılaştırılır; oran sabitse x kalmaz. */
function Kilit({ s, set }) {
  const { g, d } = s; const [inner, outer] = [INNER[g], OUTER[d]]; const [A, B] = [[1, 2, 3, 4].map(inner.slope), [1, 2, 3, 4].map(outer.f)]; const R = ratios(s); const ok = steady(s); const color = ok ? 'green' : 'bad';
  const hA = useAnim(A.map((v) => (v / Math.max(...A)) * TALL), 600); const hB = useAnim(B.map((v) => (v / Math.max(...B)) * TALL), 600); const third = ['\\dfrac{1}{2}', '\\dfrac{1}{3}', '\\dfrac{2}{3}'][g]; const end = [8, 12, 6][g];
  const body = d === 3 ? `\\dfrac{(${inner.tex})^3}{\\sqrt{x}}` : `${d ? outer.tex : ''}(${inner.tex})^3`;
  return <>
    <Stage h={262} label={`İçin türevi ${inner.name}, çarpan ${outer.name}. Çarpan bölü türev, x 1’den 4’e: ${R.map((v) => one(v)).join('; ')}. ${ok ? 'Oran sabit' : 'Oran değişiyor'}`}>
      {COL.map((x, i) => <T key={x} x={x} y={17} size={13} color="slate">{`x = ${i + 1}`}</T>)}
      {[[A, hA, 108, 'blue', 'için türevi', inner.name], [B, hB, 202, 'warn', 'çarpan', outer.name]].map(([V, H, y, tint, name, value]) => <g key={name}>
        <T x={4} y={y - 34} size={13} anchor="start" color={tint}>{name}</T><T x={4} y={y - 6} size={16} bold anchor="start" color={tint}>{value}</T>
        {COL.map((x, i) => <g key={x}><rect x={x - 25} y={y - H[i]} width={50} height={H[i]} rx="3" fill={tone(tint)} /><T x={x} y={y - H[i] - 7} size={13} bold color={tint}>{one(V[i])}</T></g>)}<Line from={[172, y]} to={[546, y]} color="slate" width={2} />
      </g>)}
      <T x={4} y={238} dy=".35em" size={13} bold anchor="start" color={color}>çarpan ÷ türev</T>{COL.map((x, i) => <Tile key={x} x={x - 42} y={218} w={84} h={40} rx={9} color={color} strong={ok} size={16} label={one(R[i])} />)}
    </Stage>
    <Pills label="iç" value={g} onChange={(v) => set({ g: v })} options={INNER.map((k, i) => [i, `$${k.tex}$`])} /><Pills label="çarpan" value={d} onChange={(v) => set({ d: v })} options={OUTER.map((k, i) => [i, `$${k.tex}$`])} />
    <Live color={color}>{ok ? `$u = ${inner.tex}$ deyince $\\int ${body}\\,dx = ${third}\\int u^3\\,du = \\dfrac{u^4}{${end}} + c$. $x$ kalmadı.` : `$\\int ${body}\\,dx$: oran $x$ değiştikçe değişiyor. $u = ${inner.tex}$ deyince geriye $x$ kalır.`}</Live>
  </>;
}

const ROAD = [
  { pill: 'önce $\\int$, sonra türev', cards: ['2x + 3', 'x² + 3x + c', '2x + 3'], ops: ['∫ … dx', 'd/dx'], lines: ['Başta $2x + 3$ var. İlk makine integral alacak.', '$\\int (2x + 3)\\,dx = x^2 + 3x + c$. Yanında bir $c$ geldi.', 'Türev $c$’yi sildi; baştaki $2x + 3$ geri geldi.'] },
  { pill: 'önce türev, sonra $\\int$', cards: ['x² + 5', '2x', 'x² + c'], ops: ['d/dx', '∫ … dx'], lines: ['Başta $x^2 + 5$ var. İlk makine türev alacak.', 'Türev $2x$. 5 **silindi**; bu kartta izi yok.', '$\\int 2x\\,dx = x^2 + c$. Silinen 5 bilinmiyor, yerine $c$ yazıldı.'] },
  { pill: 'harf değişirse: $dk$', cards: ['x³', 'x³·k + c', '3x²·k'], ops: ['∫ … dk', 'd/dx'], lines: ['Başta $x^3$ var, ama integral $k$ harfine göre alınacak.', '$dk$ diyor: $x^3$ burada bir **sayı** gibi. Yanına $k$ geldi, üs artmadı.', 'Türev $x$’e göre: bu kez $k$ sayı gibi duruyor. Sonuç $3x^2k$.'] },
];
/** Türev ile integral peş peşe iki makine: sabit nerede geliyor, nerede siliniyor? */
function Makine({ s, set }) {
  const { k, n } = s; const { cards, ops, lines } = ROAD[k]; const row = (i) => [352, 37 + 94 * i]; const bin = [492, 216]; const kind = (t) => (t[0] === '∫' ? 'purple' : 'warn');
  const parts = k === 1 ? [['5', n ? bin : row(0), 1], ['c', row(2), n === 2 ? 1 : 0]] : [['c', n === 2 ? bin : row(1), n ? 1 : 0]];
  return <>
    <Stage h={262} label={`${['Başta', 'Birinci makineden sonra', 'İkinci makineden sonra'][n]}: ${cards[n]}`}>
      {cards.map((v, i) => <g key={i} opacity={n >= i ? 1 : 0.2}><Card x={4} y={4 + 94 * i} w={290} h={66} title={['başta', '1. makineden çıkan', '2. makineden çıkan'][i]} value={n >= i ? v : '?'} color={i === n ? 'navy' : 'slate'} strong={i === n} size={18} /></g>)}
      {ops.map((t, i) => <g key={i} opacity={n > i ? 1 : 0.35}><Arrow from={[120, 73 + 94 * i]} to={[120, 94 + 94 * i]} color={kind(t)} width={3.4} /><T x={142} y={84 + 94 * i} dy=".35em" size={14} bold anchor="start" color={kind(t)}>{t}</T></g>)}
      <path d="M436,184V252H548V184" fill="none" stroke={tone('slate')} strokeWidth="3" strokeLinejoin="round" /><T x={492} y={166} size={13} color="slate">silinen</T>
      {parts.map(([t, [x, y], o]) => <Move key={t} x={x} y={y} opacity={o}><Tile x={-32} y={-22} w={64} h={44} rx={9} color={t === '5' ? 'red' : 'purple'} strong size={18} label={t === 'c' ? '+ c' : '+ 5'} /></Move>)}
    </Stage>
    <Pills label="sıra" value={k} onChange={(v) => set({ k: v, n: 0 })} options={ROAD.map((r, i) => [i, r.pill])} /><Pills label="adım" value={n} onChange={(v) => set({ n: v })} options={[[0, 'başta'], [1, '1. makine'], [2, '2. makine']]} />
    <Live color={n === 2 ? 'green' : 'navy'}>{lines[n]}</Live>
  </>;
}

const TOPX = scaleOf(0, 5, 40, 516); const LOWX = scaleOf(0, 25, 40, 516);
/** x cetvelindeki dx adımı, x² cetvelinde yaklaşık 2x kat uzar. */
function Cetvel({ s, set }) {
  const { x, h } = s; const [a, b] = [x * x, (x + h) ** 2]; const jump = b - a; const rate = jump / h;
  return <>
    <Stage h={214} label={`x ${one(x)} iken ${one(h)} birimlik adım, x kare cetvelinde ${one(jump)} birim`}>
      <path d={`M${TOPX(x)},52L${TOPX(x + h)},52L${LOWX(b)},150L${LOWX(a)},150Z`} fill={soft('warn', 34)} stroke={tone('warn')} strokeWidth="1.6" />
      <Axis map={TOPX} min={0} max={5} y={52} color="blue" /><Axis map={LOWX} min={0} max={25} step={5} y={150} color="purple" />
      <Line from={[TOPX(x), 52]} to={[TOPX(x + h), 52]} color="blue" width={9} /><Line from={[LOWX(a), 150]} to={[LOWX(b), 150]} color="purple" width={9} />
      <T x={4} y={18} size={14} bold anchor="start" color="blue">x cetveli</T><T x={4} y={203} size={14} bold anchor="start" color="purple">x² cetveli</T>
    </Stage>
    <Stage h={68} label={`dx ${one(h)}, x karenin adımı ${one(jump)}, oran ${one(rate)}`}><Card x={4} y={2} w={178} h={64} title="dx" value={one(h)} color="blue" size={18} /><Card x={191} y={2} w={178} h={64} title="d(x²)" value={one(jump)} color="purple" size={18} /><Card x={378} y={2} w={178} h={64} title="kaç kat?" value={one(rate)} color="warn" strong size={18} /></Stage>
    <Range label="$x$" value={x} min={0.5} max={4} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="blue" /><Pills label="$dx$" value={h} onChange={(v) => set({ h: v })} options={[[1, '1'], [0.5, '0,5'], [0.1, '0,1']]} />
    <Live color="navy">{`$x = ${tex(cut(x, 1))}$: $dx = ${tex(cut(h, 1))}$ adımı $x^2$ cetvelinde ${one(jump)} oldu, yani **${one(rate)} kat**. $dx$ küçüldükçe bu sayı $2x = ${tex(cut(2 * x, 1))}$ olur.`}</Live>
  </>;
}

const PAIR = [
  { pill: '$f(x) = \\int (x^2 - 1)\\,dx$', up: 'içi', top: (x) => x * x - 1, low: (x) => x ** 3 / 3 - x, x: [-2.6, 2.6], t: [-2, 6], y: [-5, 5] },
  { pill: '$\\int f(x)\\,dx = x^2 - 2x + c$', up: 'f', top: (x) => 2 * x - 2, low: (x) => x * x - 2 * x, x: [-1.6, 3.6], t: [-6, 6], y: [-3.5, 8] },
  { pill: "$f'$ kırık çizgi", up: 'f′', top: (x) => Math.min(2 * x + 2, 2), low: (x) => (x < 0 ? x * x + 2 * x : 2 * x), x: [-3, 3], t: [-5, 4], y: [-4, 9] },
];
/** Üstteki ifadenin yüksekliği = alttaki eğrinin eğimi; c yalnız alttakini kaydırır. */
function Egim({ s, set }) {
  const { q, x, c } = s; const { up, top, low, x: X, t, y } = PAIR[q]; const m = top(x); const v = low(x) + c; const color = Math.abs(m) < 0.01 ? 'navy' : m > 0 ? 'green' : 'red'; const name = q === 1 ? 'verilen sonuç' : 'f'; const w = Math.min(0.75, 2.6 / Math.hypot(1, m)); const state = Math.abs(m) < 0.01 ? 'yatay' : m > 0 ? 'çıkıyor' : 'iniyor';
  return <>
    <Plot x={X} y={t} height={190} xTickStep={1} yTickStep={2} xLabel="x" yLabel={up} ariaLabel={`Üstteki grafik: x = ${one(x)} için yükseklik ${one(m)}`} items={[{ type: 'fn', f: top, color: 'blue', width: 3.6 }, { type: 'segment', from: [x, 0], to: [x, m], color, width: 6 }, { type: 'point', x, y: m, color, r: 7 }]} />
    <Plot x={X} y={y} height={250} xTickStep={1} yTickStep={2} xLabel="x" yLabel={q === 1 ? 'y' : 'f'} ariaLabel={`Alttaki eğri: x = ${one(x)} için yükseklik ${one(v)}, eğim ${one(m)}`} items={[...[-2, -1, 1, 2].map((k) => ({ type: 'fn', f: (z) => low(z) + k, color: 'line', width: 1.8 })), { type: 'fn', f: (z) => low(z) + c, color: 'navy', width: 4.2 }, { type: 'segment', from: [x - w, v - w * m], to: [x + w, v + w * m], color, width: 5 }, { type: 'point', x, y: v, color, r: 7 }]} />
    <Kutular label={`Üstteki yükseklik ${one(m)}, alttaki eğim ${one(m)}, alttaki yükseklik ${one(v)}`} items={[['üstte yükseklik', one(m), color, true], ['altta eğim', one(m), color, true], ['altta yükseklik', one(v), 'slate', false]]} />
    <Pills label="örnek" value={q} onChange={(k) => set({ q: k, x: 1, c: 0 })} options={PAIR.map((p, i) => [i, p.pill])} /><Range label="$x$" value={x} min={Math.ceil(X[0] + 0.5)} max={Math.floor(X[1] - 0.5)} step={0.5} onChange={(k) => set({ x: k })} format={(k) => one(k, 1)} color="blue" /><Range label="$c$" value={c} min={-2} max={2} onChange={(k) => set({ c: k })} format={(k) => one(k, 1)} color="slate" />
    <Live color={color}>{`$x = ${tex(cut(x, 1))}$: üstteki yükseklik ${one(m)}, alttaki **eğim** de ${one(m)}; ${name} burada ${state}. $c$ yalnız alttaki yüksekliği değiştirir.`}</Live>
  </>;
}

/** Bir yanında integral, öbür yanında f olan eşitlik: türev al, eş parçaları at, x’e böl. */
function Terazi({ s, set }) {
  const { n } = s; const Y = 128; const lit = (at) => (n === at ? 1 : 0);
  const tiles = [['fl', 'f(x)', 'blue', 58, lit(1), 72], ['a', n === 3 ? '6x' : '6x²', 'slate', n < 2 ? 138 : 96, n ? 1 : 0, 72], ['b', n === 3 ? '2' : '2x', 'slate', n < 2 ? 218 : 182, n ? 1 : 0, 72], ['fr', 'f(x)', 'blue', 352, lit(1), 84], ['g', n === 3 ? 'f′(x)' : 'x·f′(x)', 'green', n < 2 ? 468 : 423, n ? 1 : 0, 124]];
  const say3 = ['Solda integral var, sağda $f(x)$ çarpım içinde. $f$’yi bulmak için **iki yanın türevini** al.', 'Solda integral kalktı, içi kaldı. Sağda çarpım kuralı: $(x \\cdot f(x))\' = f(x) + x \\cdot f\'(x)$. $c$ silindi.', 'İki yandaki $f(x)$ birbirini götürdü: $6x^2 + 2x = x \\cdot f\'(x)$.', '$x$’e böl: $f\'(x) = 6x + 2$. $f$’nin kendisini bulmaya gerek kalmadı.'];
  return <>
    <Stage h={206} label={['İntegral f artı 6x kare artı 2x eşittir x çarpı f', 'f artı 6x kare artı 2x eşittir f artı x çarpı f üssü', '6x kare artı 2x eşittir x çarpı f üssü', '6x artı 2 eşittir f üssü'][n]}>
      <path d="M280,30L262,202H298Z" fill={soft('slate', 40)} stroke={tone('slate')} strokeWidth="2" strokeLinejoin="round" /><Line from={[24, 34]} to={[536, 34]} color="slate" width={7} /><circle cx={280} cy={34} r={9} fill={tone('navy')} />
      {[[20, 254], [306, 540]].map(([a, b]) => <g key={a}><Line from={[a + 12, 38]} to={[a + 4, 156]} color="slate" width={2} /><Line from={[b - 12, 38]} to={[b - 4, 156]} color="slate" width={2} /><path d={`M${a},156H${b}Q${(a + b) / 2},186 ${a},156Z`} fill={soft('navy', 26)} stroke={tone('navy')} strokeWidth="2.4" /></g>)}
      <g opacity={n ? 0 : 1}><Tile x={22} y={Y - 26} w={230} h={50} rx={9} color="purple" size={13} label="∫(f + 6x² + 2x)dx" /><Tile x={330} y={Y - 26} w={186} h={50} rx={9} color="green" size={15} label="x·f(x) + c" /></g>
      {tiles.map(([id, text, color, x, o, w]) => <Move key={id} x={x} y={id[0] === 'f' && n > 1 ? 70 : Y} opacity={o}><Tile x={-w / 2} y={-24} w={w} h={48} rx={9} color={color} strong={n === 3 || id[0] === 'f'} size={15} label={text} /></Move>)}
    </Stage>
    <Pills label="adım" value={n} onChange={(v) => set({ n: v })} options={[[0, 'verilen'], [1, 'türev al'], [2, 'sadeleştir'], [3, '$x$’e böl']]} />
    <Live color={n === 3 ? 'green' : 'navy'}>{say3[n]}</Live>
  </>;
}

const PROOF = [
  { src: 'x(x + 2)', f: (x) => x * x + 2 * x, quick: ['\\dfrac{x^2}{2} \\cdot \\left(\\dfrac{x^2}{2} + 2x\\right)', (x) => x ** 3 + 3 * x * x, 'çarpanların integralleri çarpıldı'], safe: ['\\dfrac{x^3}{3} + x^2', 'önce $x^2 + 2x$ diye açıldı'], x: [-3.3, 2.3], y: [-4, 9] },
  { src: '\\dfrac{x^4 + 3x^2}{x^2}', f: (x) => x * x + 3, quick: ['\\dfrac{3x^2}{5} + 3', (x) => (6 * x) / 5, 'payın integrali, paydanınkine bölündü'], safe: ['\\dfrac{x^3}{3} + 3x', 'önce $x^2 + 3$ diye bölündü'], x: [-2.6, 2.6], y: [-4, 10] },
  { src: '(x^2 + 1)^2', f: (x) => (x * x + 1) ** 2, quick: ['\\dfrac{(x^2 + 1)^3}{3}', (x) => 2 * x * (x * x + 1) ** 2, 'parantez tek harf sanıldı'], safe: ['\\dfrac{x^5}{5} + \\dfrac{2x^3}{3} + x', 'önce $x^4 + 2x^2 + 1$ diye açıldı'], x: [-1.8, 1.8], y: [-9, 11] },
];
/** Sağlama: şıkkın türevi integralin içine eşit mi? Kestirme yol ile açarak bulunan yan yana. */
function Saglama({ s, set }) {
  const { q, a, x } = s; const { src, f, quick, safe, x: X, y } = PROOF[q]; const d = a ? f : quick[1]; const [goal, got] = [f(x), d(x)]; const ok = !!a; const color = ok ? 'green' : 'bad'; const clip = (v) => Math.max(y[0], Math.min(y[1], v));
  return <>
    <Plot x={X} y={y} height={290} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={ok ? 'Şıkkın türevi hedef eğrinin üstünde' : 'Şıkkın türevi hedef eğriden ayrı'} items={[{ type: 'fn', f, color: 'warn', width: 12, opacity: 0.34 }, { type: 'fn', f: d, color, width: 4 }, { type: 'vline', x, color: 'line' }, ...(Math.abs(goal - got) > 0.05 ? [{ type: 'segment', from: [x, clip(goal)], to: [x, clip(got)], color: 'bad', width: 4 }] : []), { type: 'point', x, y: clip(goal), color: 'warn', r: 8 }, { type: 'point', x, y: clip(got), color, r: 6 }]} />
    <Kutular label={`Hedef ${one(goal)}, şıkkın türevi ${one(got)}`} items={[['integralin içi', one(goal), 'warn', false], ['şıkkın türevi', one(got), color, true]]} />
    <Pills label="integral" value={q} onChange={(v) => set({ q: v, x: 1 })} options={PROOF.map((p, i) => [i, `$${p.src}$`])} /><Pills label="yol" value={a} onChange={(v) => set({ a: v })} options={[[0, 'kestirme'], [1, 'önce aç']]} /><Range label="$x$" value={x} min={Math.ceil(X[0] + 0.3)} max={Math.floor(X[1] - 0.3)} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color={color}>{ok ? `$${safe[0]}$: ${safe[1]}. Türevi her yerde $${src}$ ile **aynı**.` : `$${quick[0]}$: ${quick[2]}. $x = ${tex(cut(x, 1))}$ için türevi ${about(got)}, ama integralin içi ${about(goal)}.${Math.abs(goal - got) < 0.01 ? ' Burada tuttu; başka $x$’lerde tutmuyor.' : ''}`}</Live>
  </>;
}

/** f′(x) = 2x + k ve yerel minimum A(2, −1): k eğimi, c yüksekliği ayarlar. */
function IkiBilgi({ s, set }) {
  const { k, c } = s; const f = (x) => x * x + k * x + c; const m = 4 + k; const h = f(2); const [u, v] = [m === 0, h === -1]; const color = u && v ? 'green' : 'warn';
  return <>
    <Plot x={[-1.6, 5.6]} y={[-9.5, 10]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`x = 2 noktasında eğim ${say(m)}, yükseklik ${say(h)}`} items={[
      { type: 'vline', x: 2, color: 'line' }, { type: 'fn', f, color: 'navy', width: 4 }, { type: 'segment', from: [1.1, h - 0.9 * m], to: [2.9, h + 0.9 * m], color: u ? 'green' : 'warn', width: 5 },
      { type: 'point', x: 2, y: -1, color: 'ok', r: 11, hollow: true, label: 'A', dx: 16, dy: 18 }, { type: 'point', x: 2, y: h, color: v ? 'green' : 'bad', r: 7 },
    ]} />
    <Kutular label={`Eğim ${say(m)}, hedef 0. Yükseklik ${say(h)}, hedef eksi 1`} items={[['f′(2), hedef 0', say(m), u ? 'green' : 'warn', true], ['f(2), hedef −1', say(h), v ? 'green' : 'bad', true]]} />
    <Tools><Stepper label="$k$" value={k} min={-6} max={-1} onChange={(n) => set({ k: n })} color="warn" /><Stepper label="$c$" value={c} min={-1} max={5} onChange={(n) => set({ c: n })} color="slate" /></Tools>
    <Live color={color}>{u && v ? "$f'(2) = 0$ sabit $k$’yi, $f(2) = -1$ sabit $c$’yi verdi: $f(x) = x^2 - 4x + 3$." : u ? `Teğet yatay: $k = -4$ doğru. Yükseklik ${say(h)}; şimdi yalnız $c$’yi değiştir, eğim **bozulmaz**.` : `$f'(2) = 4 ${signed(k)} = ${m}$: 2 noktasında teğet yatay değil. Önce $k$’yi ayarla.`}</Live>
  </>;
}

/** f″ = 2 iken iki sabit: a eğimi, b yüksekliği belirler. */
function UcKat({ s, set }) {
  const { a, b, x } = s; const g = (v) => 2 * v + a; const f = (v) => v * v + a * v + b; const [m, h] = [g(x), f(x)]; const w = 0.7 / Math.hypot(1, m / 4);
  return <>
    <Plot x={[-3.4, 3.4]} y={[-10, 10]} height={180} xTickStep={1} yTickStep={5} xLabel="x" yLabel="f′" ariaLabel={`f üssü doğrusu; x = ${one(x)} için ${one(m)}`} items={[{ type: 'fn', f: (v) => 2 * v, color: 'line', width: 3 }, { type: 'fn', f: g, color: 'blue', width: 4 }, { type: 'segment', from: [x, 0], to: [x, m], color: 'warn', width: 5 }, { type: 'point', x, y: m, color: 'warn', r: 7 }]} />
    <Plot x={[-3.4, 3.4]} y={[-8, 16]} height={250} xTickStep={1} yTickStep={4} xLabel="x" yLabel="f" ariaLabel={`f eğrisi; x = ${one(x)} için yükseklik ${one(h)}, eğim ${one(m)}`} items={[{ type: 'fn', f: (v) => v * v, color: 'line', width: 3 }, { type: 'fn', f, color: 'navy', width: 4 }, ...(h < 16 ? [{ type: 'segment', from: [x - w, h - w * m], to: [x + w, h + w * m], color: 'warn', width: 5 }, { type: 'point', x, y: h, color: 'navy', r: 7 }] : [])]} />
    <Kutular label={`f iki üssü 2, f üssü ${one(m)}, f ${one(h)}`} items={[['f″', '2', 'slate', false], ['f′ = 2x + a', one(m), 'warn', false], ['f = x² + ax + b', one(h), 'navy', true]]} />
    <Range label="$a$ (ilk integralin sabiti)" value={a} min={-4} max={4} onChange={(v) => set({ a: v })} format={(v) => one(v, 1)} color="blue" /><Range label="$b$ (ikinci integralin sabiti)" value={b} min={-2} max={4} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="navy" /><Range label="$x$" value={x} min={-3} max={3} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color="navy">{`$f''(x) = 2$ hiç değişmedi. $a = ${tex(cut(a, 1))}$ hem eğimi hem yeri, $b = ${tex(cut(b, 1))}$ yalnız yüksekliği değiştirir. $f(0) = b$, $f'(0) = a$.`}</Live>
  </>;
}

/** Parçalı türev: iki parçanın sabitleri ayrı; süreklilik uçları birbirine diker. */
function Dikis({ s, set }) {
  const { c, d } = s; const [l, r] = [1 + c, 2 + d]; const gap = r - l; const ok = gap === 0; const color = ok ? 'green' : 'bad';
  return <>
    <Plot x={[-2.4, 4]} y={[-4.5, 12.5]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={ok ? 'İki parça x = 1 noktasında birleşiyor' : `x = 1 noktasında ${say(Math.abs(gap))} birim boşluk var`} items={[
      { type: 'vline', x: 1, color: 'line' }, { type: 'fn', f: (x) => x * x + c, domain: [-2.4, 1], color: 'blue', width: 4.6 }, { type: 'fn', f: (x) => 2 * x + d, domain: [1, 4], color: 'warn', width: 4.6 },
      ...(ok ? [] : [{ type: 'segment', from: [1, l], to: [1, r], color: 'bad', width: 5, dashed: true }]), { type: 'point', x: 1, y: l, color: ok ? 'green' : 'blue', r: 7 }, { type: 'point', x: 1, y: r, color: ok ? 'green' : 'warn', r: 7, hollow: !ok },
    ]} />
    <Kutular label={`Solun ucu ${say(l)}, sağın başı ${say(r)}`} items={[['solun ucu: 1 + c', say(l), 'blue', false], ['sağın başı: 2 + d', say(r), 'warn', false], ['boşluk', say(Math.abs(gap)), color, true]]} />
    <Tools><Stepper label="$c$ (sol)" value={c} min={-2} max={4} onChange={(v) => set({ c: v })} color="blue" /><Stepper label="$d$ (sağ)" value={d} min={-4} max={4} onChange={(v) => set({ d: v })} color="warn" /></Tools>
    <Live color={color}>{ok ? `Uçlar buluştu: $1 ${signed(c)} = 2 ${signed(d)}$. Tek bir parçanın sabiti belliyse öbürü de belli.` : `$x = 1$’de ${say(Math.abs(gap))} birim boşluk var. $f$ sürekli olmalı: $1 + c = 2 + d$.`}</Live>
  </>;
}

const FIELD = [
  { pill: 'eğim $= 2x - 2$', x: [-2, 4], y: [-3, 7], slope: (x) => 2 * x - 2, curve: (y0) => (x) => x * x - 2 * x + y0, keep: 'y − (x² − 2x)', left: (x, y) => y - x * x + 2 * x, gy: [-2, 0, 2, 4, 6] },
  { pill: 'eğim $= \\dfrac{x}{y}$', x: [-4, 4], y: [0, 6], slope: (x, y) => x / y, curve: (y0) => (x) => Math.sqrt(x * x + y0 * y0), keep: 'y² − x²', left: (x, y) => y * y - x * x, gy: [1, 2, 3, 4, 5] },
];
/** Eğim alanı: her noktaya oradaki teğetin yönü çizilir; eğri oklara uyarak ilerler. */
function Akis({ s, set }) {
  const { q, y: y0, x } = s; const { x: X, y: Y, slope, curve, keep, left, gy } = FIELD[q]; const f = curve(y0); const v = f(x); const m = slope(x, v); const [ux, uy] = [586 / (X[1] - X[0]), 270 / (Y[1] - Y[0])];
  const dash = (a, b, len, color, width) => { const k = slope(a, b); const d = len / Math.hypot(ux, k * uy); return { type: 'segment', from: [a - d, b - d * k], to: [a + d, b + d * k], color, width }; };
  return <>
    <Plot x={X} y={Y} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" grid={false} ariaLabel={`Eğim alanı ve (0; ${one(y0)}) noktasından geçen eğri; x = ${one(x)} için eğim ${one(m)}`} items={[
      ...gy.flatMap((b) => Array.from({ length: X[1] - X[0] + 1 }, (_, i) => dash(X[0] + i, b, 13, 'line', 3))), { type: 'fn', f, color: 'navy', width: 4 }, dash(x, v, 34, 'warn', 5), { type: 'point', x, y: v, color: 'warn', r: 7 }, { type: 'point', x: 0, y: y0, color: 'navy', r: 6 },
    ]} />
    <Kutular label={`Nokta (${one(x)}; ${one(v)}), eğim ${one(m)}, değişmeyen ${one(left(x, v))}`} items={[['nokta', `(${one(x, 1)}; ${one(v)})`, 'slate', false], ['eğim', one(m), 'warn', false], [keep, one(left(x, v)), 'green', true]]} />
    <Pills label="kural" value={q} onChange={(k) => set({ q: k, x: 1, y: 2 })} options={FIELD.map((p, i) => [i, p.pill])} /><Range label="$x$" value={x} min={X[0] + 1} max={X[1] - 1} step={0.5} onChange={(k) => set({ x: k })} format={(k) => one(k, 1)} color="warn" /><Range label="$y$ eksenini kestiği yer" value={y0} min={1} max={4} onChange={(k) => set({ y: k })} format={(k) => one(k, 1)} color="navy" />
    <Live color="navy">{q ? `Eğri boyunca $y^2 - x^2$ hep ${one(left(x, v))}. $y \\cdot y' = x$ eşitliğinin iki yanı integrallenince $y^2 = x^2 + c$ çıkar.` : `Eğim yalnız $x$’e bağlı: alt alta duran kısa çizgiler aynı yönde. Eğriyi $f(0) = ${tex(cut(y0, 1))}$ bilgisi seçti.`}</Live>
  </>;
}

const DOLL = [{ name: 'x²', tex: 'x^2', du: '2x', d: 0, k: '1/2', out: '\\dfrac{1}{2}f(x^2)' }, { name: 'x³ − 2', tex: 'x^3 - 2', du: '3x²', d: 1, k: '1/3', out: '\\dfrac{1}{3}f(x^3 - 2)' }, { name: '√x', tex: '\\sqrt{x}', du: '1/(2√x)', d: 2, k: '2', out: '2f\\left(\\sqrt{x}\\right)' }];
const FACTOR = [['x', 'x'], ['x²', 'x^2'], ['1/√x', '\\dfrac{1}{\\sqrt{x}}']];
/** f′(g(x)) yanında g′(x) katı bir çarpan varsa bebek kapanır ve f(g(x)) olur. */
function Matruska({ s, set }) {
  const { g, d } = s; const doll = DOLL[g]; const ok = doll.d === d; const color = ok ? 'green' : 'warn';
  return <>
    <Stage h={196} label={`İçi ${doll.name}, dışarıdaki çarpan ${FACTOR[d][0]}. ${ok ? 'Çarpan için türevinin katı: kapanır' : 'Çarpan için türevinin katı değil: kapanmaz'}`}>
      <rect x={14} y={14} width={330} height={168} rx={84} fill={soft(color, 20)} stroke={tone(color)} strokeWidth="3.4" /><T x={82} y={98} dy=".35em" size={26} bold color={color}>{ok ? 'f' : 'f′'}</T>
      <rect x={128} y={44} width={186} height={108} rx={54} fill={soft('blue', 30)} stroke={tone('blue')} strokeWidth="3" /><T x={221} y={98} dy=".35em" size={19} bold color="blue">{doll.name}</T>
      <Move x={ok ? 384 : 458} y={98} ms={700}><Tile x={-58} y={-30} w={116} h={60} rx={12} color={color} strong={ok} size={18} label={FACTOR[d][0]} /></Move>
      <T x={462} y={184} size={13} color="slate">{ok ? 'içeri girdi' : 'dışarıda kaldı'}</T>
    </Stage>
    <Kutular label={`İçin türevi ${doll.du}, çarpan ${FACTOR[d][0]}`} items={[['için türevi', doll.du, 'blue', false], ['dışarıdaki çarpan', FACTOR[d][0], color, false], ['oran', ok ? doll.k : 'x’e bağlı', color, true]]} />
    <Pills label="içi" value={g} onChange={(v) => set({ g: v })} options={DOLL.map((k, i) => [i, `$${k.tex}$`])} /><Pills label="çarpan" value={d} onChange={(v) => set({ d: v })} options={FACTOR.map((k, i) => [i, `$${k[1]}$`])} />
    <Live color={color}>{ok ? `Çarpan, için türevinin katı. $\\int ${FACTOR[d][1]} \\cdot f'\\left(${doll.tex}\\right)dx = ${doll.out} + c$. $f$ ne olursa olsun geçerli.` : `$${doll.tex}$ ifadesinin türevi ${doll.du}; dışarıda ise ${FACTOR[d][0]} var. Oran sabit değil, kapanmaz.`}</Live>
  </>;
}

const SIDE = (x) => (x * x) / 4 + 1;
/** Kenarları x ve f(x) olan dikdörtgenin büyümesi: sağdaki şerit f, üstteki şerit x·f′ toplar. */
function Cerceve({ s, set }) {
  const { x } = s; const y = SIDE(x); const grow = x * y - 4; const under = (x ** 3 - 8) / 12 + x - 2; const side = grow - under; const walk = Array.from({ length: 41 }, (_, i) => { const v = 2 + ((x - 2) * i) / 40; return [v, SIDE(v)]; });
  return <>
    <Plot x={[0, 5]} y={[0, 6.6]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`Dikdörtgenin kenarları ${one(x)} ve ${one(y)}, alanı ${one(x * y)}`} items={[
      { type: 'rect', x: 0, y: 0, w: 2, h: 2, color: 'line', opacity: 0.8 }, { type: 'area', f: SIDE, from: 2, to: x, color: 'warn', opacity: 0.42 }, { type: 'poly', points: [[0, 2], ...walk, [0, y]], closed: true, fill: 'blue', fillOpacity: 0.34, color: 'blue', width: 1.4 },
      { type: 'poly', points: [[0, 0], [x, 0], [x, y], [0, y]], closed: true, color: 'navy', width: 3.2 }, { type: 'fn', f: SIDE, domain: [0, 4.7], color: 'navy', width: 2, dashed: true }, { type: 'point', x, y, color: 'navy', r: 7 },
    ]} />
    <Kutular label={`Alan artışı ${one(grow)}: sağdan ${one(under)}, üstten ${one(side)}`} items={[['sağ: ∫ f dx', one(under), 'warn', false], ['üst: ∫ x·f′ dx', one(side), 'blue', false], ['alan artışı', one(grow), 'navy', true]]} />
    <Range label="$x$" value={x} min={2} max={4.5} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color="navy">{grow < 0.01 ? 'Baştaki dikdörtgenin kenarları $2$ ve $f(2) = 2$. $x$ büyüdükçe iki yönden büyüyecek.' : `$x \\cdot f(x)$ alanı 4 idi, ${about(x * y)} oldu. Artış iki parça: ${roughly([under, side])}${one(under)} + ${one(side)} = ${one(grow)}. Yani $\\int (f(x) + x \\cdot f'(x))\\,dx = x \\cdot f(x) + c$.`}</Live>
  </>;
}

const COIN = [
  { pill: '$u = x^2 + 3$', from: ['x²', '(x² + 3)⁵', 'x dx'], to: ['u − 3', 'u⁵', '½ du'], names: ['$x^2$', '$(x^2 + 3)^5$', '$x\\,dx$'], whole: '\\int x^3(x^2 + 3)^5\\,dx', done: '\\int (u - 3)\\,u^5 \\cdot \\dfrac{1}{2}\\,du' },
  { pill: '$u = \\sqrt{x}$', from: ['√x − 2', '1/(√x + 5)', 'dx'], to: ['u − 2', '1/(u + 5)', '2u du'], names: ['$\\sqrt{x} - 2$', '$\\dfrac{1}{\\sqrt{x} + 5}$', '$dx$'], whole: '\\int \\dfrac{\\sqrt{x} - 2}{\\sqrt{x} + 5}\\,dx', done: '\\int \\dfrac{u - 2}{u + 5} \\cdot 2u\\,du' },
];
/** Dönüşüm bir para değişimi: her parça u’ya çevrilmeden integral yazılamaz. */
function Ceviri({ s, set }) {
  const { k, a, b, d } = s; const coin = COIN[k]; const on = [a, b, d]; const n = on.filter(Boolean).length; const color = n === 3 ? 'purple' : n ? 'bad' : 'blue'; const keys = ['a', 'b', 'd'];
  return <>
    <Stage h={150} label={`Parçalar: ${on.map((v, i) => (v ? coin.to[i] : coin.from[i])).join(', ')}`}>
      {on.map((v, i) => <g key={i}><Tile x={6 + 186 * i} y={6} w={174} h={92} rx={14} color={v ? 'purple' : 'blue'} strong={!!v} /><T x={93 + 186 * i} y={26} dy=".35em" size={12} color={v ? 'surface' : 'blue'}>{v ? 'u cinsinden' : 'x cinsinden'}</T><T x={93 + 186 * i} y={64} dy=".35em" size={18} bold color={v ? 'surface' : 'blue'}>{v ? coin.to[i] : coin.from[i]}</T></g>)}
      <T x={280} y={128} dy=".35em" size={15} bold color={color}>{n === 3 ? 'tek birim: u' : n ? 'karışık birim: integral alınmaz' : 'tek birim: x'}</T>
    </Stage>
    <Pills label="dönüşüm" value={k} onChange={(v) => set({ k: v, a: 0, b: 0, d: 0 })} options={COIN.map((c, i) => [i, c.pill])} />
    <Tools>{keys.map((key, i) => <Switch key={key} label={`${coin.names[i]} çevir`} checked={!!on[i]} onChange={(v) => set({ [key]: v ? 1 : 0 })} />)}</Tools>
    <Live color={color}>{n === 3 ? `Hepsi çevrildi: $${coin.whole} = ${coin.done}$.` : n ? `${3 - n} parça hâlâ $x$ cinsinden. Hepsi $u$ olmadan yeni integral yazılamaz.` : `$${coin.whole}$ üç parçaya ayrıldı. Her birini $u$ cinsinden yaz.`}</Live>
  </>;
}

/** x√(x − 2) eğrisi 2 sola kayınca kökün içi tek harf kalır; çarpım açılabilir. */
function Kaydir({ s, set }) {
  const { h } = s; const f = (v) => { const u = v + h - 2; return u < 0 ? NaN : (v + h) * Math.sqrt(u); }; const done = near(h, 2); const root = (u) => Math.sqrt(Math.max(0, u)); const start = near(h, 0);
  const inner = done ? 'u' : `x − ${one(2 - h)}`; const outer = done ? 'u + 2' : start ? 'x' : `x + ${one(h)}`; const t = (v) => one(v).replace(',', '{,}');
  return <>
    <Plot x={[-0.4, 5.6]} y={[0, 10]} height={320} xTickStep={1} yTickStep={2} xLabel={done ? 'u' : 'x'} yLabel="y" ariaLabel={`Eğri ${one(h)} birim sola kaymış; boyalı alan aynı`} items={[
      { type: 'area', f, from: 2 - h + 1e-6, to: 5 - h, color: 'blue', opacity: 0.24 }, { type: 'fn', f, domain: [2 - h + 1e-6, 5.6], color: 'navy', width: 4.4 }, { type: 'segment', from: [5 - h, 0], to: [5 - h, 5 * Math.sqrt(3)], color: 'blue', width: 2.4 },
      ...(done ? [{ type: 'fn', f: (u) => u * root(u), domain: [0, 3], color: 'green', width: 3.2, dashed: true }, { type: 'fn', f: (u) => 2 * root(u), domain: [0, 3], color: 'warn', width: 3.2, dashed: true }, { type: 'text', x: 3.1, y: 3 * Math.sqrt(3), text: 'u√u', color: 'green', dy: 0 }, { type: 'text', x: 3.1, y: 2 * Math.sqrt(3), text: '2√u', color: 'warn', dy: 8 }] : [{ type: 'point', x: 2 - h, y: 0, color: 'navy', r: 6 }]),
    ]} />
    <Kutular label={`Kökün içi ${inner}, çarpan ${outer}`} items={[['kökün içi', inner, done ? 'green' : 'bad', true], ['dıştaki çarpan', outer, 'navy', false], ['boyalı alan', '13,2', 'blue', false]]} />
    <Range label="sola kaydır" value={h} min={0} max={2} step={0.5} onChange={(v) => set({ h: v })} format={(v) => one(v)} color="navy" />
    <Live color={done ? 'green' : 'navy'}>{done ? 'Eğri 2 sola kaydı, alan aynı. $x = u + 2$ yazınca $(u + 2)\\sqrt{u} = u\\sqrt{u} + 2\\sqrt{u}$: çarpım **açıldı**.' : start ? 'Kökün içinde iki terim var: $x\\sqrt{x - 2}$ açılamıyor. Eğriyi kökün başladığı yere, sola kaydır.' : `${one(h)} birim kaydı: çizilen eğri $(x + ${t(h)})\\sqrt{x - ${t(2 - h)}}$. Kökün içi hâlâ iki terimli; sola devam et.`}</Live>
  </>;
}

export default {
  aile: Aile, geri: Geri, depo: Depo, borc: Borc, kilit: Kilit, makine: Makine, cetvel: Cetvel, egim: Egim, terazi: Terazi, saglama: Saglama, bilgi: IkiBilgi, uckat: UcKat, dikis: Dikis,
  akis: Akis, matruska: Matruska, cerceve: Cerceve, ceviri: Ceviri, kaydir: Kaydir,
};
