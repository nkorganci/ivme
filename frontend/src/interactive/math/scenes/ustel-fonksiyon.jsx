import { Arrow, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, scaleOf, soft, tone, trace } from '../kit.jsx';
import { ek, range, tex } from '../make.js';
import { BASES, MOST, TIMES, grow, part, pow, power } from '../topics/ustel-fonksiyon.js';

const Point = ({ p, color = 'green', r = 9, hollow = false }) => <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? tone('surface') : tone(color)} stroke={tone(color)} strokeWidth="3" />;
/** Sağ sütunda ad ve değer. */
const Value = ({ y, name, value, color, x = 478, w = 140 }) => <><T x={x} y={y} size={14} bold color={color}>{name}</T><Tile x={x - w / 2} y={y + 12} w={w} h={48} color={color} strong rx={12} size={18} label={value} /></>;

/** Bir saat n eşit parça: çubuklar her parçada aynı katla büyür; kesikli doğru eşit ekleyeni gösterir. */
function Adim({ s, set }) {
  const { b, n } = s; const k = part(b, n); const exact = Number.isInteger(k); const X = (j) => 66 + (428 * j) / n; const H = (v) => (180 * v) / b; const G = 236; const two = (v) => say(v, 2);
  return <>
    <Stage h={276} label={`Bir saat ${n} parça; her parçada ${two(k)} kat, saatin sonunda ${b} kat`}>
      <Line from={[24, G]} to={[540, G]} color="slate" width={2} />
      {range(0, n).map((j) => { const v = k ** j; const h = H(v); const inside = h > 36; const color = j === 0 || j === n ? 'navy' : 'purple'; return <g key={j}><rect x={X(j) - 25} y={G - h} width="50" height={h} rx="5" fill={tone(color)} /><T x={X(j)} y={G - h + (inside ? 26 : -8)} size={15} bold color={inside ? 'surface' : color}>{two(v)}</T><T x={X(j)} y={264} size={12} color="slate">{`${(60 * j) / n} dk`}</T></g>; })}
      {range(0, n - 1).map((j) => <g key={j}><Arrow from={[X(j) + 32, G - 14]} to={[X(j + 1) - 32, G - 14]} color="purple" width={2.4} head={8} /><T x={(X(j) + X(j + 1)) / 2} y={G - 26} size={13} bold halo color="purple">{`×${two(k)}`}</T></g>)}
      {n > 1 && <><Line from={[X(0), G - H(1)]} to={[X(n), G - H(b)]} color="warn" width={2} dashed />{range(1, n - 1).map((j) => <Point key={j} p={[X(j), G - H(1 + ((b - 1) * j) / n)]} color="warn" r={6} hollow />)}<T x={24} y={28} size={13} bold anchor="start" color="warn">kesikli: eşit eklenseydi</T></>}
    </Stage>
    <Pills label="bir saatte" value={b} onChange={(v) => set({ b: v })} options={[4, 8, 9, 16, 27].map((v) => [v, `${v} kat`])} />
    <Tools><Stepper label="saatin parça sayısı" value={n} min={1} max={4} onChange={(v) => set({ n: v })} color="purple" /></Tools>
    <Live color="purple">{n === 1 ? `Bir saatte **${b} kat**. Saati parçalara böl: bir parçanın katı kaç?` : `${60 / n} dakikanın katı $k$: $k^{${n}} = ${b}$, $k ${exact ? '=' : '\\approx'} ${tex(k, 2)}$. Eşit eklenseydi ilk parçanın sonunda ${two(1 + (b - 1) / n)} olurdu.`}</Live>
  </>;
}

const GX = scaleOf(-3.3, 3.3, 22, 396);
const GY = (v) => 258 - 25 * v;
const TOP = 9.7;
const curveOf = (a) => trace(range(0, 132).map((j) => -3.3 + j / 20).map((u) => [u, a ** u]).filter(([, w]) => w <= TOP).map(([u, w]) => [GX(u), GY(w)]));
const PILL = BASES.map((a, i) => [i, `$${tex(a)}$`]);
/** y = a^x ve üstünde yürüyen nokta; soluk eğri aynadaki eş: taban 1/a. */
function Egri({ s, set }) {
  const { t, x } = s; const a = BASES[t]; const A = a.n / a.d; const X = Math.round(x); const v = A ** x; const V = power(a, X); const flat = A === 1; const out = v > TOP;
  return <>
    <Stage h={294} label={`Taban ${say(a)}, x = ${say(X)}: değer ${say(V)}`}>
      {range(-3, 3).map((u) => <g key={u}><Line from={[GX(u), 12]} to={[GX(u), GY(0)]} color="line" width={1.2} /><T x={GX(u)} y={284} size={12} color="slate">{say(u)}</T></g>)}
      <Line from={[10, GY(0)]} to={[408, GY(0)]} color="slate" width={2} /><Line from={[GX(0), 10]} to={[GX(0), GY(0)]} color="slate" width={2} />
      {[1, 4, 9].map((w) => <g key={w}><Line from={[GX(0) - 5, GY(w)]} to={[GX(0) + 5, GY(w)]} color="slate" width={1.6} /><T x={GX(0) + (A < 1 ? 12 : -12)} y={GY(w)} dy=".35em" size={12} anchor={A < 1 ? 'start' : 'end'} halo color="slate">{w}</T></g>)}
      {!flat && <path d={curveOf(1 / A)} fill="none" stroke={soft('slate', 34)} strokeWidth="3" />}<path d={curveOf(A)} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />
      <Line from={[GX(x), GY(0)]} to={[GX(x), out ? 14 : GY(v)]} color="red" width={2.4} dashed />{!out && <Line from={[GX(0), GY(v)]} to={[GX(x), GY(v)]} color="red" width={2.4} dashed />}
      <Point p={[GX(0), GY(1)]} color="warn" r={6} />{out ? <Arrow from={[GX(x), 40]} to={[GX(x), 12]} color="red" width={4} head={11} /> : <Point p={[GX(x), GY(v)]} color="red" />}
      <Value y={34} name={`x = ${say(X)}`} value={say(V)} color="red" /><Value y={136} name="her adımda" value={`×${say(a)}`} color="blue" />
      {!flat && <><T x={478} y={236} size={13} color="slate">soluk eğri:</T><T x={478} y={262} size={13} color="slate">{`taban ${say(power(a, -1))}`}</T></>}
    </Stage>
    <Pills label="taban $a$" value={t} onChange={(v) => set({ t: v })} options={PILL} />
    <Range label="$x$" value={X} min={-3} max={3} onChange={(v) => set({ x: v })} color="red" />
    <Live color={flat ? 'warn' : 'blue'}>{flat ? '$1^x = 1$: hep aynı değer. Bu yüzden 1, üstel fonksiyonun tabanı sayılmaz.' : `$${pow(tex(a), X)} = ${tex(V)}$. Sağa her adımda ${A > 1 ? `${a.n} katına çıkar: **artan**` : `${ek(a.d, 'e')} bölünür: **azalan**`}.${X === 0 ? ' Taban ne olursa olsun burada 1.' : ''}`}</Live>
  </>;
}

const EX = scaleOf(-3, 3, 100, 520);
const VX = (v) => 310 + (210 * Math.log(v)) / Math.log(64);
/** Üsler alttaki, değerler üstteki doğruda; taban 1'den küçükse yollar çaprazlanır. */
function Esle({ s, set }) {
  const { t, m, n } = s; const a = BASES[t]; const A = a.n / a.d; const [U, E] = [92, 226]; const [lo, hi] = [Math.min(m, n), Math.max(m, n)]; const [L, H] = [power(a, lo), power(a, hi)]; const way = (k) => [[EX(k), E], [VX(A ** k), U]]; const mark = [[m, 'blue', 62], [n, 'red', 30]];
  return <>
    <Stage h={272} label={`Taban ${say(a)}: üs ${say(m)} değeri ${say(power(a, m))}, üs ${say(n)} değeri ${say(power(a, n))}`}>
      {[[U, 'değer'], [E, 'üs']].map(([y, name]) => <g key={name}><Arrow from={[76, y]} to={[550, y]} color="slate" width={2} head={8} /><T x={8} y={y} dy=".35em" size={13} bold anchor="start" color="slate">{name}</T></g>)}
      {range(-3, 3).map((k) => { const [p, q] = way(k); return <g key={k}><Line from={p} to={q} color="line" width={2} /><Point p={p} color="slate" r={4} /><Point p={q} color="slate" r={4} /><T x={EX(k)} y={E + 34} size={14} bold={k === m || k === n} color={k === m ? 'blue' : k === n ? 'red' : 'slate'}>{say(k)}</T></g>; })}
      {mark.map(([k, color, y]) => { const [p, q] = way(k); return <g key={color}><Line from={p} to={q} color={color} width={5} /><Point p={p} color={color} /><Point p={q} color={color} />{(m === n || A === 1) ? color === 'blue' && <T x={q[0]} y={y} size={15} bold halo>{say(power(a, k))}</T> : <><Line from={q} to={[q[0], y + 6]} color={color} width={1.6} /><T x={q[0]} y={y} size={15} bold halo color={color}>{say(power(a, k))}</T></>}</g>; })}
    </Stage>
    <Pills label="taban $a$" value={t} onChange={(v) => set({ t: v })} options={PILL} />
    <Range label="mavi üs" value={m} min={-3} max={3} onChange={(v) => set({ m: v })} color="blue" /><Range label="kırmızı üs" value={n} min={-3} max={3} onChange={(v) => set({ n: v })} color="red" />
    <Live color={A === 1 ? 'warn' : A < 1 ? 'bad' : 'green'}>{m === n ? `Üsler aynı, değerler aynı: $${pow(tex(a), m)} = ${tex(L)}$.` : A === 1 ? `$${lo} < ${hi}$ ama $${pow('1', lo)} = ${pow('1', hi)}$: taban 1’de üs bilgisi kaybolur.` : `$${lo} < ${hi}$ ${A > 1 ? 've' : 'ama'} $${pow(tex(a), lo)} = ${tex(L)} ${A > 1 ? '<' : '>'} ${tex(H)} = ${pow(tex(a), hi)}$. ${A > 1 ? 'Yön aynı kaldı.' : 'Yön **değişti**.'}`}</Live>
  </>;
}

/** a^(x+k), a^x karolarından kaç tane eder; bir karo eklenir ya da çıkar. */
function Karo({ s, set }) {
  const { b, k, e } = s; const K = b ** k; const cols = Math.min(K, { 2: 8, 3: 9, 5: 5 }[b]); const name = `${b}ˣ`; const rows = Math.ceil(K / cols); const [w, h] = K < 6 ? [74, 60] : K < 10 ? [48, 52] : [46, 34]; const left = 280 - (cols * (w + 5) - 5 + (e > 0 ? w + 16 : 0)) / 2; const top = 106 - (rows * (h + 5) - 5) / 2; const at = (i) => [left + (i % cols) * (w + 5), top + Math.floor(i / cols) * (h + 5)];
  return <>
    <Stage h={250} label={`${K} karo${e ? `, ${e > 0 ? 'bir tane eklendi' : 'bir tanesi çıkarıldı'}: ${K + e} karo` : ''}`}>
      {range(0, K - 1).map((i) => { const [x, y] = at(i); const gone = e < 0 && i === K - 1; return <g key={i}><Tile x={x} y={y} w={w} h={h} color={gone ? 'bad' : 'blue'} dashed={gone} label={name} size={K < 6 ? 16 : 12} opacity={gone ? 0.6 : 1} />{gone && <><Line from={[x + 5, y + 5]} to={[x + w - 5, y + h - 5]} color="bad" width={3} /><Line from={[x + w - 5, y + 5]} to={[x + 5, y + h - 5]} color="bad" width={3} /></>}</g>; })}
      {e > 0 && <Tile x={left + cols * (w + 5) + 11} y={top} w={w} h={h} color="green" strong label={name} size={K < 6 ? 16 : 12} />}
      <T x={280} y={236} size={16} bold>{`${K} karo${e ? ` ${e > 0 ? '+' : '−'} 1 karo = ${K + e} karo` : ''}`}</T>
    </Stage>
    <Pills label="taban" value={b} onChange={(v) => set({ b: v, k: Math.min(k, MOST[v]) })} options={[2, 3, 5].map((v) => [v, `$${v}$`])} />
    <Tools><Stepper label="üsteki fazlalık $k$" value={k} min={1} max={MOST[b]} onChange={(v) => set({ k: v })} color="blue" /></Tools>
    <Pills label="sonra" value={e} onChange={(v) => set({ e: v })} options={[[-1, 'bir karo çıkar'], [0, 'dokunma'], [1, 'bir karo ekle']]} />
    <Live color={e ? 'green' : 'blue'}>{e ? `$${b}^{x+${k}} ${e > 0 ? '+' : '-'} ${b}^x = ${K} \\cdot ${b}^x ${e > 0 ? '+' : '-'} ${b}^x = ${K + e} \\cdot ${b}^x$.` : `$${b}^{x+${k}} = ${k > 1 ? `${b}^${k}` : b} \\cdot ${b}^x$: ${K} tane $${b}^x$ karosu.`}</Live>
  </>;
}

const FX = scaleOf(0, 1, 40, 372);
const FY = (v) => 240 - 112 * (v - 1);
/** 1 lira, yıllık %100; faiz yılda n kez işler. Tavan e. */
function Faiz({ s, set }) {
  const { n } = s; const N = TIMES[n]; const v = grow(N); const P = range(0, N).map((j) => [FX(j / N), FY((1 + 1 / N) ** j)]);
  return <>
    <Stage h={272} label={`Faiz yılda ${N} kez: yıl sonunda ${say(v, 4)} lira; tavan yaklaşık 2,718`}>
      {[1, 2].map((w) => <g key={w}><Line from={[FX(0), FY(w)]} to={[FX(1), FY(w)]} color="line" width={1.6} /><T x={30} y={FY(w)} dy=".35em" size={13} anchor="end" color="slate">{w}</T></g>)}
      <Line from={[FX(0), FY(Math.E)]} to={[FX(1) + 14, FY(Math.E)]} color="green" width={3} dashed /><T x={30} y={FY(Math.E)} dy=".35em" size={15} bold anchor="end" color="green">e</T>
      <path d={trace(range(0, 40).map((j) => [FX(j / 40), FY(Math.exp(j / 40))]))} fill="none" stroke={soft('green', 45)} strokeWidth="4" /><path d={trace(P)} fill="none" stroke={tone('navy')} strokeWidth="4" strokeLinejoin="round" />
      {N <= 12 && P.map((p, j) => <Point key={j} p={p} color="navy" r={N > 4 ? 4 : 6} />)}<Point p={P.at(-1)} color="navy" />
      <T x={FX(0)} y={266} size={12} anchor="start" color="slate">yıl başı</T><T x={FX(1)} y={266} size={12} anchor="end" color="slate">yıl sonu</T>
      <Value y={50} name="yıl sonunda" value={say(v, 4)} color="navy" /><Value y={156} name="tavana kalan" value={say(Math.E - v, 4)} color="green" />
    </Stage>
    <Range label="faiz yılda kaç kez işlesin?" value={n} min={0} max={5} onChange={(x) => set({ n: x })} format={(x) => `${TIMES[x]} kez`} color="navy" />
    <Live color="navy">{N === 1 ? 'Yılda bir kez %100: $1 \\cdot 2 = 2$ lira.' : `$\\left(1 + \\dfrac{1}{${N}}\\right)^{${N}} ${N === 2 ? '=' : '\\approx'} ${tex(v, 4)}$ lira. Faizin de faizi işliyor; yine de $e \\approx 2{,}718$’i geçmiyor.`}</Live>
  </>;
}

export default { adim: Adim, egri: Egri, esle: Esle, karo: Karo, faiz: Faiz };
