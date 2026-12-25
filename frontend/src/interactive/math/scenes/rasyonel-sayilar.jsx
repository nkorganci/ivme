import { Act, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, tone, soft } from '../kit.jsx';
import { gcd, lcm } from '../make.js';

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
    <Live color="green">{`$${texF(p, q)} \\approx ${v.toFixed(3).replace('.', '{,}')}$. ${MARKS.some(([m]) => Math.abs(m - v) < 1e-9) ? 'Tam bir eşiğin üstünde.' : `${less ? `${less[1]} sayısından büyük` : ''}${less && more ? ', ' : ''}${more ? `${more[1]} sayısından küçük` : ''}.`} Bire $${texF(q - p, q)}$ kaldı.`}</Live>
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

export default { izgara: Izgara, carp: Carp, sigdir: Sigdir, sirala: Sirala, devirli: Devirli };
