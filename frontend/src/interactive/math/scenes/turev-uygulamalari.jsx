import Plot from '../../kit/Plot.jsx';
import { Act, Card, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone, trace, useAnim } from '../kit.jsx';
import { poly, tex } from '../make.js';
import { TRAIL, WAVE, box, bumps, path, spots, turn, winner } from '../topics/turev-uygulamalari.js';

const cut = (v, k = 2) => Number(v.toFixed(k));
const one = (v, k = 2) => say(cut(v, k));

const PART = [['a', 'x < 1'], ['b', '1 < x < 3'], ['c', 'x > 3']];
const SPOT = { max: 'tepe', min: 'çukur', '': 'uç değer yok' };
const TERM = { max: '**tepe**, yani yerel maksimum', min: '**çukur**, yani yerel minimum', '': 'yön aynı, uç değer yok' };
/** Üç aralığın işaretini öğrenci seçer; yol yalnız bu işaretlerden oluşur. */
function Yon({ s, set, go }) {
  const { a, b, c, t } = s; const f = path(useAnim([a, b, c], 700)); const shade = (v) => (v > 0 ? 'green' : 'red'); const kinds = [turn(a, b), turn(b, c)]; const end = t > 3.95;
  return <>
    <Plot x={[-0.4, 4.5]} y={[-3, 3.2]} height={280} xTickStep={1} yTickStep={100} xLabel="x" axisLabelsAtEdge ariaLabel={`Yol: x 1’den küçükken ${a > 0 ? 'çıkıyor' : 'iniyor'}, 1 ile 3 arasında ${b > 0 ? 'çıkıyor' : 'iniyor'}, 3’ten sonra ${c > 0 ? 'çıkıyor' : 'iniyor'}`} items={[
      { type: 'vline', x: 1, color: 'line', width: 2 }, { type: 'vline', x: 3, color: 'line', width: 2 },
      ...[[a, -0.4, 1], [b, 1, 3], [c, 3, 4.5]].map(([v, lo, hi]) => ({ type: 'fn', f, domain: [lo, hi], color: shade(v), width: 5.5 })),
      ...[1, 3].map((x, i) => ({ type: 'point', x, y: f(x), color: kinds[i] ? 'navy' : 'line', r: kinds[i] ? 7 : 5 })),
      { type: 'text', x: t, y: f(t), text: '🚶', anchor: 'middle', dy: -4 },
    ]} />
    <Stage h={134} label={`f türevinin işaretleri: ${[a, b, c].map((v) => (v > 0 ? 'artı' : 'eksi')).join(', ')}. x = 1: ${SPOT[kinds[0]]}, x = 3: ${SPOT[kinds[1]]}`}>
      {PART.map(([key, name], i) => <g key={key} className="mx-tap" role="button" aria-label={`${name} aralığında işareti değiştir`} onClick={() => set({ [key]: -s[key] })}><Card x={4 + 187 * i} y={2} w={178} h={64} title={name} value={s[key] > 0 ? 'f′ > 0  ↗' : 'f′ < 0  ↘'} color={shade(s[key])} size={17} /></g>)}
      {[1, 3].map((x, i) => <Card key={x} x={96.5 + 187 * i} y={72} w={180} h={60} title={`x = ${x}`} value={SPOT[kinds[i]]} color={kinds[i] ? 'navy' : 'slate'} strong={!!kinds[i]} dashed={!kinds[i]} size={kinds[i] ? 17 : 14} />)}
    </Stage>
    <Tools>{PART.map(([key, name]) => <Pills key={key} label={`$${name}$`} value={s[key]} onChange={(v) => set({ [key]: v })} options={[[1, '$+$'], [-1, '$-$']]} />)}</Tools>
    <Tools><Act main onClick={() => go({ ...s, t: end ? 0 : 4 }, 2600)}>{end ? 'Başa dön' : 'Yolu yürü'}</Act></Tools>
    <Live color={kinds.some(Boolean) ? 'navy' : shade(b)}>{[1, 3].map((x, i) => { const [l, r] = i ? [b, c] : [a, b]; return `$x = ${x}$: işaret $${l > 0 ? '+' : '-'}$ iken $${r > 0 ? '+' : '-'}$ oluyor, ${TERM[kinds[i]]}.`; }).join(' ')}</Live>
  </>;
}

const NOTE = { '-2': 'işaret $-$ iken $+$ oluyor: **yerel minimum**', 1: 'eksene değip döndü, işaret hep $+$: uç değer **yok**', 4: 'işaret $+$ iken $-$ oluyor: **yerel maksimum**' };
/** Üstte f′ grafiği; x ilerledikçe altta f çizilir. Üstteki yükseklik, alttaki eğimdir. */
function Iz({ s, set }) {
  const { x, hi } = s; const { d, f } = TRAIL; const [k, y] = [d(x), f(x)]; const zero = Math.abs(k) < 1e-9; const color = zero ? 'navy' : k > 0 ? 'green' : 'red'; const at = zero ? NOTE[Math.round(x)] : ''; const w = 0.5; const seen = [-2, 1, 4].filter((v) => v <= hi + 1e-9);
  return <>
    <Plot x={[-2.8, 4.8]} y={[-3.2, 2.6]} height={240} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f′" ariaLabel={`x = ${one(x)} için türev ${one(k)}`} items={[
      { type: 'area', f: (v) => Math.max(0, d(v)), color: 'green', opacity: 0.2 }, { type: 'area', f: (v) => Math.min(0, d(v)), color: 'red', opacity: 0.2 }, { type: 'vline', x, color: 'line', width: 2 },
      { type: 'fn', f: d, color: 'blue', width: 3.8 }, { type: 'segment', from: [x, 0], to: [x, k], color, width: 5 }, { type: 'point', x, y: k, color, r: 8 },
    ]} />
    <Plot x={[-2.8, 4.8]} y={[-3.8, 4.6]} height={260} xTickStep={1} yTickStep={100} xLabel="x" yLabel="f" ariaLabel={`f, x = ${one(hi)} noktasına kadar çizildi`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'fn', f, domain: [-2.4, hi], color: 'navy', width: 4.2 }, ...seen.map((v) => ({ type: 'point', x: v, y: f(v), color: v === 1 ? 'line' : 'navy', r: 6 })),
      { type: 'segment', from: [x - w, y - w * k], to: [x + w, y + w * k], color, width: 4 }, { type: 'point', x, y, color, r: 8 },
    ]} />
    <Range label="$x$" value={x} min={-2.4} max={4.4} step={0.2} onChange={(v) => set({ x: cut(v, 1), hi: Math.max(hi, cut(v, 1)) })} format={(v) => one(v, 1)} color="navy" />
    <Live color={color}>{at ? `$f'(${tex(cut(x))}) = 0$: ${at}.` : `$f'(${tex(cut(x))}) = ${tex(cut(k))}$, ${k > 0 ? 'pozitif: $f$ **çıkıyor**' : 'negatif: $f$ **iniyor**'}. Alttaki teğetin eğimi bu sayı.`}</Live>
  </>;
}

/** x³ + ax² + bx + 1 ile türevinin parabolü: kökler tepe ile çukuru, eksenin altı azalma aralığını verir. */
function Kubik({ s, set }) {
  const { a, b } = s; const f = (x) => x ** 3 + a * x * x + b * x + 1; const d = (x) => 3 * x * x + 2 * a * x + b; const R = bumps(s); const two = R.length === 2; const show = R.filter((x) => x > -2.4 && x < 5.4); const color = two ? 'red' : 'green'; const D = 4 * a * a - 12 * b; const name = (i) => (two ? (i ? 'çukur' : 'tepe') : 'düz geçiş');
  return <>
    <Plot x={[-2.4, 5.4]} y={[-9, 13]} height={270} xTickStep={1} yTickStep={4} xLabel="x" yLabel="f" axisLabelsAtEdge ariaLabel={two ? `Tepe x = ${one(R[0])}, çukur x = ${one(R[1])}` : 'Tepe ve çukur yok, f daima artan'} items={[
      ...show.map((x) => ({ type: 'vline', x, color: 'line', width: 2 })), { type: 'fn', f, color: 'green', width: 4.6 }, ...(two ? [{ type: 'fn', f, domain: R, color: 'red', width: 4.8 }] : []),
      ...show.filter((x) => f(x) > -8 && f(x) < 11).map((x) => ({ type: 'point', x, y: f(x), color: 'navy', r: 7, label: name(R.indexOf(x)), dx: 0, dy: two && x === R[1] && f(x) > -4 ? 24 : -14, anchor: 'middle' })),
    ]} />
    <Plot x={[-2.4, 5.4]} y={[-13, 17]} height={210} xTickStep={1} yTickStep={6} xLabel="x" yLabel="f′" ariaLabel={`Türevin parabolü, ${R.length} kökü var`} items={[
      ...show.map((x) => ({ type: 'vline', x, color: 'line', width: 2 })), { type: 'area', f: (x) => Math.min(0, d(x)), color: 'red', opacity: 0.25 }, { type: 'fn', f: d, color: 'blue', width: 3.8 }, ...show.map((x) => ({ type: 'point', x, y: 0, color: 'navy', r: 7 })),
    ]} />
    <Tools><Stepper label="$a$" value={Math.round(a)} min={-6} max={3} onChange={(v) => set({ a: v })} color="blue" /></Tools>
    <Range label="$b$" value={b} min={-9} max={15} onChange={(v) => set({ b: v })} format={(v) => one(v, 0)} color="blue" />
    <Live color={color}>{`$f'(x) = ${poly([cut(b), cut(2 * a), 3])}$, $\\Delta = ${tex(cut(D, 0))}$. ${two ? `Kökler ${one(R[0])} ve ${one(R[1])}: $f$ bu aralıkta azalıyor.` : R.length ? `Tek kök ${one(R[0])}: parabol eksene değiyor, $f$ **daima artan**.` : 'Kök yok: $f$ **daima artan**.'}`}</Live>
  </>;
}

const PLACE = { sol: 'sol uç', tepe: 'tepe', cukur: 'çukur', sag: 'sağ uç' };
/** Kapalı aralıkta dört aday: iki uç ve aralığın içindeki kritik noktalar. */
function Aralik({ s, set }) {
  const { lo, hi } = s; const P = spots(s); const [top, low] = [winner(s, 1), winner(s, -1)]; const shade = (id) => (id === top ? 'green' : id === low ? 'red' : 'slate');
  return <>
    <Plot x={[-2.9, 2.9]} y={[-9.5, 9.5]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`Aralık ${one(lo)} ile ${one(hi)}; en büyük değer ${PLACE[top] ?? 'iki yerde'}, en küçük değer ${PLACE[low] ?? 'iki yerde'}`} items={[
      { type: 'rect', x: lo, y: -9.5, w: hi - lo, h: 19, color: 'tint', opacity: 0.9 }, { type: 'vline', x: lo, color: 'navy', width: 2 }, { type: 'vline', x: hi, color: 'navy', width: 2 },
      { type: 'fn', f: WAVE, color: 'line', width: 3 }, { type: 'fn', f: WAVE, domain: [lo, hi], color: 'navy', width: 5 },
      ...P.map((p) => ({ type: 'point', x: p.x, y: p.y, color: p.in ? (shade(p.id) === 'slate' ? 'navy' : shade(p.id)) : 'line', r: p.id === top || p.id === low ? 9 : 6, hollow: !p.in })),
    ]} />
    <Stage h={72} label={P.map((p) => `${PLACE[p.id]}: ${p.in ? one(p.y) : 'aralığın dışında'}`).join('; ')}>
      {P.map((p, i) => <Card key={p.id} x={2 + 140 * i} y={3} w={134} h={66} title={`${PLACE[p.id]}, x = ${one(p.x, 1)}`} value={p.in ? one(p.y) : 'dışarıda'} color={p.in ? shade(p.id) : 'slate'} strong={p.in && (p.id === top || p.id === low)} dashed={!p.in} size={p.in ? 17 : 14} />)}
    </Stage>
    <Range label="sol uç" value={lo} min={-2.5} max={0} step={0.5} onChange={(v) => set({ lo: v })} format={(v) => one(v, 1)} color="navy" /><Range label="sağ uç" value={hi} min={0.5} max={2.5} step={0.5} onChange={(v) => set({ hi: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color="navy">{`En büyük değer ${top ? `**${PLACE[top]}** adayında: $${tex(cut(P.find((p) => p.id === top).y))}$` : 'iki adayda birden'}. En küçük değer ${low ? `**${PLACE[low]}** adayında: $${tex(cut(P.find((p) => p.id === low).y))}$` : 'iki adayda birden'}.`}</Live>
  </>;
}

const E = 13.4;
/** Üstü açık kutunun eş ölçülü (izometrik) çizimi. */
function Bin({ L, x }) {
  const cy = 112 - ((L - x) * E) / 2; const iso = (i, j, k) => [420 + (i - j) * 0.866 * E, cy + (i + j) * 0.5 * E - k * E]; const face = (list, p, color = 'warn') => <path d={`${trace(list.map((q) => iso(...q)))}Z`} fill={soft(color, p)} stroke={tone('warn')} strokeWidth="1.8" strokeLinejoin="round" />;
  return <g>{face([[0, 0, 0], [L, 0, 0], [L, L, 0], [0, L, 0]], 16)}{face([[0, 0, 0], [L, 0, 0], [L, 0, x], [0, 0, x]], 30)}{face([[0, 0, 0], [0, L, 0], [0, L, x], [0, 0, x]], 38)}{face([[L, 0, 0], [L, L, 0], [L, L, x], [L, 0, x]], 66)}{face([[0, L, 0], [L, L, 0], [L, L, x], [0, L, x]], 52)}</g>;
}
/** Köşelerinden x’lik kareler kesilen karton, ondan yapılan kutu ve hacmin izi. */
function Kutu({ s, set }) {
  const { x, lo, hi } = s; const U = 16.4; const [ox, oy, W] = [14, 10, 12 * U]; const c = x * U; const L = 12 - 2 * x; const V = box(x); const slope = L * (12 - 6 * x); const best = Math.abs(x - 2) < 1e-9; const color = best ? 'green' : 'warn'; const w = 0.7;
  return <>
    <Stage h={244} label={`Kesilen kare ${one(x)}, taban ${one(L)}’e ${one(L)}, hacim ${one(V)}`}>
      {[[c, 0, L * U, c], [c, W - c, L * U, c], [0, c, c, L * U], [W - c, c, c, L * U]].map(([dx, dy, a, b], i) => <rect key={i} x={ox + dx} y={oy + dy} width={a} height={b} fill={soft('warn', 34)} stroke={tone('warn')} strokeWidth="1.6" />)}
      <Tile x={ox + c} y={oy + c} w={L * U} h={L * U} rx={0} color="slate" size={16} label={L >= 5 ? `${one(L)} × ${one(L)}` : ''} />
      {[[0, 0], [W - c, 0], [0, W - c], [W - c, W - c]].map(([dx, dy], i) => <g key={i}><rect x={ox + dx} y={oy + dy} width={c} height={c} fill="var(--surface)" stroke={tone('bad')} strokeWidth="1.8" strokeDasharray="6 5" /></g>)}
      <T x={ox + W / 2} y={232} size={14} bold color="bad">{`kesilen kare: ${one(x)}`}</T><Bin L={L} x={x} /><T x={420} y={232} size={15} bold color={color}>{`hacim ${one(V, 1)}`}</T><Line from={[262, 110]} to={[284, 110]} color="slate" width={3} /><Line from={[276, 102]} to={[284, 110]} color="slate" width={3} /><Line from={[276, 118]} to={[284, 110]} color="slate" width={3} />
    </Stage>
    <Plot x={[0, 6.3]} y={[0, 150]} height={230} xTickStep={1} yTickStep={50} xLabel="x" yLabel="V" ariaLabel={`Hacim izi ${one(lo)} ile ${one(hi)} arasında; x = ${one(x)} için ${one(V)}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'fn', f: box, domain: [lo, hi], color: 'navy', width: 4.4 }, { type: 'segment', from: [x - w, V - w * slope], to: [x + w, V + w * slope], color, width: 3.6 }, { type: 'point', x, y: V, color, r: 8 },
    ]} />
    <Range label="kesilen karenin kenarı $x$" value={x} min={0.5} max={5.5} step={0.5} onChange={(v) => set({ x: v, lo: Math.min(lo, v), hi: Math.max(hi, v) })} format={(v) => one(v, 1)} color="warn" />
    <Live color={color}>{`$V = ${tex(cut(x))} \\cdot ${tex(cut(L))}^2 = ${tex(cut(V))}$. ${best ? "$V'(2) = 0$: teğet yatay. **En büyük kutu.**" : `$V'(${tex(cut(x))}) = ${tex(cut(slope))}$: $x$ büyüyünce hacim ${slope > 0 ? 'artıyor' : 'azalıyor'}.`}`}</Live>
  </>;
}

export default { yon: Yon, iz: Iz, kubik: Kubik, aralik: Aralik, kutu: Kutu };
