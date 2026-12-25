import { Axis, Hop, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, scaleOf, soft, tone } from '../kit.jsx';
import { ek, range, say } from '../make.js';

const UP = { '-': '⁻', '+': '⁺', x: 'ˣ', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** Üst simge: sup(-3) → ⁻³ */
const sup = (v) => [...String(v)].map((c) => UP[c]).join('');
const frac = (b, n) => (n < 0 ? `1/${b ** -n}` : String(b ** n));

/** Kuvvetler merdiveni: sağa × taban, sola ÷ taban; altta sonucun resmi. */
function Merdiven({ s, set }) {
  const { b, n } = s; const steps = range(-3, b === 2 ? 4 : 3); const w = 540 / steps.length; const count = b ** Math.abs(n); const cols = n < 0 ? (b === 2 ? (count > 4 ? 4 : 2) : count > 9 ? 9 : 3) : b === 2 ? 8 : 9; const rows = Math.ceil(count / cols); const side = 132;
  return <>
    <Stage h={330} label={`${b} üssü ${n} = ${frac(b, n)}`}>
      <T x={20} y={26} size={15} bold anchor="start" color="red">← ÷{b}</T><T x={540} y={26} size={15} bold anchor="end" color="green">×{b} →</T>
      {steps.map((k, i) => <g key={k} className="mx-tap" onClick={() => set({ n: k })}>
        <Tile x={10 + i * w + 3} y={44} w={w - 6} h={46} color={k < 0 ? 'red' : k ? 'green' : 'navy'} strong={k === n} label={`${b}${sup(k)}`} size={16} />
        <T x={10 + i * w + w / 2} y={118} size={13} bold={k === n}>{frac(b, k)}</T>
      </g>)}
      {n >= 0 ? <>
        {range(0, count - 1).map((i) => <rect key={i} x={280 - (Math.min(count, cols) * 38) / 2 + (i % cols) * 38} y={160 + Math.floor(i / cols) * 38} width="32" height="32" rx="4" fill={soft('green', 55)} stroke={tone('green')} strokeWidth="1.8" />)}
        <T x={280} y={312} size={14} bold color="green">{count} tane 1</T>
      </> : <>
        <rect x={280 - side / 2} y={150} width={side} height={side} fill="var(--surface)" stroke={tone('ink')} strokeWidth="2.4" />
        <rect x={280 - side / 2} y={150} width={side / cols} height={side / rows} fill={tone('red')} />
        {range(1, cols - 1).map((i) => <Line key={`c${i}`} from={[280 - side / 2 + (i * side) / cols, 150]} to={[280 - side / 2 + (i * side) / cols, 150 + side]} color="slate" width={1.4} />)}
        {range(1, rows - 1).map((i) => <Line key={`r${i}`} from={[280 - side / 2, 150 + (i * side) / rows]} to={[280 + side / 2, 150 + (i * side) / rows]} color="slate" width={1.4} />)}
        <T x={280} y={316} size={14} bold color="red">1 bütünün 1/{count} parçası</T>
      </>}
    </Stage>
    <Range label="Üs" color={n < 0 ? 'red' : 'green'} value={n} min={-3} max={b === 2 ? 4 : 3} onChange={(v) => set({ n: v })} />
    <Pills label="Taban" value={b} onChange={(v) => set({ b: v, n: Math.min(n, v === 2 ? 4 : 3) })} options={[2, 3]} />
    <Live color={n < 0 ? 'red' : 'green'}>{n === 0 ? `$${b}^{0} = 1$. 1’i hiç çarpmadık, hiç bölmedik.` : n > 0 ? `$${b}^{${n}} = ${range(1, n).map(() => b).join(' \\cdot ')} = ${count}$. 1’i ${n} kez ${b} ile çarptık.` : `$${b}^{${n}} = \\dfrac{1}{${b}^{${-n}}} = \\dfrac{1}{${count}}$. 1’i ${-n} kez ${ek(b, 'e')} böldük.`}</Live>
  </>;
}

/** (−2)ⁿ her çarpışta karşıya geçer; −2ⁿ yalnız sonda bir kez geçer. */
function Isaret({ s, set }) {
  const { n, par } = s; const map = scaleOf(-18, 18, 34, 526); const y = 214; const path = par ? range(0, n).map((k) => (-2) ** k) : [...range(0, n).map((k) => 2 ** k), -(2 ** n)]; const v = path.at(-1);
  const text = par ? range(1, n).map(() => '(−2)').join(' · ') : `−(${range(1, n).map(() => 2).join(' · ')})`;
  return <>
    <Stage h={290} label={`${par ? 'eksi iki, parantezli' : 'eksi, iki'} üssü ${n} = ${v}`}>
      <T x={280} y={34} size={18} bold color={v > 0 ? 'green' : 'red'}>{text} = {say(v)}</T>
      <Axis map={map} min={-16} max={16} step={4} y={y} />
      {path.slice(1).map((to, i) => { const from = path[i]; const flip = !par && i === n; return <Hop key={`${par}${i}`} from={map(from)} to={map(to)} y={y - 8} up={18 + Math.abs(to - from) * 2.1} color={flip ? 'red' : to > 0 ? 'green' : 'red'} width={i === path.length - 2 ? 3.4 : 1.8} />; })}
      {path.map((p, i) => <circle key={`${i}${p}`} cx={map(p)} cy={y} r={i === path.length - 1 ? 11 : 6} fill={tone(p > 0 ? 'green' : 'red')} />)}
      <T x={map(v)} y={y + 62} size={17} bold color={v > 0 ? 'green' : 'red'}>{say(v)}</T>
    </Stage>
    <Tools><Stepper label="Üs" value={n} min={1} max={4} onChange={(k) => set({ n: k })} /></Tools>
    <Pills label="Yazım" value={par} onChange={(p) => set({ par: p })} options={[[true, '$(-2)^n$'], [false, '$-2^n$']]} />
    <Live color={v > 0 ? 'green' : 'red'}>{par ? `Üs parantezin üstünde: eksi ${n} kez çarpıldı. ${n} ${n % 2 ? 'tek' : 'çift'}, sonuç ${v > 0 ? 'artı' : 'eksi'}.` : `Üs yalnız 2’nin üstünde: $2^{${n}} = ${2 ** n}$. Eksi sonda bir kez geldi: $${v}$.`}</Live>
  </>;
}

/** Üs = çarpan karosu sayısı. */
function Vagon({ s, set }) {
  const { m, n, op } = s; const w = 42; const cut = op === 'bol' ? Math.min(m, n) : 0;
  const row = (count, x, y, color, off = 0) => range(0, count - 1).map((i) => <Tile key={`${color}${y}${i}`} x={x + i * w} y={y} w={w - 5} h={w - 5} color={color} label="a" size={16} opacity={i < off ? 0.25 : 1} dashed={i < off} />);
  const wide = (count) => 280 - (count * w) / 2; const left = op === 'bol' ? wide(Math.max(m, n)) : 0;
  const text = op === 'carp' ? `a${sup(m)} · a${sup(n)} = a${sup(m + n)}` : op === 'us' ? `(a${sup(m)})${sup(n)} = a${sup(m * n)}` : `a${sup(m)} ÷ a${sup(n)} = a${sup(m - n)}`;
  return <>
    <Stage h={290} label={text}>
      <T x={280} y={38} size={20} bold>{text}</T>
      {op === 'carp' && <>{row(m, wide(m + n), 130, 'blue')}{row(n, wide(m + n) + m * w, 130, 'red')}<Line from={[wide(m + n), 188]} to={[wide(m + n) + m * w - 5, 188]} color="blue" width={4} /><Line from={[wide(m + n) + m * w, 188]} to={[wide(m + n) + (m + n) * w - 5, 188]} color="red" width={4} /></>}
      {op === 'bol' && <>{row(m, left, 88, 'blue', cut)}<Line from={[left - 12, 144]} to={[left + Math.max(m, n) * w + 7, 144]} width={3} />{row(n, left, 162, 'red', cut)}</>}
      {op === 'us' && range(0, n - 1).map((r) => <g key={r}>{row(m, wide(m), 74 + r * (w + 6), 'purple')}</g>)}
    </Stage>
    <Pills label="İşlem" value={op} onChange={(v) => set({ op: v })} options={[['carp', 'Çarp'], ['bol', 'Böl'], ['us', 'Kuvvetin kuvveti']]} />
    <Tools><Stepper label="$m$" color="blue" value={m} min={1} max={6} onChange={(v) => set({ m: v })} /><Stepper label="$n$" color="red" value={n} min={1} max={4} onChange={(v) => set({ n: v })} /></Tools>
    <Live>{op === 'carp' ? `${m} karo ile ${n} karo yan yana: $${m} + ${n} = ${m + n}$.` : op === 'us' ? `${m} karoluk sıradan ${n} tane: $${m} \\cdot ${n} = ${m * n}$.` : m === n ? 'Hepsi birbirini götürdü: $a^0 = 1$.' : `${cut} çift birbirini götürdü. ${m > n ? 'Üstte' : 'Altta'} ${Math.abs(m - n)} karo kaldı: $a^{${m - n}}$.`}</Live>
  </>;
}

/** Üç terim, hepsi en küçük kuvvet kutusuyla sayılır. */
function Kutular({ s, set }) {
  const { b, p, q, r } = s; const list = [[p, 'blue'], [q, 'red'], [r, 'green']]; const total = b ** p + b ** q + b ** r; const max = b === 2 ? 3 : 2; const w = 46; let up = 0; let t = total; while (t % b === 0) { t /= b; up += 1; }
  return <>
    <Stage h={262} label={`Toplam ${total} kutu`}>
      {list.map(([k, color], i) => <g key={color}>
        <T x={104} y={64 + i * 62} size={17} anchor="end" bold color={color}>{b}{sup(k ? `x+${k}` : 'x')}</T>
        {range(0, b ** k - 1).map((j) => <Tile key={j} x={122 + j * w} y={36 + i * 62} w={w - 6} h={42} color={color} label={`${b}ˣ`} size={13} />)}
      </g>)}
      <Line from={[30, 212]} to={[534, 212]} width={1.8} />
      <T x={280} y={246} size={18} bold color={t === 1 ? 'green' : 'navy'}>{total} · {b}ˣ{t === 1 ? ` = ${b}${sup(`x+${up}`)}` : ''}</T>
    </Stage>
    <Tools><Stepper label="1. terim: x +" color="blue" value={p} min={0} max={max} onChange={(v) => set({ p: v })} /><Stepper label="2. terim: x +" color="red" value={q} min={0} max={max} onChange={(v) => set({ q: v })} /><Stepper label="3. terim: x +" color="green" value={r} min={0} max={max} onChange={(v) => set({ r: v })} /></Tools>
    <Pills label="Taban" value={b} onChange={(v) => set({ b: v, p: Math.min(p, v === 2 ? 3 : 2), q: Math.min(q, v === 2 ? 3 : 2), r: Math.min(r, v === 2 ? 3 : 2) })} options={[2, 3]} />
    <Live color={t === 1 ? 'green' : 'navy'}>{`$${b}^x \\cdot (${b ** p} + ${b ** q} + ${b ** r}) = ${total} \\cdot ${b}^x$${t === 1 ? `. ${total}, ${ek(b, 'in')} kuvveti: tek kuvvete toplandı.` : '.'}`}</Live>
  </>;
}

/** 64 karelik göl; her gün kaplı alan iki katına çıkar. */
function Gol({ s, set }) {
  const { g } = s; const now = 2 ** g; const before = g ? now / 2 : 0; const c = 27; const part = 64 / now;
  return <>
    <Stage h={270} label={`${g}. gün ${now} kare kaplı`}>
      {range(0, 63).map((i) => { const x = 24 + (i % 8) * c; const y = 30 + Math.floor(i / 8) * c; return <rect key={i} x={x} y={y} width={c - 2} height={c - 2} rx="5" fill={i < before ? soft('green', 45) : i < now ? tone('green') : soft('cyan', 16)} stroke={tone(i < now ? 'green' : 'cyan')} strokeWidth="1.2" />; })}
      {range(0, 6).map((d) => { const h = 2 ** d * 3; return <g key={d} className="mx-tap" onClick={() => set({ g: d })}><rect x={286 + d * 37} y={226 - h} width="27" height={h} rx="3" fill={d === g ? tone('green') : soft('green', 34)} stroke={tone('green')} strokeWidth="1.4" /><T x={299.5 + d * 37} y={252} size={13} bold={d === g}>{d}</T></g>; })}
      <Line from={[280, 226]} to={[544, 226]} width={1.8} />
    </Stage>
    <Range label="Gün" color="green" value={g} min={0} max={6} onChange={(v) => set({ g: v })} />
    <Live color="green">{`${g}. gün: $2^{${g}} = ${now}$ kare, gölün ${now === 64 ? 'tamamı' : `$\\dfrac{1}{${part}}$’${ek(part, 'si').split('’')[1]}`}.${g ? ` Koyu ${before} kare bugün eklendi.` : ''}`}</Live>
  </>;
}

export default { merdiven: Merdiven, isaret: Isaret, vagon: Vagon, kutular: Kutular, gol: Gol };
