import Plot from '../../kit/Plot.jsx';
import { Act, Card, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, scaleOf, soft, tone, trace, useAnim } from '../kit.jsx';
import { about, coef, ek, equals, poly, range, roughly, signed, tex } from '../make.js';
import { MIX, STEPS, TRAIL, WAVE, box, bumps, climb, far, path, spots, sure, turn, wave, winner } from '../topics/turev-uygulamalari.js';
import { Kutular } from './limit.jsx';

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
    <Live color={color}>{at ? `$f'(${tex(cut(x))}) = 0$: ${at}.` : `$f'(${tex(cut(x))}) ${equals(k)}$, ${k > 0 ? 'pozitif: $f$ **çıkıyor**' : 'negatif: $f$ **iniyor**'}. Alttaki teğetin eğimi bu sayı.`}</Live>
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
    <Live color={color}>{`$f'(x) = ${poly([cut(b), cut(2 * a), 3])}$, $\\Delta = ${tex(cut(D, 0))}$. ${two ? `Kökler ${roughly(R)}${one(R[0])} ve ${one(R[1])}: $f$ bu aralıkta azalıyor.` : R.length ? `Tek kök ${about(R[0])}: parabol eksene değiyor, $f$ **daima artan**.` : 'Kök yok: $f$ **daima artan**.'}`}</Live>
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
    <Live color="navy">{`En büyük değer ${top ? `**${PLACE[top]}** adayında: ${about(P.find((p) => p.id === top).y)}` : 'iki adayda birden'}. En küçük değer ${low ? `**${PLACE[low]}** adayında: ${about(P.find((p) => p.id === low).y)}` : 'iki adayda birden'}.`}</Live>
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
    <Stage h={244} label={`Kesilen kare ${one(x)}, kare tabanın kenarı ${one(L)}, hacim ${one(V)}`}>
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

const STEEP = { up: [(x) => 4 + 0.2 * x, (x) => x ** 3], down: [(x) => 5 - 0.2 * x, (x) => 40 / x ** 3] };
const GLUE = { xf: (f) => (x) => x * f(x), kare: (f) => (x) => f(x) ** 2, ters: (f) => (x) => 1 / f(x), bolu: (f) => (x) => f(x) / x, arti: (f) => (x) => f(x) + x, cikar: (f) => (x) => f(x) - x };
const TERMS = { xf: ['f(x)', 'x · f′(x)'], kare: ['2 · f(x) · f′(x)'], ters: ['−f′(x) ÷ [f(x)]²'], bolu: ['x · f′(x)', '−f(x)'], arti: ['f′(x)', '1'], cikar: ['f′(x)', '−1'] };
/** f’nin kuralı yok, yalnız işareti ve yönü var. Türevin parçalarının işareti ile iki uç örnek (yatık ve dik f) yan yana durur. */
function Hukum({ s, set }) {
  const { k, s: sg, d } = s; const m = MIX[k]; const parts = m.parts(sg, d); const v = sure(parts); const F = sg > 0 ? STEEP[d > 0 ? 'up' : 'down'] : STEEP[d > 0 ? 'down' : 'up'].map((f) => (x) => -f(x));
  const G = F.map((f) => GLUE[m.id](f)); const up = G.map((g) => g(3.2) > g(0.8)); const flat = G.map((g) => { const [lo, hi] = [Math.min(g(0.8), g(3.2)), Math.max(g(0.8), g(3.2))]; return (x) => 0.1 + (0.8 * (g(x) - lo)) / (hi - lo); }); const word = (w) => (w ? 'artıyor' : 'azalıyor'); const color = v ? 'green' : 'bad'; const w = 552 / (parts.length + 1); const name = m.tex.replace(/\(x\)/g, '');
  return <>
    <Stage h={96} label={`Türevin parçaları: ${TERMS[m.id].map((t, i) => `${t} ${parts[i] > 0 ? 'artı' : 'eksi'}`).join(', ')}. ${v ? `Kesin ${v > 0 ? 'artan' : 'azalan'}` : 'Kesin değil'}`}>
      {TERMS[m.id].map((t, i) => <Card key={t} x={4 + w * i} y={3} w={w - 8} h={90} title={t} value={parts[i] > 0 ? '+' : '−'} color={parts[i] > 0 ? 'green' : 'red'} size={24} />)}
      <Card x={4 + w * parts.length} y={3} w={w - 8} h={90} title="sonuç" value={v ? `kesin ${v > 0 ? 'artan ↗' : 'azalan ↘'}` : 'kesin değil'} color={v ? 'green' : 'bad'} strong size={16} />
    </Stage>
    <Plot x={[0.5, 3.5]} y={[-0.05, 1.05]} height={210} xTickStep={100} yTickStep={100} xLabel="x" axisLabelsAtEdge ariaLabel={`Yatık f ile sonuç ${word(up[0])}, dik f ile sonuç ${word(up[1])}`} items={[
      { type: 'fn', f: flat[0], domain: [0.8, 3.2], color: 'blue', width: 4.4 }, { type: 'fn', f: flat[1], domain: [0.8, 3.2], color: 'warn', width: 4.4 },
    ]} />
    <Stage h={34} label="Mavi: yatık f ile. Turuncu: dik f ile."><Line from={[60, 17]} to={[92, 17]} color="blue" width={5} /><T x={102} y={17} dy=".35em" size={14} anchor="start">yatık bir f ile</T><Line from={[320, 17]} to={[352, 17]} color="warn" width={5} /><T x={362} y={17} dy=".35em" size={14} anchor="start">dik bir f ile</T></Stage>
    <Pills label="ifade" value={k} onChange={(x) => set({ k: x })} options={[[0, 'x · f'], [1, 'f²'], [2, '1/f'], [3, 'f/x'], [4, 'f + x'], [5, 'f − x']]} />
    <Tools><Pills label="$f$" value={sg} onChange={(x) => set({ s: x })} options={[[1, 'pozitif'], [-1, 'negatif']]} /><Pills label="yönü" value={d} onChange={(x) => set({ d: x })} options={[[1, 'artan'], [-1, 'azalan']]} /></Tools>
    <Live color={color}>{v ? `${parts.length > 1 ? 'İki parça da' : 'Türev hep'} ${v > 0 ? 'artı' : 'eksi'}: $f$ hangi kural olursa olsun $${name}$ **${v > 0 ? 'artan' : 'azalan'}**.` : `Parçalar zıt işaretli. Yatık $f$ ile $${name}$ ${word(up[0])}, dik $f$ ile ${word(up[1])}: **kesin değil**.`}</Live>
  </>;
}

/** ax² + bx + 2 ile türevi: türevin her yerde 0 olması için iki katsayı da 0 olmalı. */
function Sabit({ s, set }) {
  const { a, b } = s; const flat = !a && !b; const at = a ? -b / (2 * a) : null; const color = flat ? 'green' : 'warn';
  return <>
    <Plot x={[-4.2, 4.2]} y={[-5, 8]} height={300} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={flat ? 'f yatay bir doğru, türevi her yerde 0' : `f eğrisi ve türevinin doğrusu; türev ${at === null ? 'hiçbir yerde 0 değil' : `yalnız x = ${one(at)} için 0`}`} items={[
      { type: 'fn', f: (x) => 2 * a * x + b, color: 'warn', width: 3.4 }, { type: 'fn', f: (x) => a * x * x + b * x + 2, color: 'navy', width: 4.4 }, ...(at !== null && Math.abs(at) < 4 ? [{ type: 'vline', x: at, color: 'line', width: 2 }, { type: 'point', x: at, y: 0, color: 'warn', r: 8 }] : []),
    ]} />
    <Kutular label={`x kareli terimin katsayısı ${one(a)}, x’in katsayısı ${one(b)}`} items={[['x²’nin katsayısı', one(a), a ? 'warn' : 'green', true], ['x’in katsayısı', one(b), b ? 'warn' : 'green', true], ['f′ = 0 olan yer', flat ? 'her x' : at === null ? 'yok' : `x = ${one(at)}`, color, true]]} />
    <Tools><Stepper label="$x^2$’nin katsayısı" value={a} min={-1} max={1} step={0.5} onChange={(v) => set({ a: v })} color="slate" /><Stepper label="$x$’in katsayısı" value={b} min={-2} max={2} onChange={(v) => set({ b: v })} color="slate" /></Tools>
    <Live color={color}>{flat ? '$f(x) = 2$. $x$’li terim kalmadı: her noktada yükseklik 2, eğim 0.' : a ? `Türev (turuncu) yalnız $x = ${tex(cut(at))}$ için 0. “Her $x$ için” değil.` : `$x^2$ gitti ama $${coef(b, 'x')}$ kaldı: türev her yerde ${say(b)}, 0 değil.`}</Live>
  </>;
}

const HILL = wave([-3, 1, 5], [-1, 3]);
/** Soldan sağa yürüdükçe f’nin işareti (yer), f′ işareti (yön) ve çarpımları şerit şerit yazılır. */
function Isaret({ s, set }) {
  const { x, hi, k } = s; const xs = scaleOf(-4, 6, 96, 548); const turnAt = [-1, 3]; const zero = k ? [0] : [-3, 1, 5]; const place = k ? (v) => Math.sign(v) : (v) => Math.sign(HILL(v)); const way = (v) => (v > -1 && v < 3 ? -1 : 1); const cuts = [-4, ...[...zero, ...turnAt].sort((a, b) => a - b), 6];
  const rows = [[k ? 'x' : 'f', zero, place], ['f′', turnAt, way], ['çarpım', [...zero, ...turnAt].sort((a, b) => a - b), (v) => place(v) * way(v)]]; const shade = (v) => (v > 0 ? 'green' : 'red'); const edge = zero.includes(x) ? 'zero' : turnAt.includes(x) ? 'turn' : ''; const h = 0.01; const m = (HILL(x + h) - HILL(x - h)) / (2 * h); const [p, q] = [place(x), way(x)]; const word = (v) => (v > 0 ? 'artı' : 'eksi');
  return <>
    <Plot x={[-4.3, 6.3]} y={[-2.7, 2.7]} height={250} xTickStep={1} yTickStep={100} xLabel="x" yLabel="f" ariaLabel={`f grafiği; x = ${one(x)} için eğri ${HILL(x) > 0 ? 'eksenin üstünde' : 'eksenin altında'} ve ${way(x) > 0 ? 'çıkıyor' : 'iniyor'}`} items={[
      ...cuts.slice(1).flatMap((b, i) => { const mid = (cuts[i] + b) / 2; return [{ type: 'fn', f: HILL, domain: [cuts[i], b], color: shade(place(mid) * way(mid)), width: 4.6 }]; }),
      { type: 'segment', from: [x - 0.7, HILL(x) - 0.7 * m], to: [x + 0.7, HILL(x) + 0.7 * m], color: 'warn', width: 3.4 }, { type: 'point', x, y: HILL(x), color: 'navy', r: 8 },
    ]} />
    <Stage h={134} label={`${k ? 'x' : 'f'}, f türevi ve çarpımlarının işaretleri; ${one(hi)} noktasına kadar dolduruldu`}>
      {rows.map(([name, at, of], i) => { const y = 6 + 42 * i; const B = [-4, ...at, 6]; return <g key={name}><T x={88} y={y + 16} dy=".35em" size={15} bold anchor="end">{name}</T><rect x={xs(-4)} y={y} width={xs(6) - xs(-4)} height={32} rx={6} fill={soft('slate', 10)} />
        {B.slice(1).map((b, j) => { const [l, r] = [xs(B[j]), xs(Math.min(b, hi))]; if (r <= l) return null; const v = of((B[j] + b) / 2); return <g key={b}><rect x={l + 1} y={y} width={r - l - 2} height={32} rx={6} fill={soft(shade(v), i === 2 ? 60 : 30)} stroke={tone(shade(v))} strokeWidth="1.6" />{r - l > 24 && <T x={(l + r) / 2} y={y + 16} dy=".35em" size={18} bold color={i === 2 ? 'surface' : shade(v)}>{v > 0 ? '+' : '−'}</T>}</g>; })}</g>; })}
    </Stage>
    <Range label="$x$" value={x} min={-4} max={6} step={0.5} onChange={(v) => set({ x: v, hi: Math.max(hi, v) })} format={(v) => one(v, 1)} color="navy" />
    <Pills label="çarpım" value={k} onChange={(v) => set({ k: v })} options={[[0, 'f · f′'], [1, 'x · f′']]} />
    <Live color={edge ? 'navy' : shade(p * q)}>{edge === 'zero' ? (k ? '$x = 0$: çarpım 0. Buradan sonra $x$ artı.' : `Eğri ekseni kesiyor: $f(${x}) = 0$, çarpım 0. Ama eğri burada yatay değil; $f'(${x})$ 0 olmaz.`) : edge ? `Teğet yatay: $f'(${x}) = 0$, çarpım 0. Yön burada değişiyor.` : `${k ? `$x$ ${word(p)}` : `Eğri eksenin ${p > 0 ? 'üstünde' : 'altında'}: $f$ ${word(p)}`}. Eğri ${q > 0 ? 'çıkıyor' : 'iniyor'}: $f'$ ${word(q)}. Çarpım **${word(p * q)}**.`}</Live>
  </>;
}

const RISE = climb(STEPS, 1);
/** Üstte basamaklı f′, altta ondan biriken f: her dikdörtgenin alanı, o aralıktaki yükselme ya da iniştir. */
function Basamak({ s, set }) {
  const { x } = s; const gain = STEPS.map(([a, b, m]) => m * Math.max(0, Math.min(x, b) - a)); const seen = STEPS.filter(([a]) => x > a); const y = RISE(x); const path = [[0, 1], ...seen.map(([, b]) => [Math.min(x, b), RISE(Math.min(x, b))])]; const shade = (m) => (m > 0 ? 'green' : 'red');
  return <>
    <Plot x={[-0.4, 8.5]} y={[-2.9, 3.9]} height={200} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f′" ariaLabel="Türevin grafiği: 0 ile 2 arası 3, 2 ile 5 arası eksi 2, 5 ile 8 arası 1" items={[
      ...seen.map(([a, b, m]) => ({ type: 'rect', x: a, y: Math.min(0, m), w: Math.min(x, b) - a, h: Math.abs(m), color: shade(m), opacity: 0.28 })), ...STEPS.map(([a, b, m]) => ({ type: 'segment', from: [a, m], to: [b, m], color: 'blue', width: 4.6 })), { type: 'vline', x, color: 'line', width: 2 },
    ]} />
    <Plot x={[-0.4, 8.5]} y={[-0.4, 8]} height={220} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`f grafiği 0’da 1 yüksekliğinden başlıyor; x = ${one(x)} için yükseklik ${one(y)}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'poly', points: path, color: 'navy', width: 4.6 }, { type: 'point', x: 0, y: 1, color: 'navy', r: 6 }, { type: 'point', x, y, color: seen.length ? shade(seen.at(-1)[2]) : 'navy', r: 9 },
    ]} />
    <Kutular label={`Aralıklardaki değişimler ${gain.map((g) => one(g)).join(', ')}`} items={STEPS.map(([a, b, m], i) => [`${a}–${b} arası`, x > a ? `${gain[i] > 0 ? '+' : '−'}${one(Math.abs(gain[i]))}` : '?', x > a ? shade(m) : 'slate', x > a])} />
    <Range label="$x$" value={x} min={0} max={8} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color={seen.length ? shade(seen.at(-1)[2]) : 'navy'}>{x ? `$f(${tex(cut(x))}) = 1 ${seen.map((_, i) => signed(cut(gain[i]))).join(' ')} = ${tex(cut(y))}$. Dikdörtgenin eni süre, boyu eğim.` : '$f(0) = 1$ verilmiş. Buradan yürümeye başla.'}</Live>
  </>;
}

const FOLD = (x) => Math.abs(x * x - 2 * x - 3); const RAMP = (x) => (x - 1) ** 3 / 8 + 4;
/** Uç değer için yön değişsin yeter: köşede türev yok ama uç var; düz geçişte türev 0 ama uç yok. */
function Kat({ s, set }) {
  const { k, x } = s; const f = k ? RAMP : FOLD; const corner = !k && (x === -1 || x === 3); const [l, r] = [f(x) - f(x - 0.01) > 0, f(x + 0.01) - f(x) > 0]; const m = (f(x + 0.001) - f(x - 0.001)) / 0.002; const kind = l === r ? '' : l ? 'max' : 'min'; const flat = !corner && Math.abs(m) < 1e-4; const runs = k ? [[-3.4, 5.4, 1]] : [[-3.4, -1, -1], [-1, 1, 1], [1, 3, -1], [3, 5.4, 1]];
  return <>
    <Plot x={[-3.4, 5.4]} y={[-1.6, 12.6]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`x = ${one(x)} için soldan ${l ? 'çıkış' : 'iniş'}, sağdan ${r ? 'çıkış' : 'iniş'}; ${kind ? `yerel ${kind === 'max' ? 'maksimum' : 'minimum'}` : 'uç değer yok'}`} items={[
      ...runs.map(([a, b, v]) => ({ type: 'fn', f, domain: [a, b], color: v > 0 ? 'green' : 'red', width: 4.8 })), ...(corner ? [] : [{ type: 'segment', from: [x - 0.8, f(x) - 0.8 * m], to: [x + 0.8, f(x) + 0.8 * m], color: 'warn', width: 3.2 }]), { type: 'point', x, y: f(x), color: kind ? 'navy' : 'warn', r: kind ? 10 : 7 },
    ]} />
    <Kutular label={`Soldan ${l ? 'çıkış' : 'iniş'}, türev ${corner ? 'yok' : one(m)}, sağdan ${r ? 'çıkış' : 'iniş'}`} items={[['soldan', l ? 'çıkış ↗' : 'iniş ↘', l ? 'green' : 'red', true], ['türev', corner ? 'yok' : one(m), corner ? 'bad' : 'warn', false], ['sağdan', r ? 'çıkış ↗' : 'iniş ↘', r ? 'green' : 'red', true]]} />
    <Pills label="eğri" value={k} onChange={(v) => set({ k: v })} options={[[0, 'katlanmış parabol'], [1, 'düz geçişli eğri']]} />
    <Range label="$x$" value={x} min={-3} max={5} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color={kind ? 'navy' : flat ? 'bad' : 'warn'}>{corner ? 'Köşe: türev **yok**. Yine de iniş çıkışa dönüyor: **yerel minimum**.' : flat && kind ? 'Türev 0 ve çıkış inişe dönüyor: **yerel maksimum**.' : flat ? 'Türev 0, ama iki yanda da çıkış var: uç değer **yok**.' : `Sağında da solunda da yol ${l ? 'çıkıyor' : 'iniyor'}: burada uç değer yok.`}</Live>
  </>;
}

/** Ekstremum noktası iki bilgi verir: eğri noktadan geçer (yükseklik) ve orada yataydır (eğim). */
function Hedef({ s, set }) {
  const { a, b } = s; const f = (x) => x ** 3 + a * x * x + b * x + 2; const [h, m] = [cut(f(2)), cut(12 + 4 * a + b)]; const [u, v] = [Math.abs(h + 2) < 0.01, Math.abs(m) < 0.01];
  return <>
    <Plot x={[-3, 5]} y={[-19, 21]} height={320} xTickStep={1} yTickStep={5} xLabel="x" yLabel="f" ariaLabel={`Hedef nokta 2, eksi 2. Eğri x = 2 için ${one(h)} yüksekliğinde ve eğimi ${one(m)}`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'point', x: 2, y: -2, color: 'ok', r: 13, hollow: true }, { type: 'fn', f, color: 'navy', width: 4.4 },
      { type: 'segment', from: [1.1, h - 0.9 * m], to: [2.9, h + 0.9 * m], color: v ? 'green' : 'warn', width: 4 }, { type: 'point', x: 2, y: h, color: u ? 'green' : 'bad', r: 7 }, ...(u && v ? [] : [{ type: 'text', x: 2, y: -2, text: 'hedef', color: 'ok', dx: 20, dy: 34 }]),
    ]} />
    <Kutular label={`Yükseklik ${one(h)}, hedef eksi 2. Eğim ${one(m)}, hedef 0`} items={[['f(2), hedef −2', one(h), u ? 'green' : 'bad', true], ['f′(2), hedef 0', one(m), v ? 'green' : 'warn', true]]} />
    <Tools><Stepper label="$a$" value={Math.round(a)} min={-5} max={3} onChange={(x) => set({ a: x })} color="blue" /></Tools>
    <Range label="$b$" value={b} min={-12} max={9} onChange={(x) => set({ b: x })} format={(x) => one(x, 0)} color="blue" />
    <Live color={u && v ? 'green' : u ? 'warn' : 'bad'}>{u && v ? "$f(2) = -2$ ve $f'(2) = 0$. Eğri hedeften geçiyor ve orada **yatay**." : u ? `Eğri hedeften geçiyor, ama orada eğim ${one(m)}: ne tepe ne çukur.` : v ? `$x = 2$’de teğet yatay, ama yükseklik ${one(h)}; hedef $-2$.` : `Yükseklik ${one(h)}, eğim ${one(m)}: ikisi de tutmuyor.`}</Live>
  </>;
}

/** Değen kök kareli, kesen kök tek; boyu y eksenindeki nokta belirler. Silik eğri hedeftir. */
function Kokler({ s, set }) {
  const { d, k } = s; const c = d === 2 ? -1 : 2; const f = (x) => k * (x - d) ** 2 * (x - c); const y = cut(f(0)); const fit = d === 2; const done = fit && k === 0.5; const lead = { '-0.5': '-\\dfrac{1}{2}', 0.5: '\\dfrac{1}{2}', 1: '' }[k];
  return <>
    <Plot x={[-2, 3.5]} y={[-3.4, 4.6]} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Senin eğrin ${say(d)} noktasında eksene değiyor, ${say(c)} noktasında kesiyor, y eksenini ${one(y)} noktasında kesiyor. Hedef eğri 2 noktasında değiyor, eksi 1 noktasında kesiyor, y eksenini 2 noktasında kesiyor`} items={[
      { type: 'fn', f: (x) => 0.5 * (x - 2) ** 2 * (x + 1), color: done ? 'ok' : 'line', width: 10 }, { type: 'fn', f, color: 'navy', width: 3.6 }, { type: 'point', x: d, y: 0, color: fit ? 'green' : 'bad', r: 8 }, { type: 'point', x: c, y: 0, color: fit ? 'green' : 'bad', r: 8 }, { type: 'point', x: 0, y, color: y === 2 ? 'green' : 'warn', r: 8 },
    ]} />
    <Kutular label={`Değen kök ${say(d)}, kesen kök ${say(c)}, y ekseninde ${one(y)}`} items={[['kareli kök', say(d), fit ? 'green' : 'bad', true], ['tek kök', say(c), fit ? 'green' : 'bad', true], ['f(0), hedef 2', one(y), y === 2 ? 'green' : 'warn', true]]} />
    <Tools><Pills label="kareli kök" value={d} onChange={(v) => set({ d: v })} options={[[-1, '−1'], [2, '2']]} /><Pills label="baş katsayı" value={k} onChange={(v) => set({ k: v })} options={[[-0.5, '−½'], [0.5, '½'], [1, '1']]} /></Tools>
    <Live color={done ? 'green' : fit ? 'warn' : 'bad'}>{`$f(x) = ${lead}(x ${signed(-d)})^2(x ${signed(-c)})$. ${done ? 'Silik eğrinin tam üstünde.' : fit ? `Kökler doğru yerde; $y$ eksenini 2 yerine ${one(y)} noktasında kesiyor.` : `${say(d)} noktasında eksene **değip dönüyor**; silik eğri orada kesip geçiyor.`}`}</Live>
  </>;
}

const TILT = (x) => WAVE(x) + 1;
/** x³ − 3x + 1 = c denkleminin farklı kökleri. */
const meets = (c) => {
  const q = (c - 1) / 2; if (Math.abs(q) > 1) return [Math.sign(q) * 2 * Math.cosh(Math.acosh(Math.abs(q)) / 3)];
  const u = Math.acos(q) / 3; return [0, 1, 2].map((i) => 2 * Math.cos(u + (2 * Math.PI * i) / 3)).sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 1e-3);
};
/** Yatay doğru tepe ile çukurun arasındayken üç, değerken iki, dışındayken bir ortak nokta vardır. */
function Yatay({ s, set }) {
  const { c } = s; const at = meets(c); const n = at.length; const color = { 1: 'slate', 2: 'warn', 3: 'green' }[n]; const line = { 1: 'navy', 2: 'warn', 3: 'green' }[n];
  return <>
    <Plot x={[-2.7, 2.7]} y={[-4.4, 6.4]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Tepesi 3, çukuru eksi 1 olan eğri ile y = ${one(c)} doğrusunun ${n} ortak noktası var`} items={[
      { type: 'rect', x: -2.7, y: -1, w: 5.4, h: 4, color: 'green', opacity: 0.13 }, { type: 'fn', f: TILT, color: 'navy', width: 4.2 }, { type: 'segment', from: [-2.7, c], to: [2.7, c], color: line, width: 4 }, ...at.map((x) => ({ type: 'point', x, y: c, color: line, r: 9 })),
    ]} />
    <Kutular label={`Tepe 3, çukur eksi 1, ortak nokta sayısı ${n}`} items={[['tepe', '3', 'navy', false], ['doğru', `y = ${one(c)}`, color, true], ['çukur', '−1', 'navy', false], ['ortak nokta', String(n), color, true]]} />
    <Range label="doğrunun yüksekliği" value={c} min={-3} max={5} onChange={(v) => set({ c: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color={color}>{n === 3 ? 'Doğru tepe ile çukurun **arasında** (yeşil şerit): 3 ortak nokta, yani 3 farklı kök.' : n === 2 ? `Doğru ${c > 1 ? 'tepeye' : 'çukura'} **değiyor**: iki kök üst üste bindi, 2 ortak nokta kaldı.` : `Doğru ${c > 1 ? 'tepenin üstünde' : 'çukurun altında'}: yalnız 1 ortak nokta.`}</Live>
  </>;
}

const DIP = (x) => x * x - 3 * x + 1;
/** Koordinatları toplamı aynı olan noktalar x + y = c doğrusunda; doğru eğriye değince toplam en küçük. */
function Egik({ s, set }) {
  const { x } = s; const c = cut(x + DIP(x), 3); const other = cut(2 - x, 3); const best = Math.abs(x - 1) < 1e-6; const own = Math.abs(x - 1.5) < 1e-6; const color = best ? 'green' : 'warn';
  return <>
    <Plot x={[-1.8, 4.8]} y={[-2.4, 6.4]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Eğride apsisi ${one(x)} olan noktanın koordinatları toplamı ${one(c)}; aynı toplamı veren doğru ${best ? 'eğriye değiyor' : 'eğriyi iki noktada kesiyor'}`} items={[
      { type: 'line', a: 1, b: 1, c, color, width: 3.4 }, { type: 'fn', f: DIP, color: 'navy', width: 4.2 }, ...(best ? [] : [{ type: 'point', x: other, y: DIP(other), color: 'line', r: 8 }]), { type: 'point', x, y: DIP(x), color, r: 9, snap: 0.5, aria: 'Eğri üzerindeki nokta', onDrag: (v) => set({ x: Math.min(3, Math.max(-1, v)) }) },
    ]} />
    <Kutular label={`x ${one(x)}, f(x) ${one(DIP(x))}, toplam ${one(c)}`} items={[['x', one(x), 'slate', false], ['f(x)', one(DIP(x)), 'navy', false], ['x + f(x)', one(c), color, true]]} />
    <Range label="$x$" value={x} min={-1} max={3} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color={color}>{best ? "$x + y = 0$ doğrusu eğriye yalnız **değiyor**: toplam bundan küçük olamaz. Burada $f'(1) = -1$." : own ? 'Burası eğrinin kendi çukuru: $f$ en küçük, ama toplam 0,25. **Toplamın** en küçüğü burada değil.' : `$x + y = ${tex(c)}$ doğrusu eğriyi iki yerde kesiyor: ikisinde de toplam ${one(c)}. Doğruyu aşağı kaydırabilirsin.`}</Live>
  </>;
}

const SHARE = [[1, 1, 'x \\cdot y'], [2, 1, 'x^2 \\cdot y'], [1, 2, 'x \\cdot y^2'], [3, 1, 'x^3 \\cdot y']];
/** x + y = 12: her harf üssü kadar parçaya bölünür; bütün parçalar eşitken çarpım en büyüktür. */
function Paylas({ s, set }) {
  const { k, x } = s; const [m, n, name] = SHARE[k]; const y = cut(12 - x); const G = (t) => t ** m * (12 - t) ** n; const top = (12 * m) / (m + n); const best = Math.abs(x - top) < 1e-6; const U = 44; const color = best ? 'green' : 'warn'; const pow = (v, p) => `${tex(cut(v))}${p > 1 ? `^${p}` : ''}`;
  const parts = [...range(0, m - 1).map((i) => [16 + (x / m) * U * i, x / m, 'blue']), ...range(0, n - 1).map((i) => [16 + (x + (y / n) * i) * U, y / n, 'warn'])];
  return <>
    <Stage h={112} label={`x = ${one(x)}, ${m} parça; y = ${one(y)}, ${n} parça`}>
      <T x={16 + (x * U) / 2} y={22} size={16} bold color="blue">{`x = ${one(x)}`}</T><T x={16 + (x + y / 2) * U} y={22} size={16} bold color="warn">{`y = ${one(y)}`}</T>
      {parts.map(([at, v, c], i) => <Tile key={i} x={at + 1.5} y={38} w={v * U - 3} h={64} rx={8} color={best ? 'green' : c} strong={best} size={18} label={v * U > 60 ? one(v, 1) : ''} />)}
    </Stage>
    <Plot x={[0, 12]} y={[0, G(top) * 1.18]} height={200} xTickStep={2} yTickStep={1e6} xLabel="x" ariaLabel={`Çarpımın grafiği; x = ${one(x)} için ${one(G(x))}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'fn', f: G, color: 'navy', width: 4 }, { type: 'point', x, y: G(x), color, r: 9 },
    ]} />
    <Range label="$x$" value={x} min={1} max={11} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="blue" />
    <Pills label="çarpım" value={k} onChange={(v) => set({ k: v })} options={SHARE.map(([, , t], i) => [i, `$${t}$`])} />
    <Live color={color}>{`$${name} = ${pow(x, m)} \\cdot ${pow(y, n)} = ${tex(cut(G(x)))}$. ${best ? `Parçaların hepsi ${one(top / m)}: çarpım **en büyük**.` : `Bir $x$ parçası ${about(x / m)}, bir $y$ parçası ${about(y / n)}: eşit değil, çarpım büyüyebilir.`}`}</Live>
  </>;
}

const COST = (x) => x + 36 / x;
/** Artan parça x, azalan parça 36/x: toplam, birinin kazandırdığı ötekinin götürdüğüne eşitken en küçük. */
function Takas({ s, set }) {
  const { x } = s; const best = Math.abs(x - 6) < 1e-6; const color = best ? 'green' : 'navy'; const left = x < 6; const drop = left ? 36 / x - 36 / (x + 1) : 36 / (x - 1) - 36 / x;
  return <>
    <Plot x={[0, 14.5]} y={[0, 21.5]} height={310} xTickStep={2} yTickStep={4} xLabel="x" ariaLabel={`x = ${one(x)}: artan parça ${one(x)}, azalan parça ${one(36 / x)}, toplam ${one(COST(x))}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'fn', f: (v) => v, color: 'blue', width: 3.4 }, { type: 'fn', f: (v) => 36 / v, domain: [1.6, 14.5], color: 'warn', width: 3.4 }, { type: 'fn', f: COST, domain: [1.7, 14.5], color: 'navy', width: 4.6 },
      { type: 'point', x, y: x, color: 'blue', r: 7 }, { type: 'point', x, y: 36 / x, color: 'warn', r: 7 }, { type: 'point', x, y: COST(x), color, r: 9 },
    ]} />
    <Kutular label={`Artan parça ${one(x)}, azalan parça ${one(36 / x)}, toplam ${one(COST(x))}`} items={[['artan: x', one(x), 'blue', best], ['azalan: 36 ÷ x', one(36 / x), 'warn', best], ['toplam', one(COST(x)), color, true]]} />
    <Range label="$x$" value={x} min={2} max={14} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color={color}>{best ? 'İki eğri kesişti: iki parça da 6. Toplam **en küçük**, 12.' : `$x$’i 1 ${left ? 'büyüt' : 'küçült'}: mavi parça 1 ${left ? 'artar' : 'azalır'}, turuncu parça ${about(drop)} ${left ? 'azalır' : 'artar'}. Toplam **küçülür**.`}</Live>
  </>;
}

/** Duvar dibinde 24 metre tel: tel ikiye bölünüp yarısı dik kenarlara, yarısı karşı kenara gidince alan en büyük. */
function Cit({ s, set }) {
  const { x } = s; const w = cut(24 - 2 * x); const A = cut(x * w); const best = Math.abs(x - 6) < 1e-6; const color = best ? 'green' : 'warn'; const U = 14.6; const [L, W, H] = [186 - (w * U) / 2, w * U, x * U]; const B = 22;
  return <>
    <Stage h={206} label={`Dik kenarlar ${one(x)} metre, karşı kenar ${one(w)} metre, alan ${one(A)} metrekare`}>
      <rect x={14} y={4} width={344} height={18} fill={soft('slate', 46)} stroke={tone('slate')} strokeWidth="1.6" />{range(0, 7).map((i) => <Line key={i} from={[36 + 43 * i, 5]} to={[36 + 43 * i, 21]} color="slate" width={1.4} />)}
      <rect x={L} y={22} width={W} height={H} fill={soft(color, 24)} /><path d={`M${L},22V${22 + H}H${L + W}V22`} fill="none" stroke={tone('navy')} strokeWidth="5" strokeLinejoin="round" />
      <T x={186} y={22 + H + 8} dy=".85em" size={15} bold color="warn">{`karşı kenar ${one(w)}`}</T>
      <Card x={380} y={14} w={174} h={72} title="dik kenar x" value={`${one(x)} m`} color="blue" /><Card x={380} y={98} w={174} h={84} title="alan" value={`${one(A)} m²`} color={color} strong size={20} />
    </Stage>
    <Stage h={100} label={`24 metre telin ${one(2 * x)} metresi dik kenarlarda, ${one(w)} metresi karşı kenarda`}>
      <Tile x={16} y={36} w={2 * x * B - 2} h={46} rx={8} color={best ? 'green' : 'blue'} strong={best} size={15} label={x > 2 ? `dikler ${one(2 * x)}` : one(2 * x)} /><Tile x={16 + 2 * x * B} y={36} w={w * B} h={46} rx={8} color={best ? 'green' : 'warn'} strong={best} size={15} label={w > 4 ? `karşı ${one(w)}` : one(w)} />
      <Line from={[280, 24]} to={[280, 96]} color="navy" width={3} dashed /><T x={280} y={15} dy=".1em" size={12} color="navy" halo>telin ortası</T>
    </Stage>
    <Range label="dik kenar $x$" value={x} min={1} max={11} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="blue" />
    <Live color={color}>{best ? 'Telin yarısı dik kenarlara, yarısı karşı kenara gitti: $6 \\cdot 12 = 72$, **en büyük alan**.' : `Dik kenarlara ${one(2 * x)}, karşı kenara ${one(w)} metre gitti. Alan $${tex(cut(x))} \\cdot ${tex(w)} = ${tex(A)}$.`}</Live>
  </>;
}

/** Dik üçgenin içindeki dikdörtgen: artan iki üçgen katlanınca dikdörtgeni hep örter; tam örttüğü yerde alan en büyük. */
function Ucgen({ s, set, go }) {
  const { x, katla } = s; const U = 26; const at = (i, j) => [118 + U * i, 168 - U * j]; const y = 6 - 0.75 * x; const k = 1 - 2 * katla; const best = Math.abs(x - 4) < 1e-6; const A = x * y; const color = best ? 'green' : 'warn'; const shape = (list, c, p) => <path d={`${trace(list.map((q) => at(...q)))}Z`} fill={tone(c)} fillOpacity={p} stroke={tone(c)} strokeWidth="2.4" strokeLinejoin="round" />;
  return <>
    <Stage h={260} label={`Dik kenarları 8 ve 6 olan üçgenin içinde eni ${one(x)}, boyu ${one(y)} olan dikdörtgen: alanı ${one(A)}, artan üçgenlerin alanı ${one(24 - A)}`}>
      <Line from={at(0, 6)} to={at(8, 0)} color="navy" width={3} dashed={katla > 0.5} /><Line from={at(0, 0)} to={at(8.3, 0)} color="ink" width={2} /><Line from={at(0, 0)} to={at(0, 6.3)} color="ink" width={2} />
      {shape([[0, 0], [x, 0], [x, y], [0, y]], 'blue', 0.24)}{shape([[0, y], [x, y], [0, y + (6 - y) * k]], 'warn', 0.5)}{shape([[x, 0], [x, y], [x + (8 - x) * k, 0]], 'red', 0.42)}
      <T x={at(x / 2, 0)[0]} y={at(0, 0)[1] + 22} size={14} bold color="blue" halo>{one(x)}</T><T x={at(0, 0)[0] - 9} y={at(0, y / 2)[1]} dy=".35em" size={14} bold color="blue" anchor="end" halo>{one(y)}</T>
      <Card x={376} y={24} w={176} h={82} title="dikdörtgen" value={one(A)} color="blue" size={20} /><Card x={376} y={122} w={176} h={82} title="artan üçgenler" value={one(24 - A)} color={color} strong={best} size={20} />
    </Stage>
    <Range label="köşenin apsisi $x$" value={x} min={2} max={6} step={1} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="blue" />
    <Tools><Act main onClick={() => go({ ...s, katla: katla > 0.5 ? 0 : 1 }, 1100)}>{katla > 0.5 ? 'Üçgenleri aç' : 'Üçgenleri içeri katla'}</Act></Tools>
    <Live color={color}>{best ? `Artan üçgenler de 12${katla > 0.5 ? ', dikdörtgeni **tam** örttüler' : ''}. Dikdörtgen, büyük üçgenin (24) tam yarısı: **en büyük**.` : `Dikdörtgen $${tex(cut(x))} \\cdot ${tex(cut(y))} ${equals(A)}$, artan üçgenler ${one(24 - A)}. ${katla > 0.5 ? 'Katlanan üçgenlerden biri dışarı taştı: üçgenler fazla, dikdörtgen yarıdan az.' : 'Dikdörtgen yarıdan küçük.'}`}</Live>
  </>;
}

const ARCH = [{ f: (x) => 27 - x * x, at: 3, max: 108, lo: 0.5, hi: 5, view: [6, 29], step: [1, 3] }, { f: (x) => Math.sqrt(Math.max(0, 50 - x * x)), at: 5, max: 50, lo: 1, hi: 7, view: [8, 8], step: [1, 1] }];
/** Simetrik eğrinin altındaki dikdörtgen: taban 2x, yükseklik eğrinin değeri; altta alanın grafiği. */
function Egri({ s, set }) {
  const { k, x } = s; const { f, at, max, lo, hi, view, step } = ARCH[k]; const y = f(x); const A = (v) => 2 * v * f(v); const best = Math.abs(x - at) < 1e-6; const color = best ? 'green' : 'warn'; const end = k ? Math.sqrt(50) : Math.sqrt(27);
  return <>
    <Plot x={[-view[0], view[0]]} y={[k ? -0.4 : 0, view[1]]} height={270} equal={!!k} xTickStep={step[0]} yTickStep={k ? 2 : 6} xLabel="x" yLabel="y" ariaLabel={`Taban ${one(2 * x)}, yükseklik ${one(y)}, alan ${one(A(x))}`} items={[
      { type: 'rect', x: -x, y: 0, w: 2 * x, h: y, color, opacity: 0.3 }, { type: 'fn', f: k ? (v) => Math.sqrt(50 - v * v) : f, domain: k ? [-end + 1e-6, end - 1e-6] : undefined, color: 'navy', width: 4.2 }, { type: 'segment', from: [-x, 0], to: [x, 0], color: 'blue', width: 6 }, { type: 'segment', from: [x, 0], to: [x, y], color: 'red', width: 5 }, { type: 'segment', from: [-x, y], to: [x, y], color, width: 3 }, { type: 'segment', from: [-x, 0], to: [-x, y], color, width: 3 },
      { type: 'point', x: -x, y, color: 'navy', r: 6 }, { type: 'point', x, y, color: 'navy', r: 8 },
    ]} />
    <Kutular label={`Taban ${one(2 * x)}, yükseklik ${one(y)}, alan ${one(A(x))}`} items={[['taban 2x', one(2 * x), 'blue', false], ['yükseklik', one(y), 'red', false], ['alan', one(A(x)), color, true]]} />
    <Plot x={[0, end]} y={[0, max * 1.2]} height={170} xTickStep={1} yTickStep={k ? 25 : 50} xLabel="x" yLabel="A" ariaLabel={`Alanın grafiği; en büyük değer x = ${at} için ${max}`} items={[
      { type: 'vline', x, color: 'line', width: 2 }, { type: 'fn', f: A, color: 'navy', width: 4 }, { type: 'point', x, y: A(x), color, r: 9 },
    ]} />
    <Range label="köşenin apsisi $x$" value={x} min={lo} max={hi} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Pills label="eğri" value={k} onChange={(v) => set({ k: v, x: 1 })} options={[[0, 'parabol'], [1, 'yarım çember']]} />
    <Live color={color}>{best ? `Alan $2 \\cdot ${at} \\cdot ${one(y)} = ${max}$, **en büyük**. ${k ? 'Yarım çemberde $x = y$ iken oluyor.' : 'Parabolde yükseklik, tepenin (27) üçte ikisi.'}` : `Taban ${one(2 * x)}, yükseklik ${about(y)}. ${x < at ? 'Köşeyi dışarı çek: genişleme, alçalmadan daha çok kazandırıyor.' : 'Köşe fazla dışarıda: yükseklik hızla düşüyor.'}`}</Live>
  </>;
}

/** Koninin içindeki silindir: yarıçap büyüdükçe yükseklik düşer; hacimde yarıçapın karesi vardır. */
function Silindir({ s, set }) {
  const { r } = s; const h = 9 - 3 * r; const V = r * r * h; const best = Math.abs(r - 2) < 1e-6; const color = best ? 'green' : 'warn'; const U = 25; const [cx, by] = [128, 246]; const flat = 0.26; const [R, a, H] = [3 * U, r * U, h * U]; const disk = (w, y, p) => <ellipse cx={cx} cy={y} rx={w} ry={w * flat} fill={p} stroke={tone(color)} strokeWidth="2" />;
  return <>
    <Stage h={274} label={`Yarıçapı 3, yüksekliği 9 olan konide yarıçapı ${one(r)}, yüksekliği ${one(h)} olan silindir; hacmi ${one(V)} pi`}>
      <ellipse cx={cx} cy={by} rx={R} ry={R * flat} fill={soft('slate', 14)} stroke={tone('slate')} strokeWidth="2" /><path d={`M${cx - R},${by}L${cx},${by - 9 * U}L${cx + R},${by}`} fill={soft('slate', 9)} stroke={tone('slate')} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={`M${cx - a},${by - H}V${by}A${a},${a * flat} 0 0 0 ${cx + a},${by}V${by - H}`} fill={tone(color)} fillOpacity="0.32" stroke={tone(color)} strokeWidth="2.4" />{disk(a, by - H, soft(color, 46))}
      <Line from={[cx, by - H]} to={[cx + a, by - H]} color="blue" width={4} /><Line from={[cx + a, by - H]} to={[cx + a, by]} color="red" width={4} />
      <Card x={256} y={12} w={296} h={62} title="yarıçap r" value={one(r)} color="blue" /><Card x={256} y={84} w={296} h={62} title="yükseklik h = 9 − 3r" value={one(h)} color="red" /><Card x={256} y={156} w={296} h={92} title="hacim r · r · h" value={`${one(V, 1)} π`} color={color} strong size={22} />
    </Stage>
    <Range label="silindirin yarıçapı $r$" value={r} min={0.5} max={2.5} step={0.25} onChange={(v) => set({ r: v })} format={(v) => one(v)} color="blue" />
    <Live color={color}>{best ? 'Yarıçap koninin yarıçapının **üçte ikisi**, yükseklik koninin yüksekliğinin **üçte biri**: hacim en büyük, $12\\pi$.' : `Hacim $${tex(cut(r))}^2 \\cdot ${tex(cut(h))} ${equals(V)}$ ($\\pi$ ile). ${r < 2 ? 'Silindir ince: genişletince taban alanı, kaybedilen yükseklikten çok kazandırıyor.' : 'Silindir basık: yükseklik çok azaldı.'}`}</Live>
  </>;
}

/** 40 cm tel iki kareye: 10’a 10 büyük karede iki kare ile iki eş dikdörtgenin toplamı hep 100. */
function Tel({ s, set }) {
  const { x } = s; const a = cut(x / 4); const b = cut(10 - a); const S = cut(a * a + b * b); const R = cut(2 * a * b); const best = Math.abs(a - 5) < 1e-6; const color = best ? 'green' : 'warn'; const U = 21; const [ox, oy] = [14, 66]; const w = (v) => v * 13.3; const sq = (dx, dy, p, q, c, label) => <Tile x={ox + dx * U} y={oy + dy * U} w={p * U} h={q * U} rx={0} color={c} size={15} label={label} />;
  return <>
    <Stage h={284} label={`Tel ${one(x)} ve ${one(40 - x)} santimetrelik iki parça; karelerin kenarları ${one(a)} ve ${one(b)}, alanları toplamı ${one(S)}`}>
      <Line from={[14, 40]} to={[14 + w(x) - 5, 40]} color="blue" width={9} /><Line from={[14 + w(x) + 5, 40]} to={[546, 40]} color="warn" width={9} /><T x={14 + w(x) / 2} y={22} size={15} bold color="blue">{one(x)}</T><T x={14 + w(x) + w(40 - x) / 2} y={22} size={15} bold color="warn">{one(40 - x)}</T>
      {sq(0, 0, a, a, 'blue', a > 2 ? one(a * a) : '')}{sq(a, 0, b, a, 'slate', a > 2 && b > 2 ? one(a * b) : '')}{sq(0, a, a, b, 'slate', a > 2 && b > 2 ? one(a * b) : '')}{sq(a, a, b, b, 'warn', b > 2 ? one(b * b) : '')}
      <Card x={252} y={74} w={300} h={88} title="iki karenin toplamı" value={`${one(a * a)} + ${one(b * b)} = ${one(S)}`} color={color} strong size={18} /><Card x={252} y={178} w={300} h={88} title="iki gri dikdörtgen" value={`2 · ${one(a)} · ${one(b)} = ${one(R)}`} color="slate" size={18} />
    </Stage>
    <Range label="mavi parça (cm)" value={x} min={4} max={36} step={4} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="blue" />
    <Live color={color}>{best ? 'Parçalar eşit: gri çarpımlar **en büyük** (50), kareler toplamı **en küçük** (50).' : `Büyük kare hep $10^2 = 100$. Griler ${one(R)}, kareler ${one(S)}. Parçaları birbirine yaklaştır: griler büyür, kareler toplamı küçülür.`}</Live>
  </>;
}

/** Gelir dikdörtgeni: eni satış, boyu fiyat. Bir zam üste ince bir şerit ekler, yandan bir şerit keser. */
function Gelir({ s, set }) {
  const { n } = s; const [p, q] = [30 + 5 * n, 120 - 10 * n]; const [plus, minus] = [5 * (q - 10), 10 * p]; const best = n === 3; const up = plus > minus; const color = best ? 'green' : up ? 'navy' : 'warn'; const [X, Y] = [2.55, 3.3]; const [ox, by] = [20, 236];
  return <>
    <Stage h={258} label={`Fiyat ${one(p)} lira, satış ${one(q)}, gelir ${one(p * q)}. Bir zam daha yapılırsa kazanç ${one(plus)}, kayıp ${one(minus)}`}>
      <rect x={ox} y={by - p * Y} width={(q - 10) * X} height={p * Y} fill={soft('blue', 20)} /><rect x={ox + (q - 10) * X} y={by - p * Y} width={10 * X} height={p * Y} fill={soft('red', 48)} stroke={tone('red')} strokeWidth="1.6" /><rect x={ox} y={by - p * Y - 5 * Y} width={(q - 10) * X} height={5 * Y} fill={soft('green', 50)} stroke={tone('green')} strokeWidth="1.6" strokeDasharray="6 4" />
      <rect x={ox} y={by - p * Y} width={q * X} height={p * Y} fill="none" stroke={tone('navy')} strokeWidth="3" /><T x={ox + ((q - 10) * X) / 2} y={by - (p * Y) / 2} dy=".35em" size={18} bold color="navy">{`${one(p)} × ${one(q)}`}</T><T x={ox + (q * X) / 2} y={by + 8} dy=".75em" size={13} color="slate">satış</T>
      <Card x={352} y={8} w={202} h={76} title="gelir" value={one(p * q)} color={color} strong size={20} /><Card x={352} y={92} w={202} h={68} title="zam eklerse" value={`+ ${one(plus)}`} color="green" size={18} /><Card x={352} y={168} w={202} h={68} title="zam götürürse" value={`− ${one(minus)}`} color="red" size={18} />
    </Stage>
    <Range label="zam sayısı $n$" value={n} min={0} max={6} onChange={(v) => set({ n: v })} color="navy" />
    <Live color={color}>{`Bir zam daha: kalan ${one(q - 10)} kişiden 5’er lira, $+${one(plus)}$; giden 10 kişiden ${ek(p, 'er')} lira, $-${one(minus)}$. ${up ? 'Zam **kazandırır**.' : best ? 'Kayıp ilk kez kazancı geçiyor: **burada dur**, gelir 4050.' : 'Zam kaybettirir; durma yeri geçildi.'}`}</Live>
  </>;
}

const ROOT5 = Math.sqrt(5);
/** y = x² üzerinde gezen P ile A(3, 0) ya da y = 2x − 3 doğrusu arasındaki en kısa uzaklık. */
function Yakin({ s, set }) {
  const { x, k } = s; const y = x * x; const D = far(x); const best = Math.abs(x - 1) < 1e-6; const color = best ? 'green' : 'warn'; const t = (2 * x - y - 3) / 5; const foot = k ? [x - 2 * t, y + t] : [3, 0]; const gap = ((x - 1) ** 2 + 2) / ROOT5;
  const len = Math.hypot(1, 2 * x); const e = [1 / len, (2 * x) / len]; const c = [foot[0] - x, foot[1] - y]; const cl = Math.hypot(...c); const o = [c[0] / cl, c[1] / cl]; const deg = (Math.acos(Math.min(1, Math.abs(e[0] * o[0] + e[1] * o[1]))) * 180) / Math.PI; const at = (a, b) => [x + 0.3 * (a * e[0] + b * o[0]), y + 0.3 * (a * e[1] + b * o[1])]; const right = 2 * (x - 3) + 4 * x ** 3 < 0;
  return <>
    <Plot x={[-1.5, 4.1]} y={[-1.1, 4.7]} width={440} equal xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={k ? `P(${one(x)}, ${one(y)}) noktasının y = 2x − 3 doğrusuna uzaklığı ${one(gap)}; teğetin eğimi ${one(2 * x)}` : `P(${one(x)}, ${one(y)}) ile A(3, 0) arası ${one(Math.sqrt(D))}; teğetle açı ${one(deg, 0)} derece`} items={[
      { type: 'fn', f: (v) => v * v, color: 'navy', width: 4 }, { type: 'line', a: 2 * x, b: -1, c: 2 * x * x - y, color, width: 3 }, ...(k ? [{ type: 'line', a: 2, b: -1, c: 3, color: 'blue', width: 4 }] : []), { type: 'segment', from: [x, y], to: foot, color: 'red', width: 4.4 },
      ...(best ? [{ type: 'poly', points: [at(1, 0), at(1, 1), at(0, 1)], color: 'green', width: 2.6 }] : []), ...(k ? [] : [{ type: 'point', x: 3, y: 0, color: 'red', r: 8, label: 'A', dy: -12, dx: 8 }]), { type: 'point', x, y, color, r: 9, snap: 0.25, aria: 'P noktası', onDrag: (v) => set({ x: Math.min(2, Math.max(-1, v)) }) },
    ]} />
    {k ? <Kutular label={`Teğetin eğimi ${one(2 * x)}, doğrunun eğimi 2, uzaklık ${one(gap)}`} items={[['teğetin eğimi', one(2 * x), color, true], ['doğrunun eğimi', '2', 'blue', false], ['uzaklık', one(gap), 'red', true]]} /> : <Kutular label={`Uzaklığın karesi ${one(D)}, teğetle açı ${one(deg, 0)} derece`} items={[['uzaklığın karesi', one(D), 'red', true], ['teğetle açı', `${one(deg, 0)}°`, color, true]]} />}
    <Range label="$P$’nin apsisi" value={x} min={-1} max={2} step={0.25} onChange={(v) => set({ x: v })} format={(v) => one(v)} color="navy" />
    <Pills label="hedef" value={k} onChange={(v) => set({ k: v })} options={[[0, 'nokta: $A(3, 0)$'], [1, 'doğru: $y = 2x - 3$']]} />
    <Live color={color}>{k ? (best ? 'Teğet doğruya **paralel**: iki eğim de 2. En yakın nokta $(1, 1)$.' : `Teğetin eğimi ${one(2 * x)}, doğrununki 2: ${x > 1 ? 'sağa' : 'sola'} gidildikçe eğri doğrudan **açılıyor**.`) : best ? 'Kırmızı çizgi teğete **dik**. Uzaklığın karesi 5; daha küçüğü yok.' : `$(${tex(cut(x))} - 3)^2 + ${Number.isInteger(y) ? y : `(${tex(cut(y, 4))})`}^2 ${equals(D)}$. Çizgi teğete dik değil: ${right ? 'sağa' : 'sola'} yürürsen yaklaşırsın.`}</Live>
  </>;
}

/** Dik iki yol; ikinci görünüşte A yerinde durur, B düz bir çizgide geçer: en yakın an, bakışın o çizgiye dik olduğu andır. */
function Yollar({ s, set, go }) {
  const { t, g } = s; const [p, q] = [10 - 2 * t, t]; const D = p * p + q * q; const best = Math.abs(t - 4) < 1e-6; const color = best ? 'green' : 'red'; const U = g ? 35 : 37; const [ox, oy] = g ? [128, 248] : [436, 248]; const A = g ? [ox, oy] : [ox - p * U, oy]; const B = g ? [ox + p * U, oy - q * U] : [ox, oy - q * U]; const start = [ox + 10 * U, oy]; const end = [ox - 2 * U, oy - 6 * U];
  const e = [2 / ROOT5, 1 / ROOT5]; const n = [-1 / ROOT5, 2 / ROOT5]; const at = (a, b) => [B[0] + 15 * (a * e[0] + b * n[0]), B[1] + 15 * (a * e[1] + b * n[1])];
  return <>
    <Stage h={282} label={`${one(t)} saat sonra birinci araç kavşağa ${one(Math.abs(p))} km, ikinci araç ${one(q)} km uzakta; araları ${one(Math.sqrt(D))} km`}>
      {g ? <><Line from={start} to={end} color="warn" width={3} dashed /><Line from={start} to={B} color="warn" width={5} /></> : <><Line from={[24, oy]} to={[540, oy]} color="line" width={15} /><Line from={[ox, 270]} to={[ox, 10]} color="line" width={15} /><T x={ox + 22} y={oy + 24} size={15} bold color="slate">O</T></>}
      <Line from={A} to={B} color={color} width={4.5} />{g && best ? <path d={trace([at(1, 0), at(1, 1), at(0, 1)])} fill="none" stroke={tone('green')} strokeWidth="2.6" /> : null}
      <circle cx={A[0]} cy={A[1]} r={14} fill={tone('blue')} stroke={tone('surface')} strokeWidth="2.5" /><T x={A[0]} y={A[1]} dy=".35em" size={13} bold color="surface">A</T><circle cx={B[0]} cy={B[1]} r={14} fill={tone('warn')} stroke={tone('surface')} strokeWidth="2.5" /><T x={B[0]} y={B[1]} dy=".35em" size={13} bold color="surface">B</T>
    </Stage>
    <Kutular label={`A kavşağa ${one(Math.abs(p))} km, B ${one(q)} km uzakta; uzaklığın karesi ${one(D)}`} items={[['A ile kavşak', `${one(Math.abs(p))} km`, 'blue', false], ['B ile kavşak', `${one(q)} km`, 'warn', false], ['uzaklığın karesi', one(D), color, true]]} />
    <Range label="geçen süre $t$ (saat)" value={t} min={0} max={6} step={0.5} onChange={(v) => set({ t: v })} format={(v) => one(v, 1)} color="navy" />
    <Tools><Pills label="bakış" value={g} onChange={(v) => set({ g: v })} options={[[0, 'yukarıdan'], [1, 'A’nın gözünden']]} /><Act main onClick={() => go({ ...s, t: t > 5.9 ? 0 : 6 }, 2400)}>{t > 5.9 ? 'Başa dön' : 'Yürüt'}</Act></Tools>
    <Live color={best ? 'green' : 'navy'}>{best ? (g ? 'A yerinde durur gibi bakınca B düz bir çizgide geçiyor. Bakış o çizgiye **dik** iken en yakın: $d^2 = 20$.' : '$d^2 = 2^2 + 4^2 = 20$: **en küçük**. Kavşağa uzaklıklar eşit değil: 2 ve 4.') : `$d^2 = (10 - ${tex(cut(2 * t))})^2 + ${tex(cut(t))}^2 = ${tex(cut(D))}$. ${t < 4 ? 'Araçlar yaklaşıyor.' : 'Araçlar uzaklaşıyor.'}`}</Live>
  </>;
}

const HOURS = (x) => [Math.hypot(3, x) / 4, (9 - x) / 5];
/** Kıyıdan 3 km açıktaki kayık; kürekle 4, yürüyerek 5 km/sa. Kıyıya nereden çıkılırsa süre en kısa olur? */
function Plaj({ s, set }) {
  const { x } = s; const [r, w] = HOURS(x); const T0 = r + w; const best = Math.abs(x - 4) < 1e-6; const color = best ? 'green' : 'navy'; const U = 52; const [ox, sy] = [34, 172]; const exit = ox + U * x; const K = 205;
  return <>
    <Stage h={222} label={`Kayık kıyıya ${one(x)} km ileride çıkıyor: kürek ${one(Math.hypot(3, x))} km, yürüyüş ${one(9 - x)} km`}>
      <rect x={4} y={4} width={552} height={sy - 4} rx={8} fill={soft('blue', 20)} /><rect x={4} y={sy} width={552} height={46} rx={8} fill={soft('warn', 24)} /><Line from={[ox, 20]} to={[ox, sy]} color="slate" width={2} dashed />
      <Line from={[ox, sy - 3 * U]} to={[exit, sy]} color="blue" width={5} /><Line from={[exit, sy]} to={[ox + 9 * U, sy]} color="warn" width={7} /><circle cx={exit} cy={sy} r={9} fill={tone(color)} stroke={tone('surface')} strokeWidth="2.5" />
      <T x={ox} y={sy - 3 * U + 4} dy=".35em" size={22}>🛶</T><T x={ox + 9 * U} y={sy - 4} size={24}>⛺</T><T x={ox + 10} y={sy - 1.5 * U + 26} size={13} bold color="blue" anchor="start" halo>{x < 2 ? '' : '3 km'}</T><T x={exit} y={sy + 32} size={14} bold color="navy">{`x = ${one(x)}`}</T>
    </Stage>
    <Stage h={62} label={`Kürek ${one(r)} saat, yürüyüş ${one(w)} saat`}><Tile x={8} y={8} w={r * K} h={44} rx={6} color="blue" size={15} label={`${one(r)} sa`} /><Tile x={8 + r * K} y={8} w={w * K} h={44} rx={6} color="warn" size={15} label={w > 0.35 ? `${one(w)} sa` : ''} /><Line from={[8 + 2.25 * K, 2]} to={[8 + 2.25 * K, 60]} color="green" width={3} dashed /></Stage>
    <Range label="çıkış noktası $x$ (km)" value={x} min={0} max={9} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color={color}>{best ? `Toplam **${one(T0)} saat**, en kısa süre. Burada $\\dfrac{x}{\\text{kürek yolu}} = \\dfrac{4}{5}$: tam iki hızın oranı.` : `Kürek ${about(r)}, yürüyüş ${about(w)}: toplam ${roughly([T0])}**${one(T0)} saat**. ${x < 4 ? 'Biraz ileri çık: kürek az uzar, yürüyüş daha çok kısalır.' : 'Kürek gereksiz uzadı; daha erken karaya çık.'}`}</Live>
  </>;
}

export default {
  yon: Yon, iz: Iz, kubik: Kubik, aralik: Aralik, kutu: Kutu, hukum: Hukum, sabit: Sabit, isaret: Isaret, basamak: Basamak, kat: Kat, hedef: Hedef, kokler: Kokler, yatay: Yatay, egik: Egik,
  paylas: Paylas, takas: Takas, cit: Cit, ucgen: Ucgen, egri: Egri, silindir: Silindir, tel: Tel, gelir: Gelir, yakin: Yakin, yollar: Yollar, plaj: Plaj,
};
