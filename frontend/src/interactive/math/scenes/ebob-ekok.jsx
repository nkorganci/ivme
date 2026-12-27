import { Act, Card, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { ek, gcd, lcm, range, say } from '../make.js';
import { primesOf } from '../topics/ebob-ekok.js';

/** 2^a · 3^b sayısının bölenleri: sütun = kaç tane 2, satır = kaç tane 3. */
function Bolenler({ s, set }) {
  const { a, b } = s; const N = 2 ** a * 3 ** b; const w = 84; const h = 46; const x0 = 280 - ((a + 1) * w) / 2 + 24; const y0 = 62; const count = (a + 1) * (b + 1);
  const root = Math.sqrt(N);
  return <>
    <Stage h={y0 + 4 * h + 14} label={`${N} sayısının bölen tablosu`}>
      {Array.from({ length: a + 1 }, (_, i) => <T key={`c${i}`} x={x0 + i * w + w / 2} y={42} size={16} bold color="blue">{['2⁰', '2¹', '2²', '2³', '2⁴'][i]}</T>)}
      {Array.from({ length: b + 1 }, (_, j) => <T key={`r${j}`} x={x0 - 10} y={y0 + j * h + h / 2 + 5} size={16} bold color="red" anchor="end">{['3⁰', '3¹', '3²', '3³'][j]}</T>)}
      {Array.from({ length: b + 1 }, (_, j) => Array.from({ length: a + 1 }, (_, i) => { const d = 2 ** i * 3 ** j; const mid = d === root; return <g key={`${i}-${j}`}><rect x={x0 + i * w + 3} y={y0 + j * h + 3} width={w - 6} height={h - 6} rx="10" fill={mid ? tone('warn') : soft('green', 20)} stroke={tone(mid ? 'warn' : 'green')} strokeWidth="1.8" /><T x={x0 + i * w + w / 2} y={y0 + j * h + h / 2} size={16} bold color={mid ? 'surface' : 'ink'} className="mid">{d}</T></g>; }))}
    </Stage>
    <Tools><Stepper label="2’nin üssü" color="blue" value={a} min={0} max={4} onChange={(v) => set({ a: v })} /><Stepper label="3’ün üssü" color="red" value={b} min={0} max={3} onChange={(v) => set({ b: v })} /></Tools>
    <Live color="green">{`$${N} = 2^{${a}} \\cdot 3^{${b}}$. Bölen sayısı $${a + 1} \\cdot ${b + 1} = ${count}$. ${count % 2 && N > 1 ? `Turuncu ${root}, kendisiyle eşleşiyor: $${root} \\cdot ${root} = ${N}$.` : ''}`}</Live>
  </>;
}

/** A × B tepsi, kenarı d olan kareler; sığmayan şerit kırmızı. */
function Fayans({ s, set }) {
  const { A, B, d } = s; const u = Math.min(420 / A, 226 / B); const x0 = 280 - (A * u) / 2; const y0 = 40; const nx = Math.floor(A / d); const ny = Math.floor(B / d); const rx = A % d; const ry = B % d; const ok = !rx && !ry; const small = d * u < 13;
  return <>
    <Stage h={284} label={`${A} × ${B} tepside ${d} santimlik fayanslar`}>
      <rect x={x0} y={y0} width={A * u} height={B * u} fill={ok ? 'var(--surface)' : soft('red', 34)} stroke={tone('ink')} strokeWidth="2" />
      {small ? <rect x={x0} y={y0} width={nx * d * u} height={ny * d * u} fill={soft('green', 34)} /> : null}
      {small ? <path d={Array.from({ length: nx }, (_, i) => `M${x0 + (i + 1) * d * u},${y0}v${ny * d * u}`).join('') + Array.from({ length: ny }, (_, j) => `M${x0},${y0 + (j + 1) * d * u}h${nx * d * u}`).join('')} stroke={tone('green')} strokeWidth=".7" />
        : Array.from({ length: ny }, (_, j) => Array.from({ length: nx }, (_, i) => <rect key={`${i}-${j}`} x={x0 + i * d * u + 1} y={y0 + j * d * u + 1} width={d * u - 2} height={d * u - 2} rx="3" fill={soft('green', (i + j) % 2 ? 24 : 44)} stroke={tone('green')} strokeWidth="1.2" />))}
      <T x={280} y={26} size={15} bold>{A} cm</T><T x={x0 - 10} y={y0 + (B * u) / 2 + 5} size={15} bold anchor="end">{B} cm</T>
    </Stage>
    <Range label="Fayans kenarı" color="green" value={d} min={1} max={Math.min(A, B)} format={(v) => `${v} cm`} onChange={(v) => set({ d: v })} />
    <Pills label="Tepsi" value={`${A}×${B}`} onChange={(v) => { const [x, y] = v.split('×').map(Number); set({ A: x, B: y, d: Math.min(d, x, y) }); }} options={['36×24', '30×18', '40×25', '28×21']} />
    <Live color={ok ? 'green' : 'red'}>{ok ? `$${A} : ${d} = ${nx}$, $${B} : ${d} = ${ny}$. Tam oturdu: ${nx * ny} fayans.${d === gcd(A, B) ? ' Bu en büyük ortak bölen (EBOB).' : ''}` : [rx ? `Uzun kenarda ${rx} cm` : '', ry ? `${rx ? 'kısa' : 'Kısa'} kenarda ${ry} cm` : ''].filter(Boolean).join(', ') + ' boşta kaldı.'}</Live>
  </>;
}

/** r taşından başlayan p’lik (üstte) ve q’luk (altta) zıplamalar; ortak taş mor. */
function Ziplama({ s, set }) {
  const { p, q, r, x } = s; const map = (v) => 22 + (v / 60) * 516; const y = 132; const L = lcm(p, q); const at = Math.round(x);
  const arcs = (step, up, color) => Array.from({ length: Math.ceil(Math.max(0, x - r) / step) }, (_, i) => { const a = r + i * step; const b = Math.min(a + step, 60); const t = Math.min(1, (x - a) / step); if (a >= 60 || t <= 0) return null; const x1 = map(a); const x2 = map(a + (b - a) * t); const rise = Math.min(66, 13 + step * 4.4) * (up ? -1 : 1); return <path key={`${step}-${i}`} d={`M${x1},${y + (up ? -9 : 9)}Q${(x1 + x2) / 2},${y + rise * (0.4 + 0.6 * t) * 1.6} ${x2},${y + (up ? -9 : 9)}`} fill="none" stroke={tone(color)} strokeWidth="2.4" strokeLinecap="round" />; });
  const marks = Array.from({ length: 61 }, (_, v) => v); const meets = marks.filter((v) => v > r && v <= at && (v - r) % L === 0);
  return <>
    <Stage h={282} label={`${p} ve ${q} adımlık zıplamalar`}>
      <line x1={map(0)} x2={map(60)} y1={y} y2={y} stroke="var(--ink)" strokeWidth="2" />
      {marks.map((v) => { const P = v >= r && v <= at && (v - r) % p === 0; const Q = v >= r && v <= at && (v - r) % q === 0; const both = P && Q; return <circle key={v} cx={map(v)} cy={y} r={both ? 8 : P || Q ? 5.5 : 2.4} fill={both ? tone('purple') : P ? tone('blue') : Q ? tone('red') : 'var(--surface)'} stroke={tone(both ? 'purple' : P ? 'blue' : Q ? 'red' : 'ink')} strokeWidth="1.2" />; })}
      {[0, 10, 20, 30, 40, 50, 60].map((v) => <g key={`t${v}`}><line x1={map(v)} x2={map(v)} y1={y + 72} y2={y + 80} stroke={tone('slate')} strokeWidth="1.5" /><T x={map(v)} y={y + 100} size={12} color="slate">{v}</T></g>)}
      {arcs(p, true, 'blue')}{arcs(q, false, 'red')}
      <T x={22} y={26} size={14} bold color="blue" anchor="start">{ek(p, 'er')} adım</T><T x={22} y={272} size={14} bold color="red" anchor="start">{ek(q, 'er')} adım</T>
      {meets.map((v) => <T key={v} x={map(v)} y={y - 78} size={15} bold color="purple" halo>{v}</T>)}
      {meets.map((v) => <line key={`l${v}`} x1={map(v)} x2={map(v)} y1={y - 72} y2={y - 9} stroke={tone('purple')} strokeWidth="1.5" strokeDasharray="4 4" />)}
      <T x={538} y={272} size={14} bold anchor="end">şu an: {at}</T>
    </Stage>
    <Range label="İlerle" value={at} min={0} max={60} onChange={(v) => set({ x: v })} />
    <Tools><Stepper label="Mavi adım" color="blue" value={p} min={2} max={12} onChange={(v) => set({ p: v })} /><Stepper label="Kırmızı adım" color="red" value={q} min={2} max={12} onChange={(v) => set({ q: v })} /><Stepper label="Kalan" value={r} min={0} max={5} onChange={(v) => set({ r: v, x: Math.max(v, at) })} /></Tools>
    <Live color="purple">{meets.length ? `İlk buluşma **${meets[0]}**${r ? ` = ${L} + ${r}` : ''}. EKOK$(${p}, ${q}) = ${L}$${gcd(p, q) === 1 ? `, tam çarpımları` : `; çarpım ${p * q}, ortak çarpan ${gcd(p, q)}`}.` : `Henüz buluşmadılar. İkisi de ${r}. taştan başladı.`}</Live>
  </>;
}

/** Asal çarpan taşları: yalnız A, ortak, yalnız B. */
function Ortak({ s, set }) {
  const { A, B } = s; const left = primesOf(A); const right = primesOf(B); const both = [];
  for (const p of [...left]) { const i = right.indexOf(p); if (i >= 0) { both.push(p); right.splice(i, 1); left.splice(left.indexOf(p), 1); } }
  const product = (l) => l.reduce((x, y) => x * y, 1);
  const spots = (l, cx, color, key) => l.map((p, i) => { const cols = l.length > 3 ? 2 : 1; const row = Math.floor(i / cols); const rows = Math.ceil(l.length / cols); return <Move key={`${key}${i}`} x={cx + (cols === 2 ? (i % 2 ? 23 : -23) : 0)} y={140 + (row - (rows - 1) / 2) * 48}><circle r="20" fill={tone(color)} /><T x={0} y={0} size={17} bold color="surface" className="mid">{p}</T></Move>; });
  const d = product(both); const L = product(left) * d * product(right);
  return <>
    <Stage h={284} label={`${A} ve ${B} sayılarının asal çarpanları`}>
      <circle cx={206} cy={140} r={122} fill={soft('blue', 14)} stroke={tone('blue')} strokeWidth="2.4" fillOpacity=".75" /><circle cx={354} cy={140} r={122} fill={soft('red', 14)} stroke={tone('red')} strokeWidth="2.4" fillOpacity=".55" />
      {spots(left, 144, 'blue', 'a')}{spots(both, 280, 'purple', 'o')}{spots(right, 416, 'red', 'b')}
      <T x={40} y={34} size={19} bold color="blue">{A}</T><T x={520} y={34} size={19} bold color="red">{B}</T>
      {!both.length && <T x={280} y={145} size={14} color="slate">boş</T>}
    </Stage>
    <Pills label="Mavi" value={A} onChange={(v) => set({ A: v })} options={[12, 18, 24, 30, 45]} /><Pills label="Kırmızı" value={B} onChange={(v) => set({ B: v })} options={[18, 24, 35, 45, 60]} />
    <Live color="purple">{`EBOB (orta) $= ${d}$. EKOK (hepsi) $= ${L}$. $${d} \\cdot ${L} = ${d * L} = ${A} \\cdot ${B}$.${d === 1 ? ' Aralarında asal.' : ''}`}</Live>
  </>;
}

// ---------- Soru tiplerinin filmleri ----------
const UST = ['⁰', '¹', '²', '³', '⁴', '⁵']; const ASAL = [2, 3, 5, 7];
/** Üs listesinden çarpım yazımı: [[2, 3], [3, 1]] → 2³ · 3. */
const power = (list) => list.filter(([, e]) => e).map(([p, e]) => (e > 1 ? `${p}${UST[e]}` : p)).join(' · ') || '1';
const value = (list) => list.reduce((t, [p, e]) => t * p ** e, 1);
const divisors = (n) => range(1, n).filter((d) => n % d === 0);

/** Her asal için iki kule: kısası EBOB'a, uzunu EKOK'a gider; aradaki fark oranı verir. */
function Kule({ s, set }) {
  const { a2, a3, b2, b3, v } = s; const A = [a2, a3, 1, 0]; const B = [b2, b3, 0, 1]; const lo = A.map((e, i) => Math.min(e, B[i])); const hi = A.map((e, i) => Math.max(e, B[i])); const base = 178; const X = (i) => 52 + i * 128; const color = { ebob: 'green', ekok: 'purple', oran: 'warn' }[v];
  const pair = (list) => ASAL.map((p, i) => [p, list[i]]); const out = pair(v === 'ebob' ? lo : v === 'ekok' ? hi : hi.map((e, i) => e - lo[i]));
  const lit = (i, side, j) => { const tall = A[i] >= B[i] ? 0 : 1; return v === 'ebob' ? j < lo[i] : side === tall && (v === 'ekok' || j >= lo[i]); };
  return <>
    <Stage h={256} label={`A = ${power(pair(A))}, B = ${power(pair(B))}`}>
      <T x={20} y={24} size={16} bold anchor="start" color="blue">A = {power(pair(A))}</T><T x={300} y={24} size={16} bold anchor="start" color="red">B = {power(pair(B))}</T>
      <Line from={[30, base]} to={[540, base]} color="slate" />
      {ASAL.map((p, i) => <g key={p}>{[A[i], B[i]].map((e, side) => { const x = X(i) + side * 46; const own = side ? 'red' : 'blue'; return <g key={side}>{e === 0 && <rect x={x} y={base - 13} width={42} height={11} rx={4} fill="none" stroke={tone(own)} strokeWidth="1.6" strokeDasharray="4 3" />}{range(0, e - 1).map((j) => { const on = lit(i, side, j); return <Tile key={j} x={x} y={base - 34 * (j + 1)} w={42} h={31} rx={6} color={on ? color : own} strong={on} opacity={on ? 1 : 0.55} label={p} size={15} />; })}</g>; })}<T x={X(i) + 44} y={base + 24} size={14} bold color="slate">{p}’ler</T></g>)}
      <T x={280} y={242} size={18} bold color={color}>{v === 'oran' ? 'EKOK : EBOB' : v === 'ebob' ? 'EBOB' : 'EKOK'} = {power(out)}</T>
    </Stage>
    <Pills label="bak" value={v} onChange={(k) => set({ v: k })} options={[['ebob', 'kısa kuleler'], ['ekok', 'uzun kuleler'], ['oran', 'aradaki fark']]} />
    <Tools>{[['a2', '$A$’da 2', 'blue'], ['a3', '$A$’da 3', 'blue'], ['b2', '$B$’de 2', 'red'], ['b3', '$B$’de 3', 'red']].map(([k, name, c]) => <Stepper key={k} label={name} color={c} value={s[k]} min={0} max={4} onChange={(e) => set({ [k]: e })} />)}</Tools>
    <Live color={color}>{v === 'ebob' ? `Her asalda kısa kule: EBOB $= ${value(out)}$. Birinde hiç olmayan asal girmez.` : v === 'ekok' ? `Her asalda uzun kule: EKOK $= ${value(out)}$. Tek sayıda olan asal da girer.` : `Ortak kısım sadeleşti: EKOK : EBOB $= ${value(out)}$.`}</Live>
  </>;
}

/** Sayının asal çarpanları; aynı asallar üst üste binince kimlik listesi kalır. */
function Kimlik({ s, set }) {
  const { N, m } = s; const all = primesOf(N); const own = [...new Set(all)]; const merged = m === 'farkli'; const seen = {}; const sum = own.reduce((t, p) => t + p, 0);
  return <>
    <Stage h={236} label={`${N} sayısının asal çarpanları: ${all.join(', ')}`}>
      <T x={24} y={78} size={24} bold anchor="start" className="mid">{N} =</T>
      {all.map((p, i) => { const again = seen[p] ?? 0; seen[p] = again + 1; return <Move key={i} x={merged ? 172 + own.indexOf(p) * 104 - again * 9 : 172 + i * 88} y={merged ? 78 - again * 11 : 78} opacity={merged && again ? 0.35 : 1} ms={800}><circle r="30" fill={tone(['blue', 'red', 'green', 'purple'][own.indexOf(p)])} />{!(merged && again) && <T x={0} y={0} size={20} bold color="surface" className="mid">{p}</T>}</Move>; })}
      {merged ? <><Card x={20} y={140} w={164} h={80} title="kaç farklı asal" value={own.length} size={20} /><Card x={198} y={140} w={164} h={80} title="toplamları" value={sum} color="green" size={20} /><Card x={376} y={140} w={164} h={80} title="en büyüğü" value={own.at(-1)} color="purple" size={20} /></>
        : <T x={280} y={186} size={16} bold color="slate">{all.length} çarpan, tekrarlar sayılıyor</T>}
    </Stage>
    <Pills label="liste" value={m} onChange={(v) => set({ m: v })} options={[['hepsi', 'bütün çarpanlar'], ['farkli', 'farklı asallar']]} />
    <Pills label="sayı" value={N} onChange={(v) => set({ N: v })} options={[60, 84, 90, 126, 132]} />
    <Live color={merged ? 'green' : 'navy'}>{merged ? `${N} sayısının farklı asal çarpanları: ${own.join(', ')}. ${own.length} tane, toplamları ${sum}.` : `$${N} = ${all.join(' \\cdot ')}$.`}</Live>
  </>;
}

const SECIM = { hepsi: ['bütün bölenler', () => true], tek: ['tek bölenler', (i, d) => i !== 0 || d === 1], cift: ['çift bölenler', (i, d) => i !== 0 || d > 1], oniki: ['12’nin katı olanlar', (i, d) => (i === 0 ? d >= 4 : i === 1 ? d >= 3 : true)] };
/** 1008 = 2⁴ · 3² · 7: bölen, her satırdan bir kutu seçmektir; koşul bazı kutuları kapatır. */
function Secim({ s, set }) {
  const { c, e } = s; const rows = [[2, [1, 2, 4, 8, 16], 'blue'], [3, [1, 3, 9], 'red'], [7, [1, 7], 'green']]; const ok = SECIM[c][1]; const n = rows.map(([, list], i) => list.filter((d) => ok(i, d)).length); const total = n[0] * n[1] * n[2];
  return <>
    <Stage h={230} label={`1008 sayısının ${SECIM[c][0]}: ${total}`}>
      {rows.map(([p, list, color], i) => <g key={p}><T x={20} y={40 + i * 56} size={15} bold anchor="start" color={color} className="mid">{ek(p, 'den')}</T>
        {list.map((d, j) => { const on = ok(i, d); return <g key={d}><Tile x={92 + j * 72} y={18 + i * 56} w={65} h={44} rx={10} color={on ? color : 'slate'} dashed={!on} opacity={on ? 1 : 0.4} label={d} size={18} />{!on && <Line from={[104 + j * 72, 56 + i * 56]} to={[145 + j * 72, 24 + i * 56]} color="bad" width={2.4} />}</g>; })}
        <T x={92 + list.length * 72 + 8} y={40 + i * 56} size={15} bold anchor="start" color={color} className="mid">{n[i]} yol</T></g>)}
      <T x={280} y={216} size={18} bold>{n.join(' · ')} = {total}{e ? `, eksilerle ${2 * total}` : ''}</T>
    </Stage>
    <Pills label="hangi bölenler" value={c} onChange={(v) => set({ c: v })} options={Object.entries(SECIM).map(([k, [name]]) => [k, name])} />
    <Tools><Switch label="eksi bölenler de sayılsın" checked={e} onChange={(v) => set({ e: v })} /></Tools>
    <Live color="green">{`$1008 = 2^4 \\cdot 3^2 \\cdot 7$. ${c === 'hepsi' ? 'Her satırdan bir kutu seç; 1 seçmek “hiç alma” demek.' : c === 'tek' ? '2 almak yasak: ilk satırda tek yol kaldı.' : c === 'cift' ? 'En az bir tane 2 alınacak: ilk satırdaki 1 kapandı.' : '$12 = 2^2 \\cdot 3$ hazır gelsin: $1008 : 12 = 84$ sayısının bölenleri kadar.'}`}</Live>
  </>;
}

/** 96'nın bölenleri çift gezer: üstte kutudaki top, altta kutu sayısı. Sınır, üstteki satıra konur. */
function Ciftler({ s, set }) {
  const { lo, hi } = s; const N = 96; const list = divisors(N); const X = (i) => 18 + i * 44; const on = (d) => d >= lo && d <= hi; const good = list.filter(on);
  return <>
    <Stage h={226} label={`96 topun kutulara eşit dağıtılması: ${good.length} yol`}>
      <T x={18} y={26} size={14} bold anchor="start" color="blue">bir kutudaki top</T><T x={18} y={212} size={14} bold anchor="start" color="red">kutu sayısı</T>
      {list.map((d, i) => { const ok = on(d); return <g key={d} opacity={ok ? 1 : 0.38}>{ok && <rect x={X(i) - 2} y={36} width={42} height={148} rx={10} fill={soft('green', 16)} stroke={tone('green')} strokeWidth="2" />}<Tile x={X(i) + 1} y={42} w={36} h={42} rx={8} color="blue" strong={ok} label={d} size={14} /><Line from={[X(i) + 19, 88]} to={[X(i) + 19, 132]} color={ok ? 'green' : 'slate'} width={2.4} /><Tile x={X(i) + 1} y={136} w={36} h={42} rx={8} color="red" strong={ok} label={N / d} size={14} /></g>; })}
      <T x={542} y={26} size={14} bold anchor="end" color="green">{good.length} yol</T>
    </Stage>
    <Tools><Stepper label="En az" color="blue" value={lo} min={1} max={16} onChange={(v) => set({ lo: v })} /><Stepper label="En çok" color="blue" value={hi} min={16} max={96} step={4} onChange={(v) => set({ hi: v })} /></Tools>
    <Live color="green">{good.length ? `Bir kutuda ${good.join(', ')} top olabilir. Her birinin karşısında bir kutu sayısı var: **${good.length}** dağıtım. Çarpım hep 96.` : 'Bu aralıkta 96’nın böleni yok.'}</Live>
  </>;
}

/** Asal blokları m'erli sıralara diz: yarım kalan sıradaki boşluklar, çarpılması gereken asallardır. */
function Tam({ s, set }) {
  const { a, b, c, m } = s; const list = [[2, a, 'blue'], [3, b, 'red'], [5, c, 'green']]; const need = list.map(([p, e]) => [p, (m - (e % m)) % m]); const N = value(list); const k = value(need); const w = m === 2 ? 58 : 46;
  return <>
    <Stage h={252} label={`${power(list)} sayısını tam ${m === 2 ? 'kare' : 'küp'} yapan en küçük çarpan ${k}`}>
      {list.map(([p, e, color], i) => { const x0 = 28 + i * 180; const lack = need[i][1]; return <g key={p}><T x={x0} y={30} size={17} bold anchor="start" color={color}>{p}{UST[e]}</T>
        {range(0, e + lack - 1).map((j) => <Tile key={j} x={x0 + (j % m) * (w + 4)} y={44 + Math.floor(j / m) * 42} w={w} h={36} rx={8} color={j < e ? color : 'warn'} dashed={j >= e} strong={j < e} label={p} size={16} />)}
        <T x={x0} y={198} size={14} bold anchor="start" color={lack ? 'warn' : 'green'}>{e === 0 ? 'yok' : lack ? `${lack} tane eksik` : 'sıralar tam'}</T></g>; })}
      <T x={280} y={238} size={18} bold color={k === 1 ? 'green' : 'warn'}>{k === 1 ? `zaten tam ${m === 2 ? 'kare' : 'küp'}` : `en az ${power(need)}${need.filter(([, e]) => e).length > 1 || need.some(([, e]) => e > 1) ? ` = ${k}` : ''} ile çarp`}</T>
    </Stage>
    <Pills label="hedef" value={m} onChange={(v) => set({ m: v })} options={[[2, 'tam kare: ikişerli'], [3, 'tam küp: üçerli']]} />
    <Tools>{[['a', '2’nin üssü', 'blue'], ['b', '3’ün üssü', 'red'], ['c', '5’in üssü', 'green']].map(([key, name, color]) => <Stepper key={key} label={name} color={color} value={s[key]} min={0} max={key === 'a' ? 5 : 3} onChange={(v) => set({ [key]: v })} />)}</Tools>
    <Live color={k === 1 ? 'green' : 'warn'}>{k === 1 ? `Bütün sıralar dolu: ${N} zaten tam ${m === 2 ? 'kare' : 'küp'}.` : `$${N} \\cdot ${k} = ${N * k} = ${Math.round((N * k) ** (1 / m))}^${m}$.`}</Live>
  </>;
}

/** A = (n + 1)! − n!, B = (n + 1)! + n!: büyük faktöriyel, küçüğün n + 1 katıdır. */
function Faktor({ s, set }) {
  const { n } = s; const w = 504 / (n + 2); const [p, q] = [n, n + 2]; const g = gcd(p, q); const L = lcm(p, q); const row = (y, count, extra, color) => range(0, count - 1).map((i) => <Tile key={i} x={28 + i * w} y={y} w={w - 4} h={46} rx={8} color={i === extra ? 'warn' : color} dashed={i === extra && color === 'blue'} strong={i === extra && color === 'red'} label={`${n}!`} size={14} opacity={i === extra && color === 'blue' ? 0.45 : 1} />);
  return <>
    <Stage h={252} label={`A = ${n + 1}! − ${n}!, B = ${n + 1}! + ${n}!`}>
      <T x={28} y={28} size={16} bold anchor="start" color="blue">A = {n + 1}! − {n}! = {p} · {n}!</T>{row(40, n + 1, n, 'blue')}<Line from={[28 + n * w + 6, 82]} to={[28 + (n + 1) * w - 10, 44]} color="bad" width={3} />
      <T x={28} y={124} size={16} bold anchor="start" color="red">B = {n + 1}! + {n}! = {q} · {n}!</T>{row(136, n + 2, n + 1, 'red')}
      <T x={28} y={216} size={16} bold anchor="start" color="green">EBOB = {g === 1 ? '' : `${g} · `}{n}!</T><T x={300} y={216} size={16} bold anchor="start" color="purple">EKOK = {L} · {n}!</T>
      <T x={280} y={245} size={14} color="slate">oranları: {L} : {g} = {L / g}</T>
    </Stage>
    <Tools><Stepper label="Küçük faktöriyel" value={n} min={3} max={8} onChange={(v) => set({ n: v })} format={(v) => `${v}!`} /></Tools>
    <Live color="green">{`$${n + 1}!$ içinde ${n + 1} tane $${n}!$ var. Ortak $${n}!$ dışarı çıkınca geriye ${p} ile ${q} kalır: EBOB’u ${g}, EKOK’u ${L}.`}</Live>
  </>;
}

const TAKAS = [[24, 36], [18, 60], [20, 90]];
/** İki kutudaki asal kuleler: kısalar sola, uzunlar sağa geçince EBOB ve EKOK olur; bloklar aynı, çarpım aynı. */
function Takas({ s, set, go }) {
  const { i, t } = s; const [A, B] = TAKAS[i]; const P = [2, 3, 5].filter((p) => A % p === 0 || B % p === 0); const e = (n, p) => primesOf(n).filter((x) => x === p).length; const done = t > 0.98; const g = gcd(A, B); const L = lcm(A, B); const pad = P.length === 2 ? 62 : 26; const gap = P.length === 2 ? 74 : 74; const base = 186;
  return <>
    <Stage h={252} label={`${A} · ${B} = ${g} · ${L} = ${A * B}`}>
      {[0, 1].map((k) => <rect key={k} x={20 + k * 272} y={46} width={248} height={148} rx={16} fill={soft(done ? ['green', 'purple'][k] : ['blue', 'red'][k], 8)} stroke={tone(done ? ['green', 'purple'][k] : ['blue', 'red'][k])} strokeWidth="2.4" />)}
      <T x={144} y={32} size={18} bold color={done ? 'green' : 'blue'}>{done ? `EBOB = ${g}` : `A = ${A}`}</T><T x={416} y={32} size={18} bold color={done ? 'purple' : 'red'}>{done ? `EKOK = ${L}` : `B = ${B}`}</T>
      {P.map((p, j) => { const [ea, eb] = [e(A, p), e(B, p)]; const swap = ea > eb; const x0 = 20 + pad + j * gap; const at = (side) => { const from = side * 272; const to = swap ? (1 - side) * 272 : from; return x0 + from + (to - from) * t; }; const lift = swap ? 34 * Math.sin(Math.PI * t) : 0; return [ea, eb].map((n, side) => range(0, n - 1).map((k) => <Tile key={`${p}${side}${k}`} x={at(side)} y={base - 34 * (k + 1) - (side ? -lift * 0.4 : lift)} w={56} h={31} rx={7} color={side ? 'red' : 'blue'} strong label={p} size={16} />)); })}
      <T x={280} y={236} size={18} bold>{done ? `${g} · ${L}` : `${A} · ${B}`} = {A * B}</T>
    </Stage>
    <Pills label="sayılar" value={i} onChange={(v) => set({ i: v, t: 0 })} options={TAKAS.map(([a, b], k) => [k, `${a}, ${b}`])} />
    <Tools><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1200)}>{done ? 'Geri dağıt' : 'Kısaları sola, uzunları sağa al'}</Act></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `Bloklar yer değiştirdi, hiçbiri kaybolmadı: $${g} \\cdot ${L} = ${A} \\cdot ${B} = ${A * B}$.` : `Mavi bloklar $A$’nın, kırmızılar $B$’nin asalları. $${A} \\cdot ${B} = ${A * B}$.`}</Live>
  </>;
}

/** EBOB + EKOK = d(1 + xy): toplam şerit d'lik parçalara bölünür; ilk parça EBOB, kalanı EKOK. */
function Bolucu({ s, set }) {
  const { Z, i } = s; const list = divisors(Z).filter((d) => Z / d > 1); const at = Math.min(i, list.length - 1); const d = list[at]; const n = Z / d; const xy = n - 1; const w = 504 / n; const pairs = divisors(xy).filter((x) => x * x <= xy && gcd(x, xy / x) === 1).map((x) => [x, xy / x]);
  return <>
    <Stage h={248} label={`EBOB ${d}, EKOK ${Z - d}: toplam ${Z}`}>
      <Tile x={28} y={18} w={w - 2} h={44} rx={Math.min(7, w / 4)} color="green" strong label={w > 34 ? d : ''} size={15} />{range(1, n - 1).map((k) => <Tile key={k} x={28 + k * w} y={18} w={Math.max(1.6, w - 2)} h={44} rx={Math.min(7, w / 4)} color="purple" label={w > 34 ? d : ''} size={15} />)}
      <T x={28} y={92} size={16} bold anchor="start" color="green">EBOB = {d}</T><T x={532} y={92} size={16} bold anchor="end" color="purple">EKOK = {d} · {xy} = {Z - d}</T>
      <Line from={[28, 106]} to={[532, 106]} color="line" /><T x={28} y={134} size={14} bold anchor="start" color="slate">çarpımı {xy}, aralarında asal:</T>
      {pairs.map(([x, y], k) => <g key={x}><Tile x={28 + (k % 2) * 256} y={146 + Math.floor(k / 2) * 48} w={248} h={42} rx={10} color="navy" label={`${x} ve ${y}: ${d * x} ile ${d * y}`} size={14} /></g>)}
    </Stage>
    <Pills label="toplam" value={Z} onChange={(v) => set({ Z: v, i: 0 })} options={[65, 52, 45]} />
    <Tools><Stepper label="Denenen EBOB" color="green" value={at} min={0} max={list.length - 1} onChange={(v) => set({ i: v })} format={(v) => list[v]} /></Tools>
    <Live color="purple">{`$${Z} = ${d} \\cdot (1 + ${xy})$. $xy = ${xy}$${pairs.length === 1 && pairs[0][0] === 1 ? ': tek çift var.' : `: ${pairs.length} çift var.`} En küçük toplam $${d} \\cdot (${pairs.at(-1)[0]} + ${pairs.at(-1)[1]}) = ${d * (pairs.at(-1)[0] + pairs.at(-1)[1])}$.`}</Live>
  </>;
}

const HALKA = [[2, 3, 5], [3, 4, 6], [2, 4, 5]];
/** pa = qb = rc: üç şerit aynı boyda; parça sayıları katsayılar, parça boyları harfler. */
function Zincir({ s, set }) {
  const { i, k } = s; const c = HALKA[i]; const L = c.reduce(lcm); const names = ['a', 'b', 'c']; const colors = ['blue', 'red', 'green']; const each = c.map((n) => (L / n) * k); const all = L * k; const W = 452;
  return <>
    <Stage h={248} label={`${c[0]}a = ${c[1]}b = ${c[2]}c = ${all}`}>
      {c.map((n, j) => <g key={j}><T x={20} y={42 + j * 60} size={18} bold anchor="start" color={colors[j]} className="mid">{n}{names[j]}</T>{range(0, n - 1).map((g) => <Tile key={g} x={84 + g * (W / n)} y={20 + j * 60} w={W / n - 3} h={44} rx={8} color={colors[j]} label={each[j]} size={16} />)}</g>)}
      <Span from={84} to={84 + W} y={200} label={`ortak boy ${L} · ${k} = ${all}`} size={15} below />
    </Stage>
    <Pills label="zincir" value={i} onChange={(v) => set({ i: v })} options={HALKA.map((n, j) => [j, `$${n[0]}a = ${n[1]}b = ${n[2]}c$`])} />
    <Tools><Stepper label="$k$" value={k} min={1} max={4} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="navy">{`$a = ${each[0]}$, $b = ${each[1]}$, $c = ${each[2]}$. EBOB $= k = ${k}$, EKOK $= ${each.reduce(lcm)}$.`}</Live>
  </>;
}

const UCGEN = [[4, 5, 3], [2, 9, 5], [4, 6, 9]];
/** Köşelerde sayılar, kenarlarda EBOB'lar: her kenar iki köşesine yük bindirir. */
function Ucgen({ s, set }) {
  const { i } = s; const [p, q, r] = UCGEN[i]; const V = { x: lcm(p, q), y: lcm(p, r), z: lcm(q, r) }; const spot = { x: [280, 44], y: [98, 206], z: [462, 206] }; const edges = [['x', 'y', p, 'blue'], ['x', 'z', q, 'red'], ['y', 'z', r, 'green']]; const fine = ([a, b, g]) => gcd(V[a], V[b]) === g; const good = edges.every(fine); const wrong = edges.find((e) => !fine(e));
  return <>
    <Stage h={250} label={`EBOB(x, y) = ${p}, EBOB(x, z) = ${q}, EBOB(y, z) = ${r}`}>
      {edges.map(([a, b, g, color]) => { const [A, B] = [spot[a], spot[b]]; const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; const ok = fine([a, b, g]); return <g key={a + b}><Line from={A} to={B} color={color} width={5} /><circle cx={M[0]} cy={M[1]} r="23" fill={tone(ok ? color : 'bad')} stroke="var(--surface)" strokeWidth="3" /><T x={M[0]} y={M[1]} size={17} bold color="surface" className="mid">{g}</T></g>; })}
      {Object.entries(spot).map(([name, [cx, cy]]) => <Tile key={name} x={cx - 66} y={cy - 28} w={132} h={56} rx={14} color={good ? 'navy' : 'slate'} strong label={`${name} = ${V[name]}`} size={18} />)}
      <T x={462} y={60} size={16} bold color={good ? 'green' : 'bad'}>{good ? `toplam ${V.x + V.y + V.z}` : 'olmuyor'}</T>
    </Stage>
    <Pills label="kenarlar" value={i} onChange={(v) => set({ i: v })} options={UCGEN.map((n, j) => [j, n.join(', ')])} />
    <Live color={good ? 'green' : 'bad'}>{good ? `$x$, ${ek(p, 'in')} ve ${ek(q, 'in')} katı: en az ${V.x}. $y$ en az ${V.y}, $z$ en az ${V.z}. EBOB’lar tutuyor.` : `Yükler çakıştı: $EBOB(${V[wrong[0]]}, ${V[wrong[1]]}) = ${gcd(V[wrong[0]], V[wrong[1]])}$ çıkıyor, ${wrong[2]} değil. Bu üç koşul birlikte olamaz.`}</Live>
  </>;
}

const CUBUK = [18, 30, 42];
/** 18, 30 ve 42 cm'lik çubuklar d'lik parçalara kesiliyor; sığmayan uç kırmızı. */
function Cubuk({ s, set }) {
  const { d } = s; const u = 504 / 42; const n = CUBUK.map((v) => Math.floor(v / d)); const over = CUBUK.map((v) => v % d); const ok = over.every((v) => !v); const total = n.reduce((a, b) => a + b);
  return <>
    <Stage h={246} label={`${d} santimlik parçalar: ${total} parça`}>
      {CUBUK.map((v, i) => <g key={v}><T x={28} y={26 + i * 66} size={14} bold anchor="start" color="slate">{v} cm</T>{range(0, n[i] - 1).map((j) => <Tile key={j} x={28 + j * d * u} y={34 + i * 66} w={d * u - 2.5} h={32} rx={5} color={ok ? 'green' : 'blue'} label={d * u > 30 ? d : ''} size={14} />)}{over[i] > 0 && <Tile x={28 + n[i] * d * u} y={34 + i * 66} w={over[i] * u} h={32} rx={5} color="bad" strong label={over[i] * u > 22 ? over[i] : ''} size={14} />}</g>)}
      <T x={280} y={232} size={16} bold color={ok ? 'green' : 'bad'}>{ok ? `${n.join(' + ')} = ${total} parça` : `artan: ${over.join(', ')} cm`}</T>
    </Stage>
    <Tools><Stepper label="Parça boyu" color="green" value={d} min={2} max={12} onChange={(v) => set({ d: v })} format={(v) => `${v} cm`} /></Tools>
    <Live color={ok ? 'green' : 'bad'}>{ok ? `${total} parça için ${total - 3} kesim gerekir: her çubukta kesim, parçadan bir eksik.${d === 6 ? ' Daha uzun parça üçüne birden sığmaz.' : ''}` : `${d} cm üçünü birden tam bölmüyor.`}</Live>
  </>;
}

const ARTAN = [[50, 2], [75, 3], [100, 4]];
/** 50, 75 ve 100 aynı sayıya bölünüyor; kalanlar 2, 3, 4. Kalanlar ayrılınca ortak bölen aranır. */
function Artanli({ s, set }) {
  const { d, cut } = s; const u = 5; const ok = d > 4;
  return <>
    <Stage h={248} label={`50, 75 ve 100 sayılarının ${d} ile bölünmesi`}>
      {ARTAN.map(([n, r], i) => { const y = 34 + i * 66; const F = n - r; return <g key={n}><T x={28} y={y - 8} size={14} bold anchor="start" color="slate">{cut ? `${n} − ${r} = ${F}` : n}</T>
        {cut ? <>{range(0, F / d - 1).map((j) => <Tile key={j} x={28 + j * d * u} y={y} w={d * u - 1.8} h={34} rx={Math.min(5, d)} color={ok ? 'green' : 'bad'} label={d * u > 34 ? d : ''} size={14} />)}<Tile x={32 + F * u} y={y} w={r * u} h={34} rx={4} color="warn" strong /></> : <Tile x={28} y={y} w={n * u} h={34} rx={6} color="navy" />}</g>; })}
      <T x={280} y={234} size={16} bold color={cut ? (ok ? 'green' : 'bad') : 'navy'}>{cut ? (ok ? `${d}: üçünü de tam kesti` : `${d}: kalan 4 ondan küçük değil`) : 'kalanlar 2, 3 ve 4'}</T>
    </Stage>
    <Tools><Switch label="kalanları ayır" checked={cut} onChange={(v) => set({ cut: v })} /></Tools>
    {cut && <Pills label="denenen bölen" value={d} onChange={(v) => set({ d: v })} options={[3, 4, 6, 8, 12, 24]} />}
    <Live color={cut ? (ok ? 'green' : 'bad') : 'navy'}>{cut ? `$EBOB(48, 72, 96) = 24$. 24’ün bölenlerinden 4’ten büyük olanlar: 6, 8, 12, 24.` : 'Üç sayı da aynı bölene bölünüyor ama hiçbiri tam bölünmüyor.'}</Live>
  </>;
}

/** 24 × 18 bahçe: çevrede, bütün kare köşelerinde ya da tek kenarda d aralıkla ağaç. */
function Bahce({ s, set }) {
  const { m, d } = s; const [A, B] = [24, 18]; const u = 11.2; const [x0, y0] = [24, 24]; const fits = A % d === 0 && (m === 'yol' || B % d === 0); const P = 2 * (A + B);
  const along = (k) => (k <= A ? [k, 0] : k <= A + B ? [A, k - A] : k <= 2 * A + B ? [2 * A + B - k, B] : [0, P - k]);
  const trees = m === 'ici' ? range(0, Math.floor(A / d)).flatMap((i) => range(0, Math.floor(B / d)).map((j) => [i * d, j * d])) : m === 'yol' ? range(0, Math.floor(A / d)).map((i) => [i * d, 0]) : range(0, Math.ceil(P / d) - 1).map((i) => along(i * d));
  const corner = m === 'yol' ? [[0, 0], [A, 0]] : [[0, 0], [A, 0], [A, B], [0, B]]; const bare = corner.filter(([x, y]) => !trees.some(([a, b]) => a === x && b === y));
  return <>
    <Stage h={256} label={`24 metreye 18 metre bahçe, ${d} metre aralık: ${trees.length} ağaç`}>
      <rect x={x0} y={y0} width={A * u} height={B * u} fill={soft('green', 9)} stroke={tone(m === 'yol' ? 'line' : 'green')} strokeWidth="2.4" />{m === 'yol' && <Line from={[x0, y0]} to={[x0 + A * u, y0]} color="green" width={4} />}
      {m === 'ici' && <path d={`${range(1, Math.floor((A - 1) / d)).map((i) => `M${x0 + i * d * u},${y0}v${B * u}`).join('')}${range(1, Math.floor((B - 1) / d)).map((j) => `M${x0},${y0 + j * d * u}h${A * u}`).join('')}`} stroke={tone('green')} strokeWidth="1.2" opacity=".5" />}
      {trees.map(([x, y], i) => <circle key={i} cx={x0 + x * u} cy={y0 + y * u} r={7.5} fill={tone('green')} stroke="var(--surface)" strokeWidth="1.5" />)}{bare.map(([x, y], i) => <circle key={`b${i}`} cx={x0 + x * u} cy={y0 + y * u} r={12} fill="none" stroke={tone('bad')} strokeWidth="3" />)}
      <T x={326} y={52} size={15} bold anchor="start">24 m, 18 m</T><T x={326} y={92} size={15} bold anchor="start" color="green">aralık {d} m</T>
      <T x={326} y={148} size={16} bold anchor="start" color={fits ? 'green' : 'bad'}>{!fits ? `${bare.length} köşe boş kaldı` : m === 'cevre' ? `84 : ${d} = ${trees.length}` : m === 'yol' ? `24 : ${d} + 1 = ${trees.length}` : `${A / d + 1} · ${B / d + 1} = ${trees.length}`}</T>
      {fits && <T x={326} y={188} size={16} bold anchor="start" color="green">{trees.length} ağaç</T>}
    </Stage>
    <Pills label="nereye" value={m} onChange={(v) => set({ m: v })} options={[['cevre', 'çevreye'], ['yol', 'tek kenara'], ['ici', 'bütün köşelere']]} />
    <Pills label="aralık" value={d} onChange={(v) => set({ d: v })} options={[2, 3, 4, 6]} />
    <Live color={fits ? 'green' : 'bad'}>{!fits ? `${d} m, 18 m’lik kenarı tam bölmüyor; ${bare.length} köşeye ağaç denk gelmedi.` : m === 'cevre' ? `Çevre $2 \\cdot (24 + 18) = 84$ m. Yol kapandığı için ağaç sayısı aralık sayısına eşit.` : m === 'yol' ? 'Yol açık: iki uçta da ağaç var, bu yüzden 1 eklenir.' : `Sütunlar ${A / d} aralık, satırlar ${B / d} aralık; ikisine de 1 ekle, çarp.`}</Live>
  </>;
}

const DIKDORTGEN = [[42, 30], [40, 16], [36, 28]];
/** Dikdörtgeni karelere böl: hepsi eş olacaksa kenar EBOB; eş olmak zorunda değilse hep en büyük kareyi kes. */
function Oklid({ s, set }) {
  const { i, m } = s; const [A, B] = DIKDORTGEN[i]; const g = gcd(A, B); const u = Math.min(320 / A, 200 / B); const [x0, y0] = [24, 16]; const cuts = []; let [x, y, w, h] = [0, 0, A, B];
  while (w > 0 && h > 0) { const k = Math.min(w, h); cuts.push([x, y, k]); if (w >= h) { x += k; w -= k; } else { y += k; h -= k; } }
  const list = m === 'es' ? range(0, A / g - 1).flatMap((a) => range(0, B / g - 1).map((b) => [a * g, b * g, g])) : cuts; const sizes = [...new Set(cuts.map((c) => c[2]))]; const color = (k) => (m === 'es' ? 'green' : ['blue', 'green', 'purple', 'red', 'olive'][sizes.indexOf(k)]);
  return <>
    <Stage h={256} label={`${A} × ${B} dikdörtgen, ${list.length} kare`}>
      {list.map(([a, b, k], j) => <Tile key={j} x={x0 + a * u + 1} y={y0 + b * u + 1} w={k * u - 2} h={k * u - 2} rx={4} color={color(k)} label={k * u > 34 ? k : ''} size={15} />)}
      <T x={x0 + (A * u) / 2} y={y0 + B * u + 24} size={14} bold color="slate">{A} × {B}</T>
      <T x={366} y={56} size={16} bold anchor="start" color={m === 'es' ? 'green' : 'blue'}>{list.length} kare</T>
      {m === 'es' ? <><T x={366} y={96} size={15} bold anchor="start">kenar {g}</T><T x={366} y={134} size={15} bold anchor="start">{A / g} · {B / g} = {list.length}</T></> : sizes.map((k, j) => <T key={k} x={366} y={96 + j * 36} size={15} bold anchor="start" color={color(k)}>{cuts.filter((c) => c[2] === k).length} tane {ek(k, 'lik')}</T>)}
    </Stage>
    <Pills label="kareler" value={m} onChange={(v) => set({ m: v })} options={[['es', 'hepsi eş'], ['serbest', 'eş olmasa da olur']]} />
    <Pills label="dikdörtgen" value={i} onChange={(v) => set({ i: v })} options={DIKDORTGEN.map(([a, b], j) => [j, `${a} × ${b}`])} />
    <Live color="green">{m === 'es' ? `Karenin kenarı ${ek(A, 'i')} de ${ek(B, 'i')} de bölmeli: en büyüğü ${g}. En az ${list.length} eş kare.` : `Hep sığan en büyük kareyi kes: ${sizes.join(', ')}. Son karenin kenarı yine EBOB: **${g}**.`}</Live>
  </>;
}

/** 4'erli paketlenince ML, 7'li paketlenince LM paket: iki dizilişte de aynı sayıda parça var. */
function Yigin({ s, set }) {
  const { k } = s; const [M, L] = [2 * k, k]; const [ML, LM] = [21 * k, 12 * k]; const u = Math.min(13, 504 / ML); const all = 84 * k;
  const pack = (y, rows, cols, color) => <g><rect x={28} y={y} width={cols * u} height={rows * u} fill={soft(color, 26)} stroke={tone(color)} strokeWidth="2" /><path d={`${range(1, cols - 1).map((c) => `M${28 + c * u},${y}v${rows * u}`).join('')}`} stroke={tone(color)} strokeWidth="1.3" /><path d={`${range(1, rows - 1).map((r) => `M28,${y + r * u}h${cols * u}`).join('')}`} stroke={tone(color)} strokeWidth=".6" opacity=".6" /></g>;
  return <>
    <Stage h={252} label={`${all} parça: ${ML} paket dörderli, ${LM} paket yedişerli`}>
      <T x={28} y={28} size={16} bold anchor="start" color="blue">4’erli: {ML} paket</T>{pack(40, 4, ML, 'blue')}
      <T x={28} y={126} size={16} bold anchor="start" color="red">7’li: {LM} paket</T>{pack(138, 7, LM, 'red')}
      <T x={532} y={126} size={17} bold anchor="end" color="green">toplam {all}</T>
    </Stage>
    <Tools><Stepper label="$L$" value={k} min={1} max={4} onChange={(v) => set({ k: v })} /></Tools>
    <Live color="green">{`$4 \\cdot ${ML} = 7 \\cdot ${LM} = ${all}$. $M = ${M}$, $L = ${L}$: paket sayıları ters yazılmış iki sayı.`}</Live>
  </>;
}

/** 8 × 6'lık karolar yan yana ve üst üste: en ile boy ilk kez EKOK'ta eşitlenir. */
function Kur({ s, set }) {
  const { c, r } = s; const u = 4.5; const [W, H] = [8 * c, 6 * r]; const square = W === H; const [x0, y0] = [30, 236]; const color = square ? 'green' : 'blue';
  return <>
    <Stage h={272} label={`${c} sütun, ${r} satır karo: ${W} × ${H}`}>
      <rect x={x0} y={y0 - 48 * u} width={48 * u} height={48 * u} fill="none" stroke="var(--line)" strokeWidth="1.6" strokeDasharray="5 5" />
      {range(0, c - 1).map((i) => range(0, r - 1).map((j) => <rect key={`${i}${j}`} x={x0 + i * 8 * u + 1} y={y0 - (j + 1) * 6 * u + 1} width={8 * u - 2} height={6 * u - 2} rx={4} fill={soft(color, (i + j) % 2 ? 24 : 42)} stroke={tone(color)} strokeWidth="1.5" />))}
      <T x={x0 + (W * u) / 2} y={y0 + 26} size={15} bold color={color}>en {W}</T>
      <T x={290} y={54} size={16} bold anchor="start">en: {c} · 8 = {W}</T><T x={290} y={94} size={16} bold anchor="start">boy: {r} · 6 = {H}</T>
      <T x={290} y={148} size={18} bold anchor="start" color={square ? 'green' : 'slate'}>{square ? `kare: ${c * r} karo` : W > H ? 'boy kısa kaldı' : 'en kısa kaldı'}</T>
    </Stage>
    <Tools><Stepper label="Yan yana" value={c} min={1} max={6} onChange={(v) => set({ c: v })} /><Stepper label="Üst üste" value={r} min={1} max={8} onChange={(v) => set({ r: v })} /></Tools>
    <Live color={square ? 'green' : 'navy'}>{square ? `Kenar ${W}: hem 8’in hem 6’nın katı. ${W === 24 ? 'Bu ilk buluşma, EKOK; en küçük kare 12 karo ister.' : 'En küçüğü değil; 24’te de kare vardı.'}` : `En 8’er, boy 6’şar büyüyor. Eşit olmaları için ortak bir kat gerek.`}</Live>
  </>;
}

/** 4, 5 ve 6'ya bölünen sayı: şeritler 60'ta birlikte biter. Artan sağa eklenir, eksik son bloktan silinir. */
function Sira({ s, set }) {
  const { m, e, k } = s; const D = [4, 5, 6]; const Z = 60 * k; const plus = m === 'artan'; const N = plus ? Z + e : Z - e; const u = 14.4; const X = (v) => 120 + (v - Z + 25) * u; const colors = ['blue', 'red', 'green'];
  return <>
    <Stage h={246} label={`${N} sayısının 4, 5 ve 6 ile kalanları ${D.map((d) => N % d).join(', ')}`}>
      {D.map((d, i) => { const y = 18 + i * 54; return <g key={d}><T x={8} y={y + 20} size={14} bold anchor="start" color={colors[i]} className="mid">{ek(d, 'erli')}</T><T x={106} y={y + 16} size={14} color="slate" className="mid">…</T>{range(Math.ceil((Z - 25) / d), Z / d - 1).map((j) => { const n = !plus && j === Z / d - 1 ? d - e : d; return <Tile key={j} x={X(j * d)} y={y} w={n * u - 1.6} h={40} rx={4} color={colors[i]} strong={n < d} label={n > 1 ? n : undefined} size={15} />; })}
        <Tile x={X(plus ? Z : Z - e)} y={y} w={e * u - 1.6} h={40} rx={2} color={plus ? 'warn' : 'bad'} strong={plus} dashed={!plus} label={plus && e > 1 ? e : undefined} size={15} /></g>; })}
      <Line from={[X(Z) - 0.8, 10]} to={[X(Z) - 0.8, 176]} color="purple" width={2.6} dashed /><T x={X(Z)} y={198} size={15} bold color="purple">{Z}</T>
      <T x={120} y={230} size={17} bold anchor="start" color={plus ? 'warn' : 'bad'}>{Z} {plus ? '+' : '−'} {e} = {N}</T>
    </Stage>
    <Pills label="durum" value={m} onChange={(v) => set({ m: v })} options={[['artan', 'hepsinde aynı artan'], ['eksik', 'hepsinde aynı eksik']]} />
    <Tools><Stepper label={plus ? 'Artan' : 'Eksik'} color={plus ? 'warn' : 'bad'} value={e} min={1} max={3} onChange={(v) => set({ e: v })} /><Stepper label="Kaçıncı ortak kat" color="purple" value={k} min={1} max={3} onChange={(v) => set({ k: v })} /></Tools>
    <Live color={plus ? 'warn' : 'bad'}>{`${N} sayısının 4, 5, 6 ile kalanları ${D.map((d) => N % d).join(', ')}. ${plus ? `${ek(e, 'i')} çıkarınca ${Z}: ortak kat.` : `${ek(e, 'i')} ekleyince ${Z}: ortak kat.`}`}</Live>
  </>;
}

/** 3 ve 4 günde bir gelen iki iş; haftanın günü de istenirse 7 listeye girer. */
function Zil({ s, set }) {
  const { n, week } = s; const X = (v) => 32 + v * 6; const L = week ? 84 : 12; const meets = range(0, 84, L); const k = Math.min(n, meets.length); const now = meets[k - 1]; const rows = [[3, 'blue', 78], [4, 'red', 122], ...(week ? [[7, 'green', 166]] : [])];
  return <>
    <Stage h={250} label={`3 ve 4 günde bir${week ? ', aynı gün' : ''}: ${k}. buluşma ${now}. gün`}>
      {meets.map((v, i) => <g key={v}><Line from={[X(v), 44]} to={[X(v), week ? 178 : 134]} color={i === k - 1 ? 'warn' : 'purple'} width={i === k - 1 ? 7 : 3} /><T x={X(v)} y={34} size={14} bold color={i === k - 1 ? 'warn' : 'purple'}>{i + 1}.</T></g>)}
      {rows.map(([step, color, y]) => <g key={step}><Line from={[X(0), y]} to={[X(84), y]} color="line" width={2} />{range(0, 84, step).map((v) => <circle key={v} cx={X(v)} cy={y} r={v % L === 0 ? 7 : 4.6} fill={tone(color)} />)}</g>)}
      <T x={X(0)} y={week ? 206 : 162} size={13} color="slate">0</T><T x={X(84)} y={week ? 206 : 162} size={13} color="slate">84</T>
      <T x={280} y={236} size={17} bold color="warn">{k}. buluşma: {k - 1} · {L} = {now}. gün</T>
    </Stage>
    <Tools><Stepper label="Kaçıncı buluşma" color="warn" value={k} min={1} max={meets.length} onChange={(v) => set({ n: v })} /><Switch label="haftanın aynı günü olsun" checked={week} onChange={(v) => set({ week: v, n: Math.min(n, v ? 2 : 8) })} /></Tools>
    <Live color="purple">{week ? '$EKOK(3, 4, 7) = 84$: hem birlikte hem haftanın aynı günü.' : `$EKOK(3, 4) = 12$ günde bir birlikte. İlk buluşma başlangıçta; ${k}. buluşmaya ${k - 1} aralık var.`}</Live>
  </>;
}

/** Biri 9, öbürü 6 değerinde iki ürün: toplamlar ortak katta eşitlenir. */
function Denge({ s, set }) {
  const { a, b } = s; const u = 8.4; const [P, Q] = [9 * a, 6 * b]; const same = P === Q; const row = (y, n, w, color) => range(0, n - 1).map((i) => <Tile key={i} x={28 + i * w * u} y={y} w={w * u - 3} h={48} rx={8} color={color} label={w} size={17} />);
  return <>
    <Stage h={236} label={`${a} tane 9 ve ${b} tane 6: ${P} ve ${Q}`}>
      <T x={28} y={28} size={15} bold anchor="start" color="blue">{a} · 9 = {P}</T>{row(38, a, 9, 'blue')}<T x={28} y={124} size={15} bold anchor="start" color="red">{b} · 6 = {Q}</T>{row(134, b, 6, 'red')}
      {[P, Q].map((v, i) => <Line key={i} from={[28 + v * u, i && same ? 34 : i ? 128 : 34]} to={[28 + v * u, i || same ? 188 : 92]} color={same ? 'green' : 'slate'} width={same ? 3 : 2} dashed />)}
      <T x={280} y={222} size={17} bold color={same ? 'green' : 'slate'}>{same ? `eşit: ${P}` : P > Q ? `mavi ${P - Q} fazla` : `kırmızı ${Q - P} fazla`}</T>
    </Stage>
    <Tools><Stepper label="9 değerinde" color="blue" value={a} min={1} max={6} onChange={(v) => set({ a: v })} /><Stepper label="6 değerinde" color="red" value={b} min={1} max={9} onChange={(v) => set({ b: v })} /></Tools>
    <Live color={same ? 'green' : 'navy'}>{same ? `$9 \\cdot ${a} = 6 \\cdot ${b} = ${P}$. $9a = 6b$ sadeleşir: $3a = 2b$, yani $a = 2k$, $b = 3k$; burada $k = ${a / 2}$.` : `$9 \\cdot ${a} = ${P}$, $6 \\cdot ${b} = ${Q}$: henüz eşit değil. Hangisinden eklemeli?`}</Live>
  </>;
}

const KESIR = [[2, 3, 4, 5], [3, 4, 5, 6]];
/** Kesirli iki adım: aynı paydaya getirilince iş, tam sayıların EKOK'una döner. */
function Kesir({ s, set }) {
  const { i, x } = s; const [a, b, c, d] = KESIR[i]; const D = lcm(b, d); const [p, q] = [(a * D) / b, (c * D) / d]; const L = lcm(p, q); const meet = L / D; const X = (v) => 32 + v * 62; const y = 118; const at = Math.round(x * D) / D;
  const hops = (step, up, color) => range(0, Math.max(0, Math.floor((at * D) / step + 1e-9)) - 1).map((k) => { const [x1, x2] = [X((k * step) / D), X(((k + 1) * step) / D)]; return <path key={k} d={`M${x1},${y + (up ? -8 : 8)}Q${(x1 + x2) / 2},${y + (up ? -58 : 58)} ${x2},${y + (up ? -8 : 8)}`} fill="none" stroke={tone(color)} strokeWidth="2.6" />; });
  const met = at * D >= L;
  return <>
    <Stage h={256} label={`${a}/${b} ve ${c}/${d} adımları ${say(meet)} noktasında buluşur`}>
      <T x={32} y={32} size={16} bold anchor="start" color="blue">{a}/{b} = {p}/{D}</T><T x={32} y={222} size={16} bold anchor="start" color="red">{c}/{d} = {q}/{D}</T>
      <Line from={[X(0), y]} to={[X(8), y]} width={2.4} />{range(0, 8).map((v) => <g key={v}><Line from={[X(v), y - 6]} to={[X(v), y + 6]} width={2} /><T x={X(v)} y={y + 64} size={14} color="slate">{v}</T></g>)}
      {hops(p, true, 'blue')}{hops(q, false, 'red')}
      {met && <><circle cx={X(meet)} cy={y} r="9" fill={tone('purple')} /><T x={Math.min(X(meet), 470)} y={60} size={16} bold color="purple">{L}/{D} = {say(meet)}</T></>}
      <T x={532} y={222} size={15} bold anchor="end" color="purple">EKOK({p}, {q}) = {L}</T>
    </Stage>
    <Range label="İlerle" value={x} min={0} max={8} step={0.1} onChange={(v) => set({ x: v })} />
    <Pills label="adımlar" value={i} onChange={(v) => set({ i: v, x: 0 })} options={KESIR.map(([e, f, g, h], j) => [j, `$\\frac{${e}}{${f}}$ ile $\\frac{${g}}{${h}}$`])} />
    <Live color="purple">{`Payların EKOK’u ${lcm(a, c)}, paydaların EBOB’u ${gcd(b, d)}: ilk ortak nokta $${lcm(a, c)} : ${gcd(b, d)} = ${say(meet).replace(',', '{,}')}$.${met ? '' : ' Adımlar henüz oraya varmadı.'}`}</Live>
  </>;
}

/** x = 5a, y = 5b: 5'lik bloklardan kurulan her toplam ve fark yine 5'lik bloklardan oluşur. */
function Kat({ s, set }) {
  const { a, b, m } = s; const W = 50; const out = { toplam: a + b, fark: a - b, bir: a }[m]; const extra = m === 'bir'; const row = (y, n, color, name) => <g><T x={18} y={y + 22} size={16} bold anchor="start" color={color} className="mid">{name}</T>{range(0, n - 1).map((i) => <Tile key={i} x={104 + i * (W * 0.92)} y={y} w={W * 0.92 - 3} h={44} rx={8} color={color} label={5} size={15} />)}</g>;
  return <>
    <Stage h={232} label={`x = ${5 * a}, y = ${5 * b}`}>
      {row(16, a, 'blue', 'x')}{row(74, b, 'red', 'y')}<Line from={[18, 132]} to={[542, 132]} color="line" />
      {row(148, out, extra ? 'blue' : 'green', { toplam: 'x + y', fark: 'x − y', bir: 'x + 1' }[m])}{extra && <Tile x={104 + a * W * 0.92} y={148} w={12} h={44} rx={3} color="bad" strong />}
      <T x={104} y={222} size={15} bold anchor="start" color={extra ? 'bad' : 'green'}>{extra ? 'blok bozuldu: 1 artan' : `${out} tam blok`}</T>
    </Stage>
    <Pills label="öncül" value={m} onChange={(v) => set({ m: v })} options={[['toplam', '$x + y$'], ['fark', '$x - y$'], ['bir', '$x + 1$']]} />
    <Tools><Stepper label="$a$" color="blue" value={a} min={3} max={5} onChange={(v) => set({ a: v })} /><Stepper label="$b$" color="red" value={b} min={1} max={3} onChange={(v) => set({ b: v })} /></Tools>
    <Live color={extra ? 'bad' : 'green'}>{extra ? `$${5 * a} + 1 = ${5 * a + 1}$, 5’e bölünmez: “her zaman” diyen öncül düşer.` : `$${m === 'toplam' ? `${5 * a} + ${5 * b}` : `${5 * a} - ${5 * b}`} = 5 \\cdot (${a} ${m === 'toplam' ? '+' : '-'} ${b}) = ${5 * out}$: $a$ ile $b$ ne olursa olsun 5 dışarı çıkar.`}</Live>
  </>;
}

const LISTE = [[12, 18], [8, 12], [10, 15], [6, 15]];
/** Yeni işaretin iki olası anlamı: bölen listelerinin en büyük ortağı ya da kat listelerinin en küçük ortağı. */
function Liste({ s, set }) {
  const { i, m } = s; const [a, b] = LISTE[i]; const div = m === 'bol'; const list = (n) => (div ? divisors(n) : range(1, 6).map((k) => k * n)); const [P, Q] = [list(a), list(b)]; const both = (v) => a % v === 0 && b % v === 0; const common = (v) => (div ? both(v) : v % a === 0 && v % b === 0); const pick = div ? gcd(a, b) : lcm(a, b);
  const row = (y, l, name, color) => <g><T x={18} y={y + 23} size={19} bold anchor="start" color={color} className="mid">{name}</T>{l.map((v, j) => <Tile key={v} x={84 + j * 78} y={y} w={70} h={46} rx={10} color={v === pick ? 'warn' : common(v) ? 'purple' : color} strong={v === pick} opacity={common(v) ? 1 : 0.5} label={v} size={17} />)}</g>;
  return <>
    <Stage h={222} label={`${a} ve ${b} sayılarının ${div ? 'bölenleri' : 'katları'}`}>
      <T x={84} y={26} size={14} bold anchor="start" color="slate">{div ? 'bölenler' : 'ilk altı kat'}</T>{row(38, P, a, 'blue')}{row(100, Q, b, 'red')}
      <T x={280} y={200} size={18} bold color="warn">{div ? 'ortakların en büyüğü' : 'ortakların en küçüğü'}: {pick}</T>
    </Stage>
    <Pills label="tanım" value={m} onChange={(v) => set({ m: v })} options={[['bol', 'ikisini de bölen en büyük'], ['kat', 'ikisine de bölünen en küçük']]} />
    <Pills label="sayılar" value={i} onChange={(v) => set({ i: v })} options={LISTE.map(([p, q], j) => [j, `${p}, ${q}`])} />
    <Live color="warn">{div ? `Bölenler sayıdan büyük olamaz: ortakların en büyüğü EBOB, $EBOB(${a}, ${b}) = ${pick}$.` : `Katlar sayıdan küçük olamaz: ortakların en küçüğü EKOK, $EKOK(${a}, ${b}) = ${pick}$.`}</Live>
  </>;
}

export default {
  bolenler: Bolenler, fayans: Fayans, ziplama: Ziplama, ortak: Ortak,
  kule: Kule, kimlik: Kimlik, secim: Secim, ciftler: Ciftler, tam: Tam, faktor: Faktor, takas: Takas, bolucu: Bolucu, zincir: Zincir, ucgen: Ucgen, cubuk: Cubuk, artanli: Artanli, bahce: Bahce, oklid: Oklid, yigin: Yigin, kur: Kur, sira: Sira, zil: Zil, denge: Denge, kesir: Kesir, kat: Kat, liste: Liste,
};
