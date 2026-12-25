import { Act, Arrow, Line, Live, Pills, Range, Span, Stage, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { ek, rat, range, say, tex } from '../make.js';

const U = 7.5; const X0 = 72;
/** Bilinmeyen x bir kutu; cümle kutuları çoğaltır, ekler, çıkarır. */
function Serit({ s, set }) {
  const { kind, x } = s; const w = x * U; const two = kind === 'c'; const y1 = 52; const y2 = 122; const H = 46;
  const total = kind === 'uc' ? 3 * x : kind === 'a' ? 3 * x + 7 : kind === 'b' ? 3 * (x + 7) : 4 * x - 4;
  const box = (key, at, y, n, color, label, dashed) => <Tile key={key} x={at} y={y} w={n * U} h={H} color={color} label={label} size={16} dashed={dashed} />;
  const end = X0 + (two ? 3 * x - 4 : total) * U;
  return <>
    <Stage h={226} label={`Toplam ${total}`}>
      <T x={280} y={32} size={18} bold>{kind === 'uc' ? `3 · ${x} = ${total}` : kind === 'a' ? `3 · ${x} + 7 = ${total}` : kind === 'b' ? `3 · (${x} + 7) = ${total}` : `${x} + (3 · ${x} − 4) = ${total}`}</T>
      <T x={64} y={y1 + H / 2} dy=".35em" size={15} bold anchor="end" color="blue">{two ? 'Ece' : 'sayı'}</T>{box('x', X0, y1, x, 'blue', 'x')}
      {two && <T x={64} y={y2 + H / 2} dy=".35em" size={15} bold anchor="end" color="blue">Ali</T>}
      {kind === 'b' ? range(0, 2).map((i) => { const at = X0 + i * (w + 7 * U); return <g key={i}>{box('x', at, y2, x, 'blue', 'x')}{box('7', at + w, y2, 7, 'warn', '7')}<rect x={at + 1} y={y2 - 5} width={w + 7 * U - 2} height={H + 10} rx="9" fill="none" stroke={tone('navy')} strokeWidth="2.4" /></g>; })
        : <>{range(0, 2).map((i) => (two && i === 2 ? <g key={i}>{box('x', X0 + 2 * w, y2, x - 4, 'blue', x > 6 ? 'x' : '')}{box('4', X0 + 3 * w - 4 * U, y2, 4, 'red', '4', true)}</g> : box(i, X0 + i * w, y2, x, 'blue', 'x')))}{kind === 'a' && box('7', X0 + 3 * w, y2, 7, 'warn', '7')}</>}
      <Span from={X0} to={Math.max(X0 + 4, end)} y={y2 + H + 9} below label={two ? `Ali ${3 * x - 4}` : String(total)} size={16} color="navy" />
    </Stage>
    <Pills value={kind} onChange={(v) => set({ kind: v, x: v === 'c' ? Math.max(5, x) : x })} options={[['a', '3 katının 7 fazlası'], ['b', '7 fazlasının 3 katı'], ['c', 'Ece ile Ali']]} />
    <Range label={two ? 'Ece’nin parası $x$' : 'Sayı $x$'} color="blue" value={x} min={two ? 5 : 1} max={14} onChange={(v) => set({ x: v })} />
    <Live color="blue">{kind === 'uc' ? `3 katı: $3 \\cdot ${x} = ${total}$. Harfle $3x$.` : kind === 'a' ? `Önce 3 katı: $${3 * x}$. Sonra 7 fazlası: $${total}$. Harfle $3x + 7$.` : kind === 'b' ? `Önce 7 fazlası: $${x + 7}$. Sonra bunun 3 katı: $${total}$. Harfle $3(x + 7)$.` : `Ece $${x}$, Ali 3 katından 4 eksik: $${3 * x - 4}$. Toplam $${total}$. Harfle $x + 3x - 4$.`}</Live>
  </>;
}

const parse = (t) => t.split('/').map(Number);
const BX = 30; const BW = 500;
/** Bütün, sonra yalnız kalanın yeniden bölünmesi, en altta ortak parçalar. */
function Kalan({ s, set }) {
  const { a, b, step } = s; const [p, m] = parse(a); const [q, n] = parse(b); const rest = rat((m - p) * (n - q), m * n); const cut = (BW * p) / m; const rw = BW - cut; const c1 = BW / m; const c2 = rw / n; const N = m * n; const small = BW / N; const done = N - (m - p) * (n - q);
  const pill = (list) => list.map((t) => { const [u, v] = parse(t); return [t, `$\\tfrac{${u}}{${v}}$`]; });
  return <>
    <Stage h={step < 2 ? 130 : 296} label={step < 2 ? `İlk gün ${a} okundu` : `Kitabın ${say(rest)} kadarı kaldı`}>
      <T x={BX} y={26} size={15} bold anchor="start">Kitabın tamamı</T>
      {range(0, m - 1).map((i) => <Tile key={i} x={BX + i * c1} y={40} w={c1} h={46} rx={2} color={i < p ? 'blue' : 'slate'} strong={i < p} />)}
      <T x={BX + cut / 2} y={63} dy=".35em" size={15} bold color="surface">1. gün</T>
      {step >= 2 && <>
        <Line from={[BX + cut, 88]} to={[BX + cut, 132]} dashed color="slate" /><Line from={[BX + BW, 88]} to={[BX + BW, 132]} dashed color="slate" />
        <T x={BX + cut + rw / 2} y={112} dy=".35em" size={15} bold halo>yeni bütün: kalan</T>
        {range(0, n - 1).map((i) => <Tile key={i} x={BX + cut + i * c2} y={134} w={c2} h={46} rx={2} color={i < q ? 'warn' : 'green'} strong={i < q} />)}
        <T x={BX + cut + (c2 * q) / 2} y={157} dy=".35em" size={14} bold color="surface">2. gün</T>
        {range(0, N - 1).map((i) => <rect key={i} x={BX + i * small} y={214} width={small} height={34} fill={i < p * n ? tone('blue') : i < done ? tone('warn') : soft('green', 46)} stroke="var(--surface)" strokeWidth="1.6" />)}
        <T x={280} y={282} size={16} bold color="green">{N} eş parçanın {ek(N - done, 'si')} kaldı</T>
      </>}
    </Stage>
    <Pills label="1. gün kitabın" value={a} onChange={(v) => set({ a: v, step: 2 })} options={pill(['1/2', '1/3', '1/4', '2/5'])} />
    <Pills label="2. gün kalanın" value={b} onChange={(v) => set({ b: v, step: 2 })} options={pill(['1/2', '1/3', '2/3', '3/4'])} />
    <Live color="green">{step < 2 ? `İlk gün $${tex(rat(p, m))}$ bitti, $${tex(rat(m - p, m))}$ kaldı.` : `Kalan oranlar çarpılır: $${tex(rat(m - p, m))} \\cdot ${tex(rat(n - q, n))} = ${tex(rest)}$.`}</Live>
  </>;
}

const SETS = [
  { n: 10, lo: 20, hi: 35, goal: 275, h: 3.9, unit: 'lira', name: 'Tam bilet', all: 'Hepsi öğrenci bileti' },
  { n: 12, lo: 2, hi: 4, goal: 38, h: 33, unit: 'kişi', name: '4 kişilik masa', all: 'Hepsi 2 kişilik' },
];
/** Sütun boyu birim değer; herkesin tabanı aynı, pahalının üstünde fark parçası var. */
function Ucuz({ s, set }) {
  const { x } = s; const { n, lo, hi, goal, h, unit, name, all } = SETS[s.set]; const cw = 486 / n; const x0 = 37; const base = 206; const total = lo * n + (hi - lo) * x; const d = hi - lo;
  return <>
    <Stage h={250} label={`${x} pahalı, toplam ${total} ${unit}`}>
      <T x={280} y={32} size={17} bold><tspan fill={tone('blue')}>{n} · {lo}</tspan> + <tspan fill={tone('red')}>{x} · {d}</tspan> = {total} {unit}{total === goal ? ' ✓' : ''}</T>
      {range(0, n - 1).map((i) => <g key={i} className="mx-tap" onClick={() => set({ x: i < x ? i : i + 1 })}>
        <rect x={x0 + i * cw} y={52} width={cw} height={base - 52} fill="transparent" />
        <Tile x={x0 + i * cw + 2} y={base - lo * h} w={cw - 4} h={lo * h} rx={3} color="blue" label={lo} size={15} />
        {i < x && <Tile x={x0 + i * cw + 2} y={base - hi * h} w={cw - 4} h={d * h - 2} rx={3} color="red" strong label={`+${d}`} size={14} />}
      </g>)}
      <Span from={x0} to={x0 + n * cw} y={base + 4} below label={`taban ${n * lo} ${unit}`} color="blue" size={15} />
    </Stage>
    <Pills value={s.set} onChange={(v) => set({ set: v, x: 2 })} options={[[0, '10 bilet'], [1, '12 masa']]} />
    <Range label={`${name} sayısı`} color="red" value={x} min={0} max={n} onChange={(v) => set({ x: v })} />
    <Live color="red">{`${all} olsa $${n} \\cdot ${lo} = ${n * lo}$ ${unit}. Hedef ${goal}: fazlası $${goal - n * lo}$, her kırmızı $${d}$ ekler. Şimdi ${total === goal ? 'tam tuttu.' : `$${total}$ ${unit}.`}`}</Live>
  </>;
}

const OPS = { x2: { text: '× 2', f: (v) => v * 2 }, '+10': { text: '+ 10', f: (v) => v + 10 }, '÷2': { text: '÷ 2', f: (v) => v / 2 }, '-10': { text: '− 10', f: (v) => v - 10 } };
const RIGHT = ['x2', '+10', 'x2']; const STEPS = ['Başta', '÷ 2', '− 10', '÷ 2'];
/** İleri: harcama şeridi kısalır. Geri: son satırdan yukarı, seçilen ters işlemlerle. */
function Geri({ s, set }) {
  const { mode, x, end, ops } = s; const back = mode === 'geri'; const k = 1.62; const bx = 92; const y = (i) => 14 + i * 66;
  const rows = back ? [null, null, null, end] : [x, x / 2, x / 2 - 10, (x / 2 - 10) / 2];
  if (back) ops.forEach((op, i) => { rows[2 - i] = OPS[op].f(rows[3 - i]); });
  const good = ops.every((op, i) => op === RIGHT[i]); const finished = back && ops.length === 3;
  return <>
    <Stage h={274} label={back ? `Son ${end} lira, geri alınan adım ${ops.length}` : `Baştaki ${x} lira, sonunda ${say(rows[3])} lira`}>
      {rows.map((v, i) => { const wide = v === null ? 0 : Math.min(340, Math.max(2, Math.abs(v) * k)); const prev = back || i === 0 ? null : rows[i - 1]; const color = back && i < 3 && v !== null && ops[2 - i] !== RIGHT[2 - i] ? 'red' : i === 3 ? 'green' : 'blue';
        return <g key={i}><T x={80} y={y(i) + 22} dy=".35em" size={17} bold anchor="end" color={i ? 'red' : 'ink'}>{STEPS[i]}</T>
          {v === null ? <rect x={bx} y={y(i)} width="150" height="44" rx="5" fill="none" stroke={tone('slate')} strokeWidth="1.8" strokeDasharray="5 4" /> : <Tile x={bx} y={y(i)} w={wide} h={44} color={color} />}
          {prev !== null && prev > v && <Tile x={bx + wide} y={y(i)} w={(prev - v) * k} h={44} color="red" dashed opacity={0.6} />}
          <T x={v === null ? bx + 75 : bx + (prev !== null && prev > v ? prev * k : wide) + 10} y={y(i) + 22} dy=".35em" size={18} bold anchor={v === null ? 'middle' : 'start'} color={v === null ? 'slate' : color}>{v === null ? '?' : say(v)}</T></g>; })}
      {back && ops.map((op, i) => { const color = op === RIGHT[i] ? 'green' : 'red'; const top = y(2 - i) + 24; const bottom = y(3 - i) + 18; return <g key={i}><Arrow from={[484, bottom]} to={[484, top]} color={color} /><T x={496} y={(top + bottom) / 2} dy=".35em" size={16} bold anchor="start" color={color}>{OPS[op].text}</T></g>; })}
    </Stage>
    <Pills value={mode} onChange={(v) => set({ mode: v, ops: [] })} options={[['ileri', 'İleri'], ['geri', 'Geri']]} />
    {back ? <Tools>{Object.entries(OPS).map(([id, op]) => <Act key={id} disabled={finished} onClick={() => set({ ops: [...ops, id] })}>{op.text}</Act>)}<Act disabled={!ops.length} onClick={() => set({ ops: ops.slice(0, -1) })}>Sonuncuyu sil</Act></Tools>
      : <Range label="Baştaki para" color="blue" value={x} min={20} max={200} step={20} onChange={(v) => set({ x: v })} />}
    <Live color={back ? (good ? 'green' : 'red') : 'blue'}>{!back ? `$${x} \\div 2 = ${x / 2}$, $${x / 2} - 10 = ${x / 2 - 10}$, $${x / 2 - 10} \\div 2 = ${tex((x / 2 - 10) / 2)}$ lira kaldı.` : !ops.length ? `Sonda ${end} lira var. En alttaki adımı geri al: tersi hangisi?` : !good ? 'Bu işlem o adımın tersi değil. Sonuncuyu sil, en alttaki adımdan başla.' : finished ? `Başta $${rows[0]}$ lira. Sağlama: $${rows[0]} \\to ${rows[1]} \\to ${rows[2]} \\to ${end}$.` : `$${rows[3 - ops.length]}$ lira. Şimdi bir üstteki adımı geri al.`}</Live>
  </>;
}

export default { serit: Serit, kalan: Kalan, ucuz: Ucuz, geri: Geri };
