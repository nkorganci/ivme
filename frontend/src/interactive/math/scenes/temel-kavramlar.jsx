import { Act, Arrow, Axis, Card, Dot, Hop, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, say, scaleOf, soft, tone, useAnim } from '../kit.jsx';
import { ek, equals, mark, tex } from '../make.js';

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

// ---------- Soru tiplerinin filmleri ----------
const HUY = [
  ['a + b', 'a + b', (a, b) => a + b, (a, b) => `${a} + ${b}`], ['a · b', 'a \\cdot b', (a, b) => a * b, (a, b) => `${a} \\cdot ${b}`],
  ['3a + b²', '3a + b^2', (a, b) => 3 * a + b * b, (a, b) => `3 \\cdot ${a} + ${b}^2`], ['2a + 1', '2a + 1', (a) => 2 * a + 1, (a) => `2 \\cdot ${a} + 1`],
  ['a² + a', 'a^2 + a', (a) => a * a + a, (a) => `${a}^2 + ${a}`],
];
const HAL = [[1, 1], [1, 0], [0, 1], [0, 0]];
/** Tek yerine 1, çift yerine 0: dört durumun hepsinde aynı renkte kalan satır "her zaman" doğrudur. */
function Huy({ s, set }) {
  const { row, c } = s; const [, math, value, put] = HUY[row]; const [a, b] = HAL[c]; const v = value(a, b);
  const flat = (f) => new Set(HAL.map(([x, y]) => f(x, y) % 2)).size === 1;
  return <>
    <Stage h={252} label={`a ${kind(a)}, b ${kind(b)} iken ifadelerin tek ya da çift olması`}>
      <rect x={4} y={56 + row * 38} width={552} height={38} rx={9} fill={soft('navy', 12)} />
      {HAL.map(([x, y], j) => <g key={j}><Tile x={128 + j * 92} y={4} w={84} h={48} color={j === c ? 'navy' : 'slate'} strong={j === c} />
        {[['a', x, 17], ['b', y, 39]].map(([name, p, dy]) => <T key={name} x={170 + j * 92} y={4 + dy} dy=".2em" size={12} bold color={j === c ? 'surface' : 'slate'}>{name} {kind(p)}</T>)}</g>)}
      {HUY.map(([name, , f], r) => <g key={name} className="mx-tap" onClick={() => set({ row: r })}><T x={12} y={75 + r * 38} dy=".35em" anchor="start" size={15} bold>{name}</T>
        {HAL.map(([x, y], j) => { const p = f(x, y) % 2; return <Tile key={j} x={130 + j * 92} y={60 + r * 38} w={80} h={30} color={p ? 'warn' : 'green'} strong={r === row && j === c} label={p ? 'tek' : 'çift'} />; })}
        {flat(f) && <T x={526} y={75 + r * 38} dy=".35em" size={14} bold color={f(0, 0) % 2 ? 'warn' : 'green'}>hep</T>}</g>)}
    </Stage>
    <Pills label="ifade" value={row} onChange={(x) => set({ row: x })} options={HUY.map(([, m], i) => [i, `$${m}$`])} />
    <Pills label="durum" value={c} onChange={(x) => set({ c: x })} options={HAL.map(([x, y], i) => [i, `${kind(x)}, ${kind(y)}`])} />
    <Live color={v % 2 ? 'warn' : 'green'}>{`$a$ ${kind(a)}, $b$ ${kind(b)}: $${math}$ yerine $${put(a, b)} = ${v}$, yani ${kind(v)}. ${flat(value) ? `Dört durumda da ${kind(v)}: **her zaman**.` : 'Bu satır durumdan duruma değişiyor.'}`}</Live>
  </>;
}

const AT = { a: 1, b: -1, c: -4 };
/** c < b < a sırası korunurken üçü birlikte kayar: harflerin işareti değişir, farkların değişmez. */
function Fark({ s, set }) {
  const { s: at, f } = s; const X = scaleOf(-9, 9, 30, 530); const pos = (h) => at + AT[h]; const whole = (h) => Math.round(pos(h)); const [p, q] = f; const plus = AT[p] > AT[q];
  const sign = (h) => (whole(h) > 0 ? 'artı' : whole(h) < 0 ? 'eksi' : 'sıfır'); const mid = (X(pos(p)) + X(pos(q))) / 2;
  return <>
    <Stage h={238} label={`c ${whole('c')}, b ${whole('b')}, a ${whole('a')}; ${p} eksi ${q} ${plus ? 'artı' : 'eksi'}`}>
      <rect x={10} y={100} width={270} height={72} rx={8} fill={soft('bad', 9)} /><rect x={280} y={100} width={270} height={72} rx={8} fill={soft('ok', 11)} />
      <T x={20} y={190} dy=".3em" size={13} bold anchor="start" color="bad">eksi taraf</T><T x={540} y={190} dy=".3em" size={13} bold anchor="end" color="ok">artı taraf</T>
      <Line from={[14, 136]} to={[546, 136]} color="slate" width={2} /><Line from={[280, 100]} to={[280, 172]} color="ink" width={3} /><T x={280} y={190} dy=".3em" size={14} bold>0</T>
      <Arrow from={[X(pos(q)), 74]} to={[X(pos(p)), 74]} color={plus ? 'ok' : 'bad'} width={5} head={12} /><T x={Math.max(110, Math.min(450, mid))} y={40} size={18} bold color={plus ? 'ok' : 'bad'}>{p} − {q}: {plus ? 'artı' : 'eksi'}</T>
      {['c', 'b', 'a'].map((h) => <Dot key={h} x={X(pos(h))} y={136} r={16} color={{ a: 'blue', b: 'purple', c: 'navy' }[h]}><T x={0} y={0} size={15} bold color="surface" className="mid">{h}</T></Dot>)}
      {['c', 'b', 'a'].map((h, i) => <T key={h} x={130 + i * 150} y={226} size={14} bold color={{ artı: 'ok', eksi: 'bad', sıfır: 'ink' }[sign(h)]}>{h} {sign(h)}</T>)}
    </Stage>
    <Range label="üçünü birlikte kaydır" value={Math.round(at)} min={-5} max={8} onChange={(x) => set({ s: x })} />
    <Pills label="fark" value={f} onChange={(x) => set({ f: x })} options={['ab', 'ba', 'bc', 'ca'].map((k) => [k, `$${k[0]} - ${k[1]}$`])} />
    <Live color={plus ? 'ok' : 'bad'}>{`$a = ${whole('a')}$, $b = ${whole('b')}$, $c = ${whole('c')}$: $${p} - ${q} = ${AT[p] - AT[q]}$. Nereye kaydırırsan kaydır, $c < b < a$ iken bu fark ${plus ? 'artı' : 'eksi'}.`}</Live>
  </>;
}

/** ab = 18 ile bc = 30: ortak kenarı b olan iki dikdörtgen. */
function Kenar({ s, set, go }) {
  const { b, neg } = s; const B = Math.round(b); const still = Math.abs(b - B) < 1e-6; const [wa, wc] = [(18 / b) * 9.6, (30 / b) * 9.6]; const h = b * 23; const base = 206; const m = neg ? '−' : ''; const t = neg ? '-' : '';
  return <>
    <Stage h={232} label={`Ortak kenar ${m}${B}: öbür kenarlar ${m}${18 / B} ve ${m}${30 / B}`}>
      {still && [['a', 18 / B, 'blue', 118], ['c', 30 / B, 'red', 262], ['a + c', 48 / B, 'green', 440]].map(([name, v, color, x]) => <T key={name} x={x} y={32} size={18} bold color={color}>{name} = {m}{v}</T>)}
      <Tile x={78} y={base - h} w={wa} h={h} rx={2} color="blue" label={h > 34 ? '18' : ''} size={15} /><Tile x={78 + wa} y={base - h} w={wc} h={h} rx={2} color="red" label={h > 34 ? '30' : ''} size={15} />
      <Line from={[66, base - h]} to={[66, base]} color="purple" width={5} />{still && <T x={56} y={base - h / 2} dy=".35em" size={15} bold anchor="end" color="purple">{m}{B}</T>}
    </Stage>
    <Pills label="ortak $b$" value={B} onChange={(x) => go({ ...s, b: x }, 900)} options={[6, 3, 2, 1].map((x) => [x, `$${t}${x}$`])} />
    <Tools><Switch label="eksi tam sayılar" checked={neg} onChange={(x) => set({ neg: x })} /></Tools>
    <Live color="green">{`$a \\cdot b = 18$ ve $b \\cdot c = 30$; $b = ${t}${B}$ iken $a + c = ${t}${tx(Math.round(480 / B) / 10)}$.${B === 1 ? (neg ? ' Olabilecek **en küçük** toplam.' : ' Olabilecek **en büyük** toplam.') : ''}`}</Live>
  </>;
}

/** xy - 2x - 4y = 4: iki şeridin çakıştığı köşe geri verilince tam dikdörtgen kalır. */
function Kose({ s, set }) {
  const { d, step } = s; const e = 12 / d; const [x, y] = [d + 4, e + 2]; const u = Math.min(250 / x, 176 / y, 28); const [x0, y0] = [16, 34]; const [w, h] = [x * u, y * u]; const total = x * y;
  const lines = [[`${x} · ${y} = ${total}`, 'ink'], [`− 2 · ${x} = −${2 * x}`, 'red'], [`− 4 · ${y} = −${4 * y}`, 'red'], ['kalan 4', 'warn'], ['köşe + 8', 'ok'], [`${d} · ${e} = 12`, 'green']].slice(0, [1, 4, 6][step]);
  return <>
    <Stage h={226} label={`x ${x}, y ${y}: dikdörtgen, çıkan şeritler ve köşe`}>
      <rect x={x0} y={y0} width={w} height={h} fill={soft('blue', step ? 8 : 26)} stroke={tone('blue')} strokeWidth="2" />
      {step > 0 && <><rect x={x0} y={y0 + (y - 2) * u} width={w} height={2 * u} fill={tone('red')} opacity=".28" /><rect x={x0 + (x - 4) * u} y={y0} width={4 * u} height={h} fill={tone('red')} opacity=".28" />
        <rect x={x0 + (x - 4) * u} y={y0 + (y - 2) * u} width={4 * u} height={2 * u} fill={step === 2 ? soft('ok', 60) : tone('warn')} stroke={tone(step === 2 ? 'ok' : 'warn')} strokeWidth="2.5" /></>}
      {step === 2 && <rect x={x0} y={y0} width={d * u} height={e * u} fill={soft('green', 45)} stroke={tone('green')} strokeWidth="3" />}
      {Array.from({ length: x - 1 }, (_, i) => <Line key={i} from={[x0 + (i + 1) * u, y0]} to={[x0 + (i + 1) * u, y0 + h]} color="surface" width={1} />)}{Array.from({ length: y - 1 }, (_, i) => <Line key={i} from={[x0, y0 + (i + 1) * u]} to={[x0 + w, y0 + (i + 1) * u]} color="surface" width={1} />)}
      {step > 0 && <T x={x0 + (x - 2) * u} y={y0 + (y - 1) * u} dy=".35em" size={14} bold color={step === 2 ? 'ink' : 'surface'}>{step === 2 ? '+8' : '2 kez'}</T>}
      <T x={x0 + w / 2} y={24} size={14} bold color="blue">x = {x}</T><T x={x0 + w + 8} y={y0 + h / 2} dy=".35em" size={14} bold anchor="start" color="blue">y = {y}</T>
      {lines.map(([text, color], i) => <T key={text} x={552} y={40 + i * 33} size={15} bold anchor="end" color={color}>{text}</T>)}
    </Stage>
    <Pills label="göster" value={step} onChange={(v) => set({ step: v })} options={[[0, '$xy$'], [1, 'şeritleri çıkar'], [2, 'köşeyi geri ver']]} />
    <Pills label="$x - 4$" value={d} onChange={(v) => set({ d: v })} options={[1, 2, 3, 4, 6, 12]} />
    <Live color={step === 2 ? 'green' : step ? 'warn' : 'blue'}>{step === 0 ? `$x = ${x}$, $y = ${y}$: $xy = ${total}$ kare.` : step === 1 ? `$${total} - ${2 * x} - ${4 * y} = 4$. Köşedeki 8 kare iki şeritte de vardı.` : `$(x - 4)(y - 2) = ${d} \\cdot ${e} = 12$: $x = ${x}$, $y = ${y}$.`}</Live>
  </>;
}

const PAY = 10; const ORTA = 4; const DIV = [1, 2, 5, 10];
/** 10/(x - 4) tam sayı olsun: uygun x'ler 4'ün iki yanında eşit uzaklıkta durur. */
function Bolen({ s, set }) {
  const { x, all } = s; const X = scaleOf(-7, 15, 28, 532); const d = x - ORTA; const fits = d !== 0 && PAY % d === 0; const v = PAY / d; const Y = 164; const good = DIV.flatMap((k) => [ORTA - k, ORTA + k]);
  return <>
    <Stage h={222} label={`x ${x}: ${d ? `10 bölü ${d}` : 'payda sıfır'}`}>
      <T x={280} y={28} size={19} bold color={d === 0 ? 'bad' : fits ? 'ok' : 'warn'}>{d === 0 ? 'payda 0: yazılmaz' : `10 : ${d < 0 ? `(−${-d})` : d} ${mark(v)}`}</T>
      {all && DIV.map((k) => <path key={k} d={`M${X(ORTA - k)},${Y - 10}Q${X(ORTA)},${Y - 34 - k * 17} ${X(ORTA + k)},${Y - 10}`} fill="none" stroke={tone('purple')} strokeWidth="2" strokeDasharray="6 5" />)}
      <Line from={[14, Y]} to={[546, Y]} color="slate" width={2} />{Array.from({ length: 23 }, (_, i) => i - 7).map((k) => <Line key={k} from={[X(k), Y - 5]} to={[X(k), Y + 5]} color="slate" width={1.5} />)}
      <Line from={[X(ORTA), Y - 14]} to={[X(ORTA), Y + 14]} color="bad" width={4} /><T x={X(ORTA)} y={Y + 48} size={14} bold color="bad">4</T>
      {all && good.map((k) => <g key={k}><Dot x={X(k)} y={Y} r={8} color="purple" />{k !== x && <T x={X(k)} y={Y + 28} size={12} bold color="purple">{say(k)}</T>}</g>)}
      {d !== 0 && <><Dot x={X(x)} y={Y} r={10} color={fits ? 'ok' : 'warn'} /><T x={X(x)} y={Y + (all && !fits ? 50 : 28)} size={14} bold halo color={fits ? 'ok' : 'warn'}>{say(x)}</T></>}
    </Stage>
    <Range label="$x$" value={x} min={-7} max={15} onChange={(k) => set({ x: k })} />
    <Tools><Switch label="uyan bütün $x$’ler" checked={all} onChange={(k) => set({ all: k })} /></Tools>
    <Live color={fits ? 'ok' : 'warn'}>{`${d === 0 ? '$x = 4$: payda 0 olur, bu değer listeye girmez.' : `$x = ${x}$: $\\dfrac{10}{x - 4} = \\dfrac{10}{${d}} ${equals(v)}$, ${fits ? 'tam sayı' : 'tam sayı değil'}.`}${all ? ' Uyan 8 değerin toplamı $8 \\cdot 4 = 32$.' : ''}`}</Live>
  </>;
}

/** Ardışık sayıların sütunları: uzunların fazlası kısalara taşınır, hepsi ortadakine eşitlenir. */
function Duzle({ s, set, go }) {
  const { n, mid, d, t } = s; const c = (n - 1) / 2; const u = 9.2; const base = 206; const x = (i) => 46 + i * 74 + (n === 3 ? 74 : 0); const M = Math.round(mid); const list = Array.from({ length: n }, (_, i) => M + (i - c) * d); const flat = t > 0.98; const top = base - mid * u;
  const change = (patch) => set({ ...patch, t: 0 });
  return <>
    <Stage h={238} label={`${list.join(', ')}: ortadaki ${M}`}>
      {list.map((v, i) => <rect key={i} x={x(i)} y={base - Math.min(mid, mid + (i - c) * d) * u} width={56} height={Math.min(mid, mid + (i - c) * d) * u} rx={4} fill={soft('blue', 40)} stroke={tone('blue')} strokeWidth="1.8" />)}
      {list.map((v, i) => { const more = (i - c) * d; return more > 0 && <rect key={i} x={x(i) + (x(2 * c - i) - x(i)) * t} y={base - (mid + more * (1 - t)) * u} width={56} height={more * u} rx={4} fill={soft('warn', 55)} stroke={tone('warn')} strokeWidth="1.8" />; })}
      <Line from={[28, top]} to={[430, top]} color="green" width={2.5} dashed />
      {list.map((v, i) => <T key={i} x={x(i) + 28} y={base + 25} size={16} bold color={flat ? 'green' : i === c ? 'green' : 'blue'}>{flat ? M : v}</T>)}
      <T x={496} y={78} size={15} bold color="green">toplam</T><T x={496} y={116} size={17} bold color="green">{n} · {M}</T><T x={496} y={154} size={17} bold color="green">= {n * M}</T>
    </Stage>
    <Tools><Stepper label="ortadaki" value={M} min={7} max={12} onChange={(v) => change({ mid: v })} color="green" /><Act main onClick={() => go({ ...s, t: flat ? 0 : 1 }, 1100)}>{flat ? 'Geri al' : 'Düzle'}</Act></Tools>
    <Tools><Pills label="kaç sayı" value={n} onChange={(v) => change({ n: v })} options={[3, 5]} /><Pills label="adım" value={d} onChange={(v) => change({ d: v })} options={[1, 2, 3]} /></Tools>
    <Live color={flat ? 'green' : 'blue'}>{flat ? `Hepsi ortadakine eşit oldu: $${list.join(' + ')} = ${n} \\cdot ${M} = ${n * M}$.` : `$${list.join(', ')}$: ortadaki ${ek(M, 'den')} uzaklıklar iki yanda aynı.`}</Live>
  </>;
}

/** Ardışık iki merdiven toplamı bir kare eder. */
function Kare({ s, set, go }) {
  const { x, t } = s; const n = x + 1; const u = Math.min(25, 204 / n); const x0 = 40 + 90 * t; const base = 226; const [small, big] = [(x * n) / 2, (n * (n + 1)) / 2]; const done = t > 0.98; const cell = { width: u - 1.5, height: u - 1.5, rx: 2, strokeWidth: 1 };
  return <>
    <Stage h={272} label={`1’den ${x}’e ${small}, 1’den ${n}’e ${big}; birlikte ${n * n}`}>
      {Array.from({ length: n }, (_, i) => Array.from({ length: i + 1 }, (_, j) => <rect key={`${i}-${j}`} x={x0 + i * u} y={base - (j + 1) * u} {...cell} fill={soft('blue', 50)} stroke={tone('blue')} />))}
      {Array.from({ length: x }, (_, i) => Array.from({ length: x - i }, (_, j) => <rect key={`${i}-${j}`} x={x0 + i * u + (1 - t) * (n * u + 50)} y={base - (n - j) * u} {...cell} fill={soft('red', 46)} stroke={tone('red')} />))}
      {!done && <><T x={x0 + (n * u) / 2} y={base + 24} size={16} bold color="blue">{big}</T><T x={x0 + (n * u + 50) * (1 - t) + (x * u) / 2} y={base + 24} size={16} bold color="red" opacity={1 - t}>{small}</T></>}
      {done && <><Span from={x0} to={x0 + n * u} y={base + 4} below label={say(n)} color="green" /><T x={x0 + n * u + 14} y={base - (n * u) / 2} dy=".35em" size={17} bold anchor="start" color="green">{n} · {n} = {n * n}</T></>}
    </Stage>
    <Tools><Stepper label="$x$" value={x} min={2} max={9} onChange={(v) => set({ x: v, t: 0 })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1100)}>{done ? 'Ayır' : 'Birleştir'}</Act></Tools>
    <Live color={done ? 'green' : 'blue'}>{done ? `$${small} + ${big} = ${n * n} = ${n}^2$: iki merdiven tam bir kare.` : `1’den ${ek(x, 'e')} toplam $${small}$ kare, 1’den ${ek(n, 'e')} toplam $${big}$ kare.`}</Live>
  </>;
}

/** Toplamı 60 olan dört farklı sayı: üçü ne kadar alırsa dördüncüye o kadar az kalır. */
function Pasta({ s, set }) {
  const { a, b, c } = s; const list = [a, b, c].map(Math.round); const rest = 60 - list.reduce((p, q) => p + q, 0); const u = 8.2; const x0 = 34; const parts = [[a, 'blue'], [b, 'cyan'], [c, 'purple']]; const same = new Set([...list, rest]).size < 4; const over = rest > 20;
  let at = x0;
  return <>
    <Stage h={196} label={`Toplam 60: ${list.join(', ')} ve kalan ${rest}`}>
      {parts.map(([v, color], i) => { const x = at; at += v * u; return <Tile key={i} x={x} y={62} w={v * u - 2} h={68} rx={4} color={color} label={list[i]} size={17} />; })}
      <Tile x={at} y={62} w={x0 + 60 * u - at} h={68} rx={4} color="warn" strong label={rest > 1 ? rest : ''} size={17} />
      <T x={Math.min(470, (at + x0 + 60 * u) / 2)} y={44} size={15} bold color="warn">sana kalan</T><Span from={x0} to={x0 + 60 * u} y={142} below label="toplam 60" color="ink" size={15} />
    </Stage>
    {['a', 'b', 'c'].map((k, i) => <Range key={k} label={`${i + 1}. sayı`} value={list[i]} min={8} max={20} onChange={(v) => set({ [k]: v })} color={parts[i][1]} />)}
    <Live color={same || over ? 'bad' : 'warn'}>{`Kalan sayı $60 - (${list.join(' + ')}) = ${rest}$.${same ? ' İki sayı aynı oldu: “farklı” şartı bozuldu.' : over ? ' En büyük sayı 20 olmalıydı; bu dağılım uymaz.' : ''}`}</Live>
  </>;
}

const KAT = [['x', 6, 'red'], ['y', 2, 'blue'], ['z', -3, 'green']];
/** 6x + 2y - 3z: rakam adım sayısı, katsayı adım boyudur. */
function Katsayi({ s, set }) {
  const X0 = 154; const u = 5.2; const sum = KAT.reduce((p, [k, w]) => p + w * s[k], 0); const end = useAnim(sum, 500); const same = new Set([s.x, s.y, s.z]).size < 3; const X = (v) => X0 + v * u;
  return <>
    <Stage h={252} label={`x ${s.x}, y ${s.y}, z ${s.z}: sonuç ${sum}`}>
      <Line from={[X0, 8]} to={[X0, 222]} color="slate" width={2} />
      {KAT.map(([k, w, color], r) => { const y = 14 + r * 54; const len = Math.abs(w) * u; const left = w < 0; return <g key={k}>{Array.from({ length: s[k] }, (_, i) => <rect key={i} x={left ? X0 - (i + 1) * len : X0 + i * len} y={y} width={len - 1.5} height={36} rx={3} fill={soft(color, 50)} stroke={tone(color)} strokeWidth="1.4" />)}
        <T x={left ? X0 + 12 : X0 - 12} y={y + 18} dy=".35em" size={16} bold anchor={left ? 'start' : 'end'} color={color}>{left ? '−' : ''}{Math.abs(w)}{k}</T>{s[k] > 0 && <T x={left ? X0 + 74 : X0 + s[k] * len + 10} y={y + 18} dy=".35em" size={15} bold anchor="start" color={color}>{left ? '−' : '+'}{Math.abs(w) * s[k]}</T>}</g>; })}
      <Line from={[10, 200]} to={[550, 200]} color="slate" width={2} />{Math.abs(end) > 0.5 && <Arrow from={[X0, 200]} to={[X(end), 200]} color="warn" width={6} head={12} />}<Dot x={X(end)} y={200} r={8} color="warn" /><T x={Math.max(78, Math.min(480, X(sum)))} y={236} size={17} bold color="warn">sonuç {say(sum)}</T>
    </Stage>
    <Tools>{KAT.map(([k, , color]) => <Stepper key={k} label={`$${k}$`} value={s[k]} min={0} max={9} onChange={(v) => set({ [k]: v })} color={color} />)}</Tools>
    <Live color={same ? 'bad' : 'warn'}>{`$6 \\cdot ${s.x} + 2 \\cdot ${s.y} - 3 \\cdot ${s.z} = ${sum}$.${same ? ' Rakamlar farklı olmalı; iki harf aynı rakamı aldı.' : ''}`}</Live>
  </>;
}

const SOZ = [
  ['irr. + irr.', 'İki irrasyonel sayının toplamı irrasyoneldir', [[['√2', 'I'], '+', ['√2', 'I'], ['2√2', 'I']], [['√2', 'I'], '+', ['−√2', 'I'], ['0', 'Q']]]],
  ['irr. · irr.', 'İki irrasyonel sayının çarpımı irrasyoneldir', [[['√2', 'I'], '·', ['√3', 'I'], ['√6', 'I']], [['√2', 'I'], '·', ['√8', 'I'], ['4', 'Q']]]],
  ['ras. + irr.', 'Rasyonel ile irrasyonelin toplamı irrasyoneldir', [[['1', 'Q'], '+', ['1,4142…', 'I'], ['2,4142…', 'I']], [['−3', 'Q'], '+', ['3,1415…', 'I'], ['0,1415…', 'I']]]],
  ['ras. · irr.', 'Rasyonel ile irrasyonelin çarpımı irrasyoneldir', [[['3', 'Q'], '·', ['√2', 'I'], ['3√2', 'I']], [['0', 'Q'], '·', ['√2', 'I'], ['0', 'Q']]]],
];
const kok = (t) => t.replace(/√(\d+)/g, '\\sqrt{$1}').replace(',', '{,}').replace('…', '\\ldots').replace(/−/g, '-');
const RENK = { Q: 'olive', I: 'magenta' };
/** Bir "her zaman" cümlesi örneklerle sınanır; sonucu yanlış bölmeye düşüren tek örnek yeter. */
function Soz({ s, set }) {
  const { c, e } = s; const [, text, list] = SOZ[c]; const [p, op, q, r] = list[e]; const broken = r[1] === 'Q';
  return <>
    <Stage h={236} label={`${text}. Örnek: ${p[0]} ${op} ${q[0]} = ${r[0]}`}>
      {[[p, 24, 90], [q, 170, 140], [r, 364, 170]].map(([[name, k], x, w], i) => <Tile key={i} x={x} y={10} w={w} h={48} rx={12} color={RENK[k]} strong={i === 2} label={name} size={18} />)}
      <T x={142} y={34} dy=".35em" size={20} bold>{op === '·' ? '×' : op}</T><T x={337} y={34} dy=".35em" size={20} bold>=</T>
      {[['Q', 'rasyonel', 14], ['I', 'irrasyonel', 286]].map(([k, name, x]) => <g key={k}><rect x={x} y={92} width={260} height={134} rx={18} fill={soft(RENK[k], 12)} stroke={tone(RENK[k])} strokeWidth="2.4" /><T x={x + 16} y={118} size={15} bold anchor="start" color={RENK[k]}>{name}</T></g>)}
      <Move x={broken ? 144 : 416} y={166} ms={800}><rect x={-80} y={-23} width={160} height={46} rx={12} fill="var(--surface)" stroke={tone(broken ? 'bad' : 'ok')} strokeWidth="3" /><T x={0} y={0} size={18} bold className="mid" color={broken ? 'bad' : 'ok'}>{r[0]}</T></Move>
      <T x={broken ? 144 : 416} y={212} size={14} bold color={broken ? 'bad' : 'ok'}>{broken ? 'söz bozuldu' : 'söz tuttu'}</T>
    </Stage>
    <Pills label="cümle" value={c} onChange={(v) => set({ c: v, e: 0 })} options={SOZ.map(([name], i) => [i, name])} />
    <Pills label="örnek" value={e} onChange={(v) => set({ e: v })} options={[[0, 'birinci'], [1, 'ikinci']]} />
    <Live color={broken ? 'bad' : 'ok'}>{`“${text}.” $${kok(p[0])} ${op === '·' ? '\\cdot' : op} ${q[0][0] === '−' ? `(${kok(q[0])})` : kok(q[0])} = ${kok(r[0])}$. ${broken ? 'Tek örnek yetti: cümle **yanlış**.' : c === 2 ? 'Bu cümle hep doğru: rasyonel sayı eklemek düzensiz giden basamakları düzene sokamaz.' : 'Bu örnek uydu, ama uyan örnek kanıt değildir.'}`}</Live>
  </>;
}

const ASAL = [2, 3, 5, 7, 11, 13, 17, 19];
/** k(l + m) = 42: k seçilince toplam belli olur; o toplamı veren asal çiftler. */
function Asal({ s, set }) {
  const { k } = s; const S = 42 / k; const ok = ASAL.includes(k); const w = Math.min(26, 520 / (S - 1)); const x0 = 280 - ((S - 1) * w) / 2; const Y = 128; const X = (v) => x0 + (v - 0.5) * w; const pairs = ok ? ASAL.filter((p) => 2 * p <= S && ASAL.includes(S - p)).map((p) => [p, S - p]) : [];
  return <>
    <Stage h={214} label={`k ${k}: l artı m ${S}. Asal çiftler ${pairs.map((p) => p.join(' ile ')).join(', ') || 'yok'}`}>
      <T x={280} y={28} size={18} bold color={ok ? 'navy' : 'bad'}>{ok ? `k = ${k}, l + m = ${S}` : `k = ${k} asal değil`}</T>
      {pairs.map(([a, b]) => (a === b ? <circle key={a} cx={X(a)} cy={Y - 16} r={9} fill="none" stroke={tone('green')} strokeWidth="2.6" /> : <path key={a} d={`M${X(a)},${Y - 4}Q${X(S / 2)},${Y - 30 - (b - a) * 5} ${X(b)},${Y - 4}`} fill="none" stroke={tone('green')} strokeWidth="2.6" />))}
      {Array.from({ length: S - 1 }, (_, i) => i + 1).map((v) => { const prime = ASAL.includes(v); const on = pairs.some((p) => p.includes(v)); return <Tile key={v} x={X(v) - w / 2 + 1} y={Y} w={w - 2} h={34} rx={5} color={on ? 'green' : prime ? 'blue' : 'slate'} strong={on} opacity={prime ? 1 : 0.4} label={v} size={12} />; })}
      <Line from={[X(S / 2), Y + 38]} to={[X(S / 2), Y + 52]} color="purple" width={3} /><T x={280} y={Y + 74} size={16} bold color="green">{pairs.map((p) => p.join(' + ')).join('   ya da   ') || 'bu satır yazılmaz'}</T>
    </Stage>
    <Pills label="$k$" value={k} onChange={(v) => set({ k: v })} options={[2, 3, 6, 7]} />
    <Live color={ok ? 'green' : 'bad'}>{!ok ? `$k = ${k}$ alınamaz: 6’nın 2 ve 3 gibi başka bölenleri var.` : S % 2 ? `$l + m = ${S}$ tek: iki asaldan biri **2** olmalı. Tek ihtimal 2 ile ${S - 2}.` : `$l + m = ${S}$: ortadan eşit uzaklıktaki asallar ${pairs.map((p) => p.join(' ile ')).join(', ')}.`}</Live>
  </>;
}

/** 11/5 oranı: her blokta kaç birim sayılırsa sayılsın blok sayısı değişmez. */
function Sade({ s, set }) {
  const { g } = s; const [p, q] = [11, 5]; const w = 45;
  return <>
    <Stage h={214} label={`${p * g} bölü ${q * g}: ${p} blok ve ${q} blok, her blokta ${g}`}>
      {[[p, 'blue', 'a + b', 36], [q, 'red', 'a − b', 134]].map(([n, color, name, y]) => <g key={name}><T x={32} y={y - 10} size={15} bold anchor="start" color={color}>{name}: {n} blok, {n * g} birim</T>
        {Array.from({ length: n }, (_, i) => <Tile key={i} x={32 + i * w} y={y} w={w - 4} h={52} rx={6} color={color} label={g} size={17} />)}</g>)}
    </Stage>
    <Pills label="bloktaki sayı" value={g} onChange={(v) => set({ g: v })} options={[1, 2, 3, 4]} />
    <Live color={g === 1 ? 'green' : 'warn'}>{g === 1 ? '$\\dfrac{a + b}{a - b} = \\dfrac{11}{5}$: 11 ile 5’in ortak böleni yalnız 1. Aralarında asal olan tek yazılış bu.' : `$\\dfrac{a + b}{a - b} = \\dfrac{${p * g}}{${q * g}}$: ikisi de ${ek(g, 'e')} bölünüyor, aralarında asal değiller. Oran yine $\\dfrac{11}{5}$.`}</Live>
  </>;
}

/** Faktöriyel: ortak kuyruk silinir; sondaki sıfırları 5'ler sayar. */
function Fakt({ s, set, go }) {
  const { mode, n, m, t, z } = s; const w = Math.min(46, 504 / n); const x0 = 280 - (n * w) / 2; const gone = t > 0.5; const fives = Array.from({ length: z }, (_, i) => i + 1).filter((v) => v % 5 === 0); const zeros = fives.length + fives.filter((v) => v % 25 === 0).length; const tail = Array.from({ length: n - m }, (_, i) => n - i);
  const ways = <Pills value={mode} onChange={(v) => set({ mode: v })} options={[['sade', 'sadeleştir'], ['sifir', 'sondaki sıfırlar']]} />;
  if (mode === 'sifir') return <>
    <Stage h={214} label={`1’den ${z}’e 5’in katları: ${fives.join(', ')}`}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((v) => { const five = v % 5 === 0; const on = v <= z; const [x, y] = [24 + ((v - 1) % 10) * 51.5, 8 + Math.floor((v - 1) / 10) * 52]; return <g key={v}><Tile x={x} y={y} w={47} h={44} rx={8} color={on && five ? 'warn' : 'slate'} strong={on && five} opacity={on ? 1 : 0.25} />
        <T x={x + 23.5} y={y + (five ? 17 : 22)} dy=".35em" size={15} bold opacity={on ? 1 : 0.25} color={on && five ? 'surface' : 'slate'}>{v}</T>{on && five && Array.from({ length: v === 25 ? 2 : 1 }, (_, i) => <circle key={i} cx={x + 23.5 + (v === 25 ? i * 14 - 7 : 0)} cy={y + 36} r="4.5" fill={tone('surface')} />)}</g>; })}
      <T x={280} y={196} size={17} bold color="warn">{zeros} nokta: {zeros} tane 5, {zeros} sıfır</T>
    </Stage>
    {ways}<Range label="kaç faktöriyel" value={z} min={5} max={30} onChange={(v) => set({ z: v })} format={(v) => `$${v}!$`} color="warn" />
    <Live color="warn">{`$${z}!$ içinde 5 çarpanı **${zeros}** tane, 2 çarpanı çok daha fazla. Her 5 bir 2 bulup 10 yapar: sonda ${zeros} sıfır.${z >= 25 ? ' 25 iki tane 5 taşıdı.' : ''}`}</Live>
  </>;
  return <>
    <Stage h={214} label={`${n} faktöriyel bölü ${m} faktöriyel`}>
      <T x={x0} y={24} size={16} bold anchor="start" color="blue">{n}!</T><T x={x0 + (n - m) * w - 8} y={158} dy=".35em" size={16} bold anchor="end" color="red">{m}!</T><Line from={[x0 - 6, 108]} to={[x0 + n * w + 6, 108]} color="ink" width={3} />
      {Array.from({ length: n }, (_, i) => n - i).map((v, i) => <g key={v}><g opacity={v <= m ? 1 - 0.72 * t : 1}><Tile x={x0 + i * w + 1} y={38} w={w - 3} h={52} rx={6} color="blue" strong={v > m && gone} label={v} size={15} /></g>
        {v <= m && <g opacity={1 - 0.72 * t}><Tile x={x0 + i * w + 1} y={132} w={w - 3} h={52} rx={6} color="red" label={v} size={15} /></g>}</g>)}
      {t > 0.05 && <><Line from={[x0 + (n - m) * w, 90]} to={[x0 + (n - m + m * t) * w, 38]} color="bad" width={3} /><Line from={[x0 + (n - m) * w, 184]} to={[x0 + (n - m + m * t) * w, 132]} color="bad" width={3} /></>}
    </Stage>
    {ways}<Tools><Stepper label="$n$" value={n} min={3} max={12} onChange={(v) => set({ n: v, m: Math.min(m, v - 1), t: 0 })} color="blue" /><Stepper label="$m$" value={m} min={1} max={n - 1} onChange={(v) => set({ m: v, t: 0 })} color="red" /><Act main onClick={() => go({ ...s, t: gone ? 0 : 1 }, 900)}>{gone ? 'Geri al' : 'Sadeleştir'}</Act></Tools>
    <Live color="blue">{gone ? `$\\dfrac{${n}!}{${m}!} = ${tail.length > 6 ? `${tail.slice(0, 2).join(' \\cdot ')} \\cdots ${m + 1}` : tail.join(' \\cdot ')}$: çarpılacak ${tail.length} sayı kaldı.` : `$${n}!$’in sonunda $${m}!$ olduğu gibi duruyor.`}</Live>
  </>;
}

/** Aynı kutuyu paylaşan iki eşit toplam: ortak kutu ne olursa olsun M değişmez. */
function Capraz({ s, set }) {
  const { x, sil } = s; const u = 11; const x0 = 236; const box = 54; const [cx, cy] = [112, 122]; const at = [[-1, 0, 'M', 'green'], [1, 0, 4, 'blue'], [0, -1, 7, 'red'], [0, 1, 5, 'red']];
  return <>
    <Stage h={236} label={`Satır M, ${x}, 4; sütun 7, ${x}, 5: toplamları eşit`}>
      {at.map(([dx, dy, v, color]) => <Tile key={`${dx}${dy}`} x={cx - 27 + dx * box} y={cy - 27 + dy * box} w={box - 2} h={box - 2} color={color} strong={v === 'M'} label={v} size={19} />)}<Tile x={cx - 27} y={cy - 27} w={box - 2} h={box - 2} color="purple" strong={!sil} dashed={sil} label={sil ? '' : x} size={19} />
      {[[66, [[8, 'M', 'green'], [4, '4', 'blue']], 'satır', 'blue'], [152, [[7, '7', 'red'], [5, '5', 'red']], 'sütun', 'red']].map(([y, parts, name, color]) => { let p = x0 + x * u; return <g key={name}><T x={x0} y={y - 12} size={14} bold anchor="start" color={color}>{name}{sil ? '' : `: toplam ${12 + x}`}</T>
        <Tile x={x0} y={y} w={x * u - 2} h={46} rx={3} color="purple" dashed={sil} opacity={sil ? 0.35 : 1} label={sil || x < 2 ? '' : x} size={16} />{parts.map(([v, label, c]) => { const q = p; p += v * u; return <Tile key={label} x={q} y={y} w={v * u - 2} h={46} rx={3} color={c} strong={label === 'M'} label={label} size={17} />; })}</g>; })}
    </Stage>
    <Range label="ortak kutu" value={x} min={1} max={9} onChange={(v) => set({ x: v })} color="purple" /><Tools><Switch label="ortak kutuyu iki yandan sil" checked={sil} onChange={(v) => set({ sil: v })} /></Tools>
    <Live color="green">{sil ? '$M + 4 = 7 + 5$, öyleyse $M = 8$.' : `$M + ${x} + 4 = 7 + ${x} + 5 = ${12 + x}$: $M$ yine 8.`}</Live>
  </>;
}

const DAR = [['×', 30, [[5, 6]]], ['÷', 3, [[3, 1], [6, 2]]], ['−', 5, [[7, 2], [6, 1], [8, 3]]], ['+', 'A', [[4, 8]]]];
/** 1-8 her kutuda bir kez: seçeneği az olan satır önce dolar, sonrakilerin seçeneği kendiliğinden düşer. */
function Dar({ s, set }) {
  const { step } = s; const used = DAR.slice(0, step).flatMap(([, , [p]]) => p);
  return <>
    <Stage h={244} label={`${step} satır doldu; kullanılan sayılar ${used.join(', ') || 'yok'}`}>
      {DAR.map(([op, to, list], r) => { const y = 8 + r * 46; const done = r < step; const [a, b] = list[0]; return <g key={op}>{[[14, a], [102, b]].map(([x, v]) => <Tile key={x} x={x} y={y} w={46} h={38} color={done ? 'green' : 'slate'} strong={done} dashed={!done} label={done ? v : ''} size={17} />)}
        <T x={81} y={y + 19} dy=".35em" size={18} bold>{op}</T><T x={160} y={y + 19} dy=".35em" size={17} bold anchor="start">= {to === 'A' && done ? 12 : to}</T>
        {r < 3 && list.map((p, i) => { const dead = !done && p.some((v) => used.includes(v)); return <g key={i} opacity={dead ? 0.4 : 1}><Tile x={250 + i * 102} y={y + 2} w={92} h={34} rx={17} color={done && i === 0 ? 'green' : dead ? 'slate' : 'blue'} label={`${p[0]} ${op} ${p[1]}`} />{(dead || (done && i > 0)) && <Line from={[256 + i * 102, y + 19]} to={[336 + i * 102, y + 19]} color="bad" width={3} />}</g>; })}</g>; })}
      {Array.from({ length: 8 }, (_, i) => i + 1).map((v) => <Tile key={v} x={14 + (v - 1) * 67} y={198} w={60} h={38} rx={10} color={used.includes(v) ? 'slate' : 'purple'} opacity={used.includes(v) ? 0.35 : 1} label={v} size={16} />)}
    </Stage>
    <Pills label="dolan satır" value={step} onChange={(v) => set({ step: v })} options={[0, 1, 2, 3, 4]} />
    <Live color={step === 4 ? 'green' : 'blue'}>{['Çarpımı 30 olan **bir**, bölümü 3 olan **iki**, farkı 5 olan **üç** ikili var.', '5 ile 6 harcandı: 6 ÷ 2 düştü, bölme satırına tek ikili kaldı.', '3 ile 1 harcandı: 6 − 1 ile 8 − 3 düştü, çıkarma satırına da tek ikili kaldı.', '7 ile 2 yerleşti. Elde yalnız 4 ile 8 var.', '$A = 4 + 8 = 12$: hiçbir satırda deneme yapılmadı.'][step]}</Live>
  </>;
}

/** B(x): sağdaki ilk tam sayı; K(x): soldaki ilk tam sayı. */
function Komsu({ s, set }) {
  const x = Number(s.x.toFixed(1)); const X = scaleOf(-4, 5, 40, 520); const Y = 158; const [K, B] = [Math.ceil(x) - 1, Math.floor(x) + 1]; const whole = Number.isInteger(x);
  return <>
    <Stage h={210} label={`x ${say(x)}: solundaki ilk tam sayı ${K}, sağındaki ${B}`}>
      <Card x={30} y={2} w={190} h={78} title="K: soldaki ilk" value={say(K)} color="red" size={18} /><Card x={340} y={2} w={190} h={78} title="B: sağdaki ilk" value={say(B)} color="green" size={18} />
      <Axis map={X} min={-4} max={5} y={Y} size={14} />
      <Hop from={X(x)} to={X(K)} y={Y - 10} up={whole ? 26 : 20} color="red" /><Hop from={X(x)} to={X(B)} y={Y - 10} up={whole ? 26 : 20} color="green" />
      <Dot x={X(K)} y={Y} r={8} color="red" /><Dot x={X(B)} y={Y} r={8} color="green" /><Dot x={X(x)} y={Y} r={10} color="navy" /><T x={X(x)} y={206} size={15} bold color="navy">x = {say(x)}</T>
    </Stage>
    <Range label="$x$" value={x} min={-2.9} max={3.9} step={0.1} onChange={(v) => set({ x: v })} format={(v) => `$${tex(v)}$`} />
    <Live>{whole ? `$x = ${x}$ zaten tam sayı, ama kendisinden büyük ya da küçük değil. Bir yana geçilir: $K = ${K}$, $B = ${B}$.` : `$${K} < ${tex(x)} < ${B}$: $K(${tex(x)}) = ${K}$, $B(${tex(x)}) = ${B}$.`}</Live>
  </>;
}

const TERIM = [3, -2, -5, 1];
/** Bir terimin işareti yanlış görülürse yol ters yöne gider; sonuç terimin iki katı kadar kayar. */
function Ters({ s, set }) {
  const { w } = s; const X = scaleOf(-10, 7, 24, 536); const walk = (list) => list.reduce((p, v) => [...p, p[p.length - 1] + v], [0]); const seen = TERIM.map((v, i) => (i === w ? -v : v)); const [A, B] = [walk(TERIM), walk(seen)]; const [a, b] = [A[4], B[4]]; const Y = 206; const y = (i) => 32 + i * 42;
  return <>
    <Stage h={270} label={`Doğru sonuç ${a}, yanlış görülünce ${b}`}>
      {TERIM.map((v, i) => <g key={i}><Line from={[X(A[i]), i ? y(i - 1) : 14]} to={[X(A[i]), y(i)]} color="slate" width={1.4} dashed /><Arrow from={[X(A[i]), y(i)]} to={[X(A[i + 1]), y(i)]} color="blue" width={4} /><T x={(X(A[i]) + X(A[i + 1])) / 2} y={y(i) - 9} size={14} bold halo color="blue">{v > 0 ? '+' : '−'}{Math.abs(v)}</T>
        {w >= 0 && i >= w && <><Arrow from={[X(B[i]), y(i) + 13]} to={[X(B[i + 1]), y(i) + 13]} color="red" width={4} />{i === w && <T x={X(B[i + 1]) + (v < 0 ? 12 : -12)} y={y(i) + 13} dy=".35em" size={14} bold halo anchor={v < 0 ? 'start' : 'end'} color="red">{v < 0 ? '+' : '−'}{Math.abs(v)}</T>}</>}</g>)}
      <Line from={[X(a), y(3)]} to={[X(a), Y]} color="blue" width={1.6} dashed />{w >= 0 && <Line from={[X(b), y(3) + 13]} to={[X(b), Y]} color="red" width={1.6} dashed />}
      <Line from={[10, Y]} to={[550, Y]} color="slate" width={2} />{Array.from({ length: 18 }, (_, i) => i - 10).map((v) => <Line key={v} from={[X(v), Y - 5]} to={[X(v), Y + 5]} color="slate" width={1.5} />)}<T x={X(0)} y={Y + 26} size={13}>0</T>
      {w >= 0 && <Line from={[X(Math.min(a, b)), Y]} to={[X(Math.max(a, b)), Y]} color="warn" width={7} />}<Dot x={X(a)} y={Y} r={9} color="blue" /><T x={X(a)} y={Y + 31} size={15} bold color="blue">{say(a)}</T>{w >= 0 && <><Dot x={X(b)} y={Y} r={9} color="red" /><T x={X(b)} y={Y + 31} size={15} bold color="red">{say(b)}</T><T x={X((a + b) / 2)} y={Y + 56} size={15} bold color="warn">fark {Math.abs(a - b)}</T></>}
    </Stage>
    <Pills label="işareti yanlış görülen" value={w} onChange={(v) => set({ w: v })} options={[[-1, 'yok'], ...TERIM.map((v, i) => [i, `$${v}$`])]} />
    <Live color={w < 0 ? 'blue' : 'warn'}>{w < 0 ? `$3 - 2 - 5 + 1 = ${a}$.` : `$${TERIM[w]}$ yerine $${-TERIM[w]}$ görüldü: sonuç $${a}$ değil $${b}$. Fark ${Math.abs(a - b)}, yani $2 \\cdot ${Math.abs(TERIM[w])}$.`}</Live>
  </>;
}

export default {
  esles: Esles, tablo: Tablo, kutular: Kutular, cit: Cit, merdiven: Merdiven,
  huy: Huy, fark: Fark, kenar: Kenar, kose: Kose, bolen: Bolen, duzle: Duzle, kare: Kare, pasta: Pasta, katsayi: Katsayi, soz: Soz, asal: Asal, sade: Sade, fakt: Fakt, capraz: Capraz, dar: Dar, komsu: Komsu, ters: Ters,
};
