import { Act, Arrow, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { coef, ek, gcd, range } from '../make.js';

/** Birim kare ızgaralı blok (w × h birim). */
function Block({ x, y, w, h, u, color, opacity = 1 }) {
  return <g opacity={opacity}><rect x={x} y={y} width={w * u} height={h * u} rx="1.5" fill={soft(color, 42)} stroke={tone(color)} strokeWidth="1.5" />
    {Array.from({ length: Math.max(0, w - 1) }, (_, i) => <line key={`v${i}`} x1={x + (i + 1) * u} x2={x + (i + 1) * u} y1={y} y2={y + h * u} stroke={tone(color)} strokeWidth=".5" opacity=".65" />)}
    {Array.from({ length: Math.max(0, h - 1) }, (_, i) => <line key={`h${i}`} y1={y + (i + 1) * u} y2={y + (i + 1) * u} x1={x} x2={x + w * u} stroke={tone(color)} strokeWidth=".5" opacity=".65" />)}</g>;
}

/** Levha, çubuk, küp: gerçek ölçekli onluk bloklar. */
function Bloklar({ s, set }) {
  const { h, t, o } = s; const u = 9.6; const top = 88; const n = 100 * h + 10 * t + o;
  const xT = 26 + 3 * (10 * u + 8) + 22; const xO = xT + 9 * (u + 4) + 26;
  return <>
    <Stage h={236} label={`${n} sayısının onluk blokları`}>
      {[[26 + 150, 'yüzler', h, 'blue'], [xT + 58, 'onlar', t, 'green'], [xO + 12, 'birler', o, 'red']].map(([x, name, d, color]) => <g key={name}><T x={x} y={40} size={23} bold color={color}>{d}</T><T x={x} y={73} size={13} color={color}>{name}</T></g>)}
      {Array.from({ length: h }, (_, i) => <Block key={`h${i}`} x={26 + i * (10 * u + 8)} y={top} w={10} h={10} u={u} color="blue" />)}
      {Array.from({ length: t }, (_, i) => <Block key={`t${i}`} x={xT + i * (u + 4)} y={top} w={1} h={10} u={u} color="green" />)}
      {Array.from({ length: o }, (_, i) => <Block key={`o${i}`} x={xO + 7} y={top + (9 - i) * u} w={1} h={1} u={u} color="red" />)}
      <T x={26 + 150} y={216} size={15} bold color="blue">{100 * h}</T><T x={xT + 58} y={216} size={15} bold color="green">{10 * t}</T><T x={xO + 12} y={216} size={15} bold color="red">{o}</T>
      <T x={(26 + 150 + xT + 58) / 2 + 26} y={216} size={15}>+</T><T x={(xT + 58 + xO + 12) / 2} y={216} size={15}>+</T>
    </Stage>
    <Tools><Stepper label="Yüzler" color="blue" value={h} min={0} max={3} onChange={(v) => set({ h: v })} /><Stepper label="Onlar" color="green" value={t} min={0} max={9} onChange={(v) => set({ t: v })} /><Stepper label="Birler" color="red" value={o} min={0} max={9} onChange={(v) => set({ o: v })} /></Tools>
    <Live>{`$${n} = ${h} \\cdot 100 + ${t} \\cdot 10 + ${o}$`}</Live>
  </>;
}

/** AB ↔ BA: ortak bloklar mavi, takasta çubuktan küpe dönen kısım kırmızı. */
function Takas({ s, set, go }) {
  const { A, B, view, swap } = s; const u = 15; const base = 206; const AB = 10 * A + B; const BA = 10 * B + A;
  const low = Math.min(A, B); const D = Math.abs(A - B); const down = A >= B;
  const units = down ? 10 - 9 * swap : 1 + 9 * swap;
  const w = u + 13; const total = 2 * low * w + D * w + 40; const x0 = (560 - total) / 2;
  const xCubes = x0 + low * w + (low ? 18 : 0); const xDiff = xCubes + low * w + (low ? 22 : 0);
  if (view === 'toplam') {
    const count = A + B; const step = Math.min(29, 500 / Math.max(count, 1)); const x1 = 280 - (count * step) / 2;
    return <>
      <Stage h={250} label="AB + BA toplamı on birlik parçalar">
        {Array.from({ length: count }, (_, i) => { const color = i < A ? 'blue' : 'red'; return <g key={i}><Block x={x1 + i * step} y={base - 150} w={1} h={10} u={u} color={color} /><Block x={x1 + i * step} y={base - 150 - u - 5} w={1} h={1} u={u} color={color} /></g>; })}
        <T x={280} y={base + 30} size={15} bold><tspan fill={tone('blue')}>{A}</tspan> + <tspan fill={tone('red')}>{B}</tspan> = {count} parça</T>
        <T x={280} y={22} size={16} bold>her parça: 1 çubuk + 1 küp = 11</T>
      </Stage>
      <Controls s={s} set={set} />
      <Live color="green">{`$${AB} + ${BA} = ${AB + BA} = 11 \\cdot ${A + B}$`}</Live>
    </>;
  }
  return <>
    <Stage h={250} label="AB ile BA farkı">
      {Array.from({ length: low }, (_, i) => <Block key={`r${i}`} x={x0 + i * w} y={base - 150} w={1} h={10} u={u} color="blue" />)}
      {Array.from({ length: low }, (_, i) => <Block key={`c${i}`} x={xCubes + i * w} y={base - u} w={1} h={1} u={u} color="blue" />)}
      {Array.from({ length: D }, (_, i) => <g key={`d${i}`}>
        <rect x={xDiff + i * w} y={base - 150} width={u} height={150} rx="1.5" fill="none" stroke={tone('red')} strokeWidth="1.2" strokeDasharray="3 3" opacity=".6" />
        <rect x={xDiff + i * w} y={base - units * u} width={u} height={units * u} rx="1.5" fill={soft('red', 46)} stroke={tone('red')} strokeWidth="1.6" />
        {swap > 0.98 && <T x={xDiff + i * w + u / 2} y={base - 78} size={12} bold color="red">{down ? '−9' : '+9'}</T>}</g>)}
      {low > 0 && <Span from={x0} to={xCubes + low * w - 13} y={base + 8} below label="ortak" color="blue" />}
      {D > 0 && <T x={xDiff} y={base + 32} size={14} anchor="start" bold color="red">değişen {D}</T>}
      <T x={280} y={34} size={20} bold>{swap > 0.5 ? `BA = ${BA}` : `AB = ${AB}`}</T>
    </Stage>
    <Controls s={s} set={set}><Act main onClick={() => go({ ...s, swap: swap > 0.5 ? 0 : 1 }, 1000)}>{swap > 0.5 ? 'Geri al' : 'Takas et'}</Act></Controls>
    <Live color={swap > 0.98 ? 'red' : 'navy'}>{swap > 0.98 ? `$${AB} - ${BA < 0 ? '' : BA} = ${AB - BA}${D ? ` = 9 \\cdot ${down ? D : `(-${D})`}` : ''}$. ${D ? `${D} parçanın her biri 9 ${down ? 'kaybetti' : 'kazandı'}.` : 'Rakamlar aynı: hiçbir şey değişmedi.'}` : `$AB = ${AB}$: ${A} çubuk, ${B} küp.`}</Live>
  </>;
}
function Controls({ s, set, children }) {
  return <Tools><Stepper label="$A$" color="blue" value={s.A} min={1} max={9} onChange={(v) => set({ A: v, swap: 0 })} /><Stepper label="$B$" color="red" value={s.B} min={1} max={9} onChange={(v) => set({ B: v, swap: 0 })} />
    <Pills value={s.view} onChange={(view) => set({ view, swap: 0 })} options={[['fark', 'Fark'], ['toplam', 'Toplam']]} />{children}</Tools>;
}

/** Basamak koltukları: sağa yazılan rakam öbürlerini kaydırır, sola yazılan kaydırmaz. */
function Kaydir({ s, set }) {
  const { A, B, C, mode, seen } = s; const seats = [['yüzler', 100], ['onlar', 10], ['birler', 1]];
  const x = (i) => 128 + i * 152; const old = 10 * A + B; const now = mode === 'sag' ? 10 * old + C : mode === 'sol' ? 100 * C + old : old;
  const place = { A: mode === 'sag' ? 0 : 1, B: mode === 'sag' ? 1 : 2, C: mode === 'sag' ? 2 : 0 };
  const card = (key, digit, color, hidden) => <Move key={key} x={x(place[key])} y={hidden ? 34 : 132} opacity={hidden ? 0 : 1} ms={750}>
    <rect x="-41" y="-42" width="82" height="84" rx="16" fill={soft(color, 22)} stroke={tone(color)} strokeWidth="2.6" /><T x={0} y={2} size={34} bold color={color} className="mid">{digit}</T></Move>;
  return <>
    <Stage h={262} label="Basamak koltukları">
      {seats.map(([name, w], i) => <g key={name}><rect x={x(i) - 62} y={76} width={124} height={112} rx="20" fill="none" stroke="var(--line)" strokeWidth="2" /><T x={x(i)} y={62} size={14}>{name} · {w}</T></g>)}
      {card('A', A, 'blue')}{card('B', B, 'blue')}{card('C', C, 'red', mode === 'yok')}
      {[['A', A, 'blue'], ['B', B, 'blue'], ['C', C, 'red']].filter(([k]) => k !== 'C' || mode !== 'yok').map(([k, d, color]) => <T key={k} x={x(place[k])} y={214} size={17} bold color={color}>{d * seats[place[k]][1]}</T>)}
      {mode === 'sag' && [0, 1].map((i) => <Arrow key={i} from={[x(i + 1) - 30, 240]} to={[x(i) + 30, 240]} color="blue" />)}
      {mode === 'sag' && <T x={280} y={258} size={12} color="blue" bold halo>× 10</T>}
    </Stage>
    <Tools><Stepper label="Yeni rakam" color="red" value={C} min={1} max={9} onChange={(v) => set({ C: v })} />
      <Pills value={mode} onChange={(m) => set({ mode: m, seen: { ...seen, [m]: true } })} options={[['yok', `${old}`], ['sag', 'Sağa yaz'], ['sol', 'Sola yaz']]} /></Tools>
    <Tools><Stepper label="Onlar" color="blue" value={A} min={1} max={9} onChange={(v) => set({ A: v })} /><Stepper label="Birler" color="blue" value={B} min={0} max={9} onChange={(v) => set({ B: v })} /></Tools>
    <Live color={mode === 'sol' ? 'red' : 'blue'}>{mode === 'yok' ? `$${old} = ${A} \\cdot 10 + ${B}$` : mode === 'sag' ? `$${now} = 10 \\cdot ${old} + ${C}$. Artış: $${now} - ${old} = ${now - old}$.` : `$${now} = ${100 * C} + ${old}$. Artış yalnız $${100 * C}$: ${A} ve ${B} yerinde kaldı.`}</Live>
  </>;
}

const GOOD = Array.from({ length: 900 }, (_, i) => 100 + i).filter((n) => { const d = String(n).split('').map(Number); return d[0] + d[1] + d[2] === 12 && new Set(d).size === 3; });

/** Koşula uyan bütün sayılar çizgide; kurulan sayı turuncu. */
function Kur({ s, set }) {
  const { a, b, c } = s; const n = 100 * a + 10 * b + c; const sum = a + b + c; const diff = new Set([a, b, c]).size === 3; const ok = sum === 12 && diff;
  const x = (v) => 28 + ((v - 100) / 899) * 504;
  return <>
    <Stage h={236} label="Koşula uyan üç basamaklı sayılar">
      {[[a, 'yüzler', 'blue'], [b, 'onlar', 'green'], [c, 'birler', 'red']].map(([d, name, color], i) => <g key={name}><rect x={174 + i * 76} y={18} width={62} height={72} rx="14" fill={soft(color, 20)} stroke={tone(color)} strokeWidth="2.4" /><T x={205 + i * 76} y={56} size={30} bold color={color} className="mid">{d}</T><T x={205 + i * 76} y={108} size={12} color={color}>{name}</T></g>)}
      <line x1={x(100)} x2={x(999)} y1={172} y2={172} stroke="var(--ink)" strokeWidth="2" />
      {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((v) => <g key={v}><line x1={x(v)} x2={x(v)} y1={172} y2={180} stroke="var(--ink)" /><T x={x(v)} y={200} size={12}>{v}</T></g>)}
      {GOOD.map((v) => <line key={v} x1={x(v)} x2={x(v)} y1={156} y2={171} stroke={tone('green')} strokeWidth="2.4" />)}
      <Move x={x(n)} y={150} ms={400}><path d="M0,0l-8,-15h16z" fill={tone(ok ? 'warn' : 'slate')} /></Move>
      <T x={280} y={228} size={13} color="green" bold>yeşil çizgiler: koşula uyan {GOOD.length} sayı</T>
    </Stage>
    <Tools><Stepper label="Yüzler" color="blue" value={a} min={1} max={9} onChange={(v) => set({ a: v })} /><Stepper label="Onlar" color="green" value={b} min={0} max={9} onChange={(v) => set({ b: v })} /><Stepper label="Birler" color="red" value={c} min={0} max={9} onChange={(v) => set({ c: v })} /></Tools>
    <Live color={ok ? 'green' : 'warn'}>{`${n}: rakamlar toplamı ${sum}${sum === 12 ? ' ✓' : `, 12 olmalı (${sum < 12 ? `${12 - sum} eksik` : `${sum - 12} fazla`})`}; rakamlar ${diff ? 'farklı ✓' : 'tekrar ediyor'}.${ok ? ` Koşula uyanların ${GOOD.indexOf(n) + 1}. küçüğü.` : ''}`}</Live>
  </>;
}

// ---------- Soru tiplerinin filmleri ----------
const SEAT = ['yüzler', 'onlar', 'birler']; const WORTH = [100, 10, 1];
const DOLAS = { iki: ['AB', 'BC', 'CA'], uc: ['ABC', 'BCA', 'CAB'], alti: ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'] };
const HARF = { A: 'blue', B: 'red', C: 'green' };
/** Toplanan sayılarda her harfin hangi koltuğa kaç kez oturduğu. */
function Dolas({ s, set }) {
  const { mode, h } = s; const rows = DOLAS[mode]; const skip = 3 - rows[0].length; const dy = mode === 'alti' ? 35 : 54; const x = (j) => 24 + (j + skip) * 84; const seats = WORTH.slice(skip); const count = seats.map((_, j) => rows.filter((r) => r[j] === h).length); const kat = seats.reduce((p, v, j) => p + v * count[j], 0);
  return <>
    <Stage h={264} label={`${rows.join(' artı ')}: ${h} harfinin toplam değeri ${kat}`}>
      {seats.map((v, j) => <T key={v} x={x(j) + 37} y={24} size={13} bold color="slate">{SEAT[j + skip]}</T>)}
      {rows.map((r, i) => r.split('').map((k, j) => <Tile key={`${i}${j}`} x={x(j)} y={36 + i * dy} w={74} h={dy - 6} rx={9} color={HARF[k]} strong={k === h} opacity={k === h ? 1 : 0.4} label={k} size={18} />))}
      <T x={318} y={24} size={15} bold anchor="start" color={HARF[h]}>{h} nerede oturdu?</T>
      {seats.map((v, j) => <T key={v} x={318} y={66 + j * 38} size={16} bold anchor="start" color={HARF[h]}>{SEAT[j + skip]}: {count[j]} kez, {count[j] * v}</T>)}
      <T x={318} y={66 + seats.length * 38 + 8} size={18} bold anchor="start" color={HARF[h]}>toplam {kat} · {h}</T>
    </Stage>
    <Pills label="toplam" value={mode} onChange={(v) => set({ mode: v })} options={[['iki', '$AB + BC + CA$'], ['uc', '$ABC + BCA + CAB$'], ['alti', 'altı sıralamanın hepsi']]} />
    <Pills label="harf" value={h} onChange={(v) => set({ h: v })} options={['A', 'B', 'C'].map((k) => [k, `$${k}$`])} />
    <Live color={HARF[h]}>{`Toplam $= ${kat} \\cdot (A + B + C)$. $${h}$’nin payı $${seats.map((v, j) => (count[j] > 1 ? `${count[j]} \\cdot ${v}` : v)).join(' + ')} = ${kat}$; öbür iki harfin payı da aynı.`}</Live>
  </>;
}

/** ABC ters yazılınca uçlar koltuk değiştirir, ortadaki kalır. */
function Aynala({ s, set, go }) {
  const { A, B, C, t } = s; const done = t > 0.98; const seat = [100, 280, 460]; const n = 100 * A + 10 * B + C; const m = 100 * C + 10 * B + A; const arc = 62 * Math.sin(Math.PI * t); const now = done ? [C, B, A] : [A, B, C];
  const card = (key, d, x, y, color) => <g key={key} transform={`translate(${x},${y})`}><rect x="-38" y="-36" width="76" height="72" rx="15" fill={soft(color, 24)} stroke={tone(color)} strokeWidth="2.6" /><T x={0} y={2} size={28} bold color={color} className="mid">{d}</T></g>;
  const lose = (d, sign, color, i) => done && <T x={seat[i]} y={252} size={15} bold color={color}>{d === null ? 'değişmedi' : `${sign}99 · ${d}`}</T>;
  return <>
    <Stage h={268} label={`${n} ve tersi ${m}`}>
      {seat.map((x, i) => <g key={x}><rect x={x - 60} y={70} width={120} height={100} rx={18} fill="none" stroke="var(--line)" strokeWidth="2" /><T x={x} y={54} size={14} color="slate">{WORTH[i]}</T></g>)}
      {card('B', B, 280, 120, 'purple')}{card('C', C, seat[2] - 360 * t, 120 + arc, 'red')}{card('A', A, seat[0] + 360 * t, 120 - arc, 'blue')}
      {(done || t < 0.02) && now.map((d, i) => <T key={i} x={seat[i]} y={206} size={17} bold>{d * WORTH[i]}</T>)}{lose(C, '+', 'red', 0)}{lose(null, '', 'purple', 1)}{lose(A, '−', 'blue', 2)}
    </Stage>
    <Tools>{[['A', 'blue'], ['B', 'purple'], ['C', 'red']].map(([k, color]) => <Stepper key={k} label={`$${k}$`} value={s[k]} min={k === 'B' ? 0 : 1} max={9} onChange={(v) => set({ [k]: v, t: 0 })} color={color} />)}<Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1100)}>{done ? 'Geri çevir' : 'Ters çevir'}</Act></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `$${n} - ${m} = ${n - m} = 99 \\cdot (${A} - ${C})$. Ortadaki ${B} iki sayıda da aynı koltukta.` : `$${n} = 100 \\cdot ${A} + 10 \\cdot ${B} + ${C}$. Ters yazınca kim yer değiştirir?`}</Live>
  </>;
}

/** pB = qC: rakam kutusunun (0-9) içinde kalan birkaç nokta. */
function Kafes({ s, set }) {
  const { p, q } = s; const g = gcd(p, q); const [P, Q] = [p / g, q / g]; const u = 21; const [x0, y0] = [62, 234]; const X = (v) => x0 + v * u; const Y = (v) => y0 - v * u; const list = range(1, 9).filter((k) => k * Q <= 9 && k * P <= 9).map((k) => [k * Q, k * P]); const end = Math.min(10.4 / Q, 10.4 / P);
  return <>
    <Stage h={276} label={`${p}B eşittir ${q}C: ${list.length} rakam çifti`}>
      <rect x={X(0) - 9} y={Y(9) - 9} width={9 * u + 18} height={9 * u + 18} rx={8} fill={soft('blue', 9)} stroke={tone('blue')} strokeWidth="2" />
      {range(0, 9).map((b) => range(0, 9).map((c) => <circle key={`${b}${c}`} cx={X(b)} cy={Y(c)} r="2.4" fill={tone('slate')} opacity=".55" />))}
      <Line from={[X(0), Y(0)]} to={[X(end * Q), Y(end * P)]} color="purple" width={2.4} />
      <circle cx={X(0)} cy={Y(0)} r="7" fill={tone('surface')} stroke={tone('warn')} strokeWidth="3" />{list.map(([b, c]) => <circle key={b} cx={X(b)} cy={Y(c)} r="8" fill={tone('green')} />)}
      <T x={X(9) + 24} y={Y(0) + 5} size={15} bold anchor="start">B</T><T x={X(0)} y={Y(9) - 18} size={15} bold>C</T>{[0, 9].map((v) => <g key={v}><T x={X(v)} y={y0 + 32} size={12} color="slate">{v}</T><T x={X(0) - 18} y={Y(v) + 5} size={12} anchor="end" color="slate">{v}</T></g>)}
      <T x={318} y={50} size={18} bold anchor="start" color="purple">{p}B = {q}C</T><T x={318} y={92} size={15} bold anchor="start" color="green">{list.length ? `kutuda ${list.length} çift` : 'kutuda çift yok'}</T>
      {list.slice(0, 4).map(([b, c], i) => <T key={b} x={318} y={124 + i * 29} size={15} anchor="start" color="green">B = {b}, C = {c}</T>)}{list.length > 4 && <T x={318} y={240} size={14} anchor="start" color="green">ve {list.length - 4} çift daha</T>}
    </Stage>
    <Tools><Stepper label="$B$’nin katsayısı" value={p} min={1} max={9} onChange={(v) => set({ p: v })} color="blue" /><Stepper label="$C$’nin katsayısı" value={q} min={1} max={9} onChange={(v) => set({ q: v })} color="blue" /></Tools>
    <Live color={list.length ? 'green' : 'bad'}>{`${g > 1 ? `$${p}B = ${q}C$ sadeleşir: $${coef(P, 'B')} = ${coef(Q, 'C')}$. ` : ''}$B$, ${Q === 1 ? 'her rakam olabilir' : `${ek(Q, 'in')} katı`}; $C$, ${P === 1 ? 'her rakam olabilir' : `${ek(P, 'in')} katı`}. ${list.length ? `Sıfırdan farklı **${list.length}** rakam çifti var.` : 'İkisi de rakam olamıyor.'}`}</Live>
  </>;
}

const KAYMA = { dogru: [[6, 9], 0, 35, '30 + 5'], kaymamis: [[6, 9], 1, 8, '3 + 5'], gorulmus: [[2, 3], 0, 15, '10 + 5'] };
/** 23 · 35: ikinci satırın koltuğu ya da rakamı bozulunca çarpan değişir. */
function Kayma({ s, set }) {
  const { m } = s; const [row, shift, k, parts] = KAYMA[m]; const x = (j) => 40 + j * 54; const good = m === 'dogru'; const result = String(23 * k).split(''); const color = good ? 'green' : 'red'; const u = 6.6;
  const digit = (j, y, d, c, key) => <T key={key} x={x(j) + 24} y={y} dy=".35em" size={18} bold color={c}>{d}</T>;
  return <>
    <Stage h={292} label={`23 çarpı 35: ${good ? 'doğru' : 'hatalı'} işlem, sonuç ${23 * k}`}>
      {WORTH.map((v, j) => <T key={v} x={x(j) + 24} y={18} size={12} color="slate">{v}</T>)}
      {digit(1, 48, 2, 'ink', 'a')}{digit(2, 48, 3, 'ink', 'b')}<T x={30} y={84} dy=".35em" size={18} bold>×</T>{digit(1, 84, 3, 'ink', 'c')}{digit(2, 84, 5, 'ink', 'd')}<Line from={[20, 106]} to={[206, 106]} width={2.5} />
      {[1, 1, 5].map((d, j) => digit(j, 130, d, 'blue', `e${j}`))}
      {row.map((d, j) => <Move key={j} x={x(j + shift)} y={150} ms={800}><rect width={48} height={36} rx={8} fill={soft(color, 26)} stroke={tone(color)} strokeWidth="2" /><T x={24} y={18} dy=".35em" size={18} bold color={color}>{d}</T></Move>)}
      <Line from={[20, 198]} to={[206, 198]} width={2.5} />{result.map((d, j) => digit(j, 222, d, color, `f${j}`))}
      <T x={256} y={40} size={15} bold anchor="start" color="slate">yapılan çarpma</T><T x={256} y={76} size={19} bold anchor="start" color={color}>23 · ({parts})</T><T x={256} y={112} size={19} bold anchor="start" color={color}>= 23 · {k}</T>
      <Tile x={256} y={140} w={(k - 5) * u} h={36} rx={4} color={color} label={k > 12 ? k - 5 : ''} /><Tile x={256 + (k - 5) * u + 2} y={140} w={5 * u} h={36} rx={4} color="blue" label={5} /><Line from={[256 + 35 * u + 3, 132]} to={[256 + 35 * u + 3, 184]} color="slate" width={2} dashed /><T x={256 + 35 * u} y={208} size={13} anchor="end" color="slate">olması gereken 35</T>
      <T x={280} y={274} size={15} bold color={color}>{good ? '805: satır bir koltuk sola kaymış' : m === 'kaymamis' ? '3 onluk, 3 birlik sayıldı' : 'onlar rakamı 3 yerine 1 görüldü'}</T>
    </Stage>
    <Pills label="işlem" value={m} onChange={(v) => set({ m: v })} options={[['dogru', 'doğru yazış'], ['kaymamis', 'satır kaymamış'], ['gorulmus', 'rakam yanlış görülmüş']]} />
    <Live color={color}>{good ? '$23 \\cdot 35 = 115 + 690 = 805$.' : m === 'kaymamis' ? '$115 + 69 = 184 = 23 \\cdot 8$: aslında 8 ile çarptı. 184’ü 8’e bölersen 23 çıkar.' : '$115 + 230 = 345 = 23 \\cdot 15$: çarpan 20 eksik, sonuç $20 \\cdot 23 = 460$ eksik.'}</Live>
  </>;
}

const DORT = [2, 3, 7, 9]; const CIFT = [[2, 7], [2, 3], [2, 9], [3, 7], [3, 9], [7, 9]];
/** 2, 3, 7, 9 ile iki sayı: onlar koltuğundaki rakamlar on kat sayılır. */
function Dagit({ s, set }) {
  const { p, cross } = s; const [a, c] = CIFT[p]; const rest = DORT.filter((d) => d !== a && d !== c); const [b, d] = cross ? [rest[1], rest[0]] : rest; const [n, m] = [10 * a + b, 10 * c + d]; const u = 2.7; const tens = 10 * (a + c);
  const place = (v) => [v === a ? 62 : v === c ? 292 : v === b ? 144 : 374, 84]; const big = (v) => v === a || v === c;
  return <>
    <Stage h={240} label={`${n} artı ${m} eşittir ${n + m}`}>
      {[[62, 1], [144, 0], [292, 1], [374, 0]].map(([x, t]) => <g key={x}><rect x={x - 37} y={44} width={74} height={80} rx={14} fill="none" stroke={tone(t ? 'warn' : 'slate')} strokeWidth="2.4" strokeDasharray={t ? undefined : '6 5'} /><T x={x} y={30} size={12} bold color={t ? 'warn' : 'slate'}>{t ? 'onlar' : 'birler'}</T></g>)}
      {DORT.map((v) => { const [x, y] = place(v); return <Move key={v} x={x} y={y} ms={700}><rect x="-29" y="-31" width="58" height="62" rx="11" fill={soft(big(v) ? 'warn' : 'blue', 28)} stroke={tone(big(v) ? 'warn' : 'blue')} strokeWidth="2" /><T x={0} y={1} size={25} bold className="mid" color={big(v) ? 'warn' : 'blue'}>{v}</T></Move>; })}
      <T x={218} y={86} dy=".35em" size={22} bold>+</T><T x={428} y={86} dy=".35em" size={20} bold anchor="start">= {n + m}</T>
      <Tile x={40} y={150} w={tens * u} h={34} rx={3} color="warn" label={tens} size={15} /><Tile x={40 + tens * u + 2} y={150} w={(b + d) * u} h={34} rx={3} color="blue" />
      <T x={40} y={216} size={14} bold anchor="start"><tspan fill={tone('warn')}>onlar {tens}</tspan>, <tspan fill={tone('blue')}>birler {b + d}</tspan></T>
    </Stage>
    <Pills label="onlar koltuğu" value={p} onChange={(v) => set({ p: v })} options={CIFT.map(([x, y], i) => [i, `${x} ve ${y}`])} />
    <Tools><Switch label="birleri kendi arasında değiştir" checked={cross} onChange={(v) => set({ cross: v })} /></Tools>
    <Live color={p === 5 ? 'green' : 'navy'}>{`$${n} + ${m} = 10 \\cdot (${a} + ${c}) + (${b} + ${d}) = ${n + m}$.${p === 5 ? ' En büyük toplam.' : p === 1 ? ' En küçük toplam.' : ''}`}</Live>
  </>;
}

/** A = pB + q: her B için A bulunur; 9'u aşan rakam değildir. */
function Dene({ s, set }) {
  const { p, q } = s; const list = range(0, 9).map((b) => [b, p * b + q]); const fine = ([, a]) => a >= 1 && a <= 9; const good = list.filter(fine); const u = 11; const base = 184; const X = (b) => 50 + b * 50; const out = list.find(([, a]) => a > 9);
  return <>
    <Stage h={258} label={`A eşittir ${p}B artı ${q}: ${good.length} sayı`}>
      <Line from={[24, base - 9 * u]} to={[526, base - 9 * u]} color="warn" width={2.4} dashed />
      {list.map(([b, a]) => { const ok = fine([b, a]); const h = Math.min(a, 12.4) * u; return <g key={b}>{a > 0 && <rect x={X(b) - 18} y={base - h} width={36} height={h} rx={5} fill={soft(ok ? 'green' : 'bad', ok ? 45 : 20)} stroke={tone(ok ? 'green' : 'bad')} strokeWidth="2" strokeDasharray={ok ? undefined : '5 4'} />}
        <T x={X(b)} y={base - h - 9} size={14} bold halo color={ok ? 'green' : 'bad'}>{a}</T><T x={X(b)} y={base + 24} size={14} color="slate">{b}</T>{ok && <T x={X(b)} y={base + 54} size={15} bold color="green">{a}{b}</T>}</g>; })}
      <Line from={[24, base]} to={[526, base]} color="slate" width={2} /><T x={545} y={base - 9 * u + 5} size={14} bold color="warn">9</T><T x={8} y={base + 24} size={14} bold anchor="start" color="slate">B</T>
    </Stage>
    <Tools><Stepper label="$B$’nin katı" value={p} min={1} max={4} onChange={(v) => set({ p: v })} /><Stepper label="eklenen" value={q} min={0} max={5} onChange={(v) => set({ q: v })} /></Tools>
    <Live color="green">{`$A = ${coef(p, 'B')}${q ? ` + ${q}` : ''}$: **${good.length}** sayı.${out ? ` $B = ${out[0]}$ olunca $A = ${out[1]}$: rakam değil, dur.` : ''}${q === 0 ? ' $B = 0$ için $A = 0$: başa 0 gelmez.' : ''}`}</Live>
  </>;
}

/** Rakam değişimleri: hangi sayıdan başlanırsa başlansın toplam değişim aynıdır. */
function Degis({ s, set }) {
  const { i } = s; const d = [s.h, s.t, s.o]; const X = [96, 226, 356]; const lo = d.map((v, j) => Math.max(j ? 0 : 1, (j ? 0 : 1) - v)); const hi = d.map((v) => Math.min(9, 9 - v)); const old = lo.map((v, j) => Math.round(v + (hi[j] - v) * [0.25, 0.6, 1][i])); const now = old.map((v, j) => v + d[j]); const num = (list) => list[0] * 100 + list[1] * 10 + list[2]; const total = num(d); const sg = (v) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'); const color = (v) => (v > 0 ? 'ok' : v < 0 ? 'bad' : 'slate');
  return <>
    <Stage h={262} label={`${num(old)} sayısı ${num(now)} oluyor: değişim ${total}`}>
      {X.map((x, j) => <g key={j}><T x={x} y={20} size={13} color="slate">{SEAT[j]}</T><Tile x={x - 36} y={30} w={72} h={52} rx={11} color="navy" label={old[j]} size={23} /><Arrow from={[x, 90]} to={[x, 132]} color={color(d[j])} width={3} /><T x={x + 12} y={112} dy=".35em" size={16} bold anchor="start" color={color(d[j])}>{sg(d[j])}</T><Tile x={x - 36} y={138} w={72} h={52} rx={11} color="navy" label={now[j]} size={23} /><T x={x} y={216} size={16} bold color={color(d[j])}>{sg(d[j] * WORTH[j])}</T></g>)}
      <T x={478} y={62} size={15} bold color="slate">{num(old)}</T><Arrow from={[478, 74]} to={[478, 142]} color="warn" width={4} /><T x={478} y={168} size={15} bold color="slate">{num(now)}</T><T x={478} y={216} size={18} bold color="warn">{sg(total)}</T>
      <T x={280} y={250} size={13} color="slate">her değişim kendi koltuğunun değeriyle sayılır</T>
    </Stage>
    <Tools>{[['h', 'Yüzler', 4], ['t', 'Onlar', 6], ['o', 'Birler', 6]].map(([k, name, m]) => <Stepper key={k} label={name} value={s[k]} min={-m} max={m} onChange={(v) => set({ [k]: v })} format={sg} />)}</Tools>
    <Pills label="başlangıç sayısı" value={i} onChange={(v) => set({ i: v })} options={[[0, 'birinci'], [1, 'ikinci'], [2, 'üçüncü']]} />
    <Live color="warn">{`$${num(old)} \\to ${num(now)}$: değişim $${total}$. Başlangıç sayısını değiştir; bu sonuç değişmez.`}</Live>
  </>;
}

/** 10^n eksi iki basamaklı sayı: baştaki sıfırlar 9'a döner. */
function Dokuz({ s, set, go }) {
  const { n, k, t } = s; const done = t > 0.5; const w = Math.min(54, 510 / (n + 1)); const x0 = 280 - ((n + 1) * w) / 2; const last = String(100 - k).padStart(2, '0'); const digits = done ? ['', ...Array(n - 2).fill('9'), ...last] : ['1', ...Array(n).fill('0')]; const sum = 9 * (n - 2) + Number(last[0]) + Number(last[1]);
  return <>
    <Stage h={204} label={done ? `10 üzeri ${n} eksi ${k}: ${n - 2} tane 9, sonra ${last}` : `10 üzeri ${n}: bir 1 ve ${n} sıfır`}>
      {digits.map((d, i) => { const color = !done ? (i ? 'slate' : 'blue') : i === 0 ? 'slate' : i <= n - 2 ? 'green' : 'red'; return <Tile key={i} x={x0 + i * w + 2} y={64} w={w - 4} h={62} rx={9} color={color} strong={done && i > 0} dashed={done && i === 0} opacity={done && i === 0 ? 0.4 : 1} label={d} size={22} />; })}
      {done ? <><Span from={x0 + w + 2} to={x0 + (n - 1) * w - 2} y={136} below label={`${n - 2} tane 9`} color="green" /><Span from={x0 + (n - 1) * w + 2} to={x0 + (n + 1) * w - 2} y={54} label={`100 − ${k}`} color="red" /></> : <Span from={x0 + w + 2} to={x0 + (n + 1) * w - 2} y={136} below label={`${n} sıfır`} color="slate" />}
    </Stage>
    <Tools><Stepper label="sıfır sayısı" value={n} min={3} max={10} onChange={(v) => set({ n: v, t: 0 })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 700)}>{done ? 'Geri al' : `${ek(k, 'i')} çıkar`}</Act></Tools>
    <Range label="çıkan sayı" value={k} min={11} max={99} onChange={(v) => set({ k: v })} color="red" />
    <Live color={done ? 'green' : 'navy'}>{done ? `$10^{${n}} - ${k}$: son iki basamak $100 - ${k} = ${last}$, önünde ${n - 2} tane 9. Rakamlar toplamı $${n - 2} \\cdot 9 + ${last[0]} + ${last[1]} = ${sum}$.` : `$10^{${n}}$: bir 1, ardından ${n} sıfır.`}</Live>
  </>;
}

/** K8 + 4M = 125: birler sütunu eldeyi, elde onlar sütununu belirler. */
function Elde({ s, set }) {
  const { K, M } = s; const one = 8 + M; const c1 = one > 9 ? 1 : 0; const ten = K + 4 + c1; const c2 = ten > 9 ? 1 : 0; const got = [c2, ten % 10, one % 10]; const want = [1, 2, 5]; const fine = got.map((v, i) => v === want[i]); const all = fine.every(Boolean); const X = [92, 172, 252]; const cell = (i, y, d, color, strong) => <Tile key={`${i}${y}`} x={X[i] - 32} y={y} w={64} h={42} rx={9} color={color} strong={strong} label={d} size={21} />;
  return <>
    <Stage h={266} label={`${K}8 artı 4${M} eşittir ${10 * K + 8 + 40 + M}; istenen 125`}>
      {c1 === 1 && <><circle cx={X[1]} cy={20} r="16" fill={soft('warn', 40)} stroke={tone('warn')} strokeWidth="2" /><T x={X[1]} y={20} size={16} bold color="warn" className="mid">1</T><T x={X[1] + 26} y={20} dy=".35em" size={13} bold anchor="start" color="warn">elde</T></>}
      {cell(1, 44, K, 'purple')}{cell(2, 44, 8, 'slate')}{cell(1, 92, 4, 'slate')}{cell(2, 92, M, 'blue')}<T x={36} y={114} dy=".35em" size={22} bold>+</T><Line from={[30, 144]} to={[294, 144]} width={2.6} />
      {got.map((v, i) => (i || v ? cell(i, 154, v, fine[i] ? 'ok' : 'bad', true) : null))}{want.map((v, i) => <T key={i} x={X[i]} y={232} size={20} bold color="slate">{v}</T>)}
      <T x={330} y={176} dy=".35em" size={14} bold anchor="start" color={all ? 'ok' : 'bad'}>çıkan</T><T x={330} y={226} dy=".35em" size={14} bold anchor="start" color="slate">istenen</T>
      <T x={330} y={64} dy=".35em" size={15} bold anchor="start" color="blue">8 + {M} = {one}</T><T x={330} y={110} dy=".35em" size={15} bold anchor="start" color="purple">{c1 ? '1 + ' : ''}{K} + 4 = {ten}</T>
    </Stage>
    <Tools><Stepper label="birler: $M$" value={M} min={0} max={9} onChange={(v) => set({ M: v })} color="blue" /><Stepper label="onlar: $K$" value={K} min={1} max={9} onChange={(v) => set({ K: v })} color="purple" /></Tools>
    <Live color={all ? 'ok' : 'warn'}>{!fine[2] ? `Birler: $8 + ${M} = ${one}$, sonu ${one % 10}. 5 ile bitmesi gerek.` : !all ? `Birler tamam: 15, 5 yaz 1 elde. Onlar: $1 + ${K} + 4 = ${ten}$, 12 olmalı.` : 'Birler $8 + 7 = 15$, onlar $1 + 7 + 4 = 12$. $78 + 47 = 125$.'}</Live>
  </>;
}

/** 1, 2, 3, … yan yana: n. rakam hangi sayının kaçıncı rakamı? */
function Rakamlar({ s, set }) {
  const { n } = s; const m = n - 9; const [q, r] = [Math.floor(m / 2), m % 2]; const num = n <= 9 ? n : 9 + q + r; const first = n > 9 && r === 1; const digit = n <= 9 ? n : first ? Math.floor(num / 10) : num % 10; const totals = [9, 29, 49, 69];
  return <>
    <Stage h={222} label={`${n}. rakam ${digit}, ${num} sayısının içinde`}>
      {range(1, 39).map((v) => { const row = v < 10 ? 0 : Math.floor(v / 10); const w = v < 10 ? 24 : 48; const x = v < 10 ? 14 + (v - 1) * 26 : 14 + (v % 10) * 49.5; const y = 6 + row * 54; const past = v < num; const on = v === num; return <g key={v}><Tile x={x} y={y} w={w} h={42} rx={7} color={on ? 'warn' : past ? 'green' : 'slate'} opacity={on || past ? 1 : 0.45} label={v} size={15} />{on && <rect x={v < 10 || first ? x : x + 24} y={y} width={24} height={42} rx={7} fill="none" stroke={tone('red')} strokeWidth="4" />}</g>; })}
      {totals.map((v, row) => <T key={v} x={552} y={27 + row * 54} dy=".35em" size={13} bold anchor="end" color="purple">{v}</T>)}<T x={276} y={27} dy=".35em" size={13} bold anchor="start" color="purple">satır sonu toplamı:</T>
    </Stage>
    <Range label="kaçıncı rakam" value={n} min={1} max={69} onChange={(v) => set({ n: v })} color="red" />
    <Live color="warn">{n <= 9 ? `İlk 9 rakam tek basamaklılardan: ${n}. rakam ${n}.` : `$${n} - 9 = ${m} = 2 \\cdot ${q}${r ? ' + 1' : ''}$: ${q ? `${q} tane iki basamaklı sayı bitti${r ? `, sonuncusu ${9 + q}` : `, sonuncusu ${num}`}` : 'iki basamaklılar başlıyor'}. ${r ? `Aranan, ${ek(num, 'in')} ilk rakamı: **${digit}**.` : `Kalan yok: aranan, ${ek(num, 'in')} son rakamı **${digit}**.`}`}</Live>
  </>;
}

/** Palindrom: baştaki koltuklar serbest, sondakiler aynadaki görüntüleri. */
function Palin({ s, set }) {
  const { a, b, c, len } = s; const five = len === 5; const list = five ? [a, b, c, b, a] : [a, b, b, a]; const free = five ? 3 : 2; const w = 78; const x = (i) => 280 - (len * w) / 2 + i * w; const at = five ? (a - 1) * 100 + b * 10 + c + 1 : (a - 1) * 10 + b + 1;
  return <>
    <Stage h={222} label={`Palindrom ${list.join('')}: ${free} serbest rakam`}>
      {range(0, Math.floor(len / 2) - 1).map((i) => <path key={i} d={`M${x(i) + w / 2},74Q280,${i ? 34 : 0} ${x(len - 1 - i) + w / 2},74`} fill="none" stroke={tone('purple')} strokeWidth="2.4" strokeDasharray="6 5" />)}
      <Line from={[280, 66]} to={[280, 156]} color="purple" width={2} dashed />
      {list.map((d, i) => <g key={i}><Tile x={x(i) + 4} y={82} w={w - 8} h={72} rx={12} color={i < free ? 'blue' : 'slate'} strong={i < free} dashed={i >= free} label={d} size={28} /><T x={x(i) + w / 2} y={180} size={16} bold color={i < free ? 'blue' : 'slate'}>{i < free ? (i ? 10 : 9) : '='}</T></g>)}
      <T x={280} y={214} size={16} bold color="green">seçenekler: {five ? '9 · 10 · 10 = 900 sayı' : '9 · 10 = 90 sayı'}</T>
    </Stage>
    <Tools><Stepper label="1. rakam" value={a} min={1} max={9} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="2. rakam" value={b} min={0} max={9} onChange={(v) => set({ b: v })} color="blue" />{five && <Stepper label="3. rakam" value={c} min={0} max={9} onChange={(v) => set({ c: v })} color="blue" />}</Tools>
    <Pills label="basamak" value={len} onChange={(v) => set({ len: v })} options={[4, 5]} />
    <Live color="green">{`${list.join('')}: küçükten büyüğe **${at}.** sayı. ${a}’${{ 1: 'le', 2: 'yle', 3: 'le', 4: 'le', 5: 'le', 6: 'yla', 7: 'yle', 8: 'le', 9: 'la' }[a]} başlayan ${five ? 100 : 10} sayı var.`}</Live>
  </>;
}

const ADAY = [824, 653, 248, 562, 730, 416, 912, 384, 135, 971, 549, 367];
const IPUCU = [['cift', 'çift', (n) => n % 2 === 0], ['on4', 'rakamlar toplamı 14', (n) => String(n).split('').reduce((p, d) => p + Number(d), 0) === 14], ['bas', 'ilk rakam sondan büyük', (n) => Math.floor(n / 100) > n % 10]];
/** On iki aday, üç ipucu: az sayı geçiren elekle başlamak işi kısaltır. */
function Elek({ s, set }) {
  const open = IPUCU.filter(([k]) => s[k]); const ok = (n) => open.every(([, , f]) => f(n)); const left = ADAY.filter(ok);
  return <>
    <Stage h={214} label={`${open.length} ipucu açık, kalan ${left.length} aday`}>
      {ADAY.map((n, i) => { const on = ok(n); return <g key={n}><Tile x={18 + (i % 4) * 133} y={6 + Math.floor(i / 4) * 56} w={122} h={46} rx={11} color={on ? 'green' : 'slate'} strong={on && left.length === 1} opacity={on ? 1 : 0.35} label={n} size={19} />{!on && <Line from={[36 + (i % 4) * 133, 29 + Math.floor(i / 4) * 56]} to={[122 + (i % 4) * 133, 29 + Math.floor(i / 4) * 56]} color="bad" width={3} />}</g>; })}
      <T x={280} y={202} size={16} bold color="green">{left.length} aday kaldı</T>
    </Stage>
    <Tools>{IPUCU.map(([k, name]) => <Switch key={k} label={name} checked={!!s[k]} onChange={(v) => set({ [k]: v })} />)}</Tools>
    <Live color="green">{open.length ? `Açık ipuçları: ${open.map(([, name]) => `“${name}”`).join(', ')}. ${left.length === 1 ? `Tek sayı kaldı: **${left[0]}**.` : `Kalan: ${left.join(', ')}.`}` : 'On iki aday var. Hangi ipucu en çok sayıyı eler?'}</Live>
  </>;
}

/** Sembol kuralı a·b + a: her sonuç yeniden rakamlarına ayrılır. */
function Sembol({ s, set }) {
  const { n, k } = s; const f = (v) => (v < 10 ? null : Math.floor(v / 10) * (v % 10) + Math.floor(v / 10)); const chain = [n, f(n), f(f(n) ?? 0)]; const shown = chain.slice(0, k + 1).filter((v) => v !== null); const X = [84, 280, 476];
  const parts = (v) => [Math.floor(v / 10), v % 10];
  return <>
    <Stage h={206} label={`Zincir: ${shown.join(', ')}`}>
      {shown.map((v, i) => { const two = v >= 10; const [a, b] = parts(v); return <g key={i}><path d={`M${X[i] - 58},74l29,-50h58l29,50l-29,50h-58z`} fill={soft('purple', 10)} stroke={tone('purple')} strokeWidth="2.6" />{two ? <><T x={X[i] - 15} y={76} size={28} bold color="blue" className="mid">{a}</T><T x={X[i] + 15} y={76} size={28} bold color="red" className="mid">{b}</T></> : <T x={X[i]} y={76} size={28} bold color="green" className="mid">{v}</T>}
        {i < 2 && i < shown.length - 1 && <Arrow from={[X[i] + 66, 74]} to={[X[i + 1] - 66, 74]} color="navy" width={3} />}
        <T x={X[i]} y={156} size={15} bold color={two ? 'ink' : 'green'}>{two ? `${a} · ${b} + ${a} = ${f(v)}` : 'tek rakam'}</T>{two && <T x={X[i]} y={188} size={13}><tspan fill={tone('blue')}>a = {a}</tspan>, <tspan fill={tone('red')}>b = {b}</tspan></T>}</g>; })}
    </Stage>
    <Range label="içteki sayı" value={n} min={10} max={99} onChange={(v) => set({ n: v })} color="purple" />
    <Pills label="uygulama" value={k} onChange={(v) => set({ k: v })} options={[[0, 'yalnız sayı'], [1, 'bir kez'], [2, 'iki kez']]} />
    <Live color="purple">{k === 0 || shown.length < 2 ? `Kural: sembolün içindeki $ab$ için $a \\cdot b + a$. Burada $a = ${parts(n)[0]}$, $b = ${parts(n)[1]}$.` : shown.length === 2 ? `Sonuç ${shown[1]}. ${shown[1] < 10 ? 'Tek rakam kaldı, zincir bitti.' : `Bir daha uygulanacaksa artık $a = ${parts(shown[1])[0]}$, $b = ${parts(shown[1])[1]}$.`}` : `${shown[0]}, ${shown[1]}, ${shown[2]}: her sonuç yeniden rakamlarına ayrıldı.`}</Live>
  </>;
}

export default {
  bloklar: Bloklar, takas: Takas, kaydir: Kaydir, kur: Kur,
  dolas: Dolas, aynala: Aynala, kafes: Kafes, kayma: Kayma, dagit: Dagit, dene: Dene, degis: Degis, dokuz: Dokuz, elde: Elde, rakamlar: Rakamlar, palin: Palin, elek: Elek, sembol: Sembol,
};
