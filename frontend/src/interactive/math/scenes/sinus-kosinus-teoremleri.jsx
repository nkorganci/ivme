import { clamp } from '../../kit/num.js';
import { Act, Dot, Handle, Line, Live, Range, Stage, Stepper, Switch, T, Tile, Tools, polar, say, soft, tone, trace, wedge } from '../kit.jsx';
import { mark, rat, tex } from '../make.js';
import { closes, swing, third } from '../topics/sinus-kosinus-teoremleri.js';

const RAD = Math.PI / 180;
const cut = (v, d = 2) => Number(v.toFixed(d)) || 0;
const near = (v, d = 2) => `${Math.abs(v - cut(v, d)) < 1e-9 ? '=' : '\\approx'} ${tex(cut(v, d))}`;
const Name = ({ p, children, color = 'ink', size = 15 }) => <T x={p[0]} y={p[1]} dy=".35em" size={size} bold halo color={color}>{children}</T>;
/** Kenar etiketi: AB'nin P'den uzak yanında, telefonda da kenara değmeyecek kadar dışarıda; t, A'dan B'ye yolun neresinde durduğu. */
function Side({ A, B, P, color, t = 0.5, children: text }) {
  const [mx, my] = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; const len = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; const n = [-(B[1] - A[1]) / len, (B[0] - A[0]) / len]; const d = (Math.sign(n[0] * (mx - P[0]) + n[1] * (my - P[1])) || 1) * (text.length * 7 * Math.abs(n[0]) + 14 * Math.abs(n[1]) + 7);
  return <Name p={[mx + n[0] * d, my + n[1] * d]} color={color}>{text}</Name>;
}

/** Üstte a² + b², altta c²: aynı ölçekte iki çubuk. */
function Kareler({ a, b, c2, y }) {
  const sum = a * a + b * b; const K = 536 / Math.max((a + b) ** 2, c2); const at = (v) => 12 + v * K;
  const box = (x, v, name, color, top, mid = x + v / 2) => <><Tile x={at(x)} y={top} w={v * K} h={28} color={color} strong rx={6} /><T x={at(mid)} y={top + 14} size={13} bold color="surface" className="mid">{v * K > 92 ? `${name}² ${mark(v, 1)}` : v * K > 34 ? say(cut(v, 1)) : ''}</T></>;
  // c² yazısı kesikli çizginin üstüne gelmesin: çubuğun çizgiyle bölünen geniş parçasında durur.
  return <>{box(0, a * a, 'a', 'blue', y)}{box(a * a, b * b, 'b', 'red', y)}{box(0, c2, 'c', 'green', y + 36, c2 <= sum ? c2 / 2 : sum > c2 / 2 ? sum / 2 : (sum + c2) / 2)}<Line from={[at(sum), y - 6]} to={[at(sum), y + 70]} color="ink" width={2} dashed /></>;
}

/** İki çubuk, bir menteşe: karşı kenarın karesi Pisagor'dan ne kadar sapıyor? */
function Mentese({ s, set, go }) {
  const { a, b, g } = s; const U = 28; const C = [246, 182]; const B = [C[0] + a * U, C[1]]; const A = polar(b * U, g, C); const F = [A[0], C[1]]; const c2 = third(a, b, g); const G = Math.round(g); const [p, q] = [Math.round(a), Math.round(b)]; const fix = cut(-2 * p * q * Math.cos(G * RAD));
  return <>
    <Stage h={302} label={`Kenarlar ${p} ve ${q}, aradaki açı ${G} derece; karşı kenar ${say(cut(Math.sqrt(c2)))}`}>
      <path d={`${trace([C, B, A])}Z`} fill={soft('navy', 10)} /><path d={wedge(30, 0, g, C)} fill={soft('warn', 45)} />
      <Line from={A} to={F} color="slate" width={2} dashed /><Line from={C} to={F} color="slate" width={2} dashed />
      <Line from={A} to={B} color="green" width={8} /><Line from={C} to={B} color="blue" width={8} /><Line from={C} to={A} color="red" width={8} /><Dot x={C[0]} y={C[1]} r={7} color="ink" />
      <Name p={polar(50, g / 2, C)} color="warn" size={14}>{`${G}°`}</Name><Name p={[C[0] + (a * U) / 2, C[1] + 21]} color="blue">{`a = ${p}`}</Name><Side A={C} B={A} P={B} color="red">{`b = ${q}`}</Side><Side A={A} B={B} P={C} color="green" t={g > 140 ? 0.24 : 0.5}>{`c ${mark(Math.sqrt(c2), 1)}`}</Side>
      <Kareler a={a} b={b} c2={c2} y={226} />
    </Stage>
    <Range label="menteşe açısı $C$" value={G} min={10} max={170} step={5} onChange={(v) => set({ g: v })} format={(v) => `${v}°`} color="warn" />
    <Tools><Stepper label="$a$" value={p} min={2} max={6} onChange={(v) => go({ ...s, a: v }, 400)} color="blue" /><Stepper label="$b$" value={q} min={2} max={6} onChange={(v) => go({ ...s, b: v }, 400)} color="red" /></Tools>
    <Live color="green">{G === 90 ? `90°: düzeltme yok. $c^2 = ${p * p} + ${q * q} = ${p * p + q * q}$.` : `$c^2 = ${p * p} + ${q * q} - 2 \\cdot ${p} \\cdot ${q}\\cos ${G}^\\circ ${Math.abs(fix - Math.round(fix)) < 1e-9 ? '=' : '\\approx'} ${p * p + q * q} ${fix < 0 ? '-' : '+'} ${tex(Math.abs(fix))} = ${tex(cut(p * p + q * q + fix))}$.`}</Live>
  </>;
}

/** Pergelin üst yayı; sahnenin dışına düşen ucu çizilmez. */
const arc = (r, c) => Array.from({ length: 61 }, (_, i) => polar(r, i * 3, c)).filter(([x]) => x > 5 && x < 555);
/** Tabanın iki ucundan pergel yayları; kesişirse üçgen kapanır. */
function Pergel({ s, go }) {
  const { a, b, c } = s; const U = 34; const y = 212; const A = [280 - (c * U) / 2, y]; const B = [280 + (c * U) / 2, y]; const ok = closes(a, b, c); const x = (b * b + c * c - a * a) / (2 * c); const C = [A[0] + x * U, y - Math.sqrt(Math.max(0, b * b - x * x)) * U]; const [p, q, r] = [a, b, c].map(Math.round); const top = p * p + q * q - r * r; const ang = Math.round(Math.acos(clamp(top / (2 * p * q), -1, 1)) / RAD); const dir = (P) => Math.atan2(C[1] - P[1], P[0] - C[0]) / RAD;
  const kind = top > 0 ? 'dar' : top < 0 ? 'geniş' : 'dik'; const gap = c - a - b;
  return <>
    <Stage h={300} label={ok ? `Kenarlar ${p}, ${q} ve ${r}: ${kind} açılı üçgen` : `${p}, ${q} ve ${r} ile üçgen kurulamaz`}>
      <path d={trace(arc(b * U, A))} fill="none" stroke={soft('red', 50)} strokeWidth="2.4" strokeDasharray="6 6" /><path d={trace(arc(a * U, B))} fill="none" stroke={soft('blue', 50)} strokeWidth="2.4" strokeDasharray="6 6" />
      {ok ? <><path d={`${trace([A, B, C])}Z`} fill={soft('navy', 10)} /><path d={wedge(28, dir(A), dir(B), C)} fill={soft('warn', 50)} /><Line from={A} to={C} color="red" width={7} /><Line from={B} to={C} color="blue" width={7} /><Side A={A} B={C} P={B} color="red">{`b = ${q}`}</Side><Side A={B} B={C} P={A} color="blue">{`a = ${p}`}</Side><Name p={[C[0], C[1] + 42]} color="warn" size={14}>{`${ang}°`}</Name></>
        : <><Line from={[A[0], y - 13]} to={[A[0] + b * U, y - 13]} color="red" width={8} /><Line from={[B[0], y - 26]} to={[B[0] - a * U, y - 26]} color="blue" width={8} /><Name p={[280, 92]} color="bad" size={16}>{gap > 0.01 ? `arada ${say(cut(gap, 1))} boşluk` : gap > -0.01 ? 'çubuklar uç uca: ezik' : 'kısa çubuk yetişmiyor'}</Name></>}
      <Line from={A} to={B} color="green" width={8} />
      <Kareler a={a} b={b} c2={c * c} y={226} />
    </Stage>
    <Tools><Stepper label="taban $c$" value={r} min={1} max={12} onChange={(v) => go({ ...s, c: v }, 500)} color="green" /><Stepper label="$a$" value={p} min={2} max={6} onChange={(v) => go({ ...s, a: v }, 500)} color="blue" /><Stepper label="$b$" value={q} min={2} max={6} onChange={(v) => go({ ...s, b: v }, 500)} color="red" /></Tools>
    <Live color={closes(p, q, r) ? 'green' : 'bad'}>{closes(p, q, r) ? `$\\cos C = \\dfrac{${p * p} + ${q * q} - ${r * r}}{2 \\cdot ${p} \\cdot ${q}} = ${top < 0 ? '-' : ''}\\dfrac{${Math.abs(top)}}{${2 * p * q}}$: **${kind}** açı.` : r >= p + q ? `$${p} + ${q} = ${p + q}$, taban ${r}: üçgen kapanmaz.` : `$|${p} - ${q}| = ${Math.abs(p - q)}$, taban ${r}: kısa çubuk uzunun ucuna yetişmez.`}</Live>
  </>;
}

/** Aynı kirişi gören açı değişmez; köşe çapın ucuna gelince dik üçgen çıkar. Yarıçap 5. */
function Cevrel({ s, set, go }) {
  const { a, p } = s; const O = [166, 158]; const R = 118; const B = polar(R, -90 - a, O); const C = polar(R, -90 + a, O); const A = polar(R, p, O); const E = polar(R, 90 - a, O); const d = Math.atan2(A[1] - B[1], B[0] - A[0]) / RAD; const K = Math.round(a); const len = 10 * Math.sin(K * RAD); const dia = Math.abs(p - (90 - a)) < 0.6;
  const unit = (P) => { const l = Math.hypot(P[0] - C[0], P[1] - C[1]); return [(P[0] - C[0]) / l, (P[1] - C[1]) / l]; }; const [u, v] = [unit(A), unit(B)]; const sq = [[u[0] * 15, u[1] * 15], [(u[0] + v[0]) * 15, (u[1] + v[1]) * 15], [v[0] * 15, v[1] * 15]].map(([x, y]) => [C[0] + x, C[1] + y]); const from = (from0) => [O[0] + (from0[0] - O[0]) * 1.15, O[1] + (from0[1] - O[1]) * 1.15];
  return <>
    <Stage h={316} label={`Çemberde A açısı ${K} derece, BC kirişi ${say(cut(len))}, yarıçap 5`}>
      <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><path d={`${trace([A, B, C])}Z`} fill={soft('navy', 9)} /><Line from={B} to={E} color="slate" width={2} dashed /><Dot x={O[0]} y={O[1]} r={4} color="slate" /><Dot x={E[0]} y={E[1]} r={6} color="slate" hollow />
      <path d={wedge(32, d, d + a, A)} fill={soft('warn', 50)} />{dia && <path d={trace(sq)} fill="none" stroke={tone('ink')} strokeWidth="2.2" />}
      <Line from={A} to={B} color="navy" width={dia ? 6 : 3.6} /><Line from={A} to={C} color="navy" width={3.6} /><Line from={B} to={C} color="green" width={9} /><Dot x={A[0]} y={A[1]} r={9} color="warn" />
      <Name p={from(A)} color="warn">A</Name><Name p={from(B)}>B</Name><Name p={from(C)}>C</Name><Name p={polar(52, d + a / 2, A)} color="warn" size={14}>{`${K}°`}</Name>
      {[['|BC|', len, 'green'], ['sin A', len / 10, 'warn'], ['|BC| ÷ sin A', 10, 'navy']].map(([name, value, color], i) => <g key={name}><T x={450} y={34 + i * 94} size={14} bold color={color}>{name}</T><Tile x={362} y={46 + i * 94} w={176} h={48} color={color} strong rx={12} size={18} label={i === 2 ? '10 = çap' : say(cut(value))} /></g>)}
    </Stage>
    <Range label="$A$’nın yeri" value={Math.round(p)} min={K - 70} max={250 - K} step={5} onChange={(x) => set({ p: x })} format={() => (dia ? 'çapın ucu' : 'yay üstünde')} color="warn" />
    <Range label="$A$ açısı" value={K} min={20} max={80} step={5} onChange={(x) => set({ a: x, p: clamp(p, x - 70, 250 - x) })} format={(x) => `${x}°`} color="navy" />
    <Live color="navy">{dia ? `$[AB]$ çap, $C$ açısı 90°: $\\sin ${K}^\\circ = \\dfrac{|BC|}{10}$.` : `$\\dfrac{|BC|}{\\sin ${K}^\\circ} ${K === 30 ? '= \\dfrac{5}{0{,}5} =' : `\\approx \\dfrac{${tex(cut(len))}}{${tex(cut(len / 10))}} \\approx`} 10$: çap.`}</Live>
  </>;
}

/** Kenarlar 6 ve 4; yükseklik ve alan açıyla değişir. */
function Cadir({ s, set, go }) {
  const { g, iki } = s; const U = 36; const C = [166, 178]; const B = [C[0] + 6 * U, C[1]]; const A = polar(4 * U, g, C); const F = [A[0], C[1]]; const G = Math.round(g); const h = 4 * Math.sin(g * RAD); const full = iki ? 24 : 12; const S = (full / 4) * h; const Q = [A[0] + 6 * U, A[1]];
  return <>
    <Stage h={276} label={`Kenarları 6 ve 4, aradaki açı ${G} derece; ${iki ? 'paralelkenarın' : 'üçgenin'} alanı ${say(cut(S))}`}>
      {iki && <><path d={`${trace([A, B, Q])}Z`} fill={soft('blue', 16)} stroke={tone('blue')} strokeWidth="2" strokeDasharray="6 5" /></>}
      <path d={`${trace([C, B, A])}Z`} fill={soft('green', 28)} stroke={tone('green')} strokeWidth="2.4" strokeLinejoin="round" /><path d={wedge(28, 0, g, C)} fill={soft('warn', 50)} />
      {F[0] < C[0] && <Line from={C} to={F} color="slate" width={2} dashed />}<Line from={A} to={F} color="purple" width={4} dashed /><Line from={C} to={B} color="blue" width={8} /><Line from={C} to={A} color="red" width={8} /><Dot x={C[0]} y={C[1]} r={6} color="ink" />
      <Name p={polar(48, g / 2, C)} color="warn" size={14}>{`${G}°`}</Name><Name p={[C[0] + 3 * U, C[1] + 22]} color="blue">6</Name><Side A={C} B={A} P={B} color="red">4</Side><T x={A[0] + (g > 90 ? -10 : 10)} y={A[1] - 12} size={14} bold halo color="purple">{`h ${mark(4 * Math.sin(G * RAD))}`}</T>
      <Tile x={16} y={216} w={528} h={24} color="line" rx={8} /><Tile x={16} y={216} w={(528 * S) / full} h={24} color="green" strong rx={8} /><T x={280} y={260} size={15} bold className="mid">{`alan ${say(cut(full * Math.sin(G * RAD)))}, en çok ${full}`}</T>
    </Stage>
    <Range label="aradaki açı $C$" value={G} min={10} max={170} step={5} onChange={(v) => set({ g: v })} format={(v) => `${v}°`} color="warn" />
    <Tools><Switch label="eşini ekle: paralelkenar" checked={iki} onChange={(v) => set({ iki: v })} /></Tools>
    <Live color="green">{`Alan $= ${iki ? '' : '\\dfrac{1}{2} \\cdot '}6 \\cdot 4 \\cdot \\sin ${G}^\\circ ${near(full * Math.sin(G * RAD))}$.`}</Live>
  </>;
}

/** C'den sarkan kenar tabana 0, 1 ya da 2 yerde değer. A = 30°, b = 6. */
function Salincak({ s, set }) {
  const { a } = s; const U = 40; const A = [64, 226]; const C = polar(6 * U, 30, A); const L = swing(a); const P = L.map((v) => [A[0] + v * U, A[1]]); const foot = [C[0], A[1]]; const tilt = a > 3 ? Math.asin(Math.min(1, 3 / a)) / RAD : 90; const arcs = a <= 3.7 ? [[-155, -25]] : [[-180 + tilt - 13, -180 + tilt + 13], [-tilt - 13, -tilt + 13]]; const line = (lo, hi) => trace(Array.from({ length: 41 }, (_, i) => polar(a * U, lo + ((hi - lo) * i) / 40, C)).filter(([x, y]) => x > 6 && x < 554 && y < 262)); const v = cut(a, 1); const angle = Math.round(Math.asin(Math.min(1, 3 / v)) / RAD);
  return <>
    <Stage h={268} label={`Salınan kenar ${say(v)}: ${L.length} üçgen`}>
      {P.map((B, i) => <path key={i} d={`${trace([A, B, C])}Z`} fill={soft(i ? 'blue' : 'warn', P.length > 1 ? 26 : 16)} />)}
      {arcs.map(([lo, hi]) => <path key={lo} d={line(lo, hi)} fill="none" stroke={soft('green', 55)} strokeWidth="3" strokeDasharray="6 6" />)}
      <Line from={[12, A[1]]} to={[550, A[1]]} color="ink" width={3} /><path d={wedge(40, 0, 30, A)} fill={soft('warn', 50)} /><Line from={A} to={C} color="navy" width={7} /><Line from={C} to={foot} color="slate" width={2.4} dashed />
      {P.map((B, i) => <Line key={i} from={C} to={B} color="green" width={7} />)}{!P.length && <Line from={C} to={[C[0], C[1] + a * U]} color="green" width={7} />}
      <Dot x={A[0]} y={A[1]} r={7} color="ink" /><Dot x={C[0]} y={C[1]} r={7} color="ink" />{P.map((B, i) => <Dot key={i} x={B[0]} y={B[1]} r={8} color="green" />)}{!P.length && <Dot x={C[0]} y={C[1] + a * U} r={8} color="bad" hollow />}
      <Name p={[A[0] + 74, A[1] - 17]} color="warn" size={14}>30°</Name><Side A={A} B={C} P={foot} color="navy">b = 6</Side><Name p={[C[0] + 2, C[1] - 20]}>C</Name><Name p={[A[0], A[1] + 24]}>A</Name><Name p={[foot[0] + (P.length === 1 && a < 3.2 ? -18 : 16), A[1] - 44]} color="slate" size={14}>3</Name>
      {P.map((B, i) => <Name key={i} p={[B[0], B[1] + 24]} color="green">{P.length > 1 ? `B${'₁₂'[i]}` : 'B'}</Name>)}
    </Stage>
    <Range label="yeşil kenar $a$" value={v} min={1} max={7} step={0.5} onChange={(x) => set({ a: x })} color="green" />
    <Live color={L.length ? 'green' : 'bad'}>{v < 3 ? `$\\sin B = \\dfrac{3}{${tex(v)}} > 1$: olamaz, **üçgen yok**.` : v === 3 ? '$\\sin B = \\dfrac{3}{3} = 1$: $B = 90^\\circ$, **bir** dik üçgen.' : L.length === 2 ? `$\\sin B = \\dfrac{3}{${tex(v)}}$: $B$ yaklaşık ${angle}° ya da ${180 - angle}°. **İki** üçgen.` : `$\\sin B = \\dfrac{3}{${tex(v)}}$: $B$ yaklaşık ${angle}°. Öteki açı $A$’ya yer bırakmaz: **bir** üçgen.`}</Live>
  </>;
}

/** Aynı köşeden çıkan iki kol: alanların oranı kolların çarpımıdır, açı sadeleşir. */
function Ortak({ s, set, go }) {
  const { m, n, g } = s; const U = 40; const A = [36, 244]; const B = polar(6 * U, g, A); const C = [A[0] + 8 * U, A[1]]; const D = polar(m * U, g, A); const E = [A[0] + n * U, A[1]]; const [M, N, G] = [m, n, g].map(Math.round); const far = (x, y) => Math.hypot(x - A[0], y - A[1]) / U;
  return <>
    <Stage h={284} label={`Kolları 6 ve 8 olan üçgenin içinde, aynı köşeden kolları ${M} ve ${N} olan üçgen`}>
      <path d={`${trace([A, B, C])}Z`} fill={soft('navy', 10)} stroke={tone('slate')} strokeWidth="2" strokeLinejoin="round" /><path d={`${trace([A, D, E])}Z`} fill={soft('green', 45)} /><path d={wedge(32, 0, g, A)} fill={soft('warn', 60)} />
      <Line from={D} to={E} color="green" width={4} /><Line from={A} to={D} color="red" width={8} /><Line from={A} to={E} color="blue" width={8} />
      <Side A={A} B={D} P={E} color="red">{String(M)}</Side><Name p={[(A[0] + E[0]) / 2, A[1] + 25]} color="blue">{N}</Name>
      <Handle x={D[0]} y={D[1]} color="red" onMove={([x, y]) => set({ m: clamp(Math.round(far(x, y)), 1, 6) })} onStep={(d) => set({ m: clamp(M + d, 1, 6) })} label="kırmızı koldaki nokta" now={M} min={1} max={6} />
      <Handle x={E[0]} y={E[1]} color="blue" onMove={([x]) => set({ n: clamp(Math.round((x - A[0]) / U), 1, 8) })} onStep={(d) => set({ n: clamp(N + d, 1, 8) })} label="mavi koldaki nokta" now={N} min={1} max={8} />
      {[['büyüğün kolları', '6 · 8 = 48', 'navy'], ['küçüğün kolları', `${M} · ${N} = ${M * N}`, 'green']].map(([name, value, color], i) => <g key={name}><T x={468} y={30 + i * 92} size={13} bold color={color}>{name}</T><Tile x={386} y={42 + i * 92} w={164} h={46} color={color} strong rx={12} size={16} label={value} /></g>)}
    </Stage>
    <Range label="ortak açı" value={G} min={25} max={85} step={5} onChange={(v) => set({ g: v })} format={(v) => `${v}°`} color="warn" />
    <Tools><Stepper label="kırmızı kol" value={M} min={1} max={6} onChange={(v) => go({ ...s, m: v }, 400)} color="red" /><Stepper label="mavi kol" value={N} min={1} max={8} onChange={(v) => go({ ...s, n: v }, 400)} color="blue" /></Tools>
    <Live color="green">{`Küçük bölü büyük: $\\dfrac{\\frac{1}{2} \\cdot ${M} \\cdot ${N} \\cdot \\sin ${G}^\\circ}{\\frac{1}{2} \\cdot 6 \\cdot 8 \\cdot \\sin ${G}^\\circ} = ${tex(rat(M * N, 48))}$. Açı üstte de altta da aynı, **sadeleşir**.`}</Live>
  </>;
}

/** Yamuğun yan kenarı paralel kayar; geriye tabanı fark kadar olan üçgen kalır. */
function Kaydir({ s, set, go }) {
  const { u } = s; const U = 44; const P = (x, y) => [38 + x * U, 222 - y * U]; const [dx, h] = [19 / 7, Math.sqrt(25 - (19 / 7) ** 2)]; const on = u > 0.98; const foot = P(4 * u, 0); const top = P(dx + 4 * u, h); const [B, C] = [P(11, 0), P(dx + 4, h)];
  return <>
    <Stage h={262} label={on ? 'Kenarları 5, 6 ve 7 olan üçgen kaldı' : 'Tabanları 11 ve 4, yan kenarları 5 ve 6 olan yamuk'}>
      <path d={`${trace([P(0, 0), B, C, P(dx, h)])}Z`} fill={soft('slate', 12)} /><path d={`${trace([foot, B, C, top])}Z`} fill={soft('green', 34)} />
      <Line from={P(0, 0)} to={P(dx, h)} color="red" width={3} dashed /><Line from={P(0, 0)} to={B} color="blue" width={8} /><Line from={P(dx, h)} to={C} color="purple" width={8} /><Line from={B} to={C} color="navy" width={8} />
      <path d={wedge(36, 0, Math.atan2(h, dx) / RAD, foot)} fill={soft('warn', 70)} /><Line from={foot} to={top} color="red" width={8} />
      <Name p={[(P(dx, h)[0] + C[0]) / 2, P(0, h)[1] - 18]} color="purple">4</Name><Name p={[(B[0] + C[0]) / 2 + 20, (B[1] + C[1]) / 2 - 4]} color="navy">6</Name><Name p={[(foot[0] + top[0]) / 2 - 16, (foot[1] + top[1]) / 2 - 8]} color="red">5</Name>
      {on ? <><Name p={[(P(0, 0)[0] + foot[0]) / 2, 247]} color="slate">4</Name><Name p={[(foot[0] + B[0]) / 2, 247]} color="blue">11 − 4 = 7</Name></> : <Name p={[(P(0, 0)[0] + B[0]) / 2, 247]} color="blue">11</Name>}
    </Stage>
    <Range label="yan kenarı kaydır" value={Number(u.toFixed(2))} min={0} max={1} step={0.05} onChange={(v) => set({ u: v })} format={(v) => (v >= 0.98 ? 'öteki kenarda' : say(Number((4 * v).toFixed(1))))} color="red" />
    <Tools><Act onClick={() => go({ ...s, u: on ? 0 : 1 }, 1300)}>{on ? 'Geri al' : 'Sonuna kadar kaydır'}</Act></Tools>
    <Live color={on ? 'green' : 'red'}>{on ? 'Üç kenar belli: 5, 6, 7. Alt köşede $\\cos = \\dfrac{25 + 49 - 36}{2 \\cdot 5 \\cdot 7} = \\dfrac{19}{35}$; açı hiç değişmedi.' : 'Paralel kaydırınca kırmızı kenarın boyu da açısı da değişmez.'}</Live>
  </>;
}

export default { mentese: Mentese, pergel: Pergel, cevrel: Cevrel, cadir: Cadir, salincak: Salincak, ortak: Ortak, kaydir: Kaydir };
