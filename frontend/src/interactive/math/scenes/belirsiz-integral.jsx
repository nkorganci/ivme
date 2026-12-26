import Plot from '../../kit/Plot.jsx';
import { Arrow, Card, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone, useAnim } from '../kit.jsx';
import { rat, signed, tex } from '../make.js';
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
    <Live color={color}>{ok ? `$\\int ${goal}\\,dx = ${m < 0 ? '-' : ''}\\dfrac{(${base})^${up}}{${Math.abs(m)}} + c$. Sağlama: türevi tam $${goal}$.` : `$(${base})^${up}$ türevinden $${up} \\cdot ${a < 0 ? `(${a})` : a} = ${up * a}$ çarpanı çıkıyor. ${m === 1 ? 'Bölünmediği için' : `$${m}$ sayısına bölününce`} $${tex(cut(v))}$ kat kalıyor.`}</Live>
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

export default { aile: Aile, geri: Geri, depo: Depo, borc: Borc, kilit: Kilit };
