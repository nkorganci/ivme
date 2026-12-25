import { Act, Arrow, Live, Move, Pills, Span, Stage, Stepper, T, Tools, tone, soft } from '../kit.jsx';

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

export default { bloklar: Bloklar, takas: Takas, kaydir: Kaydir, kur: Kur };
