import { Act, Dot, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, polar, say, scaleOf, soft, tone, trace, wedge } from '../kit.jsx';
import { eq, equals, mark, rat, tex } from '../make.js';
import { HALF, SLOPE, STICK, mix } from '../topics/toplam-fark-iki-kat.js';

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const cut = (v) => Number(v.toFixed(2)) || 0;
const Name = ({ p, children, color = 'ink', size = 15 }) => <T x={p[0]} y={p[1]} dy=".35em" size={size} bold halo color={color}>{children}</T>;
/** Sağ sütunda ad ve değer. */
const Value = ({ y, name, value, color, x = 452, w = 188, faint = false }) => <g opacity={faint ? 0.18 : 1}><T x={x} y={y} size={14} bold color={color}>{name}</T><Tile x={x - w / 2} y={y + 12} w={w} h={46} color={color} strong rx={12} size={18} label={value} /></g>;
/** Dik açı işareti: P köşesinde, u ve v yönlerine doğru. */
const Corner = ({ p, u, v, m = 12 }) => { const unit = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[0] - p[0]) / l) * m, ((q[1] - p[1]) / l) * m]; }; const [a, b] = [unit(u), unit(v)]; return <path d={trace([[p[0] + a[0], p[1] + a[1]], [p[0] + a[0] + b[0], p[1] + a[1] + b[1]], [p[0] + b[0], p[1] + b[1]]])} fill="none" stroke={tone('slate')} strokeWidth="1.8" />; };

/** 1 birimlik kolun ucunun yüksekliği: kırmızı sin a·cos b, mor cos a·sin b. */
function Yigin({ s, set }) {
  const { a, b, adim } = s; const [A, B] = [Math.round(a), Math.round(b)]; const U = 232; const O = [44, 268]; const P = polar(U, a + b, O); const M = polar(U * cos(b), a, O); const X = M[0]; const G = O[1];
  const total = cut(sin(A + B)); const red = cut(sin(A) * cos(B)); const purple = cut(total - red); const plain = cut(sin(A) + sin(B));
  return <>
    <Stage h={296} label={`${A} ve ${B} derece üst üste: yükseklik ${say(total)}`}>
      <Line from={[24, G]} to={[300, G]} color="slate" width={2} />
      {adim > 1 && <><path d={`${trace([O, [X, G], M])}Z`} fill={soft('red', 12)} /><path d={`${trace([O, M, P])}Z`} fill={soft('purple', 14)} /><Line from={O} to={M} color="ink" width={2.4} /><Line from={M} to={P} color="purple" width={adim === 2 ? 5 : 2.4} /><Corner p={M} u={O} v={P} /></>}
      {adim > 2 && <><Line from={[X, G]} to={M} color="red" width={9} /><Corner p={[X, G]} u={O} v={M} /></>}
      {adim > 3 && <><Line from={P} to={[X, P[1]]} color="slate" width={1.8} dashed />{b > 0.5 && <Line from={M} to={[X, P[1]]} color="purple" width={9} />}</>}
      <Line from={P} to={[P[0], G]} color="navy" width={2} dashed /><path d={wedge(44, 0, a, O)} fill={soft('warn', 55)} />{b > 0.5 && <path d={wedge(58, a, a + b, O)} fill={soft('purple', 45)} />}
      <Line from={O} to={P} color="navy" width={7} /><Dot x={P[0]} y={P[1]} r={8} color="navy" />
      <Name p={polar(68, a / 2, O)} color="warn">a</Name>{B > 9 && <Name p={polar(82, a + b / 2, O)} color="purple">b</Name>}<Name p={polar(U * 0.62, a + b + 7, O)} color="navy">1</Name>
      {adim === 2 && <><Name p={polar(U * cos(b) * 0.72, a - 7, O)} size={14}>cos b</Name><Name p={[(M[0] + P[0]) / 2 + 26, (M[1] + P[1]) / 2 - 12]} color="purple" size={14}>sin b</Name></>}
      <Value y={24} name="sin a · cos b" value={say(red)} color="red" faint={adim < 3} /><Value y={116} name="cos a · sin b" value={say(purple)} color="purple" faint={adim < 4} /><Value y={208} name="sin(a + b)" value={say(total)} color="navy" />
    </Stage>
    <Range label="alttaki açı $a$" value={A} min={10} max={80} step={5} onChange={(v) => set({ a: v, b: Math.min(B, 90 - v) })} format={(v) => `${v}°`} color="warn" />
    <Range label="üstteki açı $b$" value={B} min={0} max={80} step={5} onChange={(v) => set({ b: v, a: Math.min(A, 90 - v) })} format={(v) => `${v}°`} color="purple" />
    <Live color="navy">{`$\\sin ${A + B}^\\circ ${eq([sin(A) * cos(B), cos(A) * sin(B)])} ${tex(red)} + ${tex(purple)} = ${tex(total)}$. Sinüsleri toplasaydın $\\sin ${A}^\\circ + \\sin ${B}^\\circ ${equals(sin(A) + sin(B))}$${plain > 1 ? ': 1’i geçti, olamaz.' : B ? ': aynı değil.' : '. Burada tuttu, çünkü $b = 0$.'}`}</Live>
  </>;
}

const VX = scaleOf(-1, 1, 330, 540);
/** İki nokta birlikte döner; x çarpımı + y çarpımı yalnız ara açıya bağlıdır. */
function Cift({ s, set }) {
  const { d, t } = s; const [D, N] = [Math.round(d), Math.round(t)]; const C = [150, 150]; const R = 112; const A = polar(R, t + d, C); const B = polar(R, t, C); const [u, v] = [cos(t + d) * cos(t), sin(t + d) * sin(t)]; const total = cut(cos(D)); const p = cut(cos(N + D) * cos(N)); const q = cut(total - p);
  const bar = (from, to, y, color) => <rect x={VX(Math.min(from, to))} y={y} width={Math.max(0.5, Math.abs(VX(to) - VX(from)))} height="26" rx="4" fill={tone(color)} />;
  return <>
    <Stage h={300} label={`Açıları ${N + D} ve ${N} derece olan iki nokta; toplam ${say(total)}`}>
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><Line from={[24, C[1]]} to={[276, C[1]]} color="slate" width={1.6} /><Line from={[C[0], 24]} to={[C[0], 276]} color="slate" width={1.6} />
      <path d={wedge(34, t, t + d, C)} fill={soft('green', 45)} /><Line from={A} to={B} color="green" width={2.4} dashed />
      {[A, B].map((P, i) => <g key={i}><Line from={P} to={[C[0], P[1]]} color="blue" width={5} /><Line from={P} to={[P[0], C[1]]} color="red" width={5} /><Line from={C} to={P} color="navy" width={2.4} /></g>)}
      {[[A, 'A', t + d], [B, 'B', t]].map(([P, name, at]) => <g key={name}><circle cx={P[0]} cy={P[1]} r="9" fill={tone('navy')} /><Name p={polar(R + 24, at, C)} color="navy">{name}</Name></g>)}
      <Line from={[VX(0), 34]} to={[VX(0), 244]} color="slate" width={1.6} /><Line from={[VX(cos(d)), 40]} to={[VX(cos(d)), 244]} color="green" width={2.4} dashed />
      {bar(0, u, 44, 'blue')}{bar(u, u + v, 124, 'red')}{bar(0, cos(d), 204, 'green')}
      {[['x’lerin çarpımı', 'blue', 32], ['y’lerin çarpımı', 'red', 112], ['toplam', 'green', 192]].map(([name, color, y]) => <T key={name} x={435} y={y} size={14} bold halo color={color}>{name}</T>)}
      {[-1, 0, 1].map((x) => <T key={x} x={VX(x)} y={266} size={12} color="slate">{say(x)}</T>)}
    </Stage>
    <Range label="birlikte döndür: B’nin açısı $b$" value={N} min={-90} max={180} step={15} onChange={(x) => set({ t: x })} format={(x) => `${say(x)}°`} color="navy" />
    <Range label="aradaki açı $a - b$" value={D} min={15} max={150} step={15} onChange={(x) => set({ d: x })} format={(x) => `${x}°`} color="green" />
    <Live color="green">{`$a = ${N + D}^\\circ$, $b = ${N}^\\circ$: $\\cos a\\cos b + \\sin a\\sin b ${eq([cos(N + D) * cos(N), sin(N + D) * sin(N)])} ${tex(p)} ${q < 0 ? '-' : '+'} ${tex(Math.abs(q))} = ${tex(total)}$. Bu, $\\cos ${D}^\\circ$.`}</Live>
  </>;
}

/** İki eğim: toplamda üst üste, farkta aynı köşeden. */
function Rampa({ s, set }) {
  const { i, j, fark } = s; const [m, n] = [SLOPE[i], SLOPE[j]]; const [top, low] = mix(s); const [a, b] = [m, n].map((v) => Math.atan(v.n / v.d) / RAD); const O = [186, 268]; const L = 196; const angle = fark ? Math.abs(a - b) : a + b; const none = low.n === 0; const out = none ? null : rat(top.n * low.d, top.d * low.n); const res = none ? 'yok' : say(out);
  const [from, to] = fark ? [Math.min(a, b), Math.max(a, b)] : [0, a + b];
  return <>
    <Stage h={296} label={`Eğimler ${say(m)} ve ${say(n)}; ${fark ? 'aradaki açı' : 'toplam açı'} ${say(cut(angle))} derece, tanjantı ${res}`}>
      <Line from={[8, O[1]]} to={[366, O[1]]} color="slate" width={2} />
      {!fark && <path d={wedge(52, 0, a, O)} fill={soft('blue', 40)} />}{!fark && <path d={wedge(72, a, a + b, O)} fill={soft('red', 34)} />}<path d={wedge(fark ? 74 : 32, from, to, O)} fill={soft('green', 60)} />
      <Line from={O} to={polar(L, a, O)} color="blue" width={6} /><Line from={O} to={polar(L, fark ? b : a + b, O)} color={fark ? 'red' : 'green'} width={fark ? 6 : 8} /><Dot x={O[0]} y={O[1]} r={6} color="ink" />
      <Name p={[186, 24]} color="green" size={16}>{`${fark ? 'ara açı' : 'toplam açı'}: ${none ? '90' : Number.isInteger(cut(angle)) ? cut(angle) : `≈ ${say(Number(angle.toFixed(1)))}`}°`}</Name>
      <Value x={466} w={160} y={24} name={fark ? 'pay: m − n' : 'pay: m + n'} value={say(top)} color="navy" /><Value x={466} w={160} y={116} name={fark ? 'payda: 1 + mn' : 'payda: 1 − mn'} value={say(low)} color={none ? 'bad' : 'navy'} /><Value x={466} w={160} y={208} name="tanjant" value={res} color={none ? 'bad' : 'green'} />
    </Stage>
    <Range label="mavi eğim $m$" value={i} min={0} max={6} onChange={(x) => set({ i: x })} format={(x) => `$${tex(SLOPE[x])}$`} color="blue" />
    <Range label="kırmızı eğim $n$" value={j} min={0} max={6} onChange={(x) => set({ j: x })} format={(x) => `$${tex(SLOPE[x])}$`} color="red" />
    <Tools><Switch label="aynı köşeden çıkan iki doğru (fark)" checked={fark} onChange={(x) => set({ fark: x })} /></Tools>
    <Live color={none ? 'bad' : 'green'}>{none ? `$1 - ${tex(m)} \\cdot ${tex(n)} = 0$: yol dimdik, tanjant tanımsız.` : fark && i === j ? 'Eğimler eşit: doğrular çakışık, ara açı 0°.' : `Pay bölü payda: $${tex(top)} \\div ${low.n < 0 ? `\\left(${tex(low)}\\right)` : tex(low)} = ${tex(out)}$. Eğimleri düz ${fark ? 'çıkarsaydın' : 'toplasaydın'} $${tex(top)}$ bulurdun.`}</Live>
  </>;
}

/** Kolları 1, tepe açısı 2a: taban 2 sin a, yükseklik cos a. */
function Ikizkenar({ s, set }) {
  const { a } = s; const A = Math.round(a); const K = 146; const P = [176, 40]; const y = P[1] + K * cos(a); const [L, R] = [[P[0] - K * sin(a), y], [P[0] + K * sin(a), y]]; const half = cut(sin(A) * cos(A)); const double = cut(sin(2 * A));
  return <>
    <Stage h={284} label={`Tepe açısı ${2 * A} derece: taban ${say(cut(2 * sin(A)))}, yükseklik ${say(cut(cos(A)))}, sin 2a ${say(double)}`}>
      <path d={`${trace([P, L, R])}Z`} fill={soft('green', 20)} /><path d={wedge(34, -90 - a, -90 + a, P)} fill={soft('warn', 55)} />
      <Line from={L} to={R} color="red" width={8} /><Line from={P} to={[P[0], y]} color="blue" width={6} /><Line from={P} to={L} color="navy" width={6} /><Line from={P} to={R} color="navy" width={6} /><Dot x={P[0]} y={P[1]} r={7} color="ink" />
      <Name p={[P[0], 16]} color="warn">{`2a = ${2 * A}°`}</Name>{[L, R].map((Q, i) => <Name key={i} p={[(P[0] + Q[0]) / 2 + (i ? 16 : -16), (P[1] + Q[1]) / 2 - 8]} color="navy">1</Name>)}
      <Name p={[P[0], y + 26]} color="red">{`taban 2·sin a ${mark(2 * sin(A))}`}</Name><Name p={[P[0], y + 58]} color="blue">{`yükseklik cos a ${mark(cos(A))}`}</Name>
      <Value x={462} w={168} y={56} name="alan: sin a · cos a" value={say(half)} color="green" /><Value x={462} w={168} y={166} name="sin 2a = 2 · alan" value={say(double)} color="navy" />
    </Stage>
    <Range label="yarım açı $a$" value={A} min={5} max={85} step={5} onChange={(v) => set({ a: v })} format={(v) => `${v}°`} color="warn" />
    <Live color="navy">{`$\\sin ${2 * A}^\\circ = 2\\sin ${A}^\\circ\\cos ${A}^\\circ ${equals(sin(2 * A))}$. Kosinüssüz $2\\sin ${A}^\\circ ${equals(2 * sin(A))}$${2 * sin(A) > 1.0001 ? ', 1’den büyük: sinüs olamaz.' : ' olurdu: fazla.'}`}</Live>
  </>;
}

const WX = scaleOf(-1, 2, 24, 536);
const WAY = [['fark', 'cos² a − sin² a', '$\\cos^2 a - \\sin^2 a$'], ['cos', '2·cos² a − 1', '$2\\cos^2 a - 1$'], ['sin', '1 − 2·sin² a', '$1 - 2\\sin^2 a$']];
/** Sıfırdan çıkan üç gidiş–dönüş yolu aynı durakta biter: cos 2a. */
function UcYol({ s, set }) {
  const { a, k } = s; const A = Math.round(a); const c = cos(a) ** 2; const end = 2 * c - 1; const c2 = cut(cos(A) ** 2); const s2 = cut(1 - c2); const iz = Math.abs(cos(A) ** 2 - c2) < 1e-9 ? '=' : '\\approx'; const e2 = cut(2 * c2 - 1);
  const run = (from, to, y, color, cutAt) => <g><rect x={WX(Math.min(from, to))} y={y} width={Math.max(0.5, Math.abs(WX(to) - WX(from)))} height="13" rx="4" fill={tone(color)} />{cutAt !== undefined && <Line from={[WX(cutAt), y]} to={[WX(cutAt), y + 13]} color="surface" width={3} />}</g>;
  const go = { fark: [[0, c, 'blue'], [c, end, 'red']], cos: [[0, 2 * c, 'blue', c], [2 * c, end, 'slate']], sin: [[0, 1, 'slate'], [1, end, 'red', c]] };
  return <>
    <Stage h={288} label={`a ${A} derece: üç yol da ${say(e2)} noktasında duruyor`}>
      {WAY.map(([id, name], i) => { const y = 8 + i * 78; return <g key={id} className="mx-tap" onClick={() => set({ k: id })}><rect x="8" y={y} width="544" height="72" rx="12" fill={k === id ? soft('warn', 20) : tone('surface')} stroke={tone(k === id ? 'warn' : 'line')} strokeWidth={k === id ? 2.6 : 1.6} /><T x={end < 0 ? 538 : 22} y={y + 14} dy=".35em" size={14} bold anchor={end < 0 ? 'end' : 'start'} color={k === id ? 'ink' : 'slate'}>{name}</T>{go[id].map(([from, to, color, at], j) => <g key={j}>{run(from, to, y + 32 + j * 18, color, at)}</g>)}</g>; })}
      <Line from={[WX(0), 34]} to={[WX(0), 250]} color="slate" width={1.6} /><Line from={[WX(end), 34]} to={[WX(end), 250]} color="green" width={3} dashed />
      {[-1, 0, 1, 2].map((v) => <T key={v} x={WX(v)} y={276} size={12} color="slate">{say(v)}</T>)}
    </Stage>
    <Range label="açı $a$" value={A} min={5} max={85} step={5} onChange={(v) => set({ a: v })} format={(v) => `${v}°`} color="green" />
    <Pills label="kılık" value={k} onChange={(v) => set({ k: v })} options={WAY.map(([id, , t]) => [id, t])} />
    <Live color="green">{{ fark: `$\\cos ${2 * A}^\\circ ${iz} ${tex(c2)} - ${tex(s2)} = ${tex(e2)}$.`, cos: `$\\cos ${2 * A}^\\circ ${iz} 2 \\cdot ${tex(c2)} - 1 = ${tex(e2)}$. $1 + \\cos 2a$ yazınca $-1$ gider: $2\\cos^2 a ${iz} ${tex(cut(2 * c2))}$.`, sin: `$\\cos ${2 * A}^\\circ ${iz} 1 - 2 \\cdot ${tex(s2)} = ${tex(e2)}$. $1 - \\cos 2a$ yazınca 1 gider: $2\\sin^2 a ${iz} ${tex(cut(2 * s2))}$.` }[k]}</Live>
  </>;
}

/** Yerdeki gözün panoyu gördüğü açı: üst kenarın açısından alt kenarınki çıkar. */
function Pano({ s, set, go }) {
  const { d, alt, boy } = s; const [D, H1, P] = [d, alt, boy].map(Math.round); const H2 = H1 + P; const K = 11; const G = 258; const X = 58; const E = [X + K * d, G]; const low = [X, G - K * alt]; const high = [X, G - K * (alt + boy)];
  const [v, u] = [alt, alt + boy].map((h) => Math.atan2(h, d) / RAD); const [n, m] = [rat(H1, D), rat(H2, D)]; const out = rat(P * D, D * D + H1 * H2); const wide = Number(((Math.atan2(H2, D) - Math.atan2(H1, D)) / RAD).toFixed(1)); const best = Math.sqrt(H1 * H2); const exact = Number.isInteger(best);
  return <>
    <Stage h={286} label={`Pano ${H1} ile ${H2} metre arasında, göz ${D} metre uzakta: görüş açısı yaklaşık ${say(wide)} derece`}>
      <Line from={[14, G]} to={[388, G]} color="slate" width={2} /><Line from={[X, G]} to={low} color="slate" width={5} />
      <path d={`${trace([E, low, high])}Z`} fill={soft('warn', 24)} /><path d={wedge(54, 180 - u, 180 - v, E)} fill={soft('warn', 75)} />
      <Line from={E} to={high} color="navy" width={2.6} /><Line from={E} to={low} color="navy" width={2.6} /><Line from={low} to={high} color="blue" width={14} />
      {[[H2, high], [H1, low]].map(([h, p]) => <T key={h} x={X - 13} y={p[1]} dy=".35em" size={15} bold anchor="end" color="blue">{h}</T>)}
      <Dot x={E[0]} y={E[1]} r={8} color="ink" /><T x={E[0] + 13} y={G - 14} size={14} bold halo anchor="start">göz</T><Name p={[X + (K * d) / 2, G + 17]}>{D}</Name>
      <Value x={478} w={148} y={22} name="tan (üst)" value={say(m)} color="navy" /><Value x={478} w={148} y={112} name="tan (alt)" value={say(n)} color="navy" /><Value x={478} w={148} y={202} name="tan (görüş)" value={say(out)} color="warn" />
    </Stage>
    <Range label="gözün direğe uzaklığı" value={D} min={2} max={25} onChange={(x) => set({ d: x })} format={(x) => `${x} m`} color="ink" />
    <Tools><Stepper label="alt kenar" value={H1} min={1} max={9} onChange={(x) => go({ ...s, alt: x }, 400)} color="blue" /><Stepper label="pano boyu" value={P} min={2} max={12} onChange={(x) => go({ ...s, boy: x }, 400)} color="blue" /><Act onClick={() => go({ ...s, d: Math.round(best) }, 1100)}>En iyi yere geç</Act></Tools>
    <Live color="warn">{`$\\dfrac{\\frac{${H2}}{${D}} - \\frac{${H1}}{${D}}}{1 + \\frac{${H2}}{${D}} \\cdot \\frac{${H1}}{${D}}} = ${tex(out)}$: görüş açısı yaklaşık $${tex(wide)}^\\circ$. ${D * D === H1 * H2 ? `En geniş görüş burada: $${D} \\cdot ${D} = ${H1} \\cdot ${H2}$.` : `En geniş görüş $\\sqrt{${H1} \\cdot ${H2}} ${exact ? '=' : '\\approx'} ${tex(exact ? best : Number(best.toFixed(1)))}$ metrede.`}`}</Live>
  </>;
}

/** Tabanı hipotenüs kadar uzat: ikizkenar üçgen çıkar, uçtaki açı yarıya iner. */
function Yarim({ s, set, go }) {
  const { i, u } = s; const [a, o, h] = HALF[i]; const on = u > 0.5; const K = Math.min(462 / (a + h), 190 / o); const y = 236; const B = [272 - (K * (a + h)) / 2 + K * h, y]; const C = [B[0] + K * a, y]; const A = [C[0], y - K * o]; const D = [B[0] - K * h * u, y]; const [t, half] = [Math.atan2(o, a) / RAD, Math.atan2(o, a + h * u) / RAD];
  return <>
    <Stage h={280} label={on ? `Taban ${h} birim uzadı: uçtaki açının tanjantı ${o} bölü ${a + h}` : `Dik üçgen: komşu ${a}, karşı ${o}, hipotenüs ${h}`}>
      <path d={`${trace([B, C, A])}Z`} fill={soft('navy', 12)} />
      {u > 0.01 && <><path d={`${trace([D, B, A])}Z`} fill={soft('green', 18)} /><path d={wedge(46, 0, half, D)} fill={soft('green', 70)} /><Line from={D} to={A} color="green" width={3.4} dashed /><Line from={D} to={B} color="navy" width={7} /></>}
      <path d={wedge(34, 0, t, B)} fill={soft('warn', 70)} /><Line from={B} to={C} color="blue" width={7} /><Line from={C} to={A} color="red" width={7} /><Line from={A} to={B} color="navy" width={7} /><Corner p={C} u={B} v={A} />
      <Name p={polar(50, t / 2, B)} color="warn">θ</Name>{on && <Name p={polar(60, half + 21, D)} color="green">θ/2</Name>}
      <Name p={[(B[0] + C[0]) / 2, y + 23]} color="blue">{a}</Name><Name p={[C[0] + 20, (y + A[1]) / 2]} color="red">{o}</Name><Name p={[(A[0] + B[0]) / 2 - 19, (A[1] + B[1]) / 2 - 9]} color="navy">{h}</Name>{on && <Name p={[(D[0] + B[0]) / 2, y + 23]} color="navy">{h}</Name>}
    </Stage>
    <Pills label="üçgen" value={i} onChange={(x) => set({ i: x })} options={HALF.map(([p, q], k) => [k, `$\\tan\\theta = \\dfrac{${q}}{${p}}$`])} />
    <Tools><Switch label="tabanı hipotenüs kadar uzat" checked={on} onChange={(x) => go({ ...s, u: x ? 1 : 0 }, 1000)} /></Tools>
    <Live color={on ? 'green' : 'warn'}>{on ? `Soldaki üçgen **ikizkenar** (${h} ve ${h}); iki eşit açısının toplamı $\\theta$. Demek ki uçtaki açı $\\dfrac{\\theta}{2}$ ve $\\tan\\dfrac{\\theta}{2} = \\dfrac{${o}}{${h} + ${a}} = ${tex(rat(o, a + h))}$.` : `$\\tan\\theta = \\dfrac{${o}}{${a}}$. Yarım açı henüz görünmüyor; tabanı hipotenüs kadar uzat.`}</Live>
  </>;
}

/** P noktasını M çevresinde döndürür. */
const spin = (P, M, deg) => { const [x, y] = [P[0] - M[0], P[1] - M[1]]; const [c, q] = [cos(deg), sin(deg)]; return [M[0] + x * c - y * q, M[1] + x * q + y * c]; };
/** Kenarı sin a + cos a olan kare: ortada 1'lik eğik kare, köşelerde dört dik üçgen; üçgenler içe katlanınca fark karesi kalır. */
function Kareler({ s, set, go }) {
  const { a, u } = s; const A = Math.round(a); const K = 164; const [p, q] = [K * sin(a), K * cos(a)]; const S = p + q; const [x, y] = [150 - S / 2, 146 - S / 2]; const on = u > 0.5; const two = cut(sin(2 * A));
  const V = [[x + q, y], [x + S, y + q], [x + p, y + S], [x, y + p]]; const Q = [[x + S, y], [x + S, y + S], [x, y + S], [x, y]]; const core = [[x + q, y + q], [x + p, y + q], [x + p, y + p], [x + q, y + p]];
  return <>
    <Stage h={284} label={`a ${A} derece: ${on ? 'ortadaki küçük karenin alanı' : 'büyük karenin alanı'} yaklaşık ${say(cut(on ? 1 - two : 1 + two))}`}>
      <rect x={x} y={y} width={S} height={S} fill="none" stroke={tone(on ? 'line' : 'navy')} strokeWidth="3" strokeDasharray={on ? '7 6' : undefined} />
      <path d={`${trace(V)}Z`} fill={soft('warn', 40)} stroke={tone('warn')} strokeWidth="2.4" />{on && <path d={`${trace(core)}Z`} fill={tone('green')} />}
      {V.map((P, i) => { const N = V[(i + 1) % 4]; const M = [(P[0] + N[0]) / 2, (P[1] + N[1]) / 2]; return <path key={i} d={`${trace([P, Q[i], N].map((R) => spin(R, M, 180 * u)))}Z`} fill={soft('red', 42)} stroke={tone('red')} strokeWidth="2" strokeLinejoin="round" opacity={on ? 0.86 : 1} />; })}
      {!on && <><T x={150} y={146} dy=".35em" size={18} bold color="ink">1</T>{q > 62 && <Name p={[x + q / 2, y - 14]} size={14}>cos a</Name>}{p > 62 && <Name p={[x + q + p / 2, y - 14]} size={14}>sin a</Name>}</>}
      <Value y={26} name="eğik kare" value="1" color="warn" /><Value y={118} name="dört üçgen: sin 2a" value={say(two)} color="red" /><Value y={210} name={on ? 'ortadaki kare' : 'büyük kare'} value={say(cut(on ? 1 - two : 1 + two))} color={on ? 'green' : 'navy'} />
    </Stage>
    <Range label="açı $a$" value={A} min={5} max={85} step={5} onChange={(v) => set({ a: v })} format={(v) => `${v}°`} color="red" />
    <Tools><Switch label="üçgenleri içeri katla" checked={on} onChange={(v) => go({ ...s, u: v ? 1 : 0 }, 1000)} /></Tools>
    <Live color={on ? 'green' : 'navy'}>{on ? `Eğik kareden dört üçgen çıktı; ortada kenarı $|\\cos a - \\sin a|$ olan kare kaldı. $(\\cos a - \\sin a)^2 = 1 - \\sin ${2 * A}^\\circ ${equals(1 - sin(2 * A))}$.` : `Büyük karenin kenarı $\\sin a + \\cos a$. İçinde 1’lik kare ve toplamı $2\\sin a\\cos a$ olan dört üçgen var: $(\\sin a + \\cos a)^2 = 1 + \\sin ${2 * A}^\\circ ${equals(1 + sin(2 * A))}$.`}</Live>
  </>;
}

const GX = scaleOf(0, 360, 322, 544);
/** a cos x + b sin x: eğik çubuğun, açısı x olan doğruya düşen gölgesi. Gölge çubuktan uzun olamaz. */
export function Golge({ s, set }) {
  const { i, x, c } = s; const { a, b, r, rTex, rSay, f } = STICK[i]; const N = Math.round(x); const phi = Math.atan2(b, a) / RAD; const O = [138, 150]; const K = 106 / r; const P = [O[0] + K * a, O[1] - K * b]; const L = [P[0], O[1]]; const val = (d) => a * cos(d) + b * sin(d); const foot = (v, off = 0) => [O[0] + K * v * cos(x) + off * sin(x), O[1] - K * v * sin(x) + off * cos(x)];
  const top = Math.abs(N - phi) < 0.6; const GY = (v) => 150 - (88 * v) / r; const none = c > r + 1e-9; const touch = Math.abs(c - r) < 1e-9; const eq = `${f('x')} = ${c}`;
  return <>
    <Stage h={286} label={c ? `İstenen değer ${c}, en büyük değer ${rSay}: ${none ? 'çözüm yok' : touch ? 'bir turda tek kök' : 'bir turda iki kök'}` : `Doğrunun açısı ${N} derece: gölge ${say(cut(val(N)))}, çubuğun boyu ${rSay}`}>
      <Line from={polar(-128, x, O)} to={polar(128, x, O)} color="slate" width={2} />
      <Line from={O} to={L} color="blue" width={3} dashed /><Line from={L} to={P} color="red" width={3} dashed /><Line from={P} to={foot(val(x))} color="slate" width={1.8} dashed />
      <Line from={foot(0, 9)} to={foot(a * cos(x), 9)} color="blue" width={5} /><Line from={foot(a * cos(x), 15)} to={foot(val(x), 15)} color="red" width={5} />
      <Line from={O} to={foot(val(x))} color="green" width={9} /><Line from={O} to={P} color="navy" width={7} /><Dot x={O[0]} y={O[1]} r={6} color="ink" /><Dot x={P[0]} y={P[1]} r={7} color="navy" />
      <Name p={[O[0] + K * a / 2 - 14, O[1] - (K * b) / 2 - 12]} color="navy">{rSay}</Name>
      {[1, 0, -1].map((k) => <Line key={k} from={[GX(0), GY(k * r)]} to={[GX(360), GY(k * r)]} color={k ? 'navy' : 'slate'} width={k ? 2 : 1.6} dashed={k !== 0} />)}{[1, -1].map((k) => <T key={k} x={GX(0) - 7} y={GY(k * r)} dy=".35em" size={13} bold anchor="end" color="navy">{`${k < 0 ? '−' : ''}${rSay}`}</T>)}
      <path d={trace(Array.from({ length: 91 }, (_, j) => [GX(4 * j), GY(val(4 * j))]))} fill="none" stroke={tone('green')} strokeWidth="4" />
      {c > 0 && <><Line from={[GX(0), GY(c)]} to={[GX(360), GY(c)]} color={none ? 'bad' : 'warn'} width={3.4} /><T x={GX(236)} y={GY(c) + (none ? -9 : 20)} size={14} bold halo color={none ? 'bad' : 'warn'}>{`c = ${c}`}</T></>}
      <Dot x={GX(x)} y={GY(val(x))} r={7} color="green" />{[0, 180, 360].map((d) => <T key={d} x={GX(d)} y={272} size={12} color="slate" anchor={d === 360 ? 'end' : d ? 'middle' : 'start'}>{`${d}°`}</T>)}
    </Stage>
    <Range label="doğrunun açısı $x$" value={N} min={0} max={360} onChange={(v) => set({ x: v })} format={(v) => `${v}°`} color="green" />
    <Range label="istenen değer $c$" value={c} min={0} max={Math.ceil(r) + 2} onChange={(v) => set({ c: v })} format={(v) => (v ? say(v) : 'yok')} color="warn" />
    <Pills label="ifade" value={i} onChange={(v) => set({ i: v, c: Math.min(c, Math.ceil(STICK[v].r) + 2) })} options={STICK.map((k, j) => [j, `$${k.f('x')}$`])} />
    <Live color={none ? 'bad' : 'green'}>{c ? (none ? `$${eq}$: gölge en çok $${rTex}$. Çizgi dalgaya hiç değmiyor, **çözüm yok**.` : touch ? `$${eq}$: çizgi dalganın tepesine değiyor. Bir turda **tek kök**: çubuğun kendi yönü.` : `$${eq}$: çizgi dalgayı kesiyor. Bir turda **iki kök**.`) : top ? `Doğru çubuğun üstüne geldi: gölge en uzun, $${rTex}$. Burada $\\tan x = ${b === a ? 1 : b === 1 ? '\\dfrac{1}{\\sqrt{3}}' : `\\dfrac{${b}}{${a}}`}$.` : `$${f(`${N}^\\circ`)} ${equals(val(N))}$. Çubuğun boyu $\\sqrt{a^2 + b^2} = ${rTex}$; gölge bundan uzun olamaz.`}</Live>
  </>;
}

export default { yigin: Yigin, cift: Cift, rampa: Rampa, ikizkenar: Ikizkenar, ucyol: UcYol, pano: Pano, yarim: Yarim, kareler: Kareler, golge: Golge };
