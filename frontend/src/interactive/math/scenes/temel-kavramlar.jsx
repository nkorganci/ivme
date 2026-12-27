import { Act, Arrow, Dot, Handle, Line, Live, Move, Pills, Range, Span, Stage, Stepper, T, Tile, Tools, tone, soft } from '../kit.jsx';

const kind = (n) => (n % 2 ? 'tek' : 'çift');
const up = (n) => (n % 2 ? 'T' : 'C');

/** İkişerli dizilen iki grup; birleşince yalnız kalanlar eş olur. */
function Esles({ s, set }) {
  const { a, b, join } = s;
  const col = 41; const top = 92; const low = 148;
  const seat = (i, x0) => [x0 + Math.floor(i / 2) * col, i % 2 ? low : top];
  const total = a + b;
  const colsA = Math.ceil(a / 2); const colsB = Math.ceil(b / 2);
  const width = join ? Math.ceil(total / 2) * col : (colsA + colsB) * col + 54;
  const x0 = Math.max(26, (560 - width) / 2 + 18);
  const xB = x0 + colsA * col + 54;
  const lonely = join ? (total % 2 ? [seat(total, x0)] : []) : [a % 2 ? seat(a, x0) : null, b % 2 ? seat(b, xB) : null].filter(Boolean);
  const pairs = join ? Array.from({ length: Math.floor(total / 2) }, (_, i) => x0 + i * col)
    : [...Array.from({ length: Math.floor(a / 2) }, (_, i) => x0 + i * col), ...Array.from({ length: Math.floor(b / 2) }, (_, i) => xB + i * col)];
  const change = (patch) => set({ ...patch, join: 0 });
  const merge = () => set({ join: join ? 0 : 1, seen: join ? s.seen : { ...s.seen, [[up(a), up(b)].sort().reverse().join('')]: true } });
  return <>
    <Stage h={236} label="İkişerli dizilen iki grup">
      {pairs.map((x, i) => <Move key={i} x={x} y={(top + low) / 2}><rect x="-18" y="-46" width="36" height="92" rx="18" fill={soft('green', 16)} stroke={tone('green')} strokeWidth="1.6" /></Move>)}
      {lonely.map(([x, y], i) => <circle key={`l${i}`} cx={x} cy={y} r="13" fill="none" stroke={tone('warn')} strokeWidth="2" strokeDasharray="4 4" />)}
      {Array.from({ length: a }, (_, i) => { const [x, y] = seat(i, x0); return <Dot ms={600} key={`a${i}`} x={x} y={y} r={13} color="blue" />; })}
      {Array.from({ length: b }, (_, i) => { const [x, y] = join ? seat(a + i, x0) : seat(i, xB); return <Dot ms={600} key={`b${i}`} x={x} y={y} r={13} color="red" />; })}
      {!join && a > 0 && <T x={x0 + ((colsA - 1) * col) / 2} y={46} size={17} color="blue" bold>{a} · {kind(a)}</T>}
      {!join && b > 0 && <T x={xB + ((colsB - 1) * col) / 2} y={46} size={17} color="red" bold>{b} · {kind(b)}</T>}
      {join === 1 && <T x={280} y={46} size={18} bold color={total % 2 ? 'warn' : 'green'}>{a} + {b} = {total} · {kind(total)}</T>}
      {lonely.map(([x], i) => <T key={`t${i}`} x={x} y={194} size={13} color="warn" bold>eşi yok</T>)}
    </Stage>
    <Tools>
      <Stepper label="Mavi" color="blue" value={a} min={0} max={12} onChange={(v) => change({ a: v })} />
      <Stepper label="Kırmızı" color="red" value={b} min={0} max={12} onChange={(v) => change({ b: v })} />
      <Act main onClick={merge}>{join ? 'Ayır' : 'Birleştir'}</Act>
    </Tools>
    <Live color={join ? (total % 2 ? 'warn' : 'green') : 'navy'}>{join ? `${kind(a)} + ${kind(b)} = **${kind(total)}**: $${a} + ${b} = ${total}$. ${total % 2 ? 'Bir kişi yine açıkta.' : lonely.length === 0 && a % 2 ? 'İki yalnız birbirini buldu.' : 'Açıkta kimse yok.'}` : `Mavide ${a % 2 ? '1 kişi' : 'kimse'} açıkta${a % 2 ? '' : ' değil'}, kırmızıda ${b % 2 ? '1 kişi açıkta' : 'kimse açıkta değil'}.`}</Live>
  </>;
}

/** a sıra, her sırada b kişi: önce sıra içinde, sonra artanlar arasında eşleşme. */
function Tablo({ s, set }) {
  const { a, b, step } = s;
  const dx = 40; const dy = 34; const x0 = 280 - ((b - 1) * dx) / 2; const y0 = 44;
  const h = y0 + a * dy + 20;
  const extra = b % 2 ? a : 0; const left = extra % 2;
  const mark = (na, nb, st) => (st < 2 ? {} : na % 2 && nb % 2 ? { tek: true } : (na + nb) % 2 ? { tekcift: true } : {});
  const change = (patch) => { const n = { a, b, step, ...patch }; set({ ...patch, seen: { ...s.seen, ...mark(n.a, n.b, n.step) } }); };
  const xe = x0 + (b - 1) * dx;
  return <>
    <Stage h={Math.max(170, h)} label={`${a} sıra, her sırada ${b} kişi`}>
      {step >= 1 && Array.from({ length: a }, (_, r) => Array.from({ length: Math.floor(b / 2) }, (_, c) => <rect key={`${r}-${c}`} x={x0 + c * 2 * dx - 15} y={y0 + r * dy - 14} width={dx + 30} height="28" rx="14" fill={soft('green', 16)} stroke={tone('green')} strokeWidth="1.5" />))}
      {step === 2 && extra > 0 && Array.from({ length: Math.floor(a / 2) }, (_, r) => <rect key={`e${r}`} x={xe - 15} y={y0 + r * 2 * dy - 14} width="30" height={dy + 28} rx="15" fill={soft('purple', 18)} stroke={tone('purple')} strokeWidth="1.8" />)}
      {Array.from({ length: a }, (_, r) => Array.from({ length: b }, (_, c) => { const spare = b % 2 && c === b - 1; const alone = spare && step === 2 && a % 2 && r === a - 1; return <circle key={`d${r}-${c}`} cx={x0 + c * dx} cy={y0 + r * dy} r="10" fill={tone(alone ? 'warn' : spare && step ? 'purple' : 'blue')} />; }))}
      {step >= 1 && extra > 0 && <T x={xe + 24} y={y0 - 18} size={13} anchor="start" color="purple" bold>artanlar: {extra}</T>}
      {step === 2 && left === 1 && <T x={xe + 24} y={y0 + (a - 1) * dy + 5} size={14} anchor="start" color="warn" bold>yalnız</T>}
    </Stage>
    <Tools>
      <Stepper label="Sıra" color="purple" value={a} min={1} max={7} onChange={(v) => change({ a: v })} />
      <Stepper label="Sıradaki kişi" color="blue" value={b} min={1} max={9} onChange={(v) => change({ b: v })} />
      <Pills label="Göster" value={step} onChange={(v) => change({ step: v })} options={[[0, 'Kişiler'], [1, 'Sıra içinde eşleştir'], [2, 'Artanları eşleştir']]} />
    </Tools>
    <Live color={step === 2 ? (left ? 'warn' : 'green') : 'navy'}>{step < 2 ? `$${a} \\cdot ${b} = ${a * b}$ kişi. Her sırada ${b % 2 ? '**1** kişi artıyor' : 'herkes eşini buluyor'}.`
      : `${kind(a)} · ${kind(b)} = **${kind(a * b)}**: $${a} \\cdot ${b} = ${a * b}$. ${left ? 'Artanlardan biri yalnız kaldı.' : extra ? 'Artanlar da tam eşleşti.' : 'Hiç artan olmadı.'}`}</Live>
  </>;
}

const CHIPS = [
  ['yedi', '7', 'N', '7 sayarken kullandığın bir sayı: doğal.'], ['sifir', '0', 'N', '0 doğal sayıdır.'], ['eksi4', '−4', 'Z', '−4 negatif: doğal değil, ama tam sayı.'],
  ['kesir', '3/5', 'Q', '3/5 iki tam sayının oranı; tam sayı değil.'], ['devirli', '0,333…', 'Q', '0,333… tekrar ediyor: 1/3 demektir.'], ['kok9', '√9', 'N', '√9 = 3; kökten çıkınca doğal sayı.'],
  ['kok2', '√2', 'R', '√2 ne biter ne tekrar eder: hiçbir kesre eşit değil.'], ['pi', 'π', 'R', 'π ne biter ne tekrar eder; 22/7 yalnız yaklaşık değeridir.'], ['ondalik', '−1,25', 'Q', '−1,25 = −5/4: biten ondalık kesirdir.'],
];
const BOX = { R: ['Gerçek sayılar', 'magenta', [14, 12, 532, 276]], Q: ['Rasyonel sayılar', 'olive', [32, 46, 372, 226]], Z: ['Tam sayılar', 'cyan', [50, 82, 258, 174]], N: ['Doğal sayılar', 'blue', [68, 118, 160, 120]] };
const SPOT = { N: [[108, 172], [184, 172], [108, 212], [184, 212]], Z: [[266, 168], [266, 208], [266, 128]], Q: [[356, 128], [356, 168], [356, 208]], R: [[474, 116], [474, 160], [474, 204]] };
const ORDER = ['R', 'Q', 'Z', 'N'];

/** İç içe kutular: sayı, kendini alan en küçük kutuya girer. */
function Kutular({ s, set }) {
  const { pick, placed, note } = s;
  const drop = (box) => {
    if (!pick) { set({ note: 'Önce aşağıdan bir sayı seç.' }); return; }
    const chip = CHIPS.find(([id]) => id === pick);
    if (chip[2] === box) set({ placed: { ...placed, [pick]: box }, pick: null, note: `Tam yeri. ${chip[3]}` });
    else set({ note: ORDER.indexOf(box) < ORDER.indexOf(chip[2]) ? `${chip[1]} bu kutuda da sayılır, ama daha küçük bir kutuya sığıyor. ${chip[3]}` : `${chip[1]} bu kutuya sığmaz. ${chip[3]}` });
  };
  const used = { N: 0, Z: 0, Q: 0, R: 0 };
  return <>
    <Stage h={300} label="İç içe sayı kümeleri">
      {ORDER.map((id) => { const [name, color, [x, y, w, h]] = BOX[id]; return <g key={id} className="mx-tap" role="button" tabIndex={0} aria-label={`${name} kutusu`} onClick={() => drop(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(id); } }}>
        <rect x={x} y={y} width={w} height={h} rx="20" fill={soft(color, 10)} stroke={tone(color)} strokeWidth="2.2" />
        <T x={x + 14} y={y + 23} size={14} anchor="start" bold color={color}>{name}</T></g>; })}
      <T x={474} y={250} size={13} color="magenta" bold>irrasyonel</T>
      {CHIPS.filter(([id]) => placed[id]).map(([id, text, box]) => { const spot = SPOT[box][used[box]++ % SPOT[box].length]; return <Move key={id} x={spot[0]} y={spot[1]}><rect x="-27" y="-16" width="54" height="32" rx="10" fill="var(--surface)" stroke={tone(BOX[box][1])} strokeWidth="2" /><T x={0} y={0} size={14} bold className="mid">{text}</T></Move>; })}
    </Stage>
    <Pills label="Sayı seç" value={pick} onChange={(id) => set({ pick: id, note: 'Şimdi bu sayıyı alan en küçük kutuya dokun.' })} options={CHIPS.filter(([id]) => !placed[id]).map(([id, text]) => [id, text])} />
    <Live>{note || 'Bir sayı seç, sonra kutusuna dokun. İçteki her sayı dıştaki kutuların da üyesidir.'}</Live>
  </>;
}

const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/** Toplamı ya da çarpımı sabit iki kenar: dikdörtgen ve bütün seçeneklerin çubukları. */
function Cit({ s, set, go }) {
  const { mode, total } = s; const sum = mode === 'toplam';
  const list = sum ? Array.from({ length: total - 1 }, (_, i) => i + 1) : divisors(total);
  const a = s.a; const b = sum ? total - a : total / a;
  const near = list.reduce((best, v) => (Math.abs(v - a) < Math.abs(best - a) ? v : best), list[0]);
  const na = Math.round(a * 10) / 10; const nb = Math.round(b * 10) / 10;
  const unit = 196 / total;
  const w = a * unit; const h = b * unit;
  const value = (v) => (sum ? v * (total - v) : v + total / v);
  const top = Math.max(...list.map(value));
  const bw = Math.min(30, 236 / list.length);
  const ty = 236;
  return <>
    <Stage h={284} label="Dikdörtgen ve seçenek çubukları">
      <rect x={24} y={ty - h} width={w} height={h} rx="3" fill={soft('green', 26)} stroke={tone('green')} strokeWidth="2.6" />
      <Span from={24} to={24 + w} y={ty + 6} below label={say1(na)} color="ink" />
      <T x={24 + w + 10} y={ty - h / 2 + 5} size={14} anchor="start" bold>{say1(nb)}</T>
      <T x={24 + Math.max(w / 2, 26)} y={w > 60 && h > 30 ? ty - h / 2 + 5 : ty - h - 10} size={15} bold color="green" halo>{sum ? say1(Math.round(a * b * 10) / 10) : `alan ${total}`}</T>
      {list.map((v, i) => { const height = (value(v) / top) * 150; const x = 300 + i * bw; return <g key={v} className="mx-tap" onClick={() => (sum ? go({ ...s, a: v }) : set({ a: v }))}>
        <rect x={x + 1} y={ty - height} width={bw - 3} height={height} rx="2" fill={v === near ? tone('warn') : soft('blue', 34)} stroke={tone(v === near ? 'warn' : 'blue')} strokeWidth="1" />
        {(list.length < 12 || v === near) && <T x={x + bw / 2} y={ty + 18} size={12} bold={v === near}>{v}</T>}</g>; })}
      <T x={300 + (list.length * bw) / 2} y={44} size={14} bold color="blue">{sum ? 'her kenar için alan' : 'her çarpan için toplam'}</T>
    </Stage>
    <Tools>
      <Pills value={mode} onChange={(m) => set(m === 'toplam' ? { mode: m, total: 20, a: 3 } : { mode: m, total: 36, a: 4 })} options={[['toplam', 'Toplam sabit'], ['carpim', 'Çarpım sabit']]} />
      {sum ? <Range label="Bir kenar" value={Math.round(a)} min={1} max={total - 1} onChange={(v) => set({ a: v })} /> : <Pills label="Bir kenar" value={near} onChange={(v) => set({ a: v })} options={list} />}
    </Tools>
    <Live color="green">{sum ? `Toplam hep ${total}: $${tx(na)} \\cdot ${tx(nb)} = ${tx(Math.round(a * b * 100) / 100)}$${near === total / 2 ? '. Kare: en büyük alan burada.' : `. Kareden $${tx(Math.round((total / 2 - a) ** 2 * 100) / 100)}$ eksik.`}`
      : `Çarpım hep ${total}: $${near} + ${total / near} = ${near + total / near}$.`}</Live>
  </>;
}
const say1 = (v) => String(v).replace('.', ',');
const tx = (v) => String(v).replace('.', '{,}');

/** Mavi merdiven ve ters dönmüş kırmızı ikizi: birlikte dikdörtgen olurlar. */
function Merdiven({ s, set, go }) {
  const { n, first, step, t } = s;
  const last = first + (n - 1) * step; const tall = first + last;
  const u = Math.min(230 / tall, 300 / n, 26); const x0 = 280 - (n * u) / 2 - 60 * (1 - t); const base = 268;
  const heights = Array.from({ length: n }, (_, i) => first + i * step);
  const total = (tall * n) / 2;
  const change = (patch) => set({ ...patch, t: 0 });
  return <>
    <Stage h={296} label="Merdiven ve ikizi">
      {heights.map((h, i) => Array.from({ length: h }, (_, j) => <rect key={`${i}-${j}`} x={x0 + i * u} y={base - (j + 1) * u} width={u - 1.5} height={u - 1.5} rx="2" fill={soft('blue', 46)} stroke={tone('blue')} strokeWidth="1" />))}
      {heights.map((h, i) => Array.from({ length: tall - h }, (_, j) => <rect key={`r${i}-${j}`} x={x0 + i * u + (1 - t) * (n * u + 34)} y={base - (h + j + 1) * u + (1 - t) * 0} width={u - 1.5} height={u - 1.5} rx="2" fill={soft('red', 40)} stroke={tone('red')} strokeWidth="1" opacity={0.35 + 0.65 * t} />))}
      {heights.map((h, i) => u > 13 && <T key={`h${i}`} x={x0 + i * u + u / 2} y={base + 18} size={12} color="blue" bold>{h}</T>)}
      {t > 0.98 && <><Span from={x0} to={x0 + n * u} y={base - tall * u - 6} label={`${n} sütun`} /><T x={x0 + n * u + 12} y={base - (tall * u) / 2} size={15} anchor="start" bold>{first} + {last} = {tall}</T></>}
    </Stage>
    <Tools>
      <Stepper label="$n$" value={n} min={2} max={10} onChange={(v) => change({ n: v })} />
      <Pills label="Basamaklar" value={`${first}-${step}`} onChange={(v) => { const [f, d] = v.split('-').map(Number); change({ first: f, step: d, n: Math.min(n, d > 1 ? 6 : 10) }); }} options={[['1-1', '1, 2, 3…'], ['3-2', '3, 5, 7…'], ['2-3', '2, 5, 8…']]} />
      <Act main onClick={() => go({ ...s, t: t > 0.5 ? 0 : 1 }, 1100)}>{t > 0.5 ? 'İkizi geri çek' : 'İkizini getir'}</Act>
    </Tools>
    <Live color={t > 0.98 ? 'green' : 'blue'}>{t > 0.98 ? `Dikdörtgen $${n} \\cdot ${tall} = ${n * tall}$ kare. Merdiven yarısı: $${heights.length > 6 ? `${first} + ${first + step} + \\dots + ${last}` : heights.join(' + ')} = \\mathbf{${total}}$.` : `Mavi merdiven: $${heights.length > 6 ? `${first} + ${first + step} + \\dots + ${last}` : heights.join(' + ')}$. İkizi gelince ne olur?`}</Live>
  </>;
}

export default { esles: Esles, tablo: Tablo, kutular: Kutular, cit: Cit, merdiven: Merdiven };
