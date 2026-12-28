import { Act, Arrow, Axis, Card, Dot, Hop, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { ek, equals, gcd, lcm, range, say, tex } from '../make.js';

const split = (text) => text.split('/').map(Number);
const texF = (n, d) => (n % d === 0 ? String(n / d) : `\\dfrac{${n}}{${d}}`);
/** Sadeleşmiş yazım; zaten sadeyse boş. */
const reduced = (n, d) => { const g = gcd(n, d); return g > 1 ? ` = ${texF(n / g, d / g)}` : ''; };

/** İki birim kare: mavi sütunlar, kırmızı satırlar; ortak ızgarada ikisi de b·d parça. */
function Izgara({ s, set }) {
  const { a, b, c, d, grid } = s; const W = 168; const n = b * d; const P = a * d; const Q = c * b; const y0 = 48; const bar = 236; const cell = bar / n;
  const lines = (x, cols, rows) => { let p = ''; for (let i = 1; i < cols; i += 1) p += `M${x + (i * W) / cols},${y0}v${W}`; for (let j = 1; j < rows; j += 1) p += `M${x},${y0 + (j * W) / rows}h${W}`; return p; };
  const square = (x, color, cols, rows, w, h, text) => <g>
    <rect x={x} y={y0} width={W} height={W} fill="var(--surface)" stroke={tone(color)} strokeWidth="2.4" /><rect x={x} y={y0 + W - h} width={w} height={h} fill={soft(color, 44)} />
    <path d={lines(x, cols, rows)} stroke={tone(color)} strokeWidth="1.3" fill="none" /><rect x={x} y={y0} width={W} height={W} fill="none" stroke={tone(color)} strokeWidth="2.4" /><T x={x + W / 2} y={34} size={18} bold color={color}>{text}</T></g>;
  return <>
    <Stage h={330} label={`${a}/${b} ile ${c}/${d} toplamı`}>
      {square(70, 'blue', b, grid ? d : 1, (W * a) / b, W, grid ? `${a}/${b} = ${P}/${n}` : `${a}/${b}`)}
      <T x={280} y={142} size={26} bold>+</T>
      {square(322, 'red', grid ? b : 1, d, W, (W * c) / d, grid ? `${c}/${d} = ${Q}/${n}` : `${c}/${d}`)}
      <rect x={40} y={252} width={P * cell} height={32} fill={soft('blue', 44)} stroke={tone('blue')} strokeWidth="1.6" /><rect x={40 + P * cell} y={252} width={Q * cell} height={32} fill={soft('red', 44)} stroke={tone('red')} strokeWidth="1.6" />
      {grid === 1 && <path d={Array.from({ length: P + Q - 1 }, (_, i) => `M${40 + (i + 1) * cell},252v32`).join('')} stroke="var(--ink)" strokeWidth=".8" opacity=".6" />}
      <Line from={[40 + bar, 242]} to={[40 + bar, 294]} color="ink" width={2.4} /><T x={40 + bar} y={320} size={14} bold>1 bütün</T>
    </Stage>
    <Tools><Pills label="Mavi" value={`${a}/${b}`} onChange={(v) => { const [x, y] = split(v); set({ a: x, b: y }); }} options={['1/2', '1/3', '2/3', '3/4', '2/5']} /><Pills label="Kırmızı" value={`${c}/${d}`} onChange={(v) => { const [x, y] = split(v); set({ c: x, d: y }); }} options={['1/3', '1/4', '2/6', '2/8', '3/5']} />
      <Act main onClick={() => set({ grid: grid ? 0 : 1 })}>{grid ? 'Izgarayı kaldır' : 'Ortak ızgara'}</Act></Tools>
    <Live color={grid ? 'green' : 'navy'}>{grid ? `Küçük parça sayısı $${b} \\cdot ${d} = ${n}$. $${texF(P, n)} + ${texF(Q, n)} = ${texF(P + Q, n)}${(P + Q) % n ? reduced(P + Q, n) : ''}$` : `$${texF(a, b)}$ ile $${texF(c, d)}$ parçaları farklı boyda; henüz birlikte sayılamaz.`}</Live>
  </>;
}

/** Birim kare: mavi sütunlar a/b, kırmızı satırlar c/d, mor kesişim. */
function Carp({ s, set }) {
  const { a, b, c, d } = s; const W = 226; const x0 = 64; const y0 = 34; const w = W / b; const h = W / d;
  return <>
    <Stage h={296} label={`${a}/${b} ile ${c}/${d} çarpımı`}>
      {Array.from({ length: d }, (_, j) => Array.from({ length: b }, (_, i) => { const A = i < a; const C = j >= d - c; return <rect key={`${i}-${j}`} x={x0 + i * w} y={y0 + j * h} width={w} height={h} fill={A && C ? tone('purple') : A ? soft('blue', 30) : C ? soft('red', 30) : 'var(--surface)'} stroke="var(--ink)" strokeWidth="1" />; }))}
      <T x={x0 + (a * w) / 2} y={24} size={16} bold color="blue">{a}/{b}</T><T x={x0 - 10} y={y0 + W - (c * h) / 2 + 5} size={16} bold color="red" anchor="end">{c}/{d}</T>
      <T x={424} y={100} size={17} bold color="purple">mor: {a} · {c} = {a * c}</T><T x={424} y={148} size={17} bold>hepsi: {b} · {d} = {b * d}</T>
      <T x={424} y={206} size={24} bold color="purple">{a * c}/{b * d}</T>
    </Stage>
    <Pills label="Mavi sütun" value={`${a}/${b}`} onChange={(v) => { const [x, y] = split(v); set({ a: x, b: y }); }} options={['1/2', '2/3', '3/4', '3/5', '5/6']} /><Pills label="Kırmızı satır" value={`${c}/${d}`} onChange={(v) => { const [x, y] = split(v); set({ c: x, d: y }); }} options={['1/2', '1/3', '2/3', '3/4', '4/5']} />
    <Live color="purple">{`$${texF(a, b)} \\cdot ${texF(c, d)} = ${texF(a * c, b * d)}${(a * c) % (b * d) ? reduced(a * c, b * d) : ''}$. Mor parça, hem mavi kısımdan hem bütünden küçük.`}</Live>
  </>;
}

/** a/b uzunluğundaki şeride c/d uzunluğunda adımlar. */
function Sigdir({ s, set }) {
  const { a, b, c, d } = s; const unit = 480; const x0 = 40; const y = 128; const len = (a / b) * unit; const step = (c / d) * unit; const count = (a * d) / (b * c); const n = lcm(b, d); const P = (a * n) / b; const Q = (c * n) / d; const whole = Math.floor(count + 1e-9); const rest = count - whole; const tick = unit / n;
  return <>
    <Stage h={234} label={`${a}/${b} içinde kaç tane ${c}/${d} var`}>
      <rect x={x0} y={y} width={unit} height={34} rx="4" fill="var(--surface)" stroke={tone('slate')} strokeWidth="1.6" strokeDasharray="5 4" /><rect x={x0} y={y} width={len} height={34} rx="4" fill={soft('green', 40)} stroke={tone('green')} strokeWidth="2.2" />
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${x0 + (i + 1) * tick},${y + 22}v12`).join('')} stroke={tone('ink')} strokeWidth=".8" opacity=".55" />
      {Array.from({ length: whole }, (_, i) => <g key={i}><path d={`M${x0 + i * step},${y - 4}Q${x0 + (i + 0.5) * step},${y - 4 - Math.min(80, step * 0.8 + 24)} ${x0 + (i + 1) * step},${y - 4}`} fill="none" stroke={tone('warn')} strokeWidth="3" strokeLinecap="round" />{(step > 40 || i === whole - 1) && <T x={x0 + (i + 0.5) * step} y={y - 14 - Math.min(40, step * 0.4 + 12)} size={14} bold color="warn">{i + 1}</T>}</g>)}
      {rest > 0.001 && <path d={`M${x0 + whole * step},${y - 4}Q${x0 + (whole + 0.5) * step},${y - 4 - Math.min(80, step * 0.8 + 24)} ${x0 + (whole + 1) * step},${y - 4}`} fill="none" stroke={tone('warn')} strokeWidth="2.4" strokeDasharray="5 5" />}
      <T x={x0 + len / 2} y={y + 62} size={15} bold color="green">şerit {a}/{b} = {P}/{n}</T><T x={x0 + unit} y={y + 62} size={14} anchor="end">1</T><T x={x0} y={y + 96} size={15} bold color="warn" anchor="start">adım {c}/{d} = {Q}/{n}</T>
    </Stage>
    <Pills label="Şerit" value={`${a}/${b}`} onChange={(v) => { const [x, z] = split(v); set({ a: x, b: z }); }} options={['1/2', '2/3', '3/4', '5/6']} /><Pills label="Adım" value={`${c}/${d}`} onChange={(v) => { const [x, z] = split(v); set({ c: x, d: z }); }} options={['1/4', '1/8', '1/6', '3/8', '1/3', '2/5']} />
    <Live color="warn">{`$${texF(a, b)} : ${texF(c, d)} = ${P} : ${Q} = ${texF(a * d, b * c)}${(a * d) % (b * c) ? reduced(a * d, b * c) : ''}$. ${rest > 0.001 ? `${whole} tam adım ve bir adımın bir kısmı.` : `Tam ${whole} adım.`}`}</Live>
  </>;
}

const MARKS = [[1 / 3, '1/3'], [1 / 2, '1/2'], [5 / 6, '5/6']];
/** p/q sayısının yeri ve bire kalan parça. */
function Sirala({ s, set }) {
  const { p, q } = s; const x0 = 32; const W = 496; const v = p / q; const x = (t) => x0 + t * W; const less = MARKS.filter(([m]) => m < v - 1e-9).at(-1); const more = MARKS.find(([m]) => m > v + 1e-9);
  return <>
    <Stage h={216} label={`${p}/${q} sayısının yeri`}>
      <rect x={x0} y={76} width={W * v} height={46} fill={soft('green', 38)} /><rect x={x(v)} y={76} width={W * (1 - v)} height={46} fill={soft('warn', 34)} /><rect x={x0} y={76} width={W} height={46} fill="none" stroke="var(--ink)" strokeWidth="2" />
      <path d={Array.from({ length: q - 1 }, (_, i) => `M${x((i + 1) / q)},76v46`).join('')} stroke="var(--ink)" strokeWidth="1" opacity=".55" />
      <path d={`M${x(v)},70l-8,-14h16z`} fill={tone('green')} /><T x={Math.min(500, Math.max(56, x(v)))} y={44} size={19} bold color="green">{p}/{q}</T>
      {MARKS.map(([m, text]) => <g key={text}><Line from={[x(m), 122]} to={[x(m), 146]} color="blue" width={2.6} /><T x={x(m)} y={172} size={15} bold color="blue">{text}</T></g>)}<T x={x0} y={172} size={15}>0</T><T x={x(1)} y={172} size={15}>1</T>
      <T x={280} y={208} size={14} bold color="warn">bire kalan: {q - p}/{q}</T>
    </Stage>
    <Tools><Stepper label="Pay" color="green" value={p} min={1} max={q - 1} onChange={(n) => set({ p: n })} /><Stepper label="Payda" value={q} min={2} max={12} onChange={(n) => set({ q: n, p: Math.min(p, n - 1) })} /></Tools>
    <Live color="green">{`$${texF(p, q)} ${equals(v, 3)}$. ${MARKS.some(([m]) => Math.abs(m - v) < 1e-9) ? 'Tam bir eşiğin üstünde.' : `${less ? `${less[1]} sayısından büyük` : ''}${less && more ? ', ' : ''}${more ? `${more[1]} sayısından küçük` : ''}.`} Bire $${texF(q - p, q)}$ kaldı.`}</Live>
  </>;
}

/** x ve 10^k x alt alta: virgülden sonrası eşleşirse yeşil. */
function Devirli({ s, set }) {
  const { rep, shift } = s; const k = rep.length; const cell = 34; const comma = 236; const digit = (i) => rep[((i % k) + k) % k]; const whole = Math.round(shift); const still = Math.abs(shift - whole) < 0.01; const match = still && whole > 0 && whole % k === 0; const N = Number(Array.from({ length: whole }, (_, i) => digit(i)).join('') || 0); const D = 10 ** whole - 1; const g = gcd(N, D) || 1;
  const row = (y, off, color) => Array.from({ length: 16 }, (_, i) => { const x = comma + (i - off) * cell; if (x < 20 || x > 520) return null; const tail = x > comma - 6; const hit = still && whole > 0 && tail; const same = hit && digit(i) === digit(i - off + (off ? 0 : whole)); const c2 = hit ? (same ? 'green' : 'red') : color; return <Tile key={i} x={x + 2} y={y} w={cell - 4} h={42} label={digit(i)} size={17} color={c2} rx={7} />; });
  return <>
    <Stage h={214} label={`0,${rep}${rep}… sayısı ve kaydırılmış hali`}>
      <T x={14} y={26} size={15} bold color="blue" anchor="start">x</T><T x={14} y={122} size={15} bold color="purple" anchor="start">{whole ? `${10 ** whole} · x` : 'x (henüz kaydırılmadı)'}</T>
      <Tile x={comma - cell + 2} y={36} w={cell - 4} h={42} label="0" size={17} color="blue" rx={7} />{row(36, 0, 'blue')}{row(134, shift, 'purple')}{whole === 0 && still && <Tile x={comma - cell + 2} y={134} w={cell - 4} h={42} label="0" size={17} color="purple" rx={7} />}
      <circle cx={comma} cy={82} r="5" fill="var(--ink)" /><circle cx={comma} cy={180} r="5" fill="var(--ink)" /><Line from={[comma, 30]} to={[comma, 186]} dashed color="slate" width={1.4} />
      <T x={546} y={64} size={18} bold>…</T><T x={546} y={162} size={18} bold>…</T>
      {whole > 0 && still && <T x={(comma + 540) / 2} y={208} size={14} bold color={match ? 'green' : 'red'}>{match ? 'kuyruklar aynı' : 'kuyruklar farklı'}</T>}
    </Stage>
    <Pills label="Tekrar eden" value={rep} onChange={(v) => set({ rep: v, shift: 0 })} options={['45', '3', '9', '27', '142857']} /><Range label="Virgülü kaydır" color="purple" value={Math.round(shift)} min={0} max={6} format={(v) => `${v} basamak`} onChange={(v) => set({ shift: v })} />
    <Live color={match ? 'green' : 'navy'}>{match ? `$${10 ** whole}x - x = ${N}$, $${D}x = ${N}$, $x = ${texF(N / g, D / g)}$.` : whole ? 'Kuyruklar tutmuyor: çıkarınca sonsuz kısım silinmez. Bir basamak daha dene.' : `$x = 0{,}${rep}${rep}\\dots$ Virgülü kaydırıp kuyrukları üst üste getir.`}</Live>
  </>;
}

// ---------- Soru tiplerinin filmleri ----------
/** Sahne içinde alt alta yazılmış kesir; x ortası, y çizgi hizası. */
const Kes = ({ x, y, n, d, color = 'ink', size = 17, w = 36, opacity }) => <g opacity={opacity}><T x={x} y={y - 9} size={size} bold color={color}>{n}</T><Line from={[x - w / 2, y]} to={[x + w / 2, y]} color={color} width={2.4} /><T x={x} y={y + 8} dy=".78em" size={size} bold color={color}>{d}</T></g>;
/** Sadeleşmiş düz yazım: 17/4, −3/4 ya da 5. */
const plain = (n, d) => { const g = gcd(Math.abs(n), d) || 1; const [p, q] = [Math.abs(n) / g, d / g]; return `${n < 0 ? '−' : ''}${q === 1 ? p : `${p}/${q}`}`; };

/** İşaretini öne alan sade TeX kesri. */
const texR = (n, d) => { const g = gcd(Math.abs(n), Math.abs(d)) || 1; const [a, b] = [Math.abs(n) / g, Math.abs(d) / g]; return `${n * d < 0 ? '-' : ''}${b === 1 ? a : f(a, b)}`; };

const GOTUR = [
  { a: [[1, 3, 4], [1, 2, 7], [-1, 1, 8]], b: [[1, 2, 7], [-1, 1, 4], [-1, 9, 8]], gone: 7, pairs: [4, 8], all: 56 },
  { a: [[1, 7, 12], [-1, 3, 5], [1, 1, 9]], b: [[1, 10, 9], [-1, 3, 5], [-1, 5, 12]], gone: 5, pairs: [12, 9], all: 180 },
];
/** İki parantezli işlem: işaretler döner, aynı kesrin artısı ile eksisi gider, kalanlar paydaşıyla birleşir. */
function Gotur({ s, set }) {
  const { i, m } = s; const { a, b, gone, pairs, all } = GOTUR[i];
  const terms = [...a.map(([g, n, d], k) => ({ k, row: 0, g, n, d })), ...b.map(([g, n, d], k) => ({ k, row: 1, g: m ? -g : g, n, d }))]; const sums = pairs.map((d) => terms.reduce((t, e) => t + (e.d === d ? (m ? e.g : e.row ? -e.g : e.g) * e.n : 0), 0) / d); const total = sums[0] + sums[1];
  return <>
    <Stage h={264} label={`İki parantezli kesir işlemi, sonuç ${total}`}>
      {m === 0 && <><T x={84} y={62} size={30} color="slate" className="mid">(</T><T x={520} y={62} size={30} color="slate" className="mid">)</T><T x={66} y={164} size={30} bold color="bad" className="mid">− (</T><T x={520} y={164} size={30} color="slate" className="mid">)</T></>}
      {terms.map((e) => { const off = e.d === gone; const p = pairs.indexOf(e.d); const paired = m === 3 && !off; const x = paired ? 90 + p * 272 + e.row * 116 : 162 + e.k * 140; const y = paired ? 86 : e.row ? 164 : 62; const color = off ? 'red' : p ? 'green' : 'blue'; const first = paired ? !e.row : e.k === 0 && (!e.row || m === 0);
        return <Move key={`${e.row}${e.k}`} x={x} y={y} opacity={off && m >= 2 ? (m === 3 ? 0 : 0.4) : 1} ms={800}><Kes x={0} y={0} n={e.n} d={e.d} color={color} size={19} />{(e.g < 0 || !first) && <T x={-46} y={0} size={22} bold color={e.row && m === 1 ? 'bad' : 'ink'} className="mid">{e.g < 0 ? '−' : '+'}</T>}{off && m === 2 && <Line from={[-26, 28]} to={[26, -28]} color="bad" width={3} />}</Move>; })}
      {m === 3 && pairs.map((d, p) => <Tile key={d} x={74 + p * 272} y={146} w={148} h={46} rx={12} color={p ? 'green' : 'blue'} strong label={sums[p] < 0 ? `−${-sums[p]}` : sums[p]} size={20} />)}
      <T x={280} y={248} size={17} bold color={m === 0 ? 'slate' : m === 1 ? 'bad' : 'green'}>{['hepsini eşitlersen payda ' + all, 'içerdeki üç işaret de döndü', gone === 7 ? '2/7 − 2/7 = 0' : '−3/5 + 3/5 = 0', `sonuç: ${sums[0]} ${sums[1] < 0 ? '−' : '+'} ${Math.abs(sums[1])} = ${total}`][m]}</T>
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'parantezi aç'], [2, 'sil'], [3, 'eşini bul']]} />
    <Pills label="işlem" value={i} onChange={(v) => set({ i: v, m: 0 })} options={[[0, 'birinci'], [1, 'ikinci']]} />
    <Live color={m === 3 ? 'green' : 'navy'}>{[`$${EXPR[i][0]}$`, `$${EXPR[i][1]}$`, `$${EXPR[i][2]}$. Paydası ${gone} olanlar hiç hesaba girmedi.`, `$${EXPR[i][3]}$`][m]}</Live>
  </>;
}
const f = (n, d) => `\\dfrac{${n}}{${d}}`;
const EXPR = [
  [`\\left(${f(3, 4)} + ${f(2, 7)} - ${f(1, 8)}\\right) - \\left(${f(2, 7)} - ${f(1, 4)} - ${f(9, 8)}\\right)`, `${f(3, 4)} + ${f(2, 7)} - ${f(1, 8)} - ${f(2, 7)} + ${f(1, 4)} + ${f(9, 8)}`, `${f(2, 7)} - ${f(2, 7)} = 0`, `${f(3, 4)} + ${f(1, 4)} = 1, \\; -${f(1, 8)} + ${f(9, 8)} = 1`],
  [`\\left(${f(7, 12)} - ${f(3, 5)} + ${f(1, 9)}\\right) - \\left(${f(10, 9)} - ${f(3, 5)} - ${f(5, 12)}\\right)`, `${f(7, 12)} - ${f(3, 5)} + ${f(1, 9)} - ${f(10, 9)} + ${f(3, 5)} + ${f(5, 12)}`, `-${f(3, 5)} + ${f(3, 5)} = 0`, `${f(7, 12)} + ${f(5, 12)} = 1, \\; ${f(1, 9)} - ${f(10, 9)} = -1`],
];

const KARELER = [[30, 13], [31, 7], [17, 5]];
/** p × q dikdörtgeninden hep sığan en büyük kareyi kes: kare sayıları merdiven kesrin basamaklarıdır. */
function Kareler({ s, set }) {
  const { i, n } = s; const [p, q] = KARELER[i]; const u = Math.min(330 / p, 172 / q); const [x0, y0] = [20, 22]; const colors = ['blue', 'red', 'green']; const steps = []; let [x, y, w, h] = [0, 0, p, q];
  while (w > 0 && h > 0) { const k = Math.min(w, h); const c = Math.floor(Math.max(w, h) / k); steps.push({ x, y, k, c, wide: w >= h }); if (w >= h) { x += c * k; w -= c * k; } else { y += c * k; h -= c * k; } }
  const [A, B, C] = steps.map((e) => e.c); const r1 = p - A * q; const r2 = q - B * r1;
  return <>
    <Stage h={234} label={`${p}/${q} kesrinin merdiveni: ${A}, ${B}, ${C}`}>
      <rect x={x0} y={y0} width={p * u} height={q * u} fill={soft('slate', 12)} stroke={tone('ink')} strokeWidth="2.2" />
      {steps.slice(0, n).map((e, j) => range(0, e.c - 1).map((c) => <Tile key={`${j}${c}`} x={x0 + (e.x + (e.wide ? c * e.k : 0)) * u + 1} y={y0 + (e.y + (e.wide ? 0 : c * e.k)) * u + 1} w={e.k * u - 2} h={e.k * u - 2} rx={3} color={colors[j]} label={e.k * u > 34 ? e.k : ''} size={16} />))}
      <T x={x0 + (p * u) / 2} y={y0 + q * u + 28} size={15} bold color="slate">{p} × {q}</T>
      {steps.map((e, j) => <T key={j} x={380} y={50 + j * 50} size={17} bold anchor="start" color={j < n ? colors[j] : 'slate'} opacity={j < n ? 1 : 0.35}>{'abc'[j]} = {j < n ? `${e.c}` : '?'}</T>)}
      {steps.slice(0, n).map((e, j) => <T key={j} x={464} y={50 + j * 50} size={14} anchor="start" color={colors[j]}>{ek(e.k, 'lik')}</T>)}
    </Stage>
    <Pills label="kesir" value={i} onChange={(v) => set({ i: v, n: 0 })} options={KARELER.map(([a, b], j) => [j, `$\\frac{${a}}{${b}}$`])} />
    <Tools><Stepper label="Kesilen basamak" value={n} min={0} max={3} onChange={(v) => set({ n: v })} /></Tools>
    <Live color={n === 3 ? 'green' : 'navy'}>{n === 0 ? `$${f(p, q)} = a + \\dfrac{1}{b + \\frac{1}{c}}$. ${ek(p, 'in')} içinde kaç tane ${q} var?` : n === 1 ? `$${f(p, q)} = ${A} + ${f(r1, q)}$. Artan şerit $${r1} \\times ${q}$; onu çevirip yeniden sor.` : n === 2 ? `$${f(q, r1)} = ${B} + ${f(r2, r1)}$. Artan şerit $${r1} \\times ${r2}$.` : `$${f(p, q)} = ${A} + \\dfrac{1}{${B} + \\frac{1}{${C}}}$. Şerit bitti: $a + b + c = ${A + B + C}$.`}</Live>
  </>;
}

/** Zincir çarpım ve zincir toplam: ortadakiler birbirini götürür, uçlar kalır. */
function Durbun({ s, set }) {
  const { m, k, cut } = s; const gap = 516 / k; const X = (i) => 22 + gap * (i - 0.5); const y = 70; const jump = m === 'iki' ? 2 : 1; const sum = m === 'toplam';
  const upGone = (i) => i > jump; const downGone = (i) => i + jump <= k;
  const mark = (x, at, gone) => gone && cut && <Line from={[x - 14, at + 9]} to={[x + 14, at - 9]} color="bad" width={2.6} />;
  const P = m === 'iki' ? 2 : 1; const Q = m === 'iki' ? (k + 1) * (k + 2) : k + 1; const say2 = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
  return <>
    <Stage h={sum ? 262 : 194} label={sum ? `1/(1·2) + … toplamı ${k}/${k + 1}` : `Zincir çarpım: ${say2(P, Q)}`}>
      {range(1, k).map((i) => { const x = X(i); if (sum) { const [l, r] = [x - gap * 0.23, x + gap * 0.25]; return <g key={i}>{i > 1 && <T x={x - gap * 0.5} y={y} size={17} color="slate" className="mid">+</T>}<Kes x={l} y={y} n={1} d={i} size={16} w={22} color="blue" opacity={cut && i > 1 ? 0.35 : 1} /><T x={x} y={y} size={16} bold color="red" className="mid">−</T><Kes x={r} y={y} n={1} d={i + 1} size={16} w={22} color="red" opacity={cut && i < k ? 0.35 : 1} />{mark(l, y, i > 1)}{mark(r, y, i < k)}</g>; }
        return <g key={i}>{i > 1 && <T x={x - gap * 0.5} y={y} size={22} bold color="slate" className="mid">·</T>}<g><T x={x} y={y - 10} size={20} bold color="blue" opacity={cut && upGone(i) ? 0.35 : 1}>{i}</T><Line from={[x - 20, y]} to={[x + 20, y]} color="ink" width={2.4} /><T x={x} y={y + 9} dy=".78em" size={20} bold color="red" opacity={cut && downGone(i) ? 0.35 : 1}>{i + jump}</T>{mark(x, y - 20, upGone(i))}{mark(x, y + 25, downGone(i))}</g></g>; })}
      {sum && <><rect x={22} y={148} width={516} height={42} rx="5" fill="var(--surface)" stroke={tone('ink')} strokeWidth="2" />{range(1, k).map((i) => <Tile key={i} x={22 + 516 * (1 - 1 / i) + 1} y={149} w={516 / (i * (i + 1)) - 2} h={40} rx={3} color={['blue', 'green', 'purple', 'warn', 'cyan', 'olive'][i - 1]} label={i < 3 ? `1/${i * (i + 1)}` : ''} size={15} />)}<T x={538} y={218} size={15} bold anchor="end" color="red">boş kalan 1/{k + 1}</T></>}
      <T x={sum ? 22 : 280} y={sum ? 248 : 176} size={18} bold anchor={sum ? 'start' : 'middle'} color={cut ? 'green' : 'slate'}>{cut ? (sum ? `kalan uçlar: 1 − 1/${k + 1} = ${k}/${k + 1}` : `kalan uçlar: ${m === 'iki' ? `1 · 2 / (${k + 1} · ${k + 2})` : `1/${k + 1}`}${m === 'iki' ? ` = ${say2(P, Q)}` : ''}`) : 'yan yana olanlara bak'}</T>
    </Stage>
    <Pills label="zincir" value={m} onChange={(v) => set({ m: v })} options={[['bir', '$\\frac{1}{2} \\cdot \\frac{2}{3} \\cdots$'], ['iki', '$\\frac{1}{3} \\cdot \\frac{2}{4} \\cdots$'], ['toplam', '$\\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\cdots$']]} />
    <Tools><Stepper label="Terim" value={k} min={3} max={6} onChange={(v) => set({ k: v })} /><Act main onClick={() => set({ cut: !cut })}>{cut ? 'Geri aç' : 'Götürenleri sil'}</Act></Tools>
    <Live color={cut ? 'green' : 'navy'}>{sum ? `Her terim iki kesrin farkı: $\\dfrac{1}{2 \\cdot 3} = \\dfrac{1}{2} - \\dfrac{1}{3}$. ${cut ? 'Eksi yarım, artı yarımı götürdü; böyle gitti.' : 'Parçalar bütünü 1’e doğru dolduruyor.'}` : m === 'iki' ? `Payda, iki sonraki payla aynı. ${cut ? 'Bu yüzden iki uçta da **ikişer** sayı kaldı.' : 'Kaç adım sonra buluştuklarına dikkat et.'}` : cut ? `Her payda bir sonraki payı götürdü. ${k} çarpan da olsa ${k * 10} çarpan da olsa yalnız ilk pay ile son payda kalır.` : 'Her kesrin paydası, bir sonrakinin payı.'}</Live>
  </>;
}

const FARK = [[2, [5, 9, 17]], [3, [4, 8, 17]], [5, [6, 9, 16]]];
/** Pay ile payda farkı eşit üç kesir: bire eksik (ya da birden fazla) olan parça karşılaştırılır. */
function Fark({ s, set }) {
  const { i, over } = s; const [k, list] = FARK[i]; const unit = over ? 180 : 330; const x0 = 84; const name = (n) => (over ? `${n + k}/${n}` : `${n}/${n + k}`); const D = (n) => (over ? n : n + k);
  return <>
    <Stage h={232} label={`${list.map(name).join(', ')} kesirlerinin 1’e uzaklığı`}>
      {list.map((n, j) => { const y = 34 + j * 62; const part = (k / D(n)) * unit; const full = over ? unit : unit - part; return <g key={j}><T x={6} y={y + 21} size={15} bold anchor="start" className="mid">{name(n)}</T><Tile x={x0} y={y} w={full} h={42} rx={4} color="blue" /><Tile x={x0 + full} y={y} w={part} h={42} rx={4} color="warn" strong={over} dashed={!over} /><T x={x0 + full + part + 12} y={y + 21} size={14} bold anchor="start" color="warn" className="mid">{over ? 'fazla' : 'eksik'} {k}/{D(n)}</T></g>; })}
      <Line from={[x0 + unit, 14]} to={[x0 + unit, 210]} color="purple" width={2.4} dashed /><T x={x0 + unit - 8} y={226} size={14} bold anchor="end" color="purple">1 bütün</T>
    </Stage>
    <Pills label="kesirler" value={over} onChange={(v) => set({ over: v })} options={[[false, '1’den küçük'], [true, '1’den büyük']]} />
    <Pills label="fark" value={i} onChange={(v) => set({ i: v })} options={FARK.map(([d], j) => [j, d])} />
    <Live color="warn">{over ? `Üçünün de fazlası ${k} parça; payda büyüdükçe fazlalık küçülür: $${list.map((n) => f(n + k, n)).join(' > ')}$.` : `Üçünün de eksiği ${k} parça; payda büyüdükçe eksik küçülür: $${list.map((n) => f(n, n + k)).join(' < ')}$.`}</Live>
  </>;
}

const CETVEL = [[2, 5], [-2, 1], [0, 1]];
/** İki sayı arası n eş parça: bir adımın boyu ve k adım sonraki nokta. */
function Cetvel({ s, set }) {
  const { r, n, k } = s; const [A, B] = CETVEL[r]; const X = (v) => 48 + ((v - A) / (B - A)) * 464; const at = (j) => A + (j * (B - A)) / n; const y = 118; const step = plain(B - A, n); const val = plain(A * n + k * (B - A), n); const x = Math.min(500, Math.max(60, X(at(k))));
  return <>
    <Stage h={236} label={`${A} ile ${B} arası ${n} eş parça, ${k}. nokta ${val}`}>
      <Line from={[X(A), y]} to={[X(B), y]} width={3} />{range(0, n).map((j) => <Line key={j} from={[X(at(j)), y - 14]} to={[X(at(j)), y + 14]} color={j === k ? 'warn' : 'ink'} width={j === k ? 5 : 2.6} />)}
      {range(1, n).map((j) => <Hop key={j} from={X(at(j - 1))} to={X(at(j))} y={y - 18} up={18} color={j <= k ? 'warn' : 'line'} width={j <= k ? 3 : 2} />)}
      <T x={X(A)} y={y + 46} size={17} bold color="blue">{A < 0 ? `−${-A}` : A}</T><T x={X(B)} y={y + 46} size={17} bold color="blue">{B}</T>
      <T x={280} y={30} size={16} bold color="slate">{n + 1} çizgi, {n} aralık: adım {step}</T>
      {k > 0 && k < n && <T x={x} y={y + 48} size={19} bold color="warn">{val}</T>}
      <T x={280} y={220} size={17} bold color="warn">{A < 0 ? `−${-A}` : A} + {k} · {step} = {val}</T>
    </Stage>
    <Pills label="aralık" value={r} onChange={(v) => set({ r: v })} options={CETVEL.map(([a, b], j) => [j, `$${a}$ ile $${b}$`])} />
    <Tools><Stepper label="Eş parça" value={n} min={2} max={6} onChange={(v) => set({ n: v, k: Math.min(k, v) })} /><Stepper label="Kaçıncı adım" color="warn" value={k} min={0} max={n} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="warn">{`Aralığın boyu $${B} - ${A < 0 ? `(${A})` : A} = ${B - A}$; ${n} parçaya bölününce bir adım $${texF((B - A) / gcd(B - A, n), n / gcd(B - A, n))}$. ${A < 0 && k > 0 && at(k) < 0 ? 'Sağa gittikçe sayı büyüyor, eksisi azalıyor.' : 'Baştan say: adım sayısı çarpı adım boyu.'}`}</Live>
  </>;
}

const KARISIK = [3, 17, 8, 12, 0, 21, 6, 14, 19, 10, 5, 23, 1, 15, 9, 20, 2, 18, 7, 13, 22, 4, 16, 11];
/** 4 × 6 kareli şekil: istenen kesir parça sayısına çevrilir, boyalılar toplanıp eksik sayılır. */
function Boya({ s, set }) {
  const { p, b, t } = s; const [n, d] = split(p); const goal = (24 * n) / d; const lack = goal - b; const on = (c) => (t ? c < b : KARISIK.indexOf(c) < b);
  return <>
    <Stage h={232} label={`24 parçanın ${b} tanesi boyalı, hedef ${goal}`}>
      {range(0, 23).map((c) => { const need = t && c >= b && c < goal; const over = t && c < b && c >= goal; return <Tile key={c} x={20 + (c % 6) * 50} y={18 + Math.floor(c / 6) * 50} w={46} h={46} rx={5} color={need ? 'warn' : over ? 'bad' : on(c) ? 'blue' : 'line'} strong={on(c)} dashed={need} />; })}
      <T x={344} y={52} size={17} bold anchor="start" color="green">{n}/{d} = {goal}/24</T><T x={344} y={100} size={16} bold anchor="start" color="blue">boyalı: {b}</T>
      <T x={344} y={148} size={17} bold anchor="start" color={lack > 0 ? 'warn' : lack ? 'bad' : 'green'}>{lack > 0 ? `${lack} parça daha` : lack ? `${-lack} parça fazla` : 'tamam'}</T>
    </Stage>
    <Pills label="hedef" value={p} onChange={(v) => set({ p: v })} options={['1/2', '2/3', '3/4', '5/8', '5/6'].map((v) => [v, `$\\frac{${v[0]}}{${v[2]}}$`])} />
    <Tools><Stepper label="Boyalı" color="blue" value={b} min={6} max={20} onChange={(v) => set({ b: v })} /><Switch label="boyalıları topla" checked={t} onChange={(v) => set({ t: v })} /></Tools>
    <Live color={lack ? 'warn' : 'green'}>{`$${f(n, d)} = ${f(goal, 24)}$: şekil 24 parça, hedef ${goal}. ${lack > 0 ? `$${goal} - ${b} = ${lack}$ parça daha boyanacak.` : lack ? `Hedef ${-lack} parça aşıldı.` : 'Boyalı kısım tam hedefte.'}`}</Live>
  </>;
}

const ESLE = [[[2, 5, 8], [11, 18, 1], [9, 13, 7]], [[3, 7, 4], [11, 17, 15], [8, 10, 11]]];
/** Paydaları aynı iki toplam: alt alta gelen kesirlerin farkı tam sayıdır. */
function Esle({ s, set }) {
  const { i, n } = s; const [A, B, D] = ESLE[i]; const diff = D.map((d, j) => (B[j] - A[j]) / d); const sum = diff.reduce((t, v) => t + v, 0); const X = (j) => 170 + j * 130; const show = (v) => (v < 0 ? `−${-v}` : `+${v}`);
  return <>
    <Stage h={284} label={`B eksi A: ${diff.join(', ')}`}>
      <T x={20} y={56} size={19} bold anchor="start" color="blue" className="mid">A =</T><T x={20} y={140} size={19} bold anchor="start" color="red" className="mid">B =</T><T x={20} y={216} size={15} bold anchor="start" color="green" className="mid">B − A</T>
      {D.map((d, j) => <g key={j}>{j < n && <rect x={X(j) - 44} y={14} width={88} height={236} rx={14} fill={soft('green', 12)} stroke={tone('green')} strokeWidth="1.6" />}<Kes x={X(j)} y={56} n={A[j]} d={d} color="blue" size={18} /><Kes x={X(j)} y={140} n={B[j]} d={d} color="red" size={18} />{j > 0 && [56, 140].map((y) => <T key={y} x={X(j) - 65} y={y} size={20} color="slate" className="mid">+</T>)}{j < n && <T x={X(j)} y={216} size={22} bold color={diff[j] < 0 ? 'bad' : 'green'} className="mid">{show(diff[j])}</T>}</g>)}
      <T x={280} y={276} size={17} bold color={n === 3 ? 'green' : 'slate'}>{n === 3 ? `B = A ${sum < 0 ? '−' : '+'} ${Math.abs(sum)}` : 'paydalar alt alta aynı'}</T>
    </Stage>
    <Pills label="toplamlar" value={i} onChange={(v) => set({ i: v, n: 0 })} options={[[0, 'birinci'], [1, 'ikinci']]} />
    <Tools><Stepper label="Eşleşen sütun" color="green" value={n} min={0} max={3} onChange={(v) => set({ n: v })} /></Tools>
    <Live color={n === 3 ? 'green' : 'navy'}>{n === 0 ? 'Toplamları hesaplamak uzun sürer; soru yalnız aradaki farkı istiyor.' : `$${f(B[n - 1], D[n - 1])} - ${f(A[n - 1], D[n - 1])} = ${f(B[n - 1] - A[n - 1], D[n - 1])} = ${diff[n - 1]}$.${n === 3 ? ` Üç fark: $${diff.map((v, j) => (j ? (v < 0 ? `- ${-v}` : `+ ${v}`) : v)).join(' ')} = ${sum}$.` : ''}`}</Live>
  </>;
}

const KARMA = [['2', '7'], ['1', '36'], ['35', '4'], ['', '5']];
/** Devretmeyen kısmı olan devirli sayı: iki kaydırma, aynı kuyruk, farkta tam sayı. */
function Karma({ s, set }) {
  const { i, m } = s; const [pre, rep] = KARMA[i]; const lo = 10 ** pre.length; const hi = lo * 10 ** rep.length; const digits = pre + rep.repeat(10); const cell = 36; const comma = 236; const D = hi - lo; const N = Number(pre + rep) - Number(pre || 0); const g = gcd(N, D);
  const row = (y, shift) => { const whole = digits.slice(0, shift).replace(/^0+(?=\d)/, '') || '0'; const tail = digits.slice(shift, shift + 8); return <g>{[...whole].map((c, j) => <Tile key={`w${j}`} x={comma - 6 - (whole.length - j) * cell} y={y} w={cell - 4} h={44} rx={7} color="green" label={c} size={17} />)}<circle cx={comma} cy={y + 44} r="5" fill={tone('ink')} />{[...tail].map((c, j) => { const fixed = shift + j < pre.length; return <Tile key={j} x={comma + 8 + j * cell} y={y} w={cell - 4} h={44} rx={7} color={fixed ? 'warn' : 'blue'} strong={fixed} opacity={m === 2 ? 0.35 : 1} label={c} size={17} />; })}<T x={536} y={y + 22} size={17} bold className="mid" opacity={m === 2 ? 0.35 : 1}>…</T>{m === 2 && <Line from={[comma + 10, y + 22]} to={[528, y + 22]} color="bad" width={3} />}</g>; };
  const name = (k) => `${k === 1 ? '' : k}x`;
  return <>
    <Stage h={236} label={`Devirli sayı: ${D}x = ${N}`}>
      {m === 0 ? <><T x={18} y={52} size={18} bold anchor="start" className="mid">x</T>{row(30, 0)}<T x={280} y={128} size={15} bold color="blue">mavi: devreden</T>{pre && <T x={280} y={164} size={15} bold color="warn">turuncu: devretmeyen</T>}</>
        : <><T x={18} y={42} size={17} bold anchor="start" className="mid">{name(hi)}</T>{row(20, pre.length + rep.length)}<T x={18} y={112} size={17} bold anchor="start" className="mid">{name(lo)}</T>{row(90, pre.length)}<Line from={[18, 150]} to={[542, 150]} color="line" />
          <T x={280} y={184} size={19} bold color={m === 2 ? 'green' : 'slate'}>{m === 2 ? `${D}x = ${N}` : 'virgülden sonrası aynı'}</T>{m === 2 && <T x={280} y={222} size={15} bold color="slate">{rep.length} devreden: {'9'.repeat(rep.length)}{pre ? `, ${pre.length} devretmeyen: ${'0'.repeat(pre.length)}` : ''}</T>}</>}
    </Stage>
    <Pills label="sayı" value={i} onChange={(v) => set({ i: v, m: 0 })} options={KARMA.map(([a, b], j) => [j, `$0{,}${a}\\overline{${b}}$`])} />
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'sayı'], [1, 'iki kez kaydır'], [2, 'çıkar']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? `$x = 0{,}${digits.slice(0, 7)}\\dots$` : m === 1 ? `${pre ? `$${name(lo)}$: kuyruk virgülün hemen arkasına geldi. ` : ''}$${name(hi)}$: kuyruk bir devir daha kaydı, görüntüsü değişmedi.` : `$${pre ? `${name(hi)} - ${name(lo)} = ${Number(pre + rep)} - ${Number(pre)}` : `${name(hi)} - x = ${Number(rep)}`}$, yani $x = ${f(N, D)}${g > 1 ? ` = ${f(N / g, D / g)}` : ''}$.`}</Live>
  </>;
}

const VIRGUL = [[60, 5], [90, 15], [240, 30]];
/** Pay ve payda aynı 10 kuvvetiyle büyür: şerit resmi hiç değişmez, yalnız etiketler değişir. */
function Virgul({ s, set }) {
  const { i, k } = s; const [P, Q] = VIRGUL[i]; const n = P / Q; const w = 504 / n; const v = (a) => say((a * 10 ** k) / 100);
  return <>
    <Stage h={244} label={`${v(P)} bölü ${v(Q)} = ${n}`}>
      <Tile x={28} y={36} w={504} h={48} rx={8} color="blue" label={v(P)} size={20} />
      {range(0, n - 1).map((j) => <Tile key={j} x={28 + j * w + 1} y={96} w={w - 2} h={48} rx={6} color="warn" strong={j === 0} label={w > 54 ? v(Q) : ''} size={14} />)}
      <Span from={29} to={27 + w} y={150} color="warn" below /><T x={28} y={190} size={16} bold anchor="start" color="warn">bir parça {v(Q)}</T><T x={532} y={190} size={16} bold anchor="end" color="green">{n} parça</T>
      <T x={280} y={232} size={18} bold>{v(P)} : {v(Q)} = {n}</T>
    </Stage>
    <Pills label="bölme" value={i} onChange={(j) => set({ i: j, k: 0 })} options={VIRGUL.map(([a, b], j) => [j, `$${tex(a / 100)} : ${tex(b / 100)}$`])} />
    <Tools><Stepper label="Virgülü kaydır" value={k} min={0} max={2} onChange={(x) => set({ k: x })} /></Tools>
    <Live color={k === 2 ? 'green' : 'navy'}>{k === 0 ? `“$${tex(P / 100)}$ içinde kaç tane $${tex(Q / 100)}$ var?” Şerit ${n} parçaya bölündü.` : `İki sayı da ${10 ** k} katına çıktı: $${f(tex(P / 100), tex(Q / 100))} = ${f(tex((P * 10 ** k) / 100), tex((Q * 10 ** k) / 100))}$. Şekil aynı, cevap yine ${n}.`}</Live>
  </>;
}

/** 5 / (1 − 2/(x + 1)): iki payda var, ikisi de ayrı ayrı 0 olabilir. */
function Yokla({ s, set }) {
  const { x, all } = s; const low = x + 1; const top = low === 0 ? null : [low - 2, low]; const dead = low === 0 ? 'alt' : top[0] === 0 ? 'ust' : ''; const X = (v) => 280 + v * 46; const signed2 = (v) => (v < 0 ? `(−${-v})` : v);
  return <>
    <Stage h={262} label={`x = ${x}: ${dead ? 'tanımsız' : 'tanımlı'}`}>
      <Card x={20} y={14} w={250} h={86} title="2. yokla: üstteki payda" value={low === 0 ? 'buraya çıkamadın' : `1 − 2/${signed2(low)} = ${plain(low < 0 ? -top[0] : top[0], Math.abs(low))}`} color={dead === 'ust' ? 'bad' : dead ? 'slate' : 'green'} strong={dead === 'ust'} size={16} />
      <Card x={290} y={14} w={250} h={86} title="1. yokla: en alttaki payda" value={`${x < 0 ? `−${-x}` : x} + 1 = ${low < 0 ? `−${-low}` : low}`} color={dead === 'alt' ? 'bad' : 'green'} strong={dead === 'alt'} size={18} />
      <T x={280} y={136} size={17} bold color={dead ? 'bad' : 'green'}>{dead ? 'payda 0: ifade çöktü' : 'iki payda da sağlam'}</T>
      <Axis map={X} min={-5} max={5} y={206} size={14} />{(all ? [-1, 1] : []).map((v) => <g key={v}><circle cx={X(v)} cy={202} r="7" fill={tone('bad')} /><T x={X(v)} y={184} size={13} bold color="bad">0</T></g>)}<Dot x={X(x)} y={200} r={9} color={dead ? 'bad' : 'green'} ms={400} />
      <T x={X(x)} y={180} size={16} bold color={dead ? 'bad' : 'green'}>x</T>
    </Stage>
    <Tools><Stepper label="$x$" value={x} min={-5} max={5} onChange={(v) => set({ x: v })} /><Switch label="yasak değerleri göster" checked={all} onChange={(v) => set({ all: v })} /></Tools>
    <Live color={dead ? 'bad' : 'green'}>{`$\\dfrac{5}{1 - \\frac{2}{x + 1}}$, $x = ${x}$: ${dead === 'alt' ? 'en alttaki payda 0 oldu.' : dead ? 'alttaki payda 2, sorun yok; ama üstteki payda 0 oldu.' : `ifade $${texR(5 * low, top[0])}$ eder.`}`}</Live>
  </>;
}

/** 1/4 < 2/x < 4/5: ters çevrilince üç nokta da yer değiştirir, sıra döner. */
function Ters({ s, set }) {
  const { x, flip } = s; const U = (v) => 40 + v * 420; const V = (v) => 40 + v * 92; const [y1, y2] = [66, 196]; const ok = x > 2.5 && x < 8; const c = ok ? 'green' : 'bad';
  return <>
    <Stage h={252} label={`2/${x} kesri 1/4 ile 4/5 arasında ${ok ? '' : 'değil'}`}>
      <Line from={[U(0), y1]} to={[U(1.15), y1]} width={2.4} /><Line from={[U(1 / 4), y1]} to={[U(4 / 5), y1]} color="green" width={8} opacity={0.35} />
      <Dot x={U(1 / 4)} y={y1} r={9} color="blue" hollow /><Dot x={U(4 / 5)} y={y1} r={9} color="red" hollow /><Dot x={U(2 / x)} y={y1} r={11} color={c} ms={400} />
      <T x={U(1 / 4)} y={y1 - 26} size={16} bold color="blue">1/4</T><T x={U(4 / 5)} y={y1 - 26} size={16} bold color="red">4/5</T><T x={552} y={y1 - 26} size={15} bold anchor="end" color={c}>nokta 2/{x}</T>
      {flip && <><Line from={[U(1 / 4), y1 + 12]} to={[V(4), y2 - 12]} color="blue" dashed /><Line from={[U(4 / 5), y1 + 12]} to={[V(5 / 4), y2 - 12]} color="red" dashed /><Line from={[U(2 / x), y1 + 13]} to={[V(x / 2), y2 - 13]} color={c} width={2.6} />
        <Line from={[V(0), y2]} to={[V(5.4), y2]} width={2.4} /><Line from={[V(5 / 4), y2]} to={[V(4), y2]} color="green" width={8} opacity={0.35} /><Dot x={V(4)} y={y2} r={9} color="blue" hollow /><Dot x={V(5 / 4)} y={y2} r={9} color="red" hollow /><Dot x={V(x / 2)} y={y2} r={11} color={c} ms={400} />
        <T x={V(4)} y={y2 + 40} size={16} bold color="blue">4</T><T x={V(5 / 4)} y={y2 + 40} size={16} bold color="red">5/4</T><T x={552} y={y2 + 40} size={15} bold anchor="end" color={c}>nokta {x}/2</T></>}
    </Stage>
    <Tools><Stepper label="$x$" color={c} value={x} min={2} max={10} onChange={(v) => set({ x: v })} /><Switch label="hepsini ters çevir" checked={flip} onChange={(v) => set({ flip: v })} /></Tools>
    <Live color={c}>{flip ? `$${f(5, 4)} < \\dfrac{x}{2} < 4$, 2 ile çarp: $2{,}5 < x < 8$. ${ok ? `${x} bu aralıkta.` : `${x} dışarıda.`}` : `$${f(1, 4)} < \\dfrac{2}{x} < ${f(4, 5)}$: $x$ paydada, büyüdükçe kesir küçülüyor. $x = ${x}$ ${ok ? 'aralıkta' : 'dışarıda'}.`}</Live>
  </>;
}

const HARF = [[2, 3, 4], [3, 4, 5], [1, 2, 3]];
/** abc eş parçada 1/ab tam c parça, 1/bc tam a parça, 1/ac tam b parça tutar. */
function Harf({ s, set }) {
  const { i, sum } = s; const [a, b, c] = HARF[i]; const N = a * b * c; const cell = 340 / N; const x0 = 96; const rows = [[a * b, c, 'c', 'red'], [b * c, a, 'a', 'blue'], [a * c, b, 'b', 'green']]; const total = a + b + c; const g = gcd(total, N); let from = 0;
  const grid = (y) => <path d={range(1, N - 1).map((k) => `M${x0 + k * cell},${y}v36`).join('')} stroke={tone('ink')} strokeWidth=".7" opacity=".4" />;
  return <>
    <Stage h={248} label={`1/${a * b} + 1/${b * c} + 1/${a * c} = ${total}/${N}`}>
      {rows.map(([d, n, letter, color], j) => { const y = 14 + j * 50; return <g key={j}><T x={16} y={y + 18} size={17} bold anchor="start" color={color} className="mid">1/{d}</T><rect x={x0} y={y} width={340} height={36} fill="var(--surface)" stroke={tone('slate')} strokeWidth="1.4" /><rect x={x0} y={y} width={n * cell} height={36} fill={soft(color, 52)} />{grid(y)}<T x={448} y={y + 18} size={15} bold anchor="start" color={color} className="mid">{letter} = {n}</T></g>; })}
      {sum && <><T x={10} y={192} size={14} bold anchor="start" className="mid">toplam</T><rect x={x0} y={174} width={340} height={36} fill="var(--surface)" stroke={tone('ink')} strokeWidth="1.8" />{rows.map(([, n, , color], j) => { const at = from; from += n; return <rect key={j} x={x0 + at * cell} y={174} width={n * cell} height={36} fill={soft(color, 52)} />; })}{grid(174)}<T x={448} y={192} size={17} bold anchor="start" color="purple" className="mid">{total}/{N}</T></>}
      <T x={x0 + 170} y={238} size={14} bold color="slate">bütün: {a} · {b} · {c} = {N} parça</T>
    </Stage>
    <Pills label="$a, b, c$" value={i} onChange={(v) => set({ i: v })} options={HARF.map((t, j) => [j, t.join(', ')])} />
    <Tools><Act main onClick={() => set({ sum: !sum })}>{sum ? 'Ayır' : 'Parçaları birleştir'}</Act></Tools>
    <Live color="purple">{sum ? `$\\dfrac{a + b + c}{abc} = ${f(total, N)}${g > 1 ? ` = ${f(total / g, N / g)}` : ''}$. Pay, üç harfin toplamı.` : `$\\dfrac{1}{ab} = ${f(1, a * b)}$ kesrinde $c$ eksik; bütünü ${N} parçaya bölünce tam $c = ${c}$ parça tutar.`}</Live>
  </>;
}

/** İki uydurma kural: 0,a : 0,b onda birleri sayar; a·b/(a+b) ters çevrilince iki birim kesrin toplamıdır. */
function Kural({ s, set }) {
  const { m, a, b } = s; const tenth = m === 'onda'; const g = gcd(a, b); const W = 440; const unit = W / 9; const g2 = gcd(a * b, a + b); const L = 480;
  return <>
    <Stage h={224} label={tenth ? `0,${a} bölü 0,${b}` : `${a} ile ${b} için a·b/(a+b)`}>
      {tenth ? <>{[[a, 'blue', 26], [b, 'red', 98]].map(([n, color, y]) => <g key={color}><T x={16} y={y + 24} size={17} bold anchor="start" color={color} className="mid">0,{n}</T>{range(0, n - 1).map((j) => <Tile key={j} x={96 + j * unit} y={y} w={unit - 4} h={48} rx={7} color={color} label={unit > 44 ? '0,1' : ''} size={12} />)}</g>)}<T x={280} y={196} size={19} bold color="green">{a} parça : {b} parça = {plain(a, b)}</T></>
        : <><Tile x={40} y={30} w={L * (1 / a) - 2} h={50} rx={6} color="blue" label={L / a > 50 ? `1/${a}` : ''} size={16} /><Tile x={40 + L / a} y={30} w={L / b - 2} h={50} rx={6} color="red" label={L / b > 50 ? `1/${b}` : ''} size={16} /><Tile x={40} y={88} w={L * (1 / a + 1 / b) - 2} h={50} rx={6} color="green" /><T x={280} y={168} size={16} bold color="slate">1/sonuç = {plain(a + b, a * b)}</T><T x={280} y={208} size={19} bold color="green">sonuç = {plain(a * b, a + b)}</T></>}
    </Stage>
    <Pills label="kural" value={m} onChange={(v) => set(v === 'onda' ? { m: v } : { m: v, a: Math.max(a, 2), b: Math.max(b, 2) })} options={[['onda', '$a \\blacktriangle b = \\dfrac{0{,}a}{0{,}b}$'], ['ters', '$a \\blacklozenge b = \\dfrac{a \\cdot b}{a + b}$']]} />
    <Tools><Stepper label="$a$" color="blue" value={a} min={tenth ? 1 : 2} max={9} onChange={(v) => set({ a: v })} /><Stepper label="$b$" color="red" value={b} min={tenth ? 1 : 2} max={9} onChange={(v) => set({ b: v })} /></Tools>
    <Live color="green">{tenth ? `$\\dfrac{0{,}${a}}{0{,}${b}} = ${f(a, b)}${g > 1 ? ` = ${texF(a / g, b / g)}` : ''}$. Parçaların hepsi $0{,}1$; kaç tane olduklarına bakmak yeter.` : `$${f(1, a)} + ${f(1, b)} = ${f(a + b, a * b)}$; tersi $${f(a * b, a + b)}${g2 > 1 ? ` = ${texF((a * b) / g2, (a + b) / g2)}` : ''}$.`}</Live>
  </>;
}

/** 20 cm'lik raf: 3,2 cm'lik kalınlar, 1,2 cm'lik inceler. Hesap onda birle, tam sayılarla. */
function Raf({ s, set }) {
  const { n, k } = s; const u = 2.52; const gap = 200 - 32 * n - 12 * k; const most = (v) => Math.floor((200 - 32 * v) / 12); const x0 = 28; const cm = (v) => say(v / 10); const end = x0 + (200 - gap) * u;
  return <>
    <Stage h={252} label={`Rafta ${n} kalın, ${k} ince kitap; boşluk ${cm(gap)} cm`}>
      {range(0, n - 1).map((j) => <Tile key={j} x={x0 + j * 32 * u + 1} y={52} w={32 * u - 2} h={126} rx={5} color="blue" label="3,2" size={16} />)}
      {range(0, k - 1).map((j) => <Tile key={j} x={x0 + (32 * n + j * 12) * u + 1} y={74} w={12 * u - 2} h={104} rx={4} color="warn" strong />)}
      <rect x={16} y={180} width={528} height={14} rx="4" fill={tone('olive')} />{[16, 532].map((x) => <rect key={x} x={x} y={30} width={12} height={152} fill={tone('olive')} />)}
      {gap > 0 ? <><Arrow from={[end + 3, 40]} to={[531, 40]} color="green" both head={7} /><T x={Math.min(500, (end + 532) / 2)} y={28} size={15} bold color="green">{cm(gap)} cm</T></> : <T x={280} y={34} size={16} bold color="green">boşluk kalmadı</T>}
      <T x={28} y={232} size={15} bold anchor="start" color="blue">dolu: {cm(200 - gap)} cm</T><T x={532} y={232} size={15} bold anchor="end" color="warn">ince: {k} kitap</T>
    </Stage>
    <Tools><Stepper label="Kalın (3,2 cm)" color="blue" value={n} min={1} max={6} onChange={(v) => set({ n: v, k: Math.min(k, most(v)) })} /><Stepper label="İnce (1,2 cm)" color="warn" value={k} min={0} max={most(n)} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="green">{k === 0 ? `Raf 20 cm; kalınlar $${n} \\cdot 3{,}2 = ${tex(3.2 * n)}$ cm tuttu. Boşluk $${tex(gap / 10)}$ cm.` : `Kalınlardan sonra $${tex((200 - 32 * n) / 10)}$ cm vardı. ${k} ince kitap $${tex(1.2 * k)}$ cm doldurdu${gap ? `, $${tex(gap / 10)}$ cm kaldı.` : `: $${tex((200 - 32 * n) / 10)} : 1{,}2 = ${200 - 32 * n} : 12 = ${k}$.`}`}</Live>
  </>;
}

export default {
  izgara: Izgara, carp: Carp, sigdir: Sigdir, sirala: Sirala, devirli: Devirli,
  gotur: Gotur, kareler: Kareler, durbun: Durbun, fark: Fark, cetvel: Cetvel, boya: Boya, esle: Esle, karma: Karma, virgul: Virgul, yokla: Yokla, ters: Ters, harf: Harf, kural: Kural, raf: Raf,
};
