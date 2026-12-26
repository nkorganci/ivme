import { Arrow, Line, Live, Pills, Stage, Stepper, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { poly, range } from '../make.js';
import { level, row } from '../topics/binom.js';
import { C, choose } from '../topics/kombinasyon.js';

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** Düz metin üs: up('x', 3) → x³; üs 0 ise boş. */
const up = (v, e) => (e === 0 ? '' : e === 1 ? v : `${v}${[...String(e)].map((d) => SUP[d]).join('')}`);
const term = (c, tail) => (tail && Math.abs(c) === 1 ? `${c < 0 ? '−' : ''}${tail}` : `${say(c)}${tail}`);
/** a + b − c yazımı. */
const plus = (list) => list.map((v, i) => (i ? `${v.startsWith('−') ? '− ' : '+ '}${v.replace('−', '')}` : v)).join(' ');

/** Her parantezden bir harf seçilir; aynı terimi veren kelimeler aynı sütunda. */
function Parantez({ s, set }) {
  const { n, sec } = s; const r = sec.length; const W = 560 / n; const cw = 544 / (n + 1); const mine = [...sec].sort().join();
  return <>
    <Stage h={348} label={`${n} parantezden seçilen harfler: ${range(0, n - 1).map((i) => (sec.includes(i) ? 'b' : 'a')).join('')}`}>
      {range(0, n - 1).map((i) => { const cx = W * (i + 0.5); return <g key={i}>
        <T x={cx - 58} y={34} dy=".35em" size={24}>(</T><T x={cx + 58} y={34} dy=".35em" size={24}>)</T><T x={cx} y={34} dy=".35em" size={16}>+</T>
        {['a', 'b'].map((ch, j) => { const on = sec.includes(i) === (j === 1); return <g key={ch} className="mx-tap" role="button" aria-label={`${i + 1}. parantezden ${ch}`} onClick={() => set({ sec: j ? [...new Set([...sec, i])].sort() : sec.filter((q) => q !== i) })}><Tile x={cx + (j ? 10 : -50)} y={14} w={40} h={40} color={j ? 'red' : 'blue'} strong={on} label={ch} size={18} rx={9} opacity={on ? 1 : 0.5} /></g>; })}</g>; })}
      {range(0, n).map((k) => { const x = 8 + k * cw; const list = choose(n, k); const lit = k === r; return <g key={k}><rect x={x + 3} y="72" width={cw - 6} height="218" rx="11" fill={soft(lit ? 'green' : 'slate', lit ? 16 : 6)} stroke={tone(lit ? 'green' : 'line')} strokeWidth={lit ? 3 : 1.5} /><T x={x + cw / 2} y={99} size={16} bold color={lit ? 'green' : 'slate'}>{`${up('a', n - k)}${up('b', k)}`}</T>
        {list.map((set1, j) => { const me = set1.join() === mine; const y = 126 + j * 28; return <g key={set1.join()}>{me && <rect x={x + cw / 2 - 36} y={y - 13} width="72" height="26" rx="8" fill={tone('green')} />}<text x={x + cw / 2} y={y} dy=".35em" textAnchor="middle" className="mx-t bold" style={{ fontSize: 'calc(14px * var(--u))' }}>{range(0, n - 1).map((i) => { const b = set1.includes(i); return <tspan key={i} fill={tone(me ? 'surface' : b ? 'red' : 'blue')}>{b ? 'b' : 'a'}</tspan>; })}</text></g>; })}</g>; })}
      <Tile x={8} y={298} w={544} h={46} color="navy" strong label={range(0, n).map((k) => `${C(n, k) > 1 ? C(n, k) : ''}${up('a', n - k)}${up('b', k)}`).join(' + ')} size={16} rx={12} />
    </Stage>
    <Tools><Stepper label="parantez $n$" value={n} min={2} max={4} onChange={(v) => set({ n: v, sec: sec.filter((i) => i < v) })} color="navy" /></Tools>
    <Live color="green">{`${r ? `b, ${n} parantezin ${r} tanesinden alındı` : 'Bütün parantezlerden a alındı'}: bu terim $C(${n}, ${r}) = ${C(n, r)}$ kez çıkıyor.`}</Live>
  </>;
}

/** Sayıya dokununca iki üst komşusu yanar. */
function Pascal({ s, set }) {
  const { n, r } = s; const X = (i, j) => 280 + (j - i / 2) * 66; const Y = (i) => 26 + i * 43; const inside = r > 0 && r < n; const a = [n - 1, r - 1]; const b = [n - 1, r];
  return <>
    <Stage h={352} label={`Pascal üçgeni, ${n}. satır: ${range(0, n).map((j) => C(n, j)).join(', ')}; seçili sayı ${C(n, r)}`}>
      <rect x={X(n, 0) - 28} y={Y(n) - 21} width={X(n, n) - X(n, 0) + 56} height="42" rx="21" fill={soft('green', 14)} stroke={tone('green')} strokeWidth="1.6" />
      {inside && [[a, 'red'], [b, 'blue']].map(([[i, j], color]) => <Arrow key={color} from={[X(i, j) + (j < r ? 9 : -9), Y(i) + 17]} to={[X(n, r) + (j < r ? -11 : 11), Y(n) - 19]} color={color} width={4} head={8} />)}
      {range(0, 7).flatMap((i) => range(0, i).map((j) => { const me = i === n && j === r; const pa = inside && i === n - 1 && j === r - 1; const pb = inside && i === n - 1 && j === r; const color = me ? 'green' : pa ? 'red' : pb ? 'blue' : 'slate'; return <g key={`${i}-${j}`} className="mx-tap" role="button" aria-label={`${i}. satır, ${j + 1}. sayı: ${C(i, j)}`} onClick={() => set({ n: i, r: j })}><circle cx={X(i, j)} cy={Y(i)} r="19" fill={me || pa || pb ? tone(color) : soft('slate', 12)} stroke={tone(color)} strokeWidth="1.6" /><T x={X(i, j)} y={Y(i)} dy=".35em" size={14} bold color={me || pa || pb ? 'surface' : 'ink'}>{C(i, j)}</T></g>; }))}
    </Stage>
    <Live color="green">{inside ? `$C(${n}, ${r}) = C(${n - 1}, ${r - 1}) + C(${n - 1}, ${r}) = ${C(n - 1, r - 1)} + ${C(n - 1, r)} = ${C(n, r)}$. Kırmızı komşu $b$ ile, mavi komşu $a$ ile iner.` : `${n}. satırın kenarı: ${r ? 'hepsinden b' : 'hepsinden a'} almanın tek yolu var.`}</Live>
  </>;
}

/** Mavi kutu x, kırmızı kutu sayı verir; altta bütün terimlerin katsayı çubukları. */
function Genel({ s, set }) {
  const { n, k, r } = s; const w = Math.min(84, 540 / n); const x0 = 280 - (n * w) / 2; const coefs = range(0, n).map((i) => C(n, i) * k ** i); const top = Math.max(...coefs.map(Math.abs)); const neg = k < 0; const base = neg ? 232 : 306; const span = neg ? 66 : 126; const bw = 544 / (n + 1);
  const cards = [[8, 134, 'navy', `C(${n}, ${r})`, C(n, r)], [156, 134, 'red', `${k < 0 ? `(${say(k)})` : k}${r === 1 ? '' : SUP[r]}`, say(k ** r)], [304, 90, 'blue', 'kalan', up('x', n - r) || '1'], [414, 138, 'green', 'terim', term(coefs[r], up('x', n - r))]];
  return <>
    <Stage h={364} label={`Baştan ${r + 1}. terim: ${term(coefs[r], up('x', n - r))}`}>
      {range(0, n - 1).map((i) => { const num = i >= n - r; return <Tile key={i} x={x0 + i * w + 3} y={6} w={w - 6} h={42} color={num ? 'red' : 'blue'} strong label={num ? say(k) : 'x'} size={17} rx={10} />; })}
      {cards.map(([x, cw, color, name, v]) => <g key={name}><rect x={x} y="58" width={cw} height="64" rx="12" fill={color === 'green' ? tone('green') : soft(color, 16)} stroke={tone(color)} strokeWidth="2" /><T x={x + cw / 2} y={80} size={12} color={color === 'green' ? 'surface' : color}>{name}</T><T x={x + cw / 2} y={110} size={17} bold color={color === 'green' ? 'surface' : color}>{v}</T></g>)}
      {[[149, '·'], [297, '·'], [404, '=']].map(([x, c]) => <T key={x} x={x} y={90} dy=".35em" size={18} bold>{c}</T>)}
      <Line from={[8, base]} to={[552, base]} color="slate" width={1.6} />
      {coefs.map((c, i) => { const h = Math.max(3, (Math.abs(c) / top) * span); const x = 8 + i * bw; const color = i === r ? 'green' : c < 0 ? 'red' : 'blue'; return <g key={i} className="mx-tap" onClick={() => set({ r: i })}><rect x={x} y="128" width={bw} height="236" fill="transparent" /><rect x={x + bw * 0.2} y={c < 0 ? base : base - h} width={bw * 0.6} height={h} rx="5" fill={i === r ? tone('green') : soft(color, 40)} stroke={tone(color)} strokeWidth="1.5" /><T x={x + bw / 2} y={c < 0 ? base + h + 20 : base - h - 7} size={12} bold color={color}>{say(c)}</T><T x={x + bw / 2} y={356} size={13} bold={i === r} color={i === r ? 'green' : 'slate'}>{up('x', n - i) || 'sabit'}</T></g>; })}
    </Stage>
    <Tools><Stepper label="kuvvet $n$" value={n} min={2} max={6} onChange={(v) => set({ n: v, r: Math.min(r, v) })} color="navy" /><Stepper label="sayı" value={k} min={-3} max={3} onChange={(v) => set({ k: v || (k > 0 ? -1 : 1) })} color="red" /><Stepper label="sayı veren $r$" value={r} min={0} max={n} onChange={(v) => set({ r: v })} color="green" /></Tools>
    <Live color="green">{`$(${poly([k, 1])})^{${n}}$: baştan ${r + 1}. terim $C(${n}, ${r}) \\cdot x^{${n - r}} \\cdot ${k < 0 ? `(${k})` : k}^{${r}}$, katsayısı ${say(coefs[r])}.`}</Live>
  </>;
}

/** Üstte açılım, altta x yerine sayı yazılınca kalan değerler. */
function Yerine({ s, set }) {
  const { p, q, n, x } = s; const c = row(p, q, n); const list = range(0, n).map((i) => n - i); const w = 544 / (n + 1); const vals = list.map((e) => c[e] * x ** e); const inner = p * x + q; const total = inner ** n;
  return <>
    <Stage h={284} label={`x = ${say(x)}: ${plus(vals.map((v) => say(v)))} = ${say(total)}`}>
      {list.map((e, i) => { const cx = 8 + i * w; const dead = x === 0 && e > 0; return <g key={e}><Tile x={cx + 3} y={6} w={w - 6} h={50} color="blue" label={term(c[e], up('x', e))} size={15} rx={10} /><Arrow from={[cx + w / 2, 60]} to={[cx + w / 2, 84]} color={dead ? 'line' : 'slate'} width={2.4} head={7} /><Tile x={cx + 3} y={90} w={w - 6} h={50} color={dead ? 'slate' : vals[i] < 0 ? 'red' : 'green'} label={say(vals[i])} size={16} rx={10} opacity={dead ? 0.45 : 1} dashed={dead} /></g>; })}
      <Tile x={8} y={156} w={544} h={48} color="navy" label={`${plus(vals.map((v) => say(v)))} = ${say(total)}`} size={16} rx={12} />
      <Tile x={8} y={216} w={544} h={58} color="green" strong label={`açmadan: (${p} · ${x < 0 ? `(${say(x)})` : x} ${q < 0 ? '−' : '+'} ${Math.abs(q)})${SUP[n]} = ${say(total)}`} size={18} rx={12} />
    </Stage>
    <Pills label="x yerine" value={x} onChange={(v) => set({ x: v })} options={[[1, '1'], [0, '0'], [-1, '−1']]} />
    <Tools><Stepper label="$x$’in katsayısı" value={p} min={1} max={3} onChange={(v) => set({ p: v })} color="blue" /><Stepper label="sayı" value={q} min={-3} max={3} onChange={(v) => set({ q: v || (q > 0 ? -1 : 1) })} color="red" /><Stepper label="kuvvet" value={n} min={2} max={4} onChange={(v) => set({ n: v })} color="navy" /></Tools>
    <Live color="green">{x === 1 ? `$x = 1$: her kuvvet 1, geriye katsayılar kaldı. Toplam ${say(total)}.` : x === 0 ? `$x = 0$: $x$’li terimler silindi, sabit terim ${say(total)}.` : `$x = -1$: tek kuvvetli terimlerin işareti döndü. Toplam ${say(total)}.`}</Live>
  </>;
}

/** Üs doğrusu: her 1/x^q seçimi p + q birim aşağı atlar. */
function Basamak({ s, set }) {
  const { p, q, n, r } = s; const e = level(s); const [lo, hi] = [-q * n, p * n]; const map = (v) => 530 - ((hi - v) * 500) / (hi - lo); const stops = range(0, n).map((i) => level({ p, q, n, r: i })); const w = Math.min(70, 544 / n); const x0 = 280 - (n * w) / 2; const tail = up('x', e); const far = Math.max(1, Math.ceil(44 / (((p + q) * 500) / (hi - lo))));
  return <>
    <Stage h={282} label={`${r} kez 1 bölü x üssü ${q} alındı; x’in üssü ${say(e)}`}>
      {range(0, n - 1).map((i) => { const low = i >= n - r; return <Tile key={i} x={x0 + i * w + 2.5} y={6} w={w - 5} h={42} color={low ? 'red' : 'blue'} strong={low} label={low ? `1/${up('x', q)}` : up('x', p)} size={15} rx={9} />; })}
      <Line from={[20, 166]} to={[545, 166]} color="slate" width={2} />
      {0 >= lo && <Line from={[map(0), 84]} to={[map(0), 200]} color="green" width={3} dashed />}
      {stops.slice(1, r + 1).map((v, i) => { const [a, b] = [map(stops[i]), map(v)]; return <g key={v}><path d={`M${a},162Q${(a + b) / 2},${104} ${b},162`} fill="none" stroke={tone('red')} strokeWidth="3" /><T x={(a + b) / 2} y={118} size={12} bold color="red" halo>{`−${p + q}`}</T></g>; })}
      {stops.map((v, i) => <g key={v} className="mx-tap" onClick={() => set({ r: i })}><rect x={map(v) - 20} y="140" width="40" height="70" fill="transparent" /><circle cx={map(v)} cy="166" r={i === r ? 12 : 6} fill={tone(i === r ? 'green' : 'slate')} stroke="var(--surface)" strokeWidth="2" />{(i % far === 0 || i === r || v === 0) && <T x={map(v)} y={200} size={14} bold={i === r || v === 0} color={i === r ? 'green' : v === 0 ? 'green' : 'slate'}>{say(v)}</T>}</g>)}
      <Tile x={8} y={222} w={544} h={54} color={e === 0 ? 'green' : 'navy'} strong label={e === 0 ? `üs 0: bağımsız terim ${C(n, r)}` : `üs ${say(e)}: ${term(C(n, r), tail)}`} size={18} rx={12} />
    </Stage>
    <Tools><Stepper label="değişim $r$" value={r} min={0} max={n} onChange={(v) => set({ r: v })} color="red" /><Stepper label="kuvvet $n$" value={n} min={4} max={8} onChange={(v) => set({ n: v, r: Math.min(r, v) })} color="navy" /></Tools>
    <Tools><Stepper label="$x$’in üssü" value={p} min={1} max={3} onChange={(v) => set({ p: v, r: 0 })} color="blue" /><Stepper label="paydadaki üs" value={q} min={1} max={2} onChange={(v) => set({ q: v, r: 0 })} color="red" /></Tools>
    <Live color={e === 0 ? 'green' : 'navy'}>{`Üs: $${p} \\cdot ${n - r} - ${q} \\cdot ${r} = ${e}$. ${e === 0 ? `$x$ kalmadı: $C(${n}, ${r}) = ${C(n, r)}$.` : `Her değişim üssü ${p + q} düşürüyor.`}`}</Live>
  </>;
}

export default { parantez: Parantez, pascal: Pascal, genel: Genel, yerine: Yerine, basamak: Basamak };
