import { Act, Arrow, Line, Live, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, polar, soft, tone, trace } from '../kit.jsx';
import { ek, range, say } from '../make.js';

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

// ---------- Soru tiplerinin filmleri ----------
/** Bölme şeması ile şerit: dört koltuk aynı renkte. İki şema aynı sayıyı bölüyorsa iki şerit aynı boydadır. */
function Sema({ s, set }) {
  const { m, B, C, K, n } = s; const one = m === 'tek'; const A = B * C + K; const u = 9; const [x, y, N] = [3 * n + 1, 2 * n + 1, 6 * n + 5]; const w = 21;
  const seat = (px, py, v, color) => <Tile x={px} y={py} w={74} h={48} rx={10} color={color} label={v} size={21} />;
  const row = (top, each, count, rest, color, name) => <g><T x={48} y={top - 12} size={15} bold anchor="start" color={color}>{name}</T>
    {range(0, count - 1).map((i) => <Tile key={i} x={38 + i * each * w} y={top} w={each * w - 2} h={42} rx={6} color={color} label={each} size={15} />)}<Tile x={38 + count * each * w} y={top} w={rest * w - 2} h={42} rx={6} color="warn" strong label={rest} size={15} /></g>;
  return <>
    <Stage h={266} label={one ? `${A} bölü ${B}: bölüm ${C}, kalan ${K}` : `${N} uzunluğunda iki şerit`}>
      {one ? <>
        {seat(38, 18, A, 'navy')}{seat(138, 18, B, 'green')}{seat(138, 80, C, 'blue')}{seat(38, 98, K, 'warn')}
        <Line from={[125, 14]} to={[125, 148]} width={2.8} /><Line from={[125, 73]} to={[218, 73]} width={2.8} />
        {[['bölünen', A, 'navy'], ['bölen', B, 'green'], ['bölüm', C, 'blue'], ['kalan', K, 'warn']].map(([name, v, color], i) => <T key={name} x={272} y={38 + i * 34} size={16} bold anchor="start" color={color}>{name}: {v}</T>)}
        {range(0, C - 1).map((i) => <Tile key={i} x={38 + i * B * u} y={172} w={B * u - 2} h={42} rx={6} color="green" label={B > 2 ? B : ''} size={15} />)}{K > 0 && <Tile x={38 + C * B * u} y={172} w={K * u} h={42} rx={6} color="warn" strong label={K > 1 ? K : ''} size={15} />}
        <Span from={38} to={38 + A * u} y={222} label={A} color="navy" size={15} below />
      </> : <>
        {row(54, x, 2, 3, 'green', '2x + 3')}{row(152, y, 3, 2, 'blue', '3y + 2')}
        {[38, 38 + N * w].map((v) => <Line key={v} from={[v, 40]} to={[v, 208]} color="slate" dashed />)}
        <Span from={38} to={38 + N * w} y={216} label={`ikisi de ${N}`} color="navy" size={15} below />
      </>}
    </Stage>
    <Pills label="şema" value={m} onChange={(v) => set({ m: v })} options={[['tek', 'bir bölme'], ['iki', 'iki bölme, aynı sayı']]} />
    <Tools>{one ? <><Stepper label="Bölen" color="green" value={B} min={2} max={9} onChange={(v) => set({ B: v, K: Math.min(K, v - 1) })} /><Stepper label="Bölüm" color="blue" value={C} min={1} max={5} onChange={(v) => set({ C: v })} /><Stepper label="Kalan" color="warn" value={K} min={0} max={B - 1} onChange={(v) => set({ K: v })} /></>
      : <Stepper label="Bölünen sayı" value={n} min={1} max={3} onChange={(v) => set({ n: v })} format={(v) => 6 * v + 5} />}</Tools>
    <Live color="navy">{one ? `$${A} = ${B} \\cdot ${C} + ${K}$ ve $${K} < ${B}$.` : `$2 \\cdot ${x} + 3 = ${N}$ ve $3 \\cdot ${y} + 2 = ${N}$: $x = ${x}$, $y = ${y}$.`}</Live>
  </>;
}

/** Bölen (yeşil) ile kalan (turuncu) yan yana: kalan, bölene değdiği yerde biter. */
function Duvar({ s, set }) {
  const { m, B, y } = s; const num = m === 'sayi'; const cols = num ? range(2, 10) : range(0, 4); const div = (v) => (num ? B : v + 7); const rem = (v) => (num ? v : v * v); const ok = (v) => rem(v) < div(v);
  const best = cols.filter(ok).at(-1); const base = 194; const u = 9.6; const dx = num ? 56 : 98; const w = num ? 20 : 30; const X = (v) => (num ? 74 : 104) + (v - cols[0]) * dx; const fine = ok(y);
  return <>
    <Stage h={262} label={`Bölen ${div(y)}, kalan ${rem(y)}: ${fine ? 'olur' : 'olmaz'}`}>
      {cols.map((v) => { const good = ok(v); const on = v === y; return <g key={v} opacity={on ? 1 : 0.62}>
        {on && <rect x={X(v) - w - 5} y={10} width={2 * w + 10} height={base + 32 - 10} rx={10} fill={soft(good ? 'warn' : 'bad', 12)} stroke={tone(good ? 'warn' : 'bad')} strokeWidth="2" />}
        <rect x={X(v) - w} y={base - div(v) * u} width={w - 1} height={div(v) * u} rx={4} fill={soft('green', 40)} stroke={tone('green')} strokeWidth="1.8" />
        {rem(v) > 0 && <rect x={X(v) + 1} y={base - rem(v) * u} width={w - 1} height={rem(v) * u} rx={4} fill={tone(good ? 'warn' : 'bad')} />}
        <T x={X(v)} y={base + 24} size={15} bold color={good ? 'ink' : 'bad'}>{v}</T></g>; })}
      {num && <Line from={[48, base - B * u]} to={[548, base - B * u]} color="green" width={2.4} dashed />}<Line from={[30, base]} to={[548, base]} color="slate" />
      <T x={24} y={base + 24} size={15} bold color="slate">{num ? 'y' : 'x'}</T>
      <T x={280} y={250} size={15} bold><tspan fill={tone('green')}>bölen {div(y)}</tspan>, <tspan fill={tone(fine ? 'warn' : 'bad')}>kalan {rem(y)}</tspan></T>
    </Stage>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v, y: v === 'sayi' ? 6 : 2 })} options={[['sayi', 'sayı, kalan $y$'], ['harf', '$x + 7$, kalan $x^2$']]} />
    <Tools>{num && <Stepper label="Bölen" color="green" value={B} min={5} max={10} onChange={(v) => set({ B: v })} />}<Stepper label={num ? '$y$' : '$x$'} color="warn" value={y} min={cols[0]} max={cols.at(-1)} onChange={(v) => set({ y: v })} /></Tools>
    <Live color={fine ? 'green' : 'bad'}>{fine ? (num ? `Bölüm $y - 2$ ise bölünen $${B} \\cdot ${y - 2} + ${y} = ${B * (y - 2) + y}$. ${y === best ? `$y$ en büyük değerinde: bölünen de en büyük.` : `Kalan ${y}, bölen ${B}: yer var.`}` : `$x = ${y}$: kalan ${y * y}, bölen ${y + 7}. ${y === best ? 'Bu, son uygun değer.' : 'Olur.'}`) : `Kalan ${rem(y)}, bölen ${div(y)}: artandan bir grup daha çıkar. Bu değer olamaz.`}</Live>
  </>;
}

/** Bölüm kalana bağlıysa her artan bir gruba oturur: A = mB·k + k = (mB + 1)·k. */
function Esles({ s, set, go }) {
  const { B, k, m, t } = s; const P = 56; const dy = 20; const base = 212; const one = m * B + 1; const A = one * k; const colX = (g, j) => 46 + g * P + (m === 1 ? 0 : (j - 0.5) * 23); const top = base - B * dy; const mix = (p, q) => p + (q - p) * t; const done = t > 0.98;
  return <>
    <Stage h={262} label={`${A} nesne: ${m * k} grup ve ${k} artan`}>
      {range(0, k - 1).map((g) => <g key={g}>
        {done && <rect x={46 + g * P - 25} y={top - 13} width={50} height={B * dy + 27} rx={13} fill={soft('green', 14)} stroke={tone('green')} strokeWidth="2" />}
        {range(0, m - 1).map((j) => <g key={j}>{!done && <rect x={colX(g, j) - 10.5} y={top + 8} width={21} height={B * dy + 3} rx={10} fill={soft('blue', 14)} stroke={tone('blue')} strokeWidth="1.5" />}{range(0, B - 1).map((i) => <circle key={i} cx={colX(g, j)} cy={base - i * dy} r={7.4} fill={tone('blue')} />)}</g>)}
        <circle cx={mix(496, 46 + g * P)} cy={mix(base - g * dy, top)} r={8} fill={tone('warn')} />
      </g>)}
      {t < 0.02 && k > 0 && <T x={496} y={base - k * dy - 6} size={14} bold color="warn">artan {k}</T>}
      <T x={24} y={250} size={15} bold anchor="start" color={done ? 'green' : 'navy'}>{done ? `${k} demet, her birinde ${one}` : `${m * k} grup, her birinde ${B}`}</T>
    </Stage>
    <Pills label="koşul" value={m} onChange={(v) => set({ m: v })} options={[[1, 'bölüm = kalan'], [2, 'bölüm = 2 · kalan']]} />
    <Tools><Stepper label="Bölen" color="blue" value={B} min={3} max={8} onChange={(v) => set({ B: v, k: Math.min(k, v - 1) })} /><Stepper label="Kalan $k$" color="warn" value={k} min={0} max={B - 1} onChange={(v) => set({ k: v })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1100)}>{done ? 'Artanları çıkar' : 'Artanları oturt'}</Act></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `$${m * B} \\cdot ${k} + ${k} = ${one} \\cdot ${k} = ${A}$. $k$ en çok ${B - 1} olabilir.` : `Bölüm ${m * k}, kalan ${k}: $${B} \\cdot ${m * k} + ${k} = ${A}$.`}</Live>
  </>;
}

/** A = 5B + r, B = 4k + w: taneler kutuda, kutular kolide. Kolinin dışında kalan hep aynıdır. */
function Koli({ s, set }) {
  const { k, w, r, m } = s; const open = 5 * w + r; const A = 20 * k + open; const Q = Math.floor(open / m); const K = open % m; const X = (i) => 34 + i * 21 + Math.floor(i / m) * 10;
  const box = (x, y, color, key) => <g key={key}><rect x={x} y={y} width={19} height={80} rx={6} fill={soft(color, 20)} stroke={tone(color)} strokeWidth="1.8" />{range(0, 4).map((i) => <circle key={i} cx={x + 9.5} cy={y + 10 + i * 15} r={5.2} fill={tone(color)} />)}</g>;
  return <>
    <Stage h={272} label={`${k} koli, ${w} kutu, ${r} tane: toplam ${A}`}>
      {range(0, k - 1).map((g) => <g key={g}><rect x={18 + g * 102} y={16} width={96} height={96} rx={10} fill={soft('green', 10)} stroke={tone('green')} strokeWidth="2.4" />{range(0, 3).map((j) => box(24 + g * 102 + j * 21.6, 24, 'green', j))}</g>)}
      {k > 0 && <T x={18 + (k * 102 - 6) / 2} y={138} size={14} bold color="green">{k} koli</T>}
      {range(0, w - 1).map((j) => box(346 + j * 24, 24, 'warn', j))}{range(0, r - 1).map((i) => <circle key={i} cx={438} cy={94 - i * 15} r={6} fill={tone('red')} />)}
      <T x={472} y={52} size={14} bold anchor="start" color="warn">{w} kutu</T><T x={472} y={84} size={14} bold anchor="start" color="red">{r} tane</T>
      <T x={346} y={138} size={14} bold anchor="start">{w} · 5 + {r} = {open}</T>
      <Line from={[18, 154]} to={[542, 154]} color="line" /><T x={24} y={182} size={14} bold anchor="start" color="slate">açıktakileri {ek(m, 'erli')} diz:</T>
      {range(0, Q - 1).map((g) => <rect key={g} x={X(g * m) - 10} y={196} width={m * 21} height={28} rx={9} fill={soft('green', 16)} stroke={tone('green')} strokeWidth="1.8" />)}
      {range(0, open - 1).map((i) => <circle key={i} cx={X(i)} cy={210} r={7} fill={tone(i < Q * m ? 'green' : 'warn')} />)}
      <T x={24} y={256} size={15} bold anchor="start" color={K ? 'warn' : 'green'}>{K ? `artan ${K}` : 'artan yok'}</T>
    </Stage>
    <Tools><Stepper label="Koli" color="green" value={k} min={0} max={3} onChange={(v) => set({ k: v })} /><Stepper label="Açık kutu" color="warn" value={w} min={0} max={3} onChange={(v) => set({ w: v })} /><Stepper label="Açık tane" color="red" value={r} min={0} max={4} onChange={(v) => set({ r: v })} /></Tools>
    <Pills label="sorulan bölen" value={m} onChange={(v) => set({ m: v })} options={[4, 5, 10]} />
    <Live color="warn">{`$A = 5 \\cdot (4 \\cdot ${k} + ${w}) + ${r} = 20 \\cdot ${k} + ${open} = ${A}$. 20, ${ek(m, 'in')} katı; ${m} ile kalanı ${ek(open, 'in')} kalanı: **${K}**.`}</Live>
  </>;
}

/** x · y dikdörtgeni: m'erli şeritler tam bölünür, kalanı yalnız köşe belirler. */
function Kose({ s, set }) {
  const { m, x, y } = s; const [a, b] = [x % m, y % m]; const u = 17; const [x0, y0] = [30, 16]; const full = [x - a, y - b]; const K = (a * b) % m;
  const grid = (px, py, w, h) => `${range(1, w - 1).map((i) => `M${px + i * u},${py}v${h * u}`).join('')}${range(1, h - 1).map((j) => `M${px},${py + j * u}h${w * u}`).join('')}`;
  return <>
    <Stage h={258} label={`${x} çarpı ${y}: köşede ${a} çarpı ${b}`}>
      <rect x={x0} y={y0} width={x * u} height={y * u} fill={soft('green', 22)} stroke={tone('green')} strokeWidth="2" /><path d={grid(x0, y0, x, y)} stroke={tone('green')} strokeWidth=".6" opacity=".5" />
      {range(1, Math.floor(x / m)).map((i) => <Line key={`v${i}`} from={[x0 + i * m * u, y0]} to={[x0 + i * m * u, y0 + y * u]} color="green" width={3} />)}{range(1, Math.floor(y / m)).map((j) => <Line key={`h${j}`} from={[x0, y0 + j * m * u]} to={[x0 + x * u, y0 + j * m * u]} color="green" width={3} />)}
      {a * b > 0 && <g><rect x={x0 + full[0] * u} y={y0 + full[1] * u} width={a * u} height={b * u} fill={tone('warn')} stroke={tone('warn')} strokeWidth="2" /><path d={grid(x0 + full[0] * u, y0 + full[1] * u, a, b)} stroke="var(--surface)" strokeWidth="1" /></g>}
      <T x={x0 + (x * u) / 2} y={y0 + y * u + 26} size={14} bold>{x}</T><T x={x0 - 14} y={y0 + (y * u) / 2 + 6} size={14} bold>{y}</T>
      <T x={358} y={44} size={16} bold anchor="start" color="green">{x} = {m} · {(x - a) / m} + {a}</T><T x={358} y={82} size={16} bold anchor="start" color="green">{y} = {m} · {(y - b) / m} + {b}</T>
      <T x={358} y={132} size={16} bold anchor="start" color="warn">köşe {a} · {b} = {a * b}</T>{a * b >= m && <T x={358} y={170} size={16} bold anchor="start" color="warn">{a * b} = {m} · {Math.floor((a * b) / m)} + {K}</T>}
    </Stage>
    <Tools><Stepper label="$x$" value={x} min={6} max={18} onChange={(v) => set({ x: v })} /><Stepper label="$y$" value={y} min={5} max={12} onChange={(v) => set({ y: v })} /></Tools>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v })} options={[4, 5, 7]} />
    <Live color="warn">{`$${x} \\cdot ${y} = ${x * y}$ sayısının ${m} ile kalanı **${K}**; $${a} \\cdot ${b} = ${a * b}$ sayısınınki de ${K}.`}</Live>
  </>;
}

/** A bölünüp K artmışsa bölen, A − K'yi böler ve K'den büyüktür. */
function Bolen({ s, set }) {
  const { A, K, i } = s; const F = A - K; const all = range(1, F).filter((v) => F % v === 0); const at = Math.min(i, all.length - 1); const d = all[at]; const good = all.filter((v) => v > K); const u = 500 / A; const fine = d > K;
  return <>
    <Stage h={254} label={`${A} sayısı ${ek(d, 'e')} bölünür mü, ${K} artar mı`}>
      {range(0, F / d - 1).map((g) => <Tile key={g} x={28 + g * d * u} y={16} w={Math.max(1.5, d * u - 1.5)} h={46} rx={d * u > 14 ? 7 : 1} color={fine ? 'green' : 'bad'} label={d * u > 40 ? d : ''} size={15} />)}
      <Tile x={28 + F * u} y={16} w={K * u} h={46} rx={5} color="warn" strong label={K > 2 ? K : ''} size={15} />
      <T x={28} y={92} size={15} bold anchor="start" color={fine ? 'green' : 'bad'}>{A} − {K} = {F}</T><T x={532} y={92} size={15} bold anchor="end" color="slate">{F} sayısının bölenleri</T>
      {all.map((v, j) => { const [x, y] = [28 + (j % 6) * 85, 108 + Math.floor(j / 6) * 50]; const ok = v > K; return <g key={v}><Tile x={x} y={y} w={76} h={42} rx={10} color={ok ? 'green' : 'bad'} strong={j === at} dashed={!ok} opacity={ok || j === at ? 1 : 0.55} label={v} size={17} />{!ok && <Line from={[x + 14, y + 36]} to={[x + 62, y + 6]} color={j === at ? 'surface' : 'bad'} width={2.4} />}</g>; })}
      <T x={280} y={240} size={15} bold color="green">{ek(K, 'den')} büyük: {good.length} tane</T>
    </Stage>
    <Tools><Stepper label="Bölünen" value={A} min={30} max={64} onChange={(v) => set({ A: v, i: 0 })} /><Stepper label="Kalan" color="warn" value={K} min={1} max={9} onChange={(v) => set({ K: v, i: 0 })} /><Stepper label="Denenen bölen" color={fine ? 'green' : 'bad'} value={at} min={0} max={all.length - 1} onChange={(v) => set({ i: v })} format={(v) => all[v]} /></Tools>
    <Live color={fine ? 'green' : 'bad'}>{fine ? `$${A} = ${d} \\cdot ${F / d} + ${K}$ ve $${K} < ${d}$: ${d} olur.` : `${d}, ${ek(F, 'i')} böler ama kalan ${K} ondan küçük değil: ${d} olamaz.`}</Live>
  </>;
}

const YASAK = [[7, 3, 'A = 2B + 1'], [4, 3, 'B = 2A − 1'], [3, 5, '7A = 2B + 5']];
/** AB = q(A + B) + r: rakam kutusundaki noktalar; kalan, rakamlar toplamından küçük olmalı. */
function Yasak({ s, set }) {
  const { i, wall } = s; const [q, r, rule] = YASAK[i]; const u = 21; const [x0, y0] = [50, 226]; const X = (v) => x0 + v * u; const Y = (v) => y0 - v * u;
  const list = range(1, 9).flatMap((a) => range(0, 9).map((b) => [a, b])).filter(([a, b]) => 10 * a + b === q * (a + b) + r); const bad = ([a, b]) => wall && a + b <= r; const good = list.filter(([a, b]) => a + b > r);
  return <>
    <Stage h={266} label={`AB, rakamları toplamına bölününce bölüm ${q}, kalan ${r}: ${good.length} sayı`}>
      <rect x={X(0) - 9} y={Y(9) - 9} width={9 * u + 18} height={9 * u + 18} rx={8} fill={soft('blue', 9)} stroke={tone('blue')} strokeWidth="2" />
      {wall && <path d={`M${X(0) - 8},${Y(0) + 8}H${X(r + 0.8)}L${X(0) - 8},${Y(r + 0.8)}Z`} fill={soft('bad', 30)} stroke={tone('bad')} strokeWidth="1.8" />}
      {range(0, 9).map((a) => range(0, 9).map((b) => <circle key={`${a}${b}`} cx={X(a)} cy={Y(b)} r="2.4" fill={tone('slate')} opacity=".55" />))}
      {list.map((p) => <circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="8" fill={tone(bad(p) ? 'bad' : 'green')} />)}
      <T x={X(9) + 24} y={Y(0) + 5} size={15} bold anchor="start">A</T><T x={X(0) - 4} y={Y(9) - 14} size={15} bold anchor="end">B</T>{[0, 9].map((v) => <g key={v}><T x={X(v)} y={y0 + 32} size={12} color="slate">{v}</T><T x={X(0) - 17} y={Y(v) + 6} size={12} anchor="end" color="slate">{v}</T></g>)}
      <T x={312} y={36} size={17} bold anchor="start" color="purple">{rule}</T>
      {list.map((p, j) => <T key={p[0]} x={312} y={78 + j * 36} size={16} bold anchor="start" color={bad(p) ? 'bad' : 'green'}>{p[0]}{p[1]}: toplam {p[0] + p[1]}</T>)}
    </Stage>
    <Pills label="bölüm ve kalan" value={i} onChange={(v) => set({ i: v })} options={YASAK.map(([a, b], j) => [j, `${a}, ${b}`])} />
    <Tools><Switch label="kalan, toplamdan küçük olsun" checked={wall} onChange={(v) => set({ wall: v })} /></Tools>
    <Live color={wall ? 'green' : 'navy'}>{`$10A + B = ${q} \\cdot (A + B) + ${r}$. ${wall ? `Kırmızı köşede toplam ${r} ya da daha az; orada kalan ${r} olamaz. Geriye **${good.length}** sayı kaldı.` : `Kutuda ${list.length} nokta var; kalan koşulu henüz sorulmadı.`}`}</Live>
  </>;
}

/** Son iki basamak tablosu: satır onlar, sütun birler; kalanı k olanlar boyalı. */
function Uclar({ s, set }) {
  const { m, k, odd } = s; const w = 31; const h = 22; const X = (v) => 40 + v * w; const Y = (v) => 32 + v * h; const hit = (t, v) => ((m === 8 && odd ? 100 : 0) + 10 * t + v) % m === k; const row = (t) => range(0, 9).filter((v) => hit(t, v)); const two = range(0, 99).filter((v) => hit(Math.floor(v / 10), v % 10));
  const words = m === 2 || m === 5 ? [['birler', row(0).join(', ')]] : m === 4 ? [['onlar çift:', row(0).join(', ')], ['onlar tek:', row(1).join(', ')]] : [['son iki rakam', `${two.slice(0, 3).map((v) => String(v).padStart(2, '0')).join(', ')}…`]];
  return <>
    <Stage h={262} label={`${m} ile kalanı ${k} olan son iki basamaklar`}>
      {range(0, 9).map((v) => <T key={v} x={X(v) + w / 2} y={20} size={12} color="slate">{v}</T>)}
      {range(0, 9).map((t) => <g key={t}><T x={28} y={Y(t) + h / 2} size={12} color="slate" className="mid">{t}</T>{range(0, 9).map((v) => { const on = hit(t, v); return <g key={v}><rect x={X(v) + 1} y={Y(t) + 1} width={w - 2} height={h - 2} rx={4} fill={on ? tone('green') : soft('slate', 7)} stroke={tone(on ? 'green' : 'line')} strokeWidth="1" />{on && <T x={X(v) + w / 2} y={Y(t) + h / 2} size={11} bold color="surface" className="mid">{t}{v}</T>}</g>; })}</g>)}
      <T x={374} y={44} size={17} bold anchor="start">bölen {m}</T><T x={374} y={82} size={17} bold anchor="start" color="green">kalan {k}</T>
      {words.map(([name, list], i) => <g key={name}><T x={374} y={130 + i * 66} size={14} anchor="start" color="slate">{name}</T><T x={374} y={158 + i * 66} size={15} bold anchor="start" color="green">{list}</T></g>)}
    </Stage>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v, k: Math.min(k, v - 1) })} options={[2, 5, 4, 25, 8]} />
    <Tools><Stepper label="Kalan" color="green" value={k} min={0} max={m - 1} onChange={(v) => set({ k: v })} />{m === 8 && <Switch label="yüzler basamağı tek" checked={odd} onChange={(v) => set({ odd: v })} />}</Tools>
    <Live color="green">{m === 8 ? `Yüzler basamağı ${odd ? 'tek: son iki basamağın 8 ile kalanı' : 'çift: son iki basamağın 8 ile kalanı'} ${odd ? (k + 4) % 8 : k} olmalı.` : m === 4 || m === 25 ? `100, ${ek(m, 'in')} katı: yüzler ve sonrası ne olursa olsun kalan bu iki basamaktan gelir.` : `10, ${ek(m, 'in')} katı: onlar basamağı ne olursa olsun kalan birlerden gelir.`}</Live>
  </>;
}

const TANE = [[2, 'blue'], [7, 'red'], [5, 'green'], [1, 'cyan']];
/** 27x51: rakamların taneleri sırayla m'lik tepsilere dizilir. */
function Tamamla({ s, set }) {
  const { x, m } = s; const S = 15 + x; const K = S % m; const dots = [...TANE.flatMap(([d, c]) => Array(d).fill(c)), ...Array(x).fill('purple')]; const trays = Math.ceil(S / m); const per = m === 9 ? 2 : 5; const u = m === 9 ? 27 : 28; const gap = m === 9 ? 20 : 20;
  const place = (i) => { const t = Math.floor(i / m); return [34 + (t % per) * (m * u + gap) + (i % m) * u, 124 + Math.floor(t / per) * 52]; };
  return <>
    <Stage h={252} label={`27${x}51: rakamlar toplamı ${S}`}>
      {[[2, 'blue'], [7, 'red'], [x, 'purple'], [5, 'green'], [1, 'cyan']].map(([d, c], i) => <Tile key={i} x={24 + i * 62} y={16} w={54} h={56} rx={11} color={c} strong={i === 2} label={d} size={24} />)}
      <T x={354} y={52} size={17} bold anchor="start">toplam {S}</T>
      {range(0, trays - 1).map((t) => { const [px, py] = place(t * m); const full = (t + 1) * m <= S; return <rect key={t} x={px - 15} y={py - 17} width={m * u + 4} height={34} rx={12} fill={soft(full ? 'green' : 'warn', 14)} stroke={tone(full ? 'green' : 'warn')} strokeWidth="2" strokeDasharray={full ? undefined : '5 4'} />; })}
      {range(0, trays * m - 1).map((i) => { const [px, py] = place(i); return i < S ? <circle key={i} cx={px} cy={py} r={9.4} fill={tone(dots[i])} /> : <circle key={i} cx={px} cy={py} r={8.4} fill="var(--surface)" stroke={tone('warn')} strokeWidth="1.6" strokeDasharray="3 3" />; })}
      <T x={280} y={236} size={15} bold color={K ? 'warn' : 'green'}>{K ? `${Math.floor(S / m)} dolu tepsi, son tepside ${K}` : `${S / m} dolu tepsi, artan yok`}</T>
    </Stage>
    <Tools><Stepper label="$x$" color="purple" value={x} min={0} max={9} onChange={(v) => set({ x: v })} /></Tools>
    <Pills label="tepsi" value={m} onChange={(v) => set({ m: v })} options={[[9, '9’luk'], [3, '3’lük']]} />
    <Live color={K ? 'warn' : 'green'}>{`$2 + 7 + ${x} + 5 + 1 = ${S}$. ${K ? `27${x}51 sayısının ${m} ile kalanı **${K}**.` : `27${x}51, ${ek(m, 'e')} tam bölünür.`}`}</Live>
  </>;
}

/** 11 kuralı: birlik ve yüzlük artı, onluk (11 − 1) bir boşluk. Artılar boşlukları doldurur. */
function Salla({ s, set, go }) {
  const { a, b, c, t } = s; const plus = a + c; const net = plus - b; const K = ((net % 11) + 11) % 11; const n = 100 * a + 10 * b + c; const X = (i) => 38 + i * 28.5; const done = t > 0.98; const pairs = Math.min(plus, b); const y1 = 134; const y2 = 134 + 62 * (1 - t);
  return <>
    <Stage h={252} label={`${n}: ${a} eksi ${b} artı ${c}`}>
      {[[a, '+', 'blue'], [b, '−', 'red'], [c, '+', 'green']].map(([d, sign, color], i) => <g key={i}><T x={30 + i * 84} y={50} size={22} bold color={color} className="mid">{sign}</T><Tile x={44 + i * 84} y={20} w={52} h={58} rx={11} color={color} label={d} size={24} /></g>)}
      <T x={318} y={56} size={18} bold anchor="start">{a} − {b} + {c} = {done ? say(net) : '?'}</T>
      {range(0, plus - 1).map((i) => <circle key={i} cx={X(i)} cy={y1} r={9.4} fill={tone(i < c ? 'green' : 'blue')} opacity={done && i < pairs ? 0.3 : 1} />)}
      {range(0, b - 1).map((i) => <circle key={i} cx={X(i)} cy={y2} r={12.4} fill="none" stroke={tone('red')} strokeWidth="2.6" strokeDasharray="5 3" opacity={done && i < pairs ? 0.35 : 1} />)}
      {t < 0.02 && <><T x={536} y={108} size={13} bold anchor="end" color="green">artılar {plus}</T>{b > 0 && <T x={536} y={236} size={13} bold anchor="end" color="red">boşluklar {b}</T>}</>}
      {done && <T x={280} y={206} size={17} bold color={K ? 'warn' : 'green'}>{net === 0 ? 'hepsi eşleşti' : net > 0 ? `${net} artı açıkta` : `${-net} boşluk açıkta`}</T>}
    </Stage>
    <Tools><Stepper label="Yüzler" color="blue" value={a} min={1} max={9} onChange={(v) => set({ a: v })} /><Stepper label="Onlar" color="red" value={b} min={0} max={9} onChange={(v) => set({ b: v })} /><Stepper label="Birler" color="green" value={c} min={0} max={9} onChange={(v) => set({ c: v })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1000)}>{done ? 'Ayır' : 'Eşleştir'}</Act></Tools>
    <Live color={!done ? 'navy' : K ? 'warn' : 'green'}>{!done ? `${plus} artı, ${b} boşluk. Eşleşince geriye ne kalır?` : `$${a} - ${b} + ${c} = ${net}$. ${net < 0 ? `Eksi çıktı, 11 ekle: ${n} sayısının 11 ile kalanı **${K}**.` : net >= 11 ? `11 çıkar: ${n} sayısının 11 ile kalanı **${K}**.` : K ? `${n} sayısının 11 ile kalanı **${K}**.` : `${n}, 11’e tam bölünür.`}`}</Live>
  </>;
}

const KILIT = { 45: [5, 9], 36: [4, 9], 18: [2, 9], 15: [5, 3], 12: [4, 3] };
/** 5x3y sayısının 100 adayı: son basamak kilidi sütun seçer, rakam toplamı kilidi sütunda yer seçer. */
function Kilit({ s, set }) {
  const { m, a, b } = s; const [p, q] = KILIT[m]; const okA = (y) => (30 + y) % p === 0; const okB = (x, y) => (8 + x + y) % q === 0; const cells = range(0, 9).flatMap((x) => range(0, 9).map((y) => [x, y])); const alive = ([x, y]) => (!a || okA(y)) && (!b || okB(x, y)); const left = cells.filter(alive); const w = 30; const h = 21.5; const X = (y) => 42 + y * w; const Y = (x) => 30 + x * h; const both = a && b;
  return <>
    <Stage h={270} label={`5x3y sayısı ${ek(m, 'e')} bölünüyor: ${left.length} aday`}>
      {range(0, 9).map((v) => <g key={v}><T x={X(v) + w / 2} y={20} size={12} color="slate">{v}</T><T x={30} y={Y(v) + h / 2} size={12} color="slate" className="mid">{v}</T></g>)}
      {cells.map((c) => { const [x, y] = c; const on = alive(c); const color = both ? 'purple' : a ? 'blue' : b ? 'red' : 'slate'; return <rect key={`${x}${y}`} x={X(y) + 1} y={Y(x) + 1} width={w - 2} height={h - 2} rx={4} fill={on ? (both ? tone('purple') : soft(color, a || b ? 42 : 20)) : 'var(--surface)'} stroke={tone(on ? color : 'line')} strokeWidth={on ? 1.6 : 1} />; })}
      <T x={X(9) + w / 2} y={Y(9) + h + 17} size={12} bold anchor="end" color="slate">y sağa, x aşağı</T>
      <T x={366} y={44} size={22} bold anchor="start">5<tspan fill={tone('red')}>x</tspan>3<tspan fill={tone('blue')}>y</tspan></T><T x={366} y={88} size={16} bold anchor="start" color="purple">{m} = {p} · {q}</T><T x={366} y={128} size={16} bold anchor="start">{left.length} aday</T>
      {both && left.slice(0, 6).map(([x, y], i) => <T key={i} x={366 + (i % 2) * 88} y={168 + Math.floor(i / 2) * 32} size={15} bold anchor="start" color="purple">5{x}3{y}</T>)}
    </Stage>
    <Tools><Switch label={`${p} kilidi (kuyruk)`} checked={a} onChange={(v) => set({ a: v })} /><Switch label={`${q} kilidi (rakam toplamı)`} checked={b} onChange={(v) => set({ b: v })} /></Tools>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v })} options={[45, 36, 18, 15, 12]} />
    <Live color="purple">{both ? `İki kilit birden: **${left.length}** sayı kaldı.` : a ? `$y$ artık belli: ${range(0, 9).filter(okA).join(', ')}. Geriye yalnız $x$ kaldı.` : b ? `$8 + x + y$, ${ek(q, 'in')} katı; ama iki harf de hâlâ serbest.` : 'İki harf de serbest: $10 \\cdot 10 = 100$ aday.'}</Live>
  </>;
}

const PARCA = { 36: [4, 9], 45: [5, 9], 12: [3, 4] };
/** A = mk + r: m'lik blok p'ye de q'ya da tam bölünür; iki kalanı da r taşır. */
function Parcala({ s, set }) {
  const { m, r } = s; const [p, q] = PARCA[m]; const u = 500 / (2 * m - 1); const x0 = 30;
  const cut = (d, top, color) => { const Q = Math.floor(r / d); const K = r % d; return <g key={d}>
    <T x={x0} y={top - 10} size={15} bold anchor="start" color={color}>{ek(d, 'erli')} kes: <tspan fill={tone(K ? 'warn' : color)}>{K ? `artan ${K}` : 'artan yok'}</tspan></T>
    {range(0, m / d - 1).map((i) => <Tile key={`b${i}`} x={x0 + i * d * u} y={top} w={d * u - 1.4} h={34} rx={4} color={color} />)}{range(0, Q - 1).map((i) => <Tile key={`r${i}`} x={x0 + (m + i * d) * u + 3} y={top} w={d * u - 1.4} h={34} rx={4} color={color} />)}
    {K > 0 && <Tile x={x0 + (m + Q * d) * u + 3} y={top} w={K * u} h={34} rx={3} color="warn" strong label={K * u > 24 ? K : ''} size={15} />}</g>; };
  return <>
    <Stage h={236} label={`${ek(m, 'e')} bölününce ${r} artan sayı`}>
      <Tile x={x0} y={14} w={m * u} h={38} rx={6} color="navy" label={`${m} · k`} size={16} />{r > 0 && <Tile x={x0 + m * u + 3} y={14} w={r * u} h={38} rx={6} color="red" label={r * u > 28 ? r : ''} size={16} />}
      {cut(p, 98, 'blue')}{cut(q, 182, 'green')}
    </Stage>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v, r: Math.min(r, v - 1) })} options={[36, 45, 12]} />
    <Tools><Stepper label="Kalan" color="red" value={r} min={0} max={m - 1} onChange={(v) => set({ r: v })} /></Tools>
    <Live color="warn">{`$${r} = ${p} \\cdot ${Math.floor(r / p)} + ${r % p}$ ve $${r} = ${q} \\cdot ${Math.floor(r / q)} + ${r % q}$. Sayının ${p} ile kalanı **${r % p}**, ${q} ile kalanı **${r % q}**.`}</Live>
  </>;
}

/** 3a2b değişince: harfler götürür, fark kalır; kalan 13 dilimli saatte fark kadar yürür. */
function Fark({ s, set }) {
  const { h, t, r } = s; const M = 13; const D = 1000 * h + 10 * t; const step = ((D % M) + M) % M; const now = (r + step) % M; const [cx, cy, R] = [424, 128, 100]; const deg = (v) => 90 - (360 * v) / M; const at = (v, rr = R) => polar(rr, deg(v), [cx, cy]); const turns = Math.floor(D / M);
  const old = ['3', 'a', '2', 'b']; const fresh = [String(3 + h), 'a', String(2 + t), 'b']; const arc = step ? range(0, step * 3).map((i) => at(r + i / 3, R - 34)) : [];
  return <>
    <Stage h={256} label={`Fark ${D}: 13 ile kalan ${ek(r, 'den')} ${ek(now, 'e')} geçti`}>
      {[old, fresh].map((list, i) => list.map((d, j) => { const moved = old[j] !== fresh[j]; const letter = j % 2 === 1; return <Tile key={`${i}${j}`} x={20 + j * 58} y={i ? 112 : 18} w={50} h={48} rx={9} color={letter ? 'slate' : moved ? 'red' : 'navy'} strong={moved && i === 1} label={d} size={21} />; }))}
      {[[0, h, 1000], [2, t, 10]].map(([j, v, w]) => v !== 0 && <T key={j} x={45 + j * 58} y={96} size={15} bold color="red">{v > 0 ? '+' : '−'}{Math.abs(v) * w}</T>)}
      <T x={20} y={196} size={16} bold anchor="start" color="red">fark {say(D)}</T>{D !== 0 && <T x={20} y={232} size={15} bold anchor="start">= 13 · {turns < 0 ? `(${say(turns)})` : turns} + {step}</T>}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="var(--line)" strokeWidth="2" />
      {step > 0 && <><path d={trace(arc)} fill="none" stroke={tone('red')} strokeWidth="3" strokeLinecap="round" /><Arrow from={arc.at(-2)} to={arc.at(-1)} color="red" width={3} head={10} /></>}
      {range(0, M - 1).map((v) => { const [x, y] = at(v); const on = v === now; const was = v === r; return <g key={v}><circle cx={x} cy={y} r="16" fill={on ? tone('warn') : was ? soft('navy', 30) : 'var(--surface)'} stroke={tone(on ? 'warn' : was ? 'navy' : 'line')} strokeWidth="2.2" /><T x={x} y={y} size={12} bold color={on ? 'surface' : 'ink'} className="mid">{v}</T></g>; })}
      <T x={cx} y={cy} size={15} bold color="red" className="mid">{step ? `+${step}` : ''}</T>
    </Stage>
    <Tools><Stepper label="Eski kalan" value={r} min={0} max={12} onChange={(v) => set({ r: v })} /><Stepper label="Onlar değişimi" color="red" value={t} min={-2} max={7} onChange={(v) => set({ t: v })} /><Stepper label="Binler değişimi" color="red" value={h} min={0} max={3} onChange={(v) => set({ h: v })} /></Tools>
    <Live color="warn">{D === 0 ? `Sayı değişmedi: kalan hâlâ **${r}**.` : `$${r} + ${step} = ${r + step}$${r + step >= M ? `, 13 çıkar` : ''}: yeni kalan **${now}**. $a$ ile $b$ hesaba hiç girmedi.`}</Live>
  </>;
}

/** 274274…: her vagon rakam toplamına 13 ekler; 4 ile kalan yalnız sondaki iki rakama bakar. */
function Vagon({ s, set }) {
  const { n, e, m } = s; const text = '274'.repeat(n) + '274'.slice(0, e); const extra = [0, 2, 9][e]; const S = 13 * n + extra; const tail = Number(text.slice(-2)); const last = m === 4; const [V, K] = last ? [tail, tail % 4] : [S, S % m]; const x = (i) => 14 + i * 24 + Math.floor(i / 3) * 7;
  return <>
    <Stage h={214} label={`${text.length} basamaklı sayı: ${m} ile kalan ${K}`}>
      {range(0, n + (e ? 0 : -1)).map((g) => { const len = g < n ? 3 : e; return <g key={g}><rect x={x(g * 3) - 2} y={24} width={len * 24 + 2} height={52} rx={9} fill={soft(last ? 'slate' : g < n ? 'green' : 'warn', 14)} stroke={tone(last ? 'slate' : g < n ? 'green' : 'warn')} strokeWidth="2" strokeDasharray={g < n ? undefined : '5 4'} />{!last && <T x={x(g * 3) + len * 12 - 1} y={104} size={15} bold color={g < n ? 'green' : 'warn'}>+{g < n ? 13 : extra}</T>}</g>; })}
      {[...text].map((d, i) => { const on = last && i >= text.length - 2; return <g key={i}>{on && <rect x={x(i)} y={29} width={22} height={42} rx={6} fill={tone('warn')} />}<T x={x(i) + 11} y={50} size={17} bold color={on ? 'surface' : last ? 'slate' : 'ink'} className="mid">{d}</T></g>; })}
      <T x={18} y={150} size={16} bold anchor="start">{last ? `son iki basamak ${tail}` : `${n} · 13${e ? ` + ${extra}` : ''} = ${S}`}</T><T x={18} y={190} size={16} bold anchor="start" color={K ? 'warn' : 'green'}>{V} = {m} · {Math.floor(V / m)}{K ? ` + ${K}` : ''}</T>
    </Stage>
    <Tools><Stepper label="Tam vagon" color="green" value={n} min={1} max={6} onChange={(v) => set({ n: v })} /><Stepper label="Yarım vagondaki rakam" color="warn" value={e} min={0} max={2} onChange={(v) => set({ e: v })} /></Tools>
    <Pills label="bölen" value={m} onChange={(v) => set({ m: v })} options={[9, 3, 4]} />
    <Live color={K ? 'warn' : 'green'}>{`Sayı ${3 * n + e} basamaklı: ${n} vagon${e ? ` ve ${e} rakam` : ''}. ${m} ile kalanı **${K}**.`}</Live>
  </>;
}

/** a² + 4a − 9 = (a + 2)² − 13: eksik köşe bölenin katıyla dolar. Öbür kipte ardışık üç sayının penceresi. */
function Ifade({ s, set, go }) {
  const { m, a, t } = s; const sq = m === 'kare'; const u = 12.6; const [x0, y0] = [24, 18]; const done = t > 0.98; const A = a * u; const value = a * a + 4 * a - 9; const K = ((value % 13) + 13) % 13; const mix = (p, q) => p + (q - p) * t; const cx = (n) => 10 + (n - 1) * 38.8;
  return <>
    {sq ? <Stage h={240} label={`a eşittir ${a}: a kare artı 4a eksi 9`}>
      <rect x={x0} y={y0} width={A} height={A} fill={soft('blue', 30)} stroke={tone('blue')} strokeWidth="2" /><rect x={x0 + A} y={y0} width={2 * u} height={A} fill={soft('green', 34)} stroke={tone('green')} strokeWidth="2" /><rect x={x0} y={y0 + A} width={A} height={2 * u} fill={soft('green', 34)} stroke={tone('green')} strokeWidth="2" />
      <rect x={x0 + A} y={y0 + A} width={2 * u} height={2 * u} fill="none" stroke={tone('warn')} strokeWidth="2" strokeDasharray="4 3" />
      {range(0, 3).map((i) => <rect key={i} x={mix(238 + (9 + i) * 23, x0 + A + (i % 2) * u)} y={mix(176, y0 + A + Math.floor(i / 2) * u)} width={mix(20, u)} height={mix(24, u)} rx={2} fill={tone('warn')} opacity={t < 0.02 ? 0 : 1} stroke="var(--surface)" strokeWidth="1" />)}
      {a > 2 && <T x={x0 + A / 2} y={y0 + A / 2} size={17} bold color="blue" className="mid">a²</T>}
      <T x={238} y={46} size={17} bold anchor="start">a² + 4a − 9</T>{done && <><T x={238} y={86} size={17} bold anchor="start" color="warn">= a² + 4a + 4 − 13</T><T x={238} y={126} size={18} bold anchor="start" color="green">= (a + 2)² − 13</T></>}
      {range(0, 12).map((i) => <rect key={i} x={238 + i * 23} y={176} width={20} height={24} rx={4} fill={i < 9 || done ? soft('red', 16) : 'none'} stroke={tone(i < 9 || done ? 'red' : 'line')} strokeWidth="1.6" strokeDasharray="4 3" />)}
      <T x={238} y={230} size={14} bold anchor="start" color="red">{done ? 'eksik 13: tam bir blok' : 'eksik 9'}</T>
    </Stage> : <Stage h={240} label={`${a}, ${a + 1}, ${a + 2} çarpımı ${a * (a + 1) * (a + 2)}`}>
      <rect x={cx(a) - 5} y={16} width={3 * 38.8 + 6} height={146} rx={13} fill={soft('warn', 12)} stroke={tone('warn')} strokeWidth="3" />
      {range(1, 14).map((n) => <g key={n}><Tile x={cx(n)} y={66} w={34} h={42} rx={8} color="navy" label={n} size={15} />{n % 2 === 0 && <Tile x={cx(n) + 3} y={28} w={28} h={30} rx={7} color="blue" strong label="2" size={14} />}{n % 3 === 0 && <Tile x={cx(n) + 3} y={116} w={28} h={30} rx={7} color="red" strong label="3" size={14} />}</g>)}
      <T x={280} y={200} size={17} bold>{a} · {a + 1} · {a + 2} = {a * (a + 1) * (a + 2)}</T><T x={280} y={232} size={15} bold color="green">= 6 · {(a * (a + 1) * (a + 2)) / 6}</T>
    </Stage>}
    <Pills label="ifade" value={m} onChange={(v) => set({ m: v })} options={[['kare', '$a^2 + 4a - 9$'], ['uc', 'ardışık üç sayı']]} />
    <Tools><Stepper label={sq ? '$a$' : 'İlk sayı'} color={sq ? 'blue' : 'warn'} value={a} min={1} max={12} onChange={(v) => set({ a: v })} />{sq && <Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1100)}>{done ? 'Köşeyi boşalt' : 'Köşeyi doldur'}</Act>}</Tools>
    <Live color={sq ? (K ? 'navy' : 'green') : 'green'}>{sq ? `$a = ${a}$: $${a * a} + ${4 * a} - 9 = ${value}$${done ? ` $= ${a + 2}^2 - 13$` : ''}. ${K ? `13’e bölünmez, çünkü $a + 2 = ${a + 2}$ bölünmez.` : `13’e bölünür, çünkü $a + 2 = 13$.`}` : 'Pencerede hep bir tane 3’ün katı, en az bir tane çift sayı var: çarpım 6’ya bölünür.'}</Live>
  </>;
}

/** 20–80 arasında p'nin ve q'nun katları: direk sayısı, aralık sayısından bir fazladır. */
function Direk({ s, set }) {
  const { p, q } = s; const X = (v) => 42 + (v - 20) * 7.95; const y = 132; const mult = (d) => range(20, 80).filter((v) => v % d === 0); const P = mult(p); const Q = q ? mult(q) : []; const both = P.filter((v) => Q.includes(v)); const ends = (list) => [list[0], list.at(-1)];
  return <>
    <Stage h={270} label={`20 ile 80 arasında ${ek(p, 'in')} katları: ${P.length} tane`}>
      <T x={280} y={22} size={15} bold color="blue">{ek(p, 'in')} katları: {P.length - 1} aralık, {P.length} direk</T>
      <Line from={[X(20), y]} to={[X(80), y]} color="slate" width={3} /><T x={18} y={y} size={13} color="slate" className="mid">20</T><T x={544} y={y} size={13} color="slate" className="mid">80</T>
      {P.slice(1).map((v, i) => <path key={v} d={`M${X(P[i])},${y - 46}Q${X((P[i] + v) / 2)},${y - 72} ${X(v)},${y - 46}`} fill="none" stroke={tone('blue')} strokeWidth="1.8" opacity=".7" />)}
      {P.map((v) => <Line key={`p${v}`} from={[X(v), y - 44]} to={[X(v), y]} color={both.includes(v) ? 'purple' : 'blue'} width={both.includes(v) ? 8 : 5} />)}{Q.map((v) => <Line key={`q${v}`} from={[X(v), y]} to={[X(v), y + 44]} color={both.includes(v) ? 'purple' : 'red'} width={both.includes(v) ? 8 : 5} />)}
      {!q && ends(P).map((v) => <T key={v} x={X(v)} y={y + 30} size={15} bold color="blue">{v}</T>)}
      {q > 0 && <><T x={280} y={210} size={15} bold color="red">{ek(q, 'in')} katları: {Q.length} direk</T>{both.length > 0 && <T x={280} y={246} size={15} bold color="purple">iki listede de olan: {both.length > 3 ? `${both.length} direk` : both.join(', ')}</T>}</>}
      {!q && <T x={280} y={204} size={16} bold>({P.at(-1)} − {P[0]}) : {p} + 1 = {P.length}</T>}
    </Stage>
    <Tools><Stepper label="Üstteki adım" color="blue" value={p} min={4} max={14} onChange={(v) => set({ p: v })} /></Tools>
    <Pills label="alttaki adım" value={q} onChange={(v) => set({ q: v })} options={[[0, 'yok'], [5, '5'], [6, '6'], [10, '10']]} />
    <Live color={q ? 'purple' : 'blue'}>{q ? `${ek(p, 'in')} ya da ${ek(q, 'in')} katı: $${P.length} + ${Q.length} - ${both.length} = ${P.length + Q.length - both.length}$ sayı. İkisinin birden katı: ${both.length} sayı.` : `İlk kat ${P[0]}, son kat ${P.at(-1)}. ${ek(p, 'erli')} ${P.length - 1} adım, baştakiyle birlikte **${P.length}** sayı.`}</Live>
  </>;
}

const GUN = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']; const GUNLER = ['pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi', 'pazar'];
/** Her satır bir hafta: aynı sütun, aynı gün. k. nöbete kadar k − 1 aralık vardır. */
function Takvim({ s, set }) {
  const { g, step, k } = s; const D = step * (k - 1); const end = (g + D) % 7; const most = Math.floor(35 / step) + 1; const X = (c) => 20 + c * 75; const Y = (r) => 32 + r * 36;
  return <>
    <Stage h={252} label={`${GUNLER[g]} gününden ${D} gün sonra ${GUNLER[end]}`}>
      {GUN.map((d, c) => <T key={d} x={X(c) + 35} y={22} size={14} bold color={c === end ? 'warn' : 'slate'}>{d}</T>)}
      {range(0, 41).map((i) => { const v = i - g; const out = v < 0 || v > D; const duty = !out && v % step === 0; const last = v === D; const color = last ? 'warn' : duty ? 'navy' : 'blue'; return <g key={i}><rect x={X(i % 7)} y={Y(Math.floor(i / 7))} width={70} height={31} rx={8} fill={out ? 'var(--surface)' : last || duty ? tone(color) : soft('blue', 14)} stroke={tone(out ? 'line' : color)} strokeWidth="1.5" />{!out && <T x={X(i % 7) + 35} y={Y(Math.floor(i / 7)) + 16} size={14} bold={duty} color={duty ? 'surface' : 'ink'} className="mid">{v}</T>}</g>; })}
    </Stage>
    <Tools><Stepper label="Bugün" value={g} min={0} max={6} onChange={(v) => set({ g: v })} format={(v) => GUN[v]} /><Stepper label="Kaç günde bir" color="navy" value={step} min={2} max={33} onChange={(v) => set({ step: v, k: Math.min(k, Math.floor(35 / v) + 1) })} /><Stepper label="Kaçıncı nöbet" color="warn" value={k} min={2} max={most} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="warn">{`${k > 2 ? `${k}. nöbete kadar ${k - 1} aralık: $${k - 1} \\cdot ${step} = ${D}$ gün. ` : ''}$${D} = 7 \\cdot ${Math.floor(D / 7)} + ${D % 7}$: ${D % 7 ? `${GUNLER[g]} gününden ${D % 7} gün ileri, **${GUNLER[end]}**.` : `yine **${GUNLER[end]}**.`}`}</Live>
  </>;
}

const KELIME = ['KALEM', 'ELMA'];
/** Kelime satır satır tekrar eder: kalan, harfin koltuk numarasıdır. */
function Kelime({ s, set }) {
  const { w, n } = s; const word = KELIME[w]; const L = word.length; const q = Math.floor(n / L); const k = n % L; const seat = k || L; const rows = Math.ceil(n / L); const h = 23.5; const X = (c) => 30 + c * 48; const Y = (r) => 32 + r * h;
  return <>
    <Stage h={272} label={`${word} tekrar ediyor: ${n}. harf ${word[seat - 1]}`}>
      {range(1, L).map((c) => <T key={c} x={X(c - 1) + 22} y={22} size={13} bold color={c === seat ? 'warn' : 'slate'}>{c}</T>)}
      {range(0, rows * L - 1).map((i) => { const [r, c] = [Math.floor(i / L), i % L]; const on = i === n - 1; const past = i < n; const full = r < q; return <g key={i} opacity={past ? 1 : 0.4}><rect x={X(c)} y={Y(r)} width={44} height={h - 3} rx={5} fill={on ? tone('warn') : past ? soft(full ? 'green' : 'blue', 24) : 'var(--surface)'} stroke={tone(on ? 'warn' : past ? (full ? 'green' : 'blue') : 'line')} strokeWidth="1.3" /><T x={X(c) + 22} y={Y(r) + (h - 3) / 2} size={11} bold color={on ? 'surface' : 'ink'} className="mid">{word[c]}</T></g>; })}
      <T x={316} y={62} size={17} bold anchor="start">{n} = {L} · {q} + {k}</T><T x={316} y={106} size={15} bold anchor="start" color="green">{q} tam tur</T><T x={316} y={146} size={15} bold anchor="start" color={k ? 'blue' : 'slate'}>{k ? `son satırda ${k} harf` : 'yarım satır yok'}</T><T x={316} y={196} size={18} bold anchor="start" color="warn">{seat}. koltuk: {word[seat - 1]}</T>
    </Stage>
    <Tools><Stepper label="Kaçıncı harf" color="warn" value={n} min={1} max={40} onChange={(v) => set({ n: v })} /></Tools>
    <Pills label="kelime" value={w} onChange={(v) => set({ w: v })} options={KELIME.map((name, i) => [i, name])} />
    <Live color="warn">{`$${n} = ${L} \\cdot ${q} + ${k}$: ${k ? `${q ? `${q} turdan sonra ` : ''}${k}. koltuk, **${word[seat - 1]}**.` : `artan yok, tur tam bitti. Harf turun sonuncusu: **${word[seat - 1]}**.`}`}</Live>
  </>;
}

const IPUCU = [['bes', '5’in katı', (n) => n % 5 === 0], ['tek', 'rakamların hepsi tek', (n) => [...String(n)].every((d) => d % 2)], ['fark', 'rakamları farklı', (n) => new Set(String(n)).size === 3], ['dokuz', '9 ile kalanı 4', (n) => n % 9 === 4]];
/** Üç basamaklı şifre: her ipucu bir elek; koltuklarda sönen rakamlar elin ne kadar daraldığını gösterir. */
function Ipucu({ s, set }) {
  const left = range(100, 999).filter((n) => IPUCU.every(([key, , ok]) => !s[key] || ok(n))); const seen = [0, 1, 2].map((j) => new Set(left.map((n) => String(n)[j]))); const free = seen.map((x) => x.size); const few = left.length <= 4;
  return <>
    <Stage h={232} label={`${left.length} aday şifre kaldı`}>
      {['yüzler', 'onlar', 'birler'].map((name, j) => <g key={name}><T x={16} y={36 + j * 50} size={14} bold anchor="start" color="slate" className="mid">{name}</T>
        {range(0, 9).map((d) => { const on = seen[j].has(String(d)); return <g key={d} opacity={on ? 1 : 0.32}><rect x={104 + d * 44} y={16 + j * 50} width={39} height={40} rx={9} fill={on ? (free[j] === 1 ? tone('green') : soft('green', 26)) : 'var(--surface)'} stroke={tone(on ? 'green' : 'line')} strokeWidth="1.8" /><T x={123.5 + d * 44} y={36 + j * 50} size={16} bold color={on ? (free[j] === 1 ? 'surface' : 'green') : 'slate'} className="mid">{d}</T></g>; })}</g>)}
      <T x={16} y={202} size={18} bold anchor="start" color={few ? 'green' : 'navy'}>{few ? left.join(' ve ') : `${left.length} aday`}</T>
    </Stage>
    <Tools>{IPUCU.map(([key, name]) => <Switch key={key} label={name} checked={s[key]} onChange={(v) => set({ [key]: v })} />)}</Tools>
    <Live color={few ? 'green' : 'navy'}>{few ? `**${left.length}** aday kaldı; deneyerek bitirirsin.` : `${left.length} aday. Yanan rakamlar: yüzlerde ${free[0]}, onlarda ${free[1]}, birlerde ${free[2]}.`}</Live>
  </>;
}

const COKGEN = { 3: 'üçgen', 4: 'kare', 5: 'beşgen', 6: 'altıgen' };
/** Sayı köşelere sırayla dağıtılır; tamamlanmayan turda kalanlar, bölümden kalandır. */
function Cokgen({ s, set }) {
  const { n, k } = s; const q = Math.floor(n / k); const r = n % k; const spin = k === 4 ? 45 : 90; const shape = (c, R, sides, turn) => range(0, sides - 1).map((i) => polar(R, turn - (360 * i) / sides, c)); const c = [136, 136]; const corners = shape(c, 80, k, spin); const outer = shape(c, 114, k, spin);
  return <>
    <Stage h={258} label={`${COKGEN[k]} içinde ${n}: ${k} ile kalan ${r}`}>
      <path d={`${trace(corners)}Z`} fill={soft('blue', 12)} stroke={tone('blue')} strokeWidth="3" /><T x={c[0]} y={c[1]} size={27} bold className="mid">{n}</T>
      {corners.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="19" fill={tone('blue')} /><T x={x} y={y} size={15} bold color="surface" className="mid">{q}</T>{i < r && <circle cx={outer[i][0]} cy={outer[i][1]} r="9.5" fill={tone('warn')} />}</g>)}
      {Object.keys(COKGEN).map((key, i) => { const j = Number(key); const on = j === k; const y = 40 + i * 58; return <g key={j}><rect x={304} y={y - 25} width={238} height={50} rx={12} fill={on ? soft('warn', 20) : 'var(--surface)'} stroke={tone(on ? 'warn' : 'line')} strokeWidth="2" /><path d={`${trace(shape([332, y + (j === 3 ? 4 : 0)], 16, j, j === 4 ? 45 : 90))}Z`} fill={soft('blue', 24)} stroke={tone('blue')} strokeWidth="2" /><T x={362} y={y} size={15} bold anchor="start" className="mid">{COKGEN[j]}: {n % j}</T></g>; })}
    </Stage>
    <Tools><Stepper label="İçteki sayı" value={n} min={6} max={47} onChange={(v) => set({ n: v })} /></Tools>
    <Pills label="şekil" value={k} onChange={(v) => set({ k: v })} options={[[3, 'üçgen'], [4, 'kare'], [5, 'beşgen'], [6, 'altıgen']]} />
    <Live color="warn">{`$${n} = ${k} \\cdot ${q} + ${r}$: her köşeye ${q}, artan ${r}. ${COKGEN[k][0].toLocaleUpperCase('tr')}${COKGEN[k].slice(1)} içindeki ${n}, **${r}** demek.`}</Live>
  </>;
}

/** A = 24n + 17: bölen 24'ü tam bölüyorsa n susar, kalan hep 17'den gelir. */
function Sabit({ s, set }) {
  const { m, n } = s; const quiet = 24 % m === 0; const u = 12.3; const x0 = 28; const col = (i) => 114 + i * 78; const rem = (i) => (24 * i + 17) % m; const part = (from, len, color) => { const K = len % m; const Q = (len - K) / m; return <g>{range(0, Q - 1).map((i) => <Tile key={i} x={from + i * m * u} y={16} w={m * u - 1.6} h={38} rx={5} color={color} />)}{K > 0 && <Tile x={from + Q * m * u} y={16} w={K * u - 1.6} h={38} rx={5} color={color === 'green' ? 'bad' : 'warn'} strong label={K > 1 ? K : ''} size={15} />}</g>; };
  return <>
    <Stage h={252} label={`24n artı 17 sayısının ${m} ile kalanları`}>
      {part(x0, 24, 'green')}{part(x0 + 24 * u + 4, 17, 'navy')}
      <T x={x0 + 12 * u} y={80} size={15} bold color={quiet ? 'green' : 'bad'}>24 {quiet ? 'tam kesildi' : `kesilince ${24 % m} arttı`}</T><T x={x0 + 32.5 * u + 4} y={80} size={15} bold>17</T>
      {[['n', 118], ['A', 156], ['kalan', 206]].map(([name, y]) => <T key={name} x={18} y={y} size={14} bold anchor="start" color="slate" className="mid">{name}</T>)}
      {range(0, 5).map((i) => <g key={i} opacity={i === n ? 1 : 0.72}>{i === n && <rect x={col(i) - 35} y={100} width={70} height={138} rx={11} fill={soft('warn', 12)} stroke={tone('warn')} strokeWidth="2" />}<T x={col(i)} y={118} size={15} color="slate" className="mid">{i}</T><T x={col(i)} y={156} size={16} bold className="mid">{24 * i + 17}</T><Tile x={col(i) - 25} y={184} w={50} h={44} rx={10} color={quiet ? 'green' : 'bad'} strong={i === n} label={rem(i)} size={19} /></g>)}
    </Stage>
    <Pills label="öncüldeki bölen" value={m} onChange={(v) => set({ m: v })} options={[8, 12, 6, 7, 5]} />
    <Tools><Stepper label="$n$" color="warn" value={n} min={0} max={5} onChange={(v) => set({ n: v })} /></Tools>
    <Live color={quiet ? 'green' : 'bad'}>{quiet ? `24, ${ek(m, 'in')} katı: $n$ ne olursa olsun kalan ${ek(17, 'in')} kalanı, **${17 % m}**.` : `24, ${ek(m, 'in')} katı değil: $n = ${n}$ için kalan ${rem(n)}, başka $n$ için başka.`}</Live>
  </>;
}

export default {
  kutu: Kutu, dokuz: Dokuz, kuyruk: Kuyruk, kesisim: Kesisim, saat: Saat,
  sema: Sema, duvar: Duvar, esles: Esles, koli: Koli, kose: Kose, bolen: Bolen, yasak: Yasak, uclar: Uclar, tamamla: Tamamla, salla: Salla, kilit: Kilit, parcala: Parcala, fark: Fark, vagon: Vagon, ifade: Ifade, direk: Direk, takvim: Takvim, kelime: Kelime, ipucu: Ipucu, cokgen: Cokgen, sabit: Sabit,
};
