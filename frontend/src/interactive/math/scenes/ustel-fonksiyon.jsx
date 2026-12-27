import { Arrow, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace } from '../kit.jsx';
import { about, ek, poly, range, rat, signed, tex } from '../make.js';
import { BASES, LAP, MOST, RACE, SHIFT, TIMES, grow, part, pow, power } from '../topics/ustel-fonksiyon.js';

const Point = ({ p, color = 'green', r = 9, hollow = false }) => <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? tone('surface') : tone(color)} stroke={tone(color)} strokeWidth="3" />;
/** Sağ sütunda ad ve değer. */
export const Value = ({ y, name, value, color, x = 478, w = 140, size = 18 }) => <><T x={x} y={y} size={14} bold color={color}>{name}</T><Tile x={x - w / 2} y={y + 12} w={w} h={48} color={color} strong rx={12} size={size} label={value} /></>;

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
    <Live color="purple">{n === 1 ? `Bir saatte **${b} kat**. Saati parçalara böl: bir parçanın katı kaç?` : `${60 / n} dakikanın katı $k$: $k^{${n}} = ${b}$, $k ${exact ? '=' : '\\approx'} ${tex(k, 2)}$. Eşit eklenseydi ilk parçanın sonunda ${about(1 + (b - 1) / n)} olurdu.`}</Live>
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

const KX = scaleOf(-4, 5, 30, 396);
const KY = (v) => 148 - 22 * v;
/** y = a^(x−h) + k: yatay asimptot k; üssün 0 olduğu nokta (h, k+1), bir adım sonrası (h+1, k+a). */
function Kay({ s, set }) {
  const { t, h, k } = s; const a = SHIFT[t]; const A = a.n / a.d; const [H, K] = [Math.round(h), Math.round(k)]; const next = rat(K * a.d + a.n, a.d);
  const curve = trace(range(0, 180).map((j) => -4 + j / 20).map((x) => [x, A ** (x - h) + k]).filter(([, y]) => y <= 6.1).map(([x, y]) => [KX(x), KY(y)]));
  return <>
    <Stage h={272} label={`Taban ${say(a)}; asimptot y = ${say(K)}; x = ${say(H)} iken değer ${say(K + 1)}, bir adım sonra ${say(next)}`}>
      {range(-3, 4).map((u) => <g key={u}><Line from={[KX(u), 14]} to={[KX(u), 240]} color="line" width={1} /><T x={KX(u)} y={264} size={12} color="slate">{say(u)}</T></g>)}
      {range(-4, 6, 2).map((w) => <g key={w}><Line from={[KX(-4), KY(w)]} to={[KX(5), KY(w)]} color="line" width={1} /><T x={22} y={KY(w)} dy=".35em" size={12} anchor="end" color="slate">{say(w)}</T></g>)}
      <Line from={[KX(-4), KY(0)]} to={[KX(5), KY(0)]} color="slate" width={2} /><Line from={[KX(0), 12]} to={[KX(0), 240]} color="slate" width={2} />
      <Line from={[KX(-4), KY(k)]} to={[KX(5), KY(k)]} color="purple" width={3} dashed /><path d={curve} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <Point p={[KX(h), KY(k + 1)]} color="warn" /><Point p={[KX(h + 1), KY(k + A)]} color="green" />
      <Value y={26} name="asimptot" value={`y = ${say(K)}`} color="purple" /><Value y={114} name={`üs 0: x = ${say(H)}`} value={say(K + 1)} color="warn" /><Value y={202} name="bir adım sonra" value={say(next)} color="green" />
    </Stage>
    <Pills label="taban $a$" value={t} onChange={(v) => set({ t: v })} options={SHIFT.map((v, i) => [i, `$${tex(v)}$`])} />
    <Range label="sağa–sola $h$" value={H} min={-2} max={3} onChange={(v) => set({ h: v })} color="warn" /><Range label="yukarı–aşağı $k$" value={K} min={-3} max={3} onChange={(v) => set({ k: v })} color="purple" />
    <Live color="blue">{`$f(x) = ${pow(tex(a), H ? `x ${signed(-H)}` : 'x')}${K ? ` ${signed(K)}` : ''}$. Asimptot $y = ${K}$. $x = ${H}$ olunca üs 0: değer ${K ? `$1 ${signed(K)} = ${K + 1}$` : '1'}; bir adım sonra ${K ? `$${tex(a)} ${signed(K)} = ${tex(next)}$` : `$${tex(a)}$`}.`}</Live>
  </>;
}

const RX = scaleOf(-2.4, 2.4, 22, 392);
const RY = (v) => 250 - 43 * v;
/** Üç üstel eğri ve x = 1 doğrusu: doğrunun eğriyi kestiği yükseklik tabanın kendisi. */
function Sira({ s, set }) {
  const { d } = s; const L = [['a', 'blue', 'mavi'], ['b', 'red', 'kırmızı'], ['c', 'green', 'yeşil']]; const num = (id) => RACE[s[id]].n / RACE[s[id]].d; const order = L.map(([id]) => id).sort((p, q) => num(p) - num(q));
  return <>
    <Stage h={280} label={d ? `x = 1 doğrusu eğrileri a = ${say(RACE[s.a])}, b = ${say(RACE[s.b])}, c = ${say(RACE[s.c])} yüksekliğinde kesiyor` : 'Üç üstel eğri; hepsi (0, 1) noktasından geçiyor'}>
      {range(-2, 2).map((u) => <g key={u}><Line from={[RX(u), 30]} to={[RX(u), RY(0)]} color="line" width={1.2} /><T x={RX(u)} y={272} size={12} color="slate">{say(u)}</T></g>)}
      <Line from={[10, RY(0)]} to={[404, RY(0)]} color="slate" width={2} /><Line from={[RX(0), 30]} to={[RX(0), RY(0)]} color="slate" width={2} />
      {L.map(([id, color], i) => { const A = num(id); const side = A > 1 ? 1 : -1; const x = side * Math.min(2.4, Math.abs(Math.log(5.1) / Math.log(A))); const same = L.slice(0, i).filter(([o]) => num(o) === A).length; return <g key={id}><path d={trace(range(0, 192).map((j) => -2.4 + j / 40).map((u) => [u, A ** u]).filter(([, w]) => w <= 5.1).map(([u, w]) => [RX(u), RY(w)]))} fill="none" stroke={tone(color)} strokeWidth="4.5" strokeLinecap="round" /><T x={RX(x) - side * 18 * same} y={RY(A ** x) - 16} dy=".35em" size={16} bold halo color={color}>{id}</T></g>; })}
      <Point p={[RX(0), RY(1)]} color="warn" r={6} />{d && <><Line from={[RX(1), 30]} to={[RX(1), RY(0)]} color="ink" width={2.6} dashed />{L.map(([id, color]) => <Point key={id} p={[RX(1), RY(num(id))]} color={color} r={8} />)}</>}
      {L.map(([id, color, name], i) => <Value key={id} y={26 + 84 * i} name={`${name}: ${id}ˣ`} value={d ? `${id} = ${say(RACE[s[id]])}` : `${id} = ?`} color={color} />)}
    </Stage>
    <Tools><Switch label="$x = 1$ doğrusunu çiz" checked={d} onChange={(v) => set({ d: v })} /></Tools>
    {L.map(([id, color, name]) => <Range key={id} label={`${name} taban $${id}$`} value={s[id]} min={0} max={RACE.length - 1} onChange={(v) => set({ [id]: v })} format={(v) => `$${tex(RACE[v])}$`} color={color} />)}
    <Live color={d ? 'green' : 'warn'}>{d ? `$x = 1$’de yükseklik $a^1 = a$: tabanın kendisi. Sıralama: $${order.map((id, i) => `${i ? (num(id) === num(order[i - 1]) ? ' = ' : ' < ') : ''}${id}`).join('')}$.` : 'Üçü de (0, 1)’den geçiyor; oradan sıralama okunmaz. Hangi düşey çizgiye bakmalı?'}</Live>
  </>;
}

const CX = scaleOf(-2.6, 3.4, 30, 392);
const CY = (v) => 210 - 19 * v;
/** t² − (p+q)t + pq = 0 denkleminin kökleri yatay çizgi; y = b^x eğrisine değen kök x verir, değmeyen vermez. */
function Kesit({ s, set }) {
  const { b, p, q } = s; const [P, Q] = [Math.round(p), Math.round(q)]; const at = (t) => Math.log(t) / Math.log(b); const L = P === Q ? [[p, P, 'blue', 't']] : [[p, P, 'blue', 't₁'], [q, Q, 'purple', 't₂']]; const neat = (t) => Number.isInteger(Number(at(t).toFixed(9)));
  const word = ([, t]) => (t <= 0 ? `$t = ${t}$: $${b}^x$ buraya inmez, kök yok` : neat(t) ? `$t = ${t}$: $x = ${Math.round(at(t))}$` : `$t = ${t}$: $x = \\log_${b} ${t} \\approx ${tex(at(t), 2)}$`);
  return <>
    <Stage h={300} label={`y = ${b} üzeri x eğrisi; ${L.map(([, t]) => (t > 0 ? `t = ${t} çizgisi eğriyi x = ${say(at(t), 2)} yerinde kesiyor` : `t = ${say(t)} çizgisi eğriye değmiyor`)).join('; ')}`}>
      <rect x={CX(-2.6)} y={CY(9.7)} width={CX(3.4) - CX(-2.6)} height={CY(0) - CY(9.7)} rx={8} fill={soft('green', 12)} />
      {range(-2, 3).map((u) => <g key={u}><Line from={[CX(u), CY(0) - 5]} to={[CX(u), CY(0) + 5]} color="slate" width={1.6} /><T x={CX(u)} y={CY(0) + 24} size={12} halo color="slate">{say(u)}</T></g>)}
      <Line from={[14, CY(0)]} to={[404, CY(0)]} color="slate" width={2} /><Line from={[CX(0), 18]} to={[CX(0), 292]} color="slate" width={1.6} />
      <path d={trace(range(0, 120).map((j) => -2.6 + j / 20).map((u) => [u, b ** u]).filter(([, w]) => w <= 9.7).map(([u, w]) => [CX(u), CY(w)]))} fill="none" stroke={tone('navy')} strokeWidth="5" strokeLinecap="round" />
      {L.map(([t, T0, color]) => <g key={color}><Line from={[CX(-2.6), CY(t)]} to={[CX(3.4), CY(t)]} color={T0 > 0 ? color : 'bad'} width={3} dashed />{t > 0.05 && at(t) > -2.6 && <><Line from={[CX(at(t)), CY(t)]} to={[CX(at(t)), CY(0)]} color={color} width={2.4} /><Point p={[CX(at(t)), CY(t)]} color={color} /></>}</g>)}
      {L.map(([, t, color, name], i) => <Value key={color} y={60 + 112 * i} name={`${name} = ${say(t)}`} value={t > 0 ? `x ${neat(t) ? '=' : '≈'} ${say(at(t), 2)}` : 'x yok'} color={t > 0 ? color : 'bad'} />)}
    </Stage>
    <Pills label="taban" value={b} onChange={(v) => set({ b: v })} options={[2, 3].map((v) => [v, `$${v}$`])} />
    <Range label="birinci kök $t_1$" value={P} min={-4} max={9} onChange={(v) => set({ p: v })} color="blue" /><Range label="ikinci kök $t_2$" value={Q} min={-4} max={9} onChange={(v) => set({ q: v })} color="purple" />
    <Live color={L.some(([, t]) => t > 0) ? 'green' : 'bad'}>{`$${poly([P * Q, -(P + Q), 1], 't')} = 0$, $t = ${b}^x$. ${L.map(word).join('; ')}.`}</Live>
  </>;
}

/** Süre ÷ bir turun süresi = tur sayısı; her turda aynı kat. Hedef çizgisi eğriyi kaçıncı turda kesiyor? */
export function Tur({ s, set, log = false }) {
  const { k, T: long, n, h } = s; const a = LAP[k]; const A = a.n / a.d; const most = A === 3 ? 3 : 5; const [N, up] = [Math.round(n), A > 1]; const X = scaleOf(0, most, 44, 380); const top = up ? A ** most : 1; const Y = (v) => 226 - (196 * v) / top; const goal = h ? (up ? h : 1 / h) : 0; const hit = h ? Math.log(h) / Math.log(up ? A : 1 / A) : 0; const goalTex = up ? String(h) : `\\dfrac{1}{${h}}`; const near = Math.abs(hit - Math.round(hit)) < 1e-9; const V = power(a, N);
  return <>
    <Stage h={270} label={`Bir tur ${long} saat, her turda ${say(a)} kat; ${N} tur sonra ${say(V)} kat${h ? `; hedef ${up ? h : `1/${h}`} kat, ${say(hit, 2)}. turda` : ''}`}>
      {range(0, most).map((j) => <g key={j}><Line from={[X(j), 26]} to={[X(j), 226]} color="line" width={1.4} /><T x={X(j)} y={248} size={13} bold={j === N} color={j === N ? 'purple' : 'slate'}>{j * long}</T></g>)}
      <Line from={[30, 226]} to={[398, 226]} color="slate" width={2} /><T x={X(most)} y={267} size={12} color="slate">saat</T>
      <path d={trace(range(0, 100).map((j) => (most * j) / 100).map((u) => [X(u), Y(A ** u)]))} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />
      {range(0, most).map((j) => <Point key={j} p={[X(j), Y(A ** j)]} color="blue" r={5} />)}
      {h > 0 && <><Line from={[34, Y(goal)]} to={[396, Y(goal)]} color="green" width={3} dashed /><Line from={[X(hit), Y(goal)]} to={[X(hit), 226]} color="green" width={2.4} dashed /><Point p={[X(hit), Y(goal)]} color="green" r={8} /></>}
      <Line from={[X(n), Y(A ** n)]} to={[X(n), 226]} color="purple" width={3} /><Point p={[X(n), Y(A ** n)]} color="purple" />
      <Value y={26} name={`${N * long} saat`} value={`${N} tur`} color="purple" /><Value y={114} name="kaç kat oldu?" value={say(V)} color="navy" />{h > 0 && <Value y={202} name={`hedef ${up ? h : `1/${h}`} kat`} value={log || near ? `${near ? '' : '≈ '}${say(hit, 2)} tur` : `${Math.floor(hit)} ile ${Math.ceil(hit)} arası`} color="green" />}
    </Stage>
    <Pills label="her turda" value={k} onChange={(v) => set({ k: v, n: Math.min(N, v === 2 ? 3 : 5) })} options={LAP.map((v, i) => [i, i ? `${v.n} katına çıkar` : 'yarıya iner'])} />
    <Range label="geçen tur" value={N} min={0} max={most} onChange={(v) => set({ n: v })} color="purple" />
    <Tools><Stepper label="bir tur kaç saat?" value={long} min={1} max={10} onChange={(v) => set({ T: v })} color="blue" /></Tools>
    <Pills label="hedef" value={h} onChange={(v) => set({ h: v })} options={[[0, 'yok'], ...[3, 5, 10, 20].map((v) => [v, up ? `${v} kat` : `$\\dfrac{1}{${v}}$`])]} />
    <Live color={h ? 'green' : 'purple'}>{h ? (log ? `$${pow(tex(a), 'n')} = ${goalTex}$, $n = \\log_${up ? A : 2} ${h}${near ? ` = ${Math.round(hit)}` : ` \\approx ${tex(hit, 2)}`}$ tur. Süre: $${near ? Math.round(hit) : tex(hit, 2)} \\cdot ${long}${near ? ` = ${Math.round(hit) * long}` : ` \\approx ${tex(Number(hit.toFixed(2)) * long, 1)}`}$ saat.` : `Hedef $${goalTex}$ kat: ${near ? `tam ${Math.round(hit)}. turda, ${Math.round(hit) * long}. saatte.` : `${Math.floor(hit)}. tur ile ${Math.ceil(hit)}. tur arasında, yani ${Math.floor(hit) * long} ile ${Math.ceil(hit) * long} saat arasında.`}`) : `$${N * long} \\div ${long} = ${N}$ tur. Kat: $${pow(tex(a), N)} = ${tex(V)}$.`}</Live>
  </>;
}

export default { adim: Adim, egri: Egri, esle: Esle, karo: Karo, faiz: Faiz, kay: Kay, sira: Sira, kesit: Kesit, tur: Tur };
