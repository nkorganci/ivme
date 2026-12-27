import { Act, Handle, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, polar, say, scaleOf, soft, tone, trace, wedge } from '../kit.jsx';
import { range, tex } from '../make.js';
import { rootTex } from '../topics/sinus-kosinus-teoremleri.js';
import { INPUT, back, build, once, principal, quot } from '../topics/ters-trigonometrik-fonksiyonlar.js';
import { piSay, piTex, rest } from '../topics/trigonometri-acilar.js';
import { exactSay, exactTex, ratio } from '../topics/trigonometrik-fonksiyonlar.js';

const RAD = Math.PI / 180;
const ARC = [['sin', 'arcsin'], ['cos', 'arccos'], ['tan', 'arctan']];
const deg = (v) => `${say(v)}°`;
const Point = ({ p, color = 'green', r = 9, hollow = false }) => <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? tone('surface') : tone(color)} stroke={tone(color)} strokeWidth="3" />;

const WX = scaleOf(-270, 270, 16, 544);
const WY = (v) => 104 - 62 * v;
/** f(x) = k olan açılar, −270° ile 270° arasında. */
const meets = (f, k) => { const a = back(f, k); const all = range(-2, 2).flatMap((i) => (f === 'tan' ? [a + 180 * i] : [a + 360 * i, (f === 'sin' ? 180 - a : -a) + 360 * i])); return [...new Set(all.map((x) => Number(x.toFixed(2))))].filter((x) => x >= -270 && x <= 270); };
/** Eğrinin [lo, hi] içindeki parçaları; tanjantın kolları ayrı ayrı. */
const wave = (f, lo, hi) => (f === 'tan' ? [-180, 0, 180].map((c) => [c - 54, c + 54]) : [[-270, 270]]).map(([a, b]) => [Math.max(a, lo), Math.min(b, hi)]).filter(([a, b]) => b > a).map(([a, b]) => trace(range(0, 90).map((i) => a + ((b - a) * i) / 90).map((x) => [WX(x), WY(ratio(f, x))])));

/** Dalganın üstünde kayan 180°'lik pencere: her yükseklik içinde kaç kez var? */
function Pencere({ s, set }) {
  const { f, w, k } = s; const W = Math.round(w / 30) * 30; const K = Math.round(k * 4) / 4; const X = meets(f, k); const inside = (x) => x > w - 0.01 && x < w + 180.01; const n = X.filter(inside).length;
  return <>
    <Stage h={224} label={`${f} dalgası; pencere ${W} ile ${W + 180} derece arası; ${say(K)} yüksekliği pencerede ${n} kez`}>
      <rect x={WX(w)} y={10} width={WX(180) - WX(0)} height={188} rx={12} fill={soft('warn', 20)} stroke={tone('warn')} strokeWidth="3" />
      <Line from={[8, WY(0)]} to={[552, WY(0)]} color="slate" width={1.6} />{[-180, -90, 0, 90, 180].map((d) => <g key={d}><Line from={[WX(d), WY(0) - 5]} to={[WX(d), WY(0) + 5]} color="slate" width={1.6} /><T x={WX(d)} y={218} size={12} color="slate">{deg(d)}</T></g>)}
      {wave(f, -270, 270).map((d) => <path key={d} d={d} fill="none" stroke={soft('green', 34)} strokeWidth="3.4" />)}{wave(f, w, w + 180).map((d, i) => <path key={i} d={d} fill="none" stroke={tone('green')} strokeWidth="6" strokeLinecap="round" />)}
      <Line from={[8, WY(k)]} to={[552, WY(k)]} color="navy" width={2} dashed />{X.map((x) => <Point key={x} p={[WX(x), WY(k)]} color={inside(x) ? 'navy' : 'slate'} hollow={!inside(x)} />)}
    </Stage>
    <Range label="pencerenin yeri" value={W} min={-180} max={90} step={30} onChange={(v) => set({ w: v })} format={(v) => `${deg(v)} … ${deg(v + 180)}`} color="warn" />
    <Range label="yükseklik" value={K} min={-1} max={1} step={0.25} onChange={(v) => set({ k: v })} color="navy" />
    <Pills label="dalga" value={f} onChange={(v) => set({ f: v })} options={['sin', 'cos', 'tan'].map((x) => [x, x])} />
    <Live color={once(f, W) ? 'green' : 'warn'}>{`$\\${f} x = ${tex(K)}$ pencerede **${n}** kez. ${once(f, W) ? 'Hangi yüksekliği denersen dene tek cevap çıkar: bu pencere olur.' : n > 1 ? 'Tek cevap yok: bu pencere olmaz.' : n === 0 ? 'Bu yüksekliğin cevabı yok: bu pencere olmaz.' : 'Burada tek cevap var; yüksekliği değiştirip bir daha bak.'}`}</Live>
  </>;
}

const PX = (x) => 122 + 58 * x;
const PY = (y) => 212 - 58 * y;
const LIMIT = { sin: [-90, 90], cos: [0, 180], tan: [-90, 90] };
/** Fonksiyon ile tersi y = x aynasında; girdi yatay, çıktı dikey okunur. */
function Takas({ s, set }) {
  const { f, i } = s; const [v, vTex, vSay] = INPUT[i]; const a = back(f, v); const [lo, hi] = f === 'tan' ? [-61, 72] : LIMIT[f]; const pts = range(0, 60).map((j) => lo + ((hi - lo) * j) / 60).map((d) => [d * RAD, ratio(f, d)]); const t = (a ?? 0) * RAD; const nice = a !== null && Number.isInteger(a); const P = [PX(t), PY(v)]; const Q = [PX(v), PY(t)];
  return <>
    <Stage h={332} label={a === null ? `arc${f} ${vSay} tanımsız` : `arc${f} ${vSay} = ${say(Number(a.toFixed(1)))} derece`}>
      <Line from={[12, PY(0)]} to={[318, PY(0)]} color="slate" width={1.8} /><Line from={[PX(0), 14]} to={[PX(0), 322]} color="slate" width={1.8} /><Line from={[PX(-1.85), PY(-1.85)]} to={[PX(3.35), PY(3.35)]} color="slate" width={1.6} dashed />
      {LIMIT[f].map((d) => <g key={d}>{d !== 0 && <Line from={[12, PY(d * RAD)]} to={[318, PY(d * RAD)]} color="green" width={1.4} dashed />}<T x={324} y={PY(d * RAD)} dy=".35em" size={12} anchor="start" bold color="green">{piSay(d, 180)}</T></g>)}
      {[-1, 1].map((x) => <T key={x} x={PX(x) + (x > 0 ? 6 : -6)} y={PY(0) + 20} size={12} color="warn" bold halo>{say(x)}</T>)}
      <path d={trace(pts.map(([x, y]) => [PX(x), PY(y)]))} fill="none" stroke={soft('blue', 55)} strokeWidth="4" strokeLinecap="round" /><path d={trace(pts.map(([x, y]) => [PX(y), PY(x)]))} fill="none" stroke={tone('green')} strokeWidth="5" strokeLinecap="round" />
      <Line from={[PX(0), PY(0)]} to={[PX(v), PY(0)]} color="warn" width={9} />
      {a === null ? <Line from={[PX(v), 14]} to={[PX(v), 322]} color="bad" width={3} dashed /> : <><Line from={[PX(v), PY(0)]} to={Q} color="green" width={9} /><Line from={P} to={Q} color="ink" width={1.8} dashed /><Point p={P} color="blue" /><Point p={Q} /></>}
      <T x={462} y={34} size={15} bold color="warn">girdi x</T><Tile x={378} y={46} w={168} h={50} color="warn" strong rx={12} size={19} label={vSay} />
      <T x={462} y={138} size={15} bold color={a === null ? 'bad' : 'green'}>{`arc${f} x`}</T><Tile x={378} y={150} w={168} h={50} color={a === null ? 'bad' : 'green'} strong rx={12} size={19} label={a === null ? 'tanımsız' : nice ? piSay(a, 180) : `≈ ${say(Number(a.toFixed(1)))}°`} />
      {nice && <T x={462} y={226} size={16} bold color="green">{`= ${deg(a)}`}</T>}
      {[[f, 'blue', 268], [`arc${f}`, 'green', 304]].map(([name, color, y]) => <g key={name}><Line from={[386, y]} to={[424, y]} color={color} width={6} opacity={color === 'blue' ? 0.55 : 1} /><T x={436} y={y} dy=".35em" size={14} anchor="start" color={color}>{name}</T></g>)}
    </Stage>
    <Range label="girdi $x$" value={i} min={0} max={10} onChange={(x) => set({ i: x })} format={(x) => `$${INPUT[x][1]}$`} color="warn" />
    <Pills label="fonksiyon" value={f} onChange={(x) => set({ f: x })} options={ARC} />
    <Live color={a === null ? 'bad' : 'green'}>{a === null ? `$\\arc${f}${v < 0 ? `(${vTex})` : ` ${vTex}`}$ tanımsız: $\\${f}$ değeri ${vSay} olan açı yok.` : nice ? `$\\arc${f}${v < 0 ? `\\left(${vTex}\\right)` : ` ${vTex}`} = ${piTex(a, 180)}$, çünkü $\\${f}${a < 0 ? `\\left(${piTex(a, 180)}\\right)` : ` ${piTex(a, 180)}`} = ${vTex}$.` : `$\\arc${f}${v < 0 ? `\\left(${vTex}\\right)` : ` ${vTex}`} \\approx ${tex(a, 1)}^\\circ$: özel açı değil ama tanımlı.`}</Live>
  </>;
}

const LEVEL = { sin: 'Aynı yükseklik', cos: 'Aynı yatay uzaklık', tan: 'Aynı doğru' };
/** θ'nın değeri alınır, ters fonksiyon izinli yaydaki açıyı söyler. */
function Geri({ s, set, go }) {
  const { f, n } = s; const N = rest(Math.round(n), 24); const D = N * 15; const C = [176, 156]; const R = 116; const none = f === 'tan' && D % 180 === 90; const v = none ? null : Math.round(principal(f, D)); const P = polar(R, n * 15, C); const Q = none ? null : polar(R, v, C); const [lo, hi] = LIMIT[f]; const same = !none && rest(v) === D;
  const turn = ([x, y]) => set({ n: rest(Math.round(Math.atan2(C[1] - y, x - C[0]) / RAD / 15), 24) });
  return <>
    <Stage h={314} label={none ? `tan ${D} derece tanımsız` : `Açı ${D} derece; arc${f} ${say(v)} derece veriyor`}>
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><path d={trace(range(0, 60).map((i) => polar(R, lo + ((hi - lo) * i) / 60, C)))} fill="none" stroke={soft('green', 48)} strokeWidth="13" strokeLinecap="round" />
      <Line from={[C[0] - R, C[1]]} to={[C[0] + R, C[1]]} color="slate" width={1.6} /><Line from={[C[0], C[1] - R]} to={[C[0], C[1] + R]} color="slate" width={1.6} />
      {(f === 'cos' ? [[0, 28], [180, 31]] : [[90, 25], [-90, 25]]).map(([d, far]) => { const [x, y] = polar(R + far, d, C); return <T key={d} x={x} y={y} dy=".35em" size={13} bold color="green">{deg(d)}</T>; })}
      {Q && !same && <Line from={P} to={Q} color="ink" width={2.4} dashed />}<Line from={C} to={P} color="navy" width={4} />{Q && <><Line from={C} to={Q} color="green" width={4} /><Point p={Q} r={11} /></>}
      <Handle x={P[0]} y={P[1]} onMove={turn} onStep={(d) => set({ n: rest(N + d, 24) })} label="açının çember üzerindeki noktası" now={D} min={0} max={345} text={`${D} derece`} />
      {[['θ', `${D}°`, 'navy'], [`${f} θ`, exactSay(f, D), 'slate'], [`arc${f}(${f} θ)`, none ? 'yok' : deg(v), none ? 'bad' : 'green']].map(([name, value, color], i) => <g key={i}><T x={462} y={30 + i * 100} size={14} bold color={color}>{name}</T><Tile x={378} y={42 + i * 100} w={168} h={50} color={color} strong rx={12} size={18} label={value} /></g>)}
    </Stage>
    <Tools>{[2, 10, 16, 20].map((x) => <Act key={x} onClick={() => go({ ...s, n: x }, 700)}>{`${x * 15}°`}</Act>)}</Tools>
    <Pills label="fonksiyon" value={f} onChange={(x) => set({ f: x })} options={ARC} />
    <Live color={none ? 'bad' : 'green'}>{none ? `$\\tan ${D}^\\circ$ tanımsız; geri saracak bir değer yok.` : `${v === D ? `${D}° izinli yayda, kendisi gelir` : same ? `${D}° ile ${deg(v)} aynı nokta; aralıktaki adı ${deg(v)}` : `${LEVEL[f]}, izinli yayda ${deg(v)}`}: $\\arc${f}(\\${f} ${D}^\\circ) = ${v}^\\circ$.`}</Live>
  </>;
}

const flatRoot = (n) => rootTex(n).replace(/\\sqrt\{(\d+)\}/, '√$1');
const flat = (a, b) => { const [{ n, d }, k] = quot(a, b); const top = k === 1 ? String(n) : `${n === 1 ? '' : n}√${k}`; return d === 1 ? top : `${top}/${d}`; };
const NAME = ['karşı', 'komşu', 'hipotenüs'];
const GIVEN = { sin: [0, 2], cos: [1, 2], tan: [0, 1] };
/** "arc"ın içindeki kesir iki kenarı verir, Pisagor üçüncüyü. */
function Kur({ s, set }) {
  const { f, p, q } = s; const S = build(s); const known = GIVEN[f]; const third = [0, 1, 2].find((i) => !known.includes(i)); const x = `\\dfrac{${p}}{${q}}`; const base = 232;
  const figure = () => {
    if (!S) { const K = 260 / Math.max(p, q); return <>{[[p, NAME[known[0]], f === 'sin' ? 'red' : 'blue', 70], [q, 'hipotenüs', 'navy', 134]].map(([len, name, color, y]) => <g key={name}><T x={30} y={y - 14} size={15} bold anchor="start" color={color}>{`${name} ${len}`}</T><Line from={[34, y]} to={[34 + len * K, y]} color={color} width={9} /></g>)}<T x={30} y={196} size={15} bold anchor="start" color="bad">{p > q ? 'hipotenüs en uzun' : `θ = ${f === 'sin' ? 90 : 0}°,`}</T><T x={30} y={226} size={15} bold anchor="start" color="bad">{p > q ? 'kenar olmalıydı' : 'üçgen ezildi'}</T></>; }
    const [o, a] = S.map(Math.sqrt); const K = Math.min(204 / a, 176 / o); const A = [84, base]; const B = [A[0] + a * K, base]; const Q = [B[0], base - o * K]; const ang = Math.atan2(o, a) / RAD; const m = Math.min(14, 0.4 * a * K, 0.4 * o * K); const w = (i) => (known.includes(i) ? 9 : 5); const mid = (base + Q[1]) / 2;
    return <><path d={`${trace([A, B, Q])}Z`} fill={soft('navy', 10)} /><path d={wedge(30, 0, ang, A)} fill={soft('warn', 55)} /><path d={`M${B[0] - m},${base}v${-m}h${m}`} fill="none" stroke={tone('slate')} strokeWidth="1.8" />
      <Line from={A} to={Q} color="navy" width={w(2)} dashed={third === 2} /><Line from={A} to={B} color="blue" width={w(1)} dashed={third === 1} /><Line from={B} to={Q} color="red" width={w(0)} dashed={third === 0} />
      <T x={A[0] - 12} y={base} dy=".35em" size={17} bold anchor="end" color="warn">θ</T><T x={(A[0] + B[0]) / 2} y={base + 30} dy=".35em" size={16} bold color="blue">{`komşu ${flatRoot(S[1])}`}</T>
      <T x={B[0] + 14} y={mid - 10} size={13} anchor="start" color="red">karşı</T><T x={B[0] + 14} y={mid + 18} size={17} bold anchor="start" color="red">{flatRoot(S[0])}</T><T x={(A[0] + Q[0]) / 2 - 12} y={mid - 10} size={17} bold anchor="end" color="navy">{flatRoot(S[2])}</T></>;
  };
  return <>
    <Stage h={280} label={S ? `Karşı ${flatRoot(S[0])}, komşu ${flatRoot(S[1])}, hipotenüs ${flatRoot(S[2])}` : `arc${f} ${p}/${q}: üçgen kurulamaz`}>
      {figure()}
      {[['sin θ', 0, 2, 'red'], ['cos θ', 1, 2, 'blue'], ['tan θ', 0, 1, 'green']].map(([name, i, j, color], k) => <g key={name}><T x={472} y={26 + k * 90} size={14} bold color={color}>{name}</T><Tile x={396} y={38 + k * 90} w={152} h={48} color={color} strong rx={12} size={18} label={S ? flat(S[i], S[j]) : '–'} /></g>)}
    </Stage>
    <Pills label="etiket" value={f} onChange={(v) => set({ f: v })} options={ARC} />
    <Tools><Stepper label="pay" value={p} min={1} max={12} onChange={(v) => set({ p: v })} color="warn" /><Stepper label="payda" value={q} min={1} max={13} onChange={(v) => set({ q: v })} color="warn" /></Tools>
    <Live color={S ? 'navy' : 'bad'}>{S ? `$\\theta = \\arc${f} ${x}$: ${NAME[known[0]]} ${p}, ${NAME[known[1]]} ${q}; Pisagor’dan ${NAME[third]} $\\sqrt{${f === 'tan' ? `${p * p} + ${q * q}` : `${q * q} - ${p * p}`}} = ${rootTex(S[third])}$.` : p > q ? `$\\arc${f} ${x}$ tanımsız: ${f === 'sin' ? 'sinüs' : 'kosinüs'} 1’i geçemez.` : `$\\arc${f} 1 = ${f === 'sin' ? 90 : 0}^\\circ$: kenarlar üst üste, üçgen yok.`}</Live>
  </>;
}

export default { pencere: Pencere, takas: Takas, geri: Geri, kur: Kur };
