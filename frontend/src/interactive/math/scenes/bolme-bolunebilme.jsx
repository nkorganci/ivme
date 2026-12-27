import { Act, Arrow, Live, Pills, Range, Stage, Stepper, T, Tools, tone, soft } from '../kit.jsx';
import { ek } from '../make.js';

/** Her sütun B kişilik bir kutu: dolanlar yeşil, dolmayan turuncu. */
function Kutu({ s, set }) {
  const { A, B } = s; const C = Math.floor(A / B); const K = A % B; const groups = C + (K ? 1 : 0);
  const dx = Math.min(40, 510 / Math.max(groups, 1)); const dy = 22; const r = Math.min(8, dx * 0.3); const pad = r + 4; const base = 124 + ((B - 1) * dy) / 2;
  const x = (g) => 280 - ((groups - 1) * dx) / 2 + g * dx; const y = (i) => base - i * dy;
  return <>
    <Stage h={264} label={`${A} nesne, ${B} kişilik kutular`}>
      {Array.from({ length: groups }, (_, g) => { const full = g < C; return <rect key={`g${g}`} x={x(g) - pad} y={y(B - 1) - pad} width={2 * pad} height={(B - 1) * dy + 2 * pad} rx={pad} fill={soft(full ? 'green' : 'warn', 14)} stroke={tone(full ? 'green' : 'warn')} strokeWidth="1.8" strokeDasharray={full ? undefined : '5 4'} />; })}
      {K > 0 && Array.from({ length: B - K }, (_, i) => <circle key={`b${i}`} cx={x(C)} cy={y(K + i)} r={r} fill="var(--surface)" stroke={tone('warn')} strokeWidth="1.4" strokeDasharray="3 3" />)}
      {Array.from({ length: A }, (_, i) => { const g = Math.floor(i / B); return <circle key={i} cx={x(g)} cy={y(i % B)} r={r} fill={tone(g < C ? 'green' : 'warn')} />; })}
      <T x={280} y={254} size={16} bold><tspan fill={tone('green')}>{C} tam kutu</tspan>{K ? <> + <tspan fill={tone('warn')}>{K} artan</tspan></> : ', artan yok'}</T>
    </Stage>
    <Tools><Stepper label="Sayı" value={A} min={0} max={48} onChange={(v) => set({ A: v })} /><Stepper label="Bölen" color="green" value={B} min={2} max={9} onChange={(v) => set({ B: v })} /></Tools>
    <Live color={K ? 'warn' : 'green'}>{`$${A} = ${B} \\cdot ${C} + ${K}$. ${K ? (K === B - 1 ? `Kalan en büyük değerinde: kutuda tek boş yer var.` : `Kutunun dolmasına ${B - K} yer var.`) : 'Kalan 0: tam bölünür.'}`}</Live>
  </>;
}

const U = 7.4;
/** Yüzlük = 99 yeşil + 1 turuncu, onluk = 9 yeşil + 1 turuncu; t = 1’de turuncular m’erli dizilir. */
function Dokuz({ s, set, go }) {
  const { a, b, c, m, t } = s; const top = 24; const n = 100 * a + 10 * b + c; const S = a + b + c; const K = S % m;
  const flat = (i) => 18 + i * (10 * U + 8); const rod = (j) => 18 + 4 * (10 * U + 8) + 14 + j * (U + 6); const xc = rod(9) + 12;
  const from = [...Array.from({ length: a }, (_, i) => [flat(i) + 9 * U, top + 9 * U]), ...Array.from({ length: b }, (_, j) => [rod(j), top + 9 * U]), ...Array.from({ length: c }, (_, k) => [xc, top + (9 - k) * U])];
  const cell = 16; const gap = m === 9 ? 16 : 9; const width = S * (cell + 2) + Math.max(0, Math.ceil(S / m) - 1) * gap; const x0 = 280 - width / 2;
  const goal = (i) => [x0 + i * (cell + 2) + Math.floor(i / m) * gap, 164]; const mix = (p, q) => p + (q - p) * t; const fade = 1 - 0.86 * t;
  const grid = (x, w) => { let d = ''; for (let i = 1; i < w; i += 1) d += `M${x + i * U},${top}v${10 * U}`; for (let j = 1; j < 10; j += 1) d += `M${x},${top + j * U}h${w * U}`; return d; };
  const part = (x, w, key) => <g key={key} opacity={fade}><rect x={x} y={top} width={w * U} height={10 * U} rx="1.5" fill={soft('green', 34)} stroke={tone('green')} strokeWidth="1.4" /><path d={grid(x, w)} stroke={tone('green')} strokeWidth=".5" opacity=".6" /></g>;
  const change = (patch) => set({ ...patch, t: 0 });
  return <>
    <Stage h={244} label={`${n} sayısında 9’un katları ve artan küpler`}>
      {Array.from({ length: a }, (_, i) => part(flat(i), 10, `h${i}`))}{Array.from({ length: b }, (_, j) => part(rod(j), 1, `t${j}`))}
      {t > 0.98 && Array.from({ length: Math.floor(S / m) }, (_, g) => { const [x, y] = goal(g * m); return <rect key={`g${g}`} x={x - 4} y={y - 5} width={m * (cell + 2) + 6} height={cell + 10} rx="7" fill={soft('green', 16)} stroke={tone('green')} strokeWidth="1.8" />; })}
      {from.map((p, i) => { const q = goal(i); const size = U + (cell - U) * t; const done = t > 0.98 && i < S - K; return <rect key={i} x={mix(p[0], q[0])} y={mix(p[1], q[1])} width={size} height={size} rx="1.8" fill={tone(done ? 'green' : 'warn')} stroke="var(--surface)" strokeWidth=".8" />; })}
      <T x={170} y={126} size={14} bold color="green" opacity={fade}>{a} · 99</T><T x={rod(4)} y={126} size={14} bold color="green" opacity={fade}>{b} · 9</T>
      <T x={280} y={226} size={17} bold>{a} + {b} + {c} = <tspan fill={tone('warn')}>{S}</tspan> turuncu küp</T>
    </Stage>
    <Tools><Stepper label="Yüzler" value={a} min={1} max={4} onChange={(v) => change({ a: v })} /><Stepper label="Onlar" value={b} min={0} max={9} onChange={(v) => change({ b: v })} /><Stepper label="Birler" value={c} min={0} max={9} onChange={(v) => change({ c: v })} /></Tools>
    <Tools><Pills label="Grup" value={m} onChange={(v) => set({ m: v })} options={[[9, '9’arlı'], [3, '3’erli']]} /><Act main onClick={() => go({ ...s, t: t > 0.5 ? 0 : 1 }, 1300)}>{t > 0.5 ? 'Geri koy' : 'Dokuzları ayır'}</Act></Tools>
    <Live color={t > 0.98 ? (K ? 'warn' : 'green') : 'navy'}>{t > 0.98 ? `$${n} = (${a} \\cdot 99 + ${b} \\cdot 9) + ${S}$. ${S} küpü ${ek(m, 'erli')} diz: ${K ? `**${K}** artar. Kalan ${K}.` : `hiç artmaz. ${n}, ${ek(m, 'e')} tam bölünür.`}` : `$${n} = ${a} \\cdot 100 + ${b} \\cdot 10 + ${c}$. Yeşiller 9’un katı.`}</Live>
  </>;
}

/** Ön kısım 10’un ya da 100’ün katı; kalanı yalnız kuyruk belirler. */
function Kuyruk({ s, set }) {
  const { front, tail, m } = s; const n = 100 * front + tail; const text = `${front}${String(tail).padStart(2, '0')}`; const k = m === 4 ? 2 : 1; const T0 = m === 4 ? tail : tail % 10; const K = T0 % m; const Q = Math.floor(T0 / m);
  const cols = Q + (K ? 1 : 0); const dx = Math.min(21, 520 / Math.max(cols, 1)); const x0 = 280 - ((cols - 1) * dx) / 2; const unit = 100 / 10;
  return <>
    <Stage h={292} label={`${n} sayısının ön kısmı ve kuyruğu`}>
      {[...text].map((d, i) => { const last = i >= 4 - k; return <g key={i}><rect x={30 + i * 58} y={16} width={50} height={64} rx="12" fill={soft(last ? 'warn' : 'green', 18)} stroke={tone(last ? 'warn' : 'green')} strokeWidth="2.4" /><T x={55 + i * 58} y={49} size={27} bold color={last ? 'warn' : 'green'} className="mid">{d}</T></g>; })}
      <T x={30} y={110} size={13} anchor="start" bold color="green">ön kısım: {m === 4 ? '100’ün' : '10’un'} katı</T>
      {m === 4 ? <g>{[0, 1, 2, 3].map((q) => <rect key={q} x={360 + (q % 2) * 5 * unit} y={8 + Math.floor(q / 2) * 5 * unit} width={5 * unit} height={5 * unit} fill={soft('green', q % 3 ? 16 : 40)} stroke={tone('green')} strokeWidth="1.8" />)}<path d={Array.from({ length: 9 }, (_, i) => `M${360 + (i + 1) * unit},8v${10 * unit}M360,${8 + (i + 1) * unit}h${10 * unit}`).join('')} stroke={tone('green')} strokeWidth=".5" opacity=".55" /><T x={474} y={62} size={14} anchor="start" bold color="green">4 · 25</T></g>
        : <g>{Array.from({ length: 10 / m }, (_, q) => <rect key={q} x={330 + q * m * 20} y={34} width={m * 20} height={20} fill={soft('green', q % 2 ? 16 : 40)} stroke={tone('green')} strokeWidth="1.8" />)}<path d={Array.from({ length: 9 }, (_, i) => `M${330 + (i + 1) * 20},34v20`).join('')} stroke={tone('green')} strokeWidth=".6" opacity=".6" /><T x={430} y={86} size={14} bold color="green">10 = {m} · {10 / m}</T></g>}
      {Array.from({ length: Q }, (_, g) => <rect key={`g${g}`} x={x0 + g * dx - dx / 2 + 1} y={150} width={dx - 2} height={m * 20 + 2} rx="7" fill={soft('green', 14)} stroke={tone('green')} strokeWidth="1.3" />)}
      {Array.from({ length: T0 }, (_, i) => { const g = Math.floor(i / m); return <circle key={i} cx={x0 + g * dx} cy={161 + (i % m) * 20} r={Math.min(6.5, dx * 0.34)} fill={tone(g < Q ? 'green' : 'warn')} />; })}
      <T x={280} y={284} size={15} bold color="warn">kuyruk {T0} = {m} · {Q}{K ? ` + ${K}` : ''}</T>
    </Stage>
    <Tools><Range label="Ön kısım" color="green" value={front} min={10} max={99} onChange={(v) => set({ front: v, seen: { ...s.seen, front: true } })} /><Range label="Son iki basamak" color="warn" value={tail} min={0} max={99} onChange={(v) => set({ tail: v })} /></Tools>
    <Pills label="Bölen" value={m} onChange={(v) => set({ m: v })} options={[2, 5, 4]} />
    <Live color={K ? 'warn' : 'green'}>{`${n} sayısının ${m} ile kalanı, ${T0} sayısının kalanıdır: **${K}**. ${K ? '' : 'Tam bölünür.'}`}</Live>
  </>;
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** 1–60 tablosu: p’nin katları mavi, q’nun katları kırmızı, ikisi birden mor. */
function Kesisim({ s, set }) {
  const { p, q } = s; const L = (p * q) / gcd(p, q); const both = Array.from({ length: Math.floor(60 / L) }, (_, i) => (i + 1) * L); const alone = gcd(p, q) === 1;
  return <>
    <Stage h={246} label={`1–60 arasında ${p} ve ${q} sayılarının katları`}>
      {Array.from({ length: 60 }, (_, i) => { const n = i + 1; const x = 6 + (i % 10) * 55; const y = 8 + Math.floor(i / 10) * 39; const P = n % p === 0; const Q = n % q === 0; const color = P && Q ? 'purple' : P ? 'blue' : Q ? 'red' : 'line';
        return <g key={n}><rect x={x} y={y} width={49} height={33} rx="8" fill={P && Q ? tone('purple') : P || Q ? soft(color, 26) : 'var(--surface)'} stroke={tone(color)} strokeWidth="1.6" /><T x={x + 24.5} y={y + 17} size={14} bold={P || Q} color={P && Q ? 'surface' : P || Q ? color : 'ink'} className="mid">{n}</T></g>; })}
    </Stage>
    <Tools><Stepper label="Mavi" color="blue" value={p} min={2} max={9} onChange={(v) => set({ p: v })} /><Stepper label="Kırmızı" color="red" value={q} min={2} max={9} onChange={(v) => set({ q: v })} /></Tools>
    <Live color="purple">{`${p} ve ${q} sayılarına birden bölünenler: ${both.slice(0, 5).join(', ')}${both.length > 5 ? '…' : '.'} Bunlar ${ek(L, 'in')} katları. ${alone ? `${p} ile ${q} aralarında asal: ikisi birlikte tam $${p} \\cdot ${q} = ${p * q}$ kuralı.` : `Ortak çarpan var; $${p} \\cdot ${q} = ${p * q}$ kuralı yerine geçmez.`}`}</Live>
  </>;
}

/** m dilimli saat: her adım tabanla çarpar, ibre kalanı gösterir. */
function Saat({ s, set }) {
  const { m, base, n } = s; const seq = [1 % m]; for (let i = 1; i <= n; i += 1) seq.push((seq[i - 1] * base) % m);
  const cx = 146; const cy = 144; const R = 104; const at = (v, rr = R) => { const a = (-90 + (360 * v) / m) * (Math.PI / 180); return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
  const now = seq[n]; let k = 0; for (let v = base % m, i = 1; i < 20 && !k; i += 1, v = (v * base) % m) if (v === 1) k = i;
  const edges = [...new Set(seq.slice(1).map((v, i) => `${seq[i]}-${v}`))].map((e) => e.split('-').map(Number)).filter(([a, b]) => a !== b);
  const big = base ** n;
  return <>
    <Stage h={288} label={`${m} dilimli kalan saati`}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth="2" />
      {edges.map(([a, b]) => { const [x1, y1] = at(a, R - 25); const [x2, y2] = at(b, R - 25); return <Arrow key={`${a}-${b}`} from={[x1, y1]} to={[x2, y2]} color="blue" width={2.2} head={8} />; })}
      {Array.from({ length: m }, (_, v) => { const [x, y] = at(v); const on = v === now; const past = seq.includes(v); return <g key={v}><circle cx={x} cy={y} r="19" fill={on ? tone('warn') : past ? soft('blue', 26) : 'var(--surface)'} stroke={tone(on ? 'warn' : past ? 'blue' : 'line')} strokeWidth="2.2" /><T x={x} y={y} size={14} bold color={on ? 'surface' : past ? 'blue' : 'ink'} className="mid">{v}</T></g>; })}
      {seq.map((v, i) => { const x = 300 + (i % 7) * 38; const y = i < 7 ? 58 : 176; return <g key={i}><T x={x} y={y} size={11} color="slate">{i}</T><rect x={x - 17} y={y + 10} width={34} height={34} rx="8" fill={i === n ? tone('warn') : v === 1 ? soft('green', 34) : soft('blue', 12)} stroke={tone(v === 1 ? 'green' : 'blue')} strokeWidth="1.5" /><T x={x} y={y + 28} size={14} bold color={i === n ? 'surface' : 'ink'} className="mid">{v}</T></g>; })}
      <T x={282} y={28} size={13} anchor="start" color="slate">üs (küçük) ve kalan (kutu)</T>
    </Stage>
    <Tools><Stepper label="Taban" value={base} min={2} max={9} onChange={(v) => set({ base: v, n: 0 })} /><Stepper label="Bölen" color="blue" value={m} min={3} max={11} onChange={(v) => set({ m: v, n: 0 })} /><Stepper label="Üs" color="warn" value={n} min={0} max={13} onChange={(v) => set({ n: v })} /></Tools>
    <Live color="warn">{`${big < 1e7 ? `$${base}^{${n}} = ${big}$. ` : ''}${m} ile kalanı **${now}**. ${k ? (n >= k ? `Tur uzunluğu ${k}: kalanlar her ${k} adımda başa döner.` : 'Kalan henüz 1’e dönmedi.') : `${base} ile ${m} ortak çarpanlı: kalan yeniden 1 olmaz.`}`}</Live>
  </>;
}

export default { kutu: Kutu, dokuz: Dokuz, kuyruk: Kuyruk, kesisim: Kesisim, saat: Saat };
