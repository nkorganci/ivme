import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Live, Move, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { eq, equals } from '../make.js';
import { CF, CG, F, G, GOALS, OPS, SHAPES, boxed, undone, walk } from '../topics/bileske-ters.js';

const one = (v) => Number(v.toFixed(2));
const num = (v) => String(one(v)).replace('.', '{,}');
const coef = (k, u) => (k === 1 ? u : k === -1 ? `−${u}` : `${say(k)}${u}`);
const plus = (v) => (v ? ` ${v < 0 ? '−' : '+'} ${say(Math.abs(v))}` : '');
const MACHINE = { f: ['blue', '2 ile çarp', F], g: ['red', '3 ekle', G] };
/** Arka arkaya iki makine; sıra değişince makineler yer değiştirir. */
function Zincir({ s, set }) {
  const { x, once } = s; const son = once === 'g' ? 'f' : 'g'; const u = MACHINE[once][2](x); const v = MACHINE[son][2](u); const other = MACHINE[once][2](MACHINE[son][2](x));
  return <>
    <Stage h={262} label={`${x} önce ${once}, sonra ${son} makinesinden geçiyor: ${v}`}>
      <text x="280" y="34" textAnchor="middle" className="mx-t bold serif" style={{ fontSize: 'calc(24px * var(--u))', fill: 'var(--ink)' }}>(<tspan fill={tone(MACHINE[son][0])}>{son}</tspan> ∘ <tspan fill={tone(MACHINE[once][0])}>{once}</tspan>)(x) = <tspan fill={tone(MACHINE[son][0])}>{son}</tspan>(<tspan fill={tone(MACHINE[once][0])}>{once}</tspan>(x))</text>
      {[[66, 98], [234, 262], [398, 426]].map(([a, b], i) => <Arrow key={i} from={[a, 112]} to={[b, 112]} color="slate" width={3.4} />)}
      <Tile x={6} y={86} w={56} h={52} color="slate" label={say(x)} size={21} /><Tile x={266} y={86} w={56 + 0} h={52} color={MACHINE[once][0]} label={say(u)} size={21} />
      <Arrow from={[326, 112]} to={[340, 112]} color="slate" width={3.4} head={0.1} />
      {['f', 'g'].map((id) => { const [c, text] = MACHINE[id]; return <Move key={id} x={id === once ? 102 : 344} y={76} ms={700}><rect width={id === once ? 128 : 128} height="72" rx="14" fill={tone(c)} /><T x={64} y={31} size={22} bold color="surface" className="serif">{id}</T><T x={64} y={59} size={13} bold color="surface">{text}</T></Move>; })}
      <Arrow from={[476, 112]} to={[494, 112]} color="slate" width={3.4} /><Tile x={498} y={86} w={58} h={52} color="green" strong label={say(v)} size={21} />
      <T x={166} y={174} size={14} bold color={MACHINE[once][0]}>önce</T><T x={408} y={174} size={14} bold color={MACHINE[son][0]}>sonra</T>
      {[['g', '(f ∘ g)(x)'], ['f', '(g ∘ f)(x)']].map(([id, t], i) => { const on = once === id; return <g key={id} className="mx-tap" onClick={() => set({ once: id })}><Tile x={14 + i * 270} y={204} w={262} h={48} color={on ? 'green' : 'slate'} strong={on} label={`${t} = ${say(on ? v : other)}`} size={18} /></g>; })}
    </Stage>
    <Pills label="Sıra" value={once} onChange={(o) => set({ once: o })} options={[['g', 'önce $g$'], ['f', 'önce $f$']]} />
    <Range label="$x$" value={x} min={-3} max={5} onChange={(n) => set({ x: n })} />
    <Live color="green">{`$${once}(${x}) = ${u}$, $${son}(${u}) = ${v}$: $(${son} \\circ ${once})(${x}) = ${v}$.`}</Live>
  </>;
}

/** Grafikte bileşke: çık, y = x'te aktarma yap, ikinci grafiğe git, oku. */
function Gezi({ s, set, go }) {
  const { a, once, adim } = s; const P = walk(s); const son = once === 'g' ? 'f' : 'g'; const [u, v] = [P[1][1], P[3][1]]; const path = [P[0]]; const k = Math.floor(adim + 1e-9);
  for (let i = 1; i <= k; i += 1) path.push(P[i]); if (k < 4 && adim > k) path.push([0, 1].map((j) => P[k][j] + (P[k + 1][j] - P[k][j]) * (adim - k)));
  const head = path.at(-1); const c = (id) => (id === 'f' ? 'blue' : 'red');
  const word = k === 0 ? `Başlangıç: $x = ${a}$.` : k === 1 ? `$${once}(${a}) = ${num(u)}$: ilk yükseklik.` : k === 2 ? `Aktarma: yükseklik ${say(one(u))} artık $x = ${num(u)}$.` : k === 3 ? `$${son}(${num(u)}) = ${num(v)}$: ikinci yükseklik.` : `$(${son} \\circ ${once})(${a}) = ${son}(${num(u)}) = ${num(v)}$.`;
  return <>
    <Plot x={[0, 6.5]} y={[0, 6.5]} height={390} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`x = ${a} noktasından ${once} grafiğine, oradan y = x doğrusuyla ${son} grafiğine giden yol`} items={[
      { type: 'segment', from: [0, 0], to: [6.5, 6.5], color: tone('slate'), dashed: true, width: 2 }, { type: 'fn', f: CF, domain: [0, 6], color: 'blue', width: 3.6 }, { type: 'fn', f: CG, domain: [0, 6], color: 'red', width: 3.6 },
      { type: 'poly', points: path, color: tone('purple'), width: 5 }, { type: 'point', x: a, y: 0, color: tone('purple'), r: 6 }, ...(k >= 2 ? [{ type: 'point', x: u, y: u, color: 'warn', r: 7 }] : []), { type: 'point', x: head[0], y: head[1], color: tone('purple'), r: 7.5 },
      { type: 'text', x: 5.7, y: CF(5.7), text: 'f', color: 'blue', dy: 20 }, { type: 'text', x: 0.45, y: CG(0.45), text: 'g', color: 'red', dx: 10, dy: -4 }, { type: 'text', x: 5.75, y: 5.75, text: 'y = x', color: tone('slate'), dx: -10, dy: -8, anchor: 'end' },
    ]} />
    <Pills label="Sıra" value={once} onChange={(o) => set({ once: o })} options={[['g', '$f \\circ g$'], ['f', '$g \\circ f$']]} />
    <Range label="$a$" value={a} min={0} max={6} onChange={(n) => set({ a: n })} color="purple" />
    <Tools><Act main onClick={() => go({ ...s, adim: adim >= 4 ? 0 : 4 }, adim >= 4 ? 300 : 2600)}>{adim >= 4 ? 'Başa dön' : 'Yürü'}</Act><Act disabled={k >= 4} onClick={() => go({ ...s, adim: k + 1 }, 700)}>Bir adım</Act></Tools>
    <Live color="purple">{word}</Live>
  </>;
}

/** f(□) = 2□ + 3; kutunun içi mx + n. */
function Kutu({ s, set }) {
  const { m, n, hedef } = s; const [p, q] = GOALS[hedef]; const ok = boxed(s); const rule = (a, b) => (a ? `${coef(a, 'x')}${plus(b)}` : say(b)); const xs = [0, 1, 2, 3];
  return <>
    <Stage h={318} label={`f(g(x)) = ${rule(2 * m, 2 * n + 3)}, hedef ${rule(p, q)}`}>
      <rect x="8" y="8" width="544" height="84" rx="16" fill={soft('blue', 14)} stroke={tone('blue')} strokeWidth="2.6" /><T x={34} y={50} dy=".35em" size={26} bold color="blue" className="serif">f</T>
      <T x={92} y={50} dy=".35em" size={26} bold color="blue">2 ·</T><Tile x={122} y={22} w={244} h={56} color="red" strong label={rule(m, n)} size={24} rx={10} /><T x={400} y={50} dy=".35em" size={26} bold color="blue">+ 3</T><T x={490} y={50} dy=".35em" size={14} bold color="red">kutu: g(x)</T>
      <Tile x={8} y={106} w={268} h={46} color={ok ? 'green' : 'navy'} strong label={`çıkan: ${rule(2 * m, 2 * n + 3)}`} size={18} /><Tile x={284} y={106} w={268} h={46} color="warn" label={`hedef: ${rule(p, q)}`} size={18} />
      {[['x', 'slate', (x) => x], ['g(x)', 'red', (x) => m * x + n], ['çıkan', 'navy', (x) => 2 * (m * x + n) + 3], ['hedef', 'warn', (x) => p * x + q]].map(([t, c, f], r) => <g key={t}><T x={74} y={180 + r * 38} dy=".35em" size={15} bold color={c} anchor="end">{t}</T>
        {xs.map((x, i) => <Tile key={x} x={88 + i * 116} y={163 + r * 38} w={110} h={34} color={r === 2 ? (f(x) === p * x + q ? 'green' : 'bad') : c} label={say(f(x))} size={16} />)}</g>)}
    </Stage>
    <Pills label="Hedef" value={hedef} onChange={(h) => set({ hedef: h })} options={GOALS.map(([a, b], i) => [i, rule(a, b)])} />
    <Tools><Stepper label="$m$" value={m} min={-2} max={5} onChange={(v) => set({ m: v })} color="red" /><Stepper label="$n$" value={n} min={-5} max={5} onChange={(v) => set({ n: v })} color="red" /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{`$2 \\cdot (${rule(m, n).replace(/−/g, '-')}) + 3 = ${rule(2 * m, 2 * n + 3).replace(/−/g, '-')}$. ${ok ? 'Hedefe eşit: kutunun içi bulundu.' : 2 * m !== p ? '$x$’in katsayısı tutmuyor.' : 'Sabit terim tutmuyor.'}`}</Live>
  </>;
}

const PAIR = { '×3': '÷3', '−6': '+6' };
/** İleri iki işlem; geri dönüşü öğrenci kurar. */
function Geri({ s, set }) {
  const { x, a, b } = s; const [p, y] = [3 * x, 3 * x - 6]; const mid = a ? OPS[a](y) : null; const end = undone(s); const ok = end !== null && Math.abs(end - x) < 1e-9; const cell = (t, cx, cy, c, strong) => <Tile x={cx - 39} y={cy - 25} w={78} h={50} color={c} strong={strong} label={t} size={19} />;
  return <>
    <Stage h={266} label={`${x} sayısı ${y} oldu; geri dönüş ${end === null ? 'kurulmadı' : say(one(end))}`}>
      <T x={280} y={20} size={15} bold color="blue">ileri: f</T>
      {cell(say(x), 45, 66, 'slate')}{cell(say(p), 280, 66, 'blue')}{cell(say(y), 515, 66, 'green', true)}
      {[[90, 235, '× 3'], [325, 470, '− 6']].map(([i, j, t]) => <g key={t}><Arrow from={[i, 66]} to={[j, 66]} color="blue" width={4} head={11} /><T x={(i + j) / 2} y={54} size={18} bold color="blue">{t}</T></g>)}
      <Arrow from={[515, 96]} to={[515, 158]} color="slate" width={3} /><T x={280} y={134} size={15} bold color="red">geri: işlemleri sen seç</T>
      {cell(say(y), 515, 188, 'green', true)}{cell(mid === null ? '?' : say(one(mid)), 280, 188, a ? 'red' : 'slate')}{cell(end === null ? '?' : say(one(end)), 45, 188, end === null ? 'slate' : ok ? 'green' : 'bad', end !== null)}
      {[[470, 325, a], [235, 90, b]].map(([i, j, t], k) => <g key={k}><Arrow from={[i, 188]} to={[j, 188]} color={t ? 'red' : 'slate'} width={4} head={11} /><T x={(i + j) / 2} y={176} size={18} bold color={t ? 'red' : 'slate'}>{t ? `${t[0]} ${t.slice(1)}` : `${k + 1}. ?`}</T></g>)}
      <T x={280} y={252} size={17} bold color={ok ? 'green' : 'slate'}>{end === null ? 'Hedef: başladığın sayı' : ok ? 'Başa döndü ✓' : `${say(x)} olmalıydı ✗`}</T>
    </Stage>
    {[['a', '1. işlem', a], ['b', '2. işlem', b]].map(([k, t, v]) => <Pills key={k} label={t} value={v} onChange={(o) => set({ [k]: o })} options={Object.keys(OPS).map((o) => [o, o])} />)}
    <Range label="$x$" value={x} min={-2} max={8} onChange={(n) => set({ x: n })} />
    <Live color={ok ? 'green' : 'red'}>{end === null ? `$f(${x}) = ${y}$. En son yapılan işlem hangisiydi?` : ok ? `$f(${x}) = ${y}$ ve $f^{-1}(${y}) = ${x}$. Kural: $f^{-1}(x) = \\dfrac{x + 6}{3}$.` : a === PAIR['×3'] ? 'Önce böldün. Oysa en son 6 çıkarılmıştı; ilk o geri alınır.' : `Bu iki işlem ${say(y)} sayısını ${say(x)} yapmıyor.`}</Live>
  </>;
}

/** Etiket yeri: aynanın üstündeki nokta sola, altındaki sağa yazılır. */
const beside = (x, y) => (y >= x ? { dx: -12, dy: y > 3.4 ? 18 : -8, anchor: 'end' } : x > 2.4 ? { dx: 14, dy: 22, anchor: 'end' } : { dx: 12, dy: 18, anchor: 'start' });
/** f grafiği ve y = x aynasındaki kopyası. */
function Ayna({ s, set, go }) {
  const { egri, don, a } = s; const { f, one: bir } = SHAPES[egri]; const b = f(a); const mix = (p) => { const [x, y] = p; return [x + (y - x) * don, y + (x - y) * don]; }; const pts = Array.from({ length: 161 }, (_, i) => { const x = -4 + i / 20; return [x, f(x)]; }); const [mx, my] = mix([a, b]); const full = don === 1;
  return <>
    <Plot x={[-5, 5]} y={[-5, 5]} equal xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`f grafiği ve y = x doğrusuna göre ${full ? 'simetriği' : 'dönen kopyası'}`} items={[
      { type: 'line', a: 1, b: -1, c: 0, color: tone('slate'), dashed: true, width: 2.4 }, { type: 'poly', points: pts, color: 'blue', width: 3.4 }, { type: 'poly', points: pts.map(mix), color: 'red', width: 3, dashed: !full },
      { type: 'segment', from: [a, b], to: [b, a], color: 'green', dashed: true, width: 1.8 }, { type: 'point', x: a, y: b, color: 'blue', r: 7, label: `(${say(one(a))}; ${say(one(b))})`, ...beside(a, b) },
      { type: 'point', x: mx, y: my, color: 'red', r: 7, label: full && Math.abs(a - b) > 0.4 ? `(${say(one(b))}; ${say(one(a))})` : undefined, ...beside(b, a) }, { type: 'text', x: -4.6, y: -4.6, text: 'y = x', color: tone('slate'), dx: 16, dy: 4 },
    ]} />
    <Pills label="Eğri" value={egri} onChange={(v) => set({ egri: v, don: 0 })} options={[['dogru', '$2x - 2$'], ['kup', '$\\frac{x^3}{4}$'], ['parabol', '$\\frac{x^2}{2} - 2$'], ['aksi', '$2 - x$']]} />
    <Range label="$x$" value={a} min={-1} max={3} step={0.5} onChange={(v) => set({ a: v })} format={(v) => say(one(v))} color="blue" />
    <Tools><Act main onClick={() => go({ ...s, don: full ? 0 : 1 }, 1200)}>{full ? 'Geri al' : 'Aynada çevir'}</Act></Tools>
    <Live color={full && !bir ? 'bad' : 'blue'}>{!full ? `$f(${num(a)}) ${equals(b)}$. Çevirince nokta nereye gidecek?` : bir ? `$f(${num(a)}) ${equals(b)}$, $f^{-1}(${num(b)}) ${eq([b])} ${num(a)}$.` : 'Kopyada bir $x$’e iki $y$ düşüyor: tersi fonksiyon değil.'}</Live>
  </>;
}

export default { zincir: Zincir, gezi: Gezi, kutu: Kutu, geri: Geri, ayna: Ayna };
