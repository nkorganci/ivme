import Plot from '../../kit/Plot.jsx';
import { Arrow, Axis, Card, Dot, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace, useAnim } from '../kit.jsx';
import { about, eq, equals, rat, roughly, signed, tex } from '../make.js';
import { Kutular } from './limit.jsx';
import { DIP, MARKS, PART, RAMP, SHAPE, STEPS, areas, matched, ride, sides, strips, total } from '../topics/belirli-integral.js';

/** k basamağa yuvarlar; tam yarıda kalan (8,555 gibi) hep yukarı gider. */
const cut = (v, k = 2) => Number((v + Math.sign(v) * 1e-9).toFixed(k));
const one = (v, k = 2) => say(cut(v, k));
const less = (v) => (v < 0 ? `(${say(v)})` : say(v));
/** Çıkarılan sayı: 0 da çıkarma olarak yazılır. */
const drop = (v) => (Math.abs(v) < 1e-9 ? '- 0' : signed(-v));

/** t² hızının altı n dikdörtgenle doldurulur; boy sol ya da sağ uçtan alınır. */
function Serit({ s, set }) {
  const { n, uc } = s; const left = uc === 'sol'; const color = left ? 'blue' : 'warn'; const [L, R] = ['sol', 'sag'].map((k) => total({ n, uc: k })); const S = left ? L : R;
  return <>
    <Plot x={[0, 3.25]} y={[0, 9.8]} height={350} xTickStep={1} yTickStep={3} xLabel="t (sn)" yLabel="m/sn" ariaLabel={`Hız t² eğrisi ve ${n} dikdörtgen; boylar ${left ? 'sol' : 'sağ'} uçtan, alanları toplamı ${one(S)}`} items={[
      { type: 'area', f: (t) => t * t, from: 0, to: 3, color: 'green', opacity: 0.16 }, ...strips(s).map(({ x, w, h }) => ({ type: 'rect', x, y: 0, w, h, color, stroke: color, opacity: 0.42 })), ...strips(s).map(({ x, w, h }) => ({ type: 'poly', points: [[x, 0], [x, h], [x + w, h], [x + w, 0]], closed: true, color, width: n > 14 ? 1.1 : 2 })),
      { type: 'fn', f: (t) => t * t, domain: [0, 3], color: 'navy', width: 4.6 }, ...(n <= 10 ? strips(s).map(({ x, w, h }) => ({ type: 'point', x: left ? x : x + w, y: h, color, r: 5.5 })) : []),
    ]} />
    <Stage h={68} label={`Sol uçlarla ${one(L)}, sağ uçlarla ${one(R)}, aradaki fark ${one(R - L)}`}>
      <Card x={4} y={2} w={178} h={64} title="sol uçlarla" value={one(L)} color="blue" strong={left} size={18} /><Card x={191} y={2} w={178} h={64} title="sağ uçlarla" value={one(R)} color="warn" strong={!left} size={18} /><Card x={378} y={2} w={178} h={64} title="fark" value={one(R - L)} color="slate" size={18} />
    </Stage>
    <Range label="parça sayısı" value={n} min={1} max={30} onChange={(v) => set({ n: v })} color={color} /><Pills label="boyu al" value={uc} onChange={(v) => set({ uc: v })} options={[['sol', 'sol uçtan'], ['sag', 'sağ uçtan']]} />
    <Live color={color}>{`${n} parça, her birinin tabanı $${tex(rat(3, n))}$ sn. Dikdörtgenlerin toplamı ${about(S)} m; ${left ? 'eğrinin altında boşluk kalıyor, yol bundan **çok**.' : 'eğrinin üstüne taşıyor, yol bundan **az**.'}`}</Live>
  </>;
}

/** Üstte f ile eksen arası, altta biriken alanı gösteren F; çubuk iki okumanın farkı. */
function Sayac({ s, set }) {
  const { a, b } = s; const { f, F } = RAMP; const [A, B] = [F(a), F(b)]; const D = B - A; const [plus, minus] = [F(Math.min(3, b)) - F(Math.min(3, a)), F(Math.max(3, a)) - F(Math.max(3, b))]; const color = D < -0.005 ? 'bad' : 'green'; const read = (v) => one(v, 3);
  return <>
    <Plot x={[0, 6.4]} y={[-3.6, 4.4]} height={240} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`f(x) = 3 − x; ${one(a, 1)} ile ${one(b, 1)} arasında üstte ${read(plus)}, altta ${read(minus)} birimkare`} items={[
      { type: 'area', f, from: a, to: Math.min(3, b), color: 'green', opacity: 0.4 }, { type: 'area', f, from: Math.max(3, a), to: b, color: 'red', opacity: 0.4 }, { type: 'fn', f, domain: [0, 6], color: 'navy', width: 4 }, { type: 'segment', from: [b, 0], to: [b, f(b)], color: f(b) < 0 ? 'red' : 'green', width: 6 },
    ]} />
    <Plot x={[0, 6.4]} y={[-0.5, 5.4]} height={230} xTickStep={1} yTickStep={1} xLabel="x" yLabel="F" ariaLabel={`Sayaç F; x = ${one(a, 1)} için ${read(A)}, x = ${one(b, 1)} için ${read(B)}`} items={[
      { type: 'segment', from: [a, A], to: [6.2, A], color: 'slate', width: 1.8, dashed: true }, { type: 'fn', f: F, domain: [0, 6], color: tone('purple'), width: 4 }, { type: 'segment', from: [b, A], to: [b, B], color, width: 8 }, { type: 'point', x: a, y: A, color: tone('slate'), r: 7.5 }, { type: 'point', x: b, y: B, color: tone('purple'), r: 7.5 },
    ]} />
    <Stage h={68} label={`İlk okuma ${read(A)}, son okuma ${read(B)}, fark ${read(D)}`}>
      <Card x={4} y={2} w={178} h={64} title="son okuma: F(b)" value={read(B)} color="purple" size={18} /><Card x={191} y={2} w={178} h={64} title="ilk okuma: F(a)" value={read(A)} color="slate" size={18} /><Card x={378} y={2} w={178} h={64} title="fark: integral" value={read(D)} color={color} strong size={18} />
    </Stage>
    <Range label="$a$" value={a} min={0} max={6} step={0.5} onChange={(v) => set({ a: v, b: Math.max(v, b) })} format={(v) => one(v, 1)} color="slate" /><Range label="$b$" value={b} min={0} max={6} step={0.5} onChange={(v) => set({ b: v, a: Math.min(v, a) })} format={(v) => one(v, 1)} color="purple" />
    <Live color={color}>{`$\\int_{${tex(cut(a, 1))}}^{${tex(cut(b, 1))}} (3 - x)\\,dx = ${tex(cut(B, 3))} - ${tex(cut(A, 3))} ${equals(D, 3)}$. Yeşil ${read(plus)}, kırmızı ${read(minus)}; $x = ${tex(cut(b, 1))}$ için sayacın hızı $${tex(cut(f(b)))}$.`}</Live>
  </>;
}

/** Üst ve alt bölgeler ayrı renkte; anahtar alttaki parçayı yukarı katlar. */
function Ayna({ s, set }) {
  const { a, b, ayna } = s; const { up, down } = sides(s); const k = useAnim(ayna ? -1 : 1, 700); const [lo, hi] = [Math.max(0, a), Math.min(2, b)]; const g = (x) => (x > 0 && x < 2 ? k : 1) * DIP.f(x); const [P, N] = [cut(up), cut(down)];
  return <>
    <Plot x={[-1.35, 3.35]} y={[-4, 10]} height={330} xTickStep={1} yTickStep={2} axisLabelsAtEdge xLabel="x" yLabel="y" ariaLabel={`f(x) = 3x² − 6x; ${one(a, 1)} ile ${one(b, 1)} arasında üstte ${one(up)}, altta ${one(down)} birimkare${ayna ? '; alttaki parça yukarı katlandı' : ''}`} items={[
      { type: 'area', f: g, from: a, to: Math.min(0, b), color: 'green', opacity: 0.4 }, { type: 'area', f: g, from: Math.max(2, a), to: b, color: 'green', opacity: 0.4 }, { type: 'area', f: g, from: lo, to: hi, color: 'red', opacity: 0.4 },
      { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, ...(ayna ? [{ type: 'fn', f: DIP.f, domain: [0, 2], color: 'line', width: 3, dashed: true }] : []), { type: 'fn', f: g, domain: [-1, 3], color: 'navy', width: 4.4 }, ...[a, b].map((x) => ({ type: 'vline', x, color: tone('purple'), width: 2.4 })),
    ]} />
    <Stage h={138} label={`Üstteki alan ${one(up)}, alttaki alan ${one(down)}, integral ${one(up - down)}, toplam alan ${one(up + down)}`}>
      <Card x={4} y={2} w={271} h={62} title="üstteki alan: P" value={say(P)} color="green" size={18} /><Card x={285} y={2} w={271} h={62} title="alttaki alan: N" value={say(N)} color="red" size={18} />
      <Card x={4} y={74} w={271} h={62} title="integral: P − N" value={`${say(P)} − ${say(N)} = ${one(P - N)}`} color="navy" strong={!ayna} size={18} /><Card x={285} y={74} w={271} h={62} title="alan: P + N" value={`${say(P)} + ${say(N)} = ${one(P + N)}`} color="warn" strong={ayna} size={18} />
    </Stage>
    <Range label="$a$" value={a} min={-1} max={3} onChange={(v) => set({ a: v, b: Math.max(v, b) })} format={(v) => one(v, 1)} color="purple" /><Range label="$b$" value={b} min={-1} max={3} onChange={(v) => set({ b: v, a: Math.min(v, a) })} format={(v) => one(v, 1)} color="purple" /><Tools><Switch label="alttaki parçayı yukarı katla: $|f(x)|$" checked={ayna} onChange={(v) => set({ ayna: v })} /></Tools>
    <Live color={ayna ? 'warn' : 'navy'}>{ayna ? `$\\int_{${tex(cut(a, 1))}}^{${tex(cut(b, 1))}} |f(x)|\\,dx = ${tex(P)} + ${tex(N)} = ${tex(cut(P + N))}$. Hiçbir parça eksi değil: bu **alan**.` : `$\\int_{${tex(cut(a, 1))}}^{${tex(cut(b, 1))}} f(x)\\,dx = ${tex(P)} - ${tex(N)} = ${tex(cut(P - N))}$. ${down < 0.005 ? 'Altta parça yok; integral ile alan aynı.' : 'Alttaki parça **eksi** yazıldı.'}`}</Live>
  </>;
}

const X0 = 30; const U = 44; const BASE = 192; const at = (v) => X0 + v * U;
/** Üç basamağın birim kutuları; seçilen iki sınır arasındakiler toplanır, ters yürüyünce işaretler döner. */
function Basamak({ s, set }) {
  const { a, b } = s; const v = ride(s); const back = b < a; const [lo, hi] = [Math.min(a, b), Math.max(a, b)]; const live = (i) => MARKS[i] >= lo && MARKS[i + 1] <= hi; const used = [0, 1, 2].filter(live); const parts = (back ? [...used].reverse() : used).map((i) => (back ? -PART[i] : PART[i])); const color = back ? 'purple' : 'blue';
  return <>
    <Stage h={318} label={`${a} ile ${b} arasında yürüyüş; parçalar ${parts.map((p) => say(p)).join(', ') || 'yok'}; toplam ${say(v)}`}>
      {STEPS.flatMap((h, i) => Array.from({ length: MARKS[i + 1] - MARKS[i] }, (_, c) => Array.from({ length: Math.abs(h) }, (_, r) => { const plus = (h > 0) !== back; const on = live(i); return <Tile key={`${i}-${c}-${r}`} x={at(MARKS[i] + c)} y={h > 0 ? BASE - (r + 1) * U : BASE + r * U} w={U} h={U} rx={3} size={17} color={on ? (plus ? 'green' : 'red') : 'line'} label={on ? (plus ? '+' : '−') : ''} />; })))}
      <Line from={[X0 - 14, BASE]} to={[at(8) + 16, BASE]} color="ink" width={2.4} />
      {MARKS.map((m) => <g key={m}><Line from={[at(m), BASE - 7]} to={[at(m), BASE + 7]} color="ink" width={2.4} /><T x={at(m)} y={BASE + U + 26} size={15} bold color={m === a || m === b ? color : 'slate'}>{m}</T></g>)}
      {a !== b && <Arrow from={[at(a), BASE + U + 48]} to={[at(b), BASE + U + 48]} color={color} width={5} head={14} />}<T x={at((a + b) / 2)} y={BASE + U + 76} size={14} bold color={color}>{a === b ? 'yol yok' : back ? 'geri' : 'ileri'}</T>
      <Card x={416} y={8} w={138} h={76} title="toplam" value={say(v)} color={v < 0 ? 'bad' : 'green'} strong size={24} />
    </Stage>
    <Pills label="alt sınır: başla" value={a} onChange={(x) => set({ a: x })} options={MARKS} /><Pills label="üst sınır: bitir" value={b} onChange={(x) => set({ b: x })} options={MARKS} />
    <Live color={color}>{a === b ? `$\\int_{${a}}^{${b}} f(x)\\,dx = 0$: başladığın yerde bitirdin.` : `$\\int_{${a}}^{${b}} f(x)\\,dx = ${parts.length > 1 ? `${parts.map((p, i) => (i ? signed(p) : tex(p))).join(' ')} = ` : ''}${tex(v)}$. ${back ? 'Geri yürüyorsun: her parçanın işareti döndü.' : 'İleri yürüyorsun: üstteki kutular artı, alttakiler eksi.'}`}</Live>
  </>;
}

const X1 = 40; const V = 60; const TALL = 22; const [TOP, LOW] = [104, 262];
const spot = (v) => X1 + v * V;
/** Aynı ölçekte iki eğri: üstte f(2x), altta f(u); boyanan bölgeler dörder şeride ayrılır. */
function Esnet({ s, set }) {
  const { lo, hi, p, q } = s; const ok = matched(s); const { top, low } = areas(s); const f = SHAPE; const near = [Math.round(lo), Math.round(hi), Math.round(p), Math.round(q)];
  const curve = (g, end, y) => trace(Array.from({ length: 61 }, (_, i) => { const x = (end * i) / 60; return [spot(x), y - g(x) * TALL]; }));
  const bars = (g, from, to, y, color) => [0, 1, 2, 3].map((i) => { const [l, r] = [from + ((to - from) * i) / 4, from + ((to - from) * (i + 1)) / 4]; const pts = Array.from({ length: 9 }, (_, j) => { const x = l + ((r - l) * j) / 8; return [spot(x), y - g(x) * TALL]; }); return <g key={i}><path d={`${trace([[spot(l), y], ...pts, [spot(r), y]])}Z`} fill={soft(color, i % 2 ? 58 : 34)} stroke={tone(color)} strokeWidth="1.6" />{r - l > 0.4 && <T x={spot((l + r) / 2)} y={y - 12} size={13} bold color="ink">{i + 1}</T>}</g>; });
  const ruler = (end, y, color, name) => <g><Line from={[X1 - 10, y]} to={[spot(end) + 14, y]} color="ink" width={2.2} />{Array.from({ length: end + 1 }, (_, i) => <g key={i}><Line from={[spot(i), y - 5]} to={[spot(i), y + 5]} color="ink" width={2} /><T x={spot(i)} y={y + 25} size={13} color={color}>{i}</T></g>)}<T x={spot(end) + 24} y={y} dy=".35em" size={15} bold color={color}>{name}</T></g>;
  return <>
    <Stage h={294} label={`Mavi bölge x cetvelinde ${one(lo, 1)} ile ${one(hi, 1)} arası, alanı ${one(top, 1)}. Turuncu bölge u cetvelinde ${one(p, 1)} ile ${one(q, 1)} arası, alanı ${one(low, 1)}`}>
      {ok && [[lo, p], [hi, q]].map(([x, u]) => <Line key={u} from={[spot(x), TOP + 32]} to={[spot(u), LOW - f(u) * TALL - 4]} color="green" width={2.6} dashed />)}
      {bars((x) => f(2 * x), lo, hi, TOP, 'blue')}{bars(f, p, q, LOW, 'warn')}
      <path d={curve((x) => f(2 * x), 4, TOP)} fill="none" stroke={tone('blue')} strokeWidth="4" /><path d={curve(f, 8, LOW)} fill="none" stroke={tone('warn')} strokeWidth="4" />
      {ruler(4, TOP, 'blue', 'x')}{ruler(8, LOW, 'warn', 'u')}
      <Card x={336} y={2} w={220} h={66} title="mavi alan" value={one(top, 1)} color="blue" size={18} /><Card x={336} y={74} w={220} h={66} title="turuncu alan" value={one(low, 1)} color="warn" size={18} />
    </Stage>
    <Tools><Stepper label="$x$ başı" value={near[0]} min={0} max={near[1] - 1} onChange={(v) => set({ lo: v })} color="blue" /><Stepper label="$x$ sonu" value={near[1]} min={near[0] + 1} max={4} onChange={(v) => set({ hi: v })} color="blue" /></Tools>
    <Tools><Stepper label="$u$ başı" value={near[2]} min={0} max={near[3] - 1} onChange={(v) => set({ p: v })} color="warn" /><Stepper label="$u$ sonu" value={near[3]} min={near[2] + 1} max={8} onChange={(v) => set({ q: v })} color="warn" /></Tools>
    <Live color={ok ? 'green' : 'bad'}>{ok ? `Şeritlerin boyları bire bir aynı, tabanlar 2 kat. $\\int_{${near[0]}}^{${near[1]}} f(2x)\\,dx = \\dfrac{1}{2}\\int_{${near[2]}}^{${near[3]}} f(u)\\,du = ${tex(cut(top, 1))}$.` : `Boylar tutmuyor${roughly([2 * lo, p, 2 * hi, q].map(f), 1) && ' (sayılar yaklaşık)'}. Başta: mavi ${one(f(2 * lo), 1)}, turuncu ${one(f(p), 1)}. Sonda: mavi ${one(f(2 * hi), 1)}, turuncu ${one(f(q), 1)}.`}</Live>
  </>;
}

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const add = (l) => l.reduce((a, b) => a + b, 0);
const BOWL = (x) => (x - 1) ** 2 + 1;
/** Alt, orta ve üst toplam. Eğri önce iner sonra çıkar: en alçak boy hep aynı uçta değildir. */
function AltUst({ s, set }) {
  const { n, m } = s; const w = 4 / n; const color = { alt: 'blue', orta: 'green', ust: 'warn' }[m];
  const spotOf = (i, k) => { const [l, r] = [-1 + i * w, -1 + (i + 1) * w]; if (k === 'orta') return (l + r) / 2; const low = l >= 1 ? l : r; return k === 'alt' ? low : l + r - low; };
  const sum = (k) => add(times(n, (i) => w * BOWL(spotOf(i, k)))); const bars = times(n, (i) => ({ l: -1 + i * w, x: spotOf(i, m) }));
  return <>
    <Plot x={[-1.4, 3.4]} y={[0, 5.6]} height={320} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Önce inen sonra çıkan eğri, ${n} dikdörtgen; ${{ alt: 'en alçak', orta: 'orta', ust: 'en yüksek' }[m]} boylarla toplam ${one(sum(m))}`} items={[
      ...bars.map(({ l, x }) => ({ type: 'rect', x: l, y: 0, w, h: BOWL(x), color, opacity: 0.36 })), ...bars.map(({ l, x }) => ({ type: 'poly', points: [[l, 0], [l, BOWL(x)], [l + w, BOWL(x)], [l + w, 0]], closed: true, color, width: 2 })),
      { type: 'fn', f: BOWL, domain: [-1, 3], color: 'navy', width: 4.6 }, ...bars.map(({ x }) => ({ type: 'point', x, y: BOWL(x), color, r: 6 })),
    ]} />
    <Kutular label={`Alt toplam ${one(sum('alt'))}, orta noktalarla ${one(sum('orta'))}, üst toplam ${one(sum('ust'))}`} items={[['alt toplam', one(sum('alt')), 'blue', m === 'alt'], ['orta noktalarla', one(sum('orta')), 'green', m === 'orta'], ['üst toplam', one(sum('ust')), 'warn', m === 'ust']]} />
    <Pills label="boy" value={m} onChange={(v) => set({ m: v })} options={[['alt', 'en alçak'], ['orta', 'orta nokta'], ['ust', 'en yüksek']]} /><Pills label="parça sayısı" value={n} onChange={(v) => set({ n: v })} options={[[2, '2'], [4, '4'], [8, '8']]} />
    <Live color={color}>{`${n} parça, her taban ${one(w)}. ${{ alt: 'Her parçada eğrinin **en alçak** yeri boy oldu: dikdörtgenler eğrinin altında.', orta: 'Boylar parçaların tam ortasından: bir yanı taşıyor, öbür yanı boş kalıyor.', ust: 'Her parçada eğrinin **en yüksek** yeri boy oldu: dikdörtgenler eğriyi aşıyor.' }[m]} Gerçek alan $\\dfrac{28}{3}$.`}</Live>
  </>;
}

const KNOT = [[0, 1], [2, 2], [4, 5], [5, 6]];
const [FLOOR, ROOF] = [KNOT, KNOT].map((l, k) => add(l.slice(1).map(([x, y], i) => (x - l[i][0]) * (k ? y : l[i][1]))));
const through = (e) => (x) => { const i = Math.max(1, KNOT.findIndex(([a]) => a >= x)); const [[x1, y1], [x2, y2]] = [KNOT[i - 1], KNOT[i]]; return y1 + (y2 - y1) * ((x - x1) / (x2 - x1)) ** e; };
/** Bilinen dört noktadan geçen artan eğri bükülür; alan iki basamağın arasından çıkamaz. */
function Arada({ s, set }) {
  const { b } = s; const e = b >= 0 ? 1 + b : 1 / (1 - b); const f = through(e); const v = add(KNOT.slice(1).map(([x, y], i) => (x - KNOT[i][0]) * (KNOT[i][1] + (y - KNOT[i][1]) / (e + 1)))); const m = scaleOf(9, 22, 26, 534);
  return <>
    <Plot x={[0, 5.4]} y={[0, 6.8]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`(0, 1), (2, 2), (4, 5), (5, 6) noktalarından geçen artan eğri; altındaki alan ${one(v, 1)}`} items={[
      ...KNOT.slice(1).flatMap(([x, y], i) => { const [l, low] = KNOT[i]; return [{ type: 'rect', x: l, y: 0, w: x - l, h: low, color: 'blue', opacity: 0.3 }, { type: 'poly', points: [[l, 0], [l, y], [x, y], [x, 0]], closed: true, color: 'warn', width: 2.2, dashed: true }]; }),
      { type: 'area', f, from: 0, to: 5, color: 'green', opacity: 0.2 }, { type: 'fn', f, domain: [0, 5], color: 'navy', width: 4.6 }, ...KNOT.map(([x, y]) => ({ type: 'point', x, y, color: 'navy', r: 7 })),
    ]} />
    <Stage h={104} label={`Alt sınır ${FLOOR}, alan ${one(v, 1)}, üst sınır ${ROOF}`}>
      <Line from={[m(9), 57]} to={[m(22), 57]} color="line" width={4} /><Line from={[m(FLOOR), 57]} to={[m(ROOF), 57]} color="green" width={10} />
      {[[FLOOR, 'blue', 'alttan'], [ROOF, 'warn', 'üstten']].map(([x, c, t]) => <g key={t}><Line from={[m(x), 39]} to={[m(x), 75]} color={c} width={4} /><T x={m(x)} y={94} size={15} bold color={c}>{`${t} ${x}`}</T></g>)}
      <Dot x={m(v)} y={57} r={11} color="navy" /><T x={m(v)} y={30} size={17} bold color="navy">{one(v, 1)}</T>
    </Stage>
    <Range label="eğriyi bük" value={b} min={-8} max={8} step={1} onChange={(x) => set({ b: x })} format={(x) => (Math.abs(x) < 0.5 ? 'düz' : x > 0 ? 'aşağı sarkık' : 'yukarı şişkin')} color="navy" />
    <Live color="green">{`Bilinen noktalar aynı, eğri değişti: alan ${about(v, 1)}. Artan bir eğri mavi basamaktan alçağa, turuncu çatıdan yükseğe çıkamaz: alan hep **${FLOOR} ile ${ROOF} arasında**.`}</Live>
  </>;
}

/** 3x² + a: harf, tabanı 2 olan bir dikdörtgen ekler ya da çıkarır. */
function Hedef({ s, set }) {
  const { a } = s; const A = cut(a, 1); const f = (x) => 3 * x * x + a; const color = a < -0.05 ? 'red' : 'warn';
  return <>
    <Plot x={[-0.3, 2.5]} y={[-5, 17]} height={330} xTickStep={1} yTickStep={5} xLabel="x" yLabel="y" ariaLabel={`3x² ${a < 0 ? 'eksi' : 'artı'} ${say(Math.abs(A))} eğrisi; mavi parça 8, dikdörtgen ${one(2 * a, 1)}`} items={[
      { type: 'area', f, base: () => a, from: 0, to: 2, color: 'blue', opacity: 0.32 }, { type: 'rect', x: 0, y: 0, w: 2, h: a, color, stroke: color, opacity: 0.4 }, { type: 'segment', from: [0, a], to: [2, a], color, width: 3 },
      { type: 'fn', f, domain: [0, 2], color: 'navy', width: 4.6 }, { type: 'vline', x: 2, color: 'line', width: 2 },
    ]} />
    <Kutular label={`Mavi parça 8, dikdörtgen ${one(2 * a, 1)}, integral ${one(8 + 2 * a, 1)}`} items={[['mavi: 3x²’den', '8', 'blue', false], ['dikdörtgen: 2·a', one(2 * a, 1), color, true], ['integral: 8 + 2a', one(8 + 2 * a, 1), 'navy', true]]} />
    <Range label="$a$" value={a} min={-4} max={4} step={1} onChange={(v) => set({ a: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color="navy">{`$\\int_0^2 (3x^2 ${signed(A)})\\,dx = 8 ${signed(cut(2 * a, 1))} = ${tex(cut(8 + 2 * a, 1))}$. $a$ 1 artınca integral **2** artıyor: taban 2.`}</Live>
  </>;
}

const WALK = [[0, 1], [2, 5], [5, 2], [7, 6]];
const wave = (x) => { const i = Math.max(1, WALK.findIndex(([a]) => a >= x)); const [[x1, y1], [x2, y2]] = [WALK[i - 1], WALK[i]]; return y1 + ((y2 - y1) * (1 - Math.cos((Math.PI * (x - x1)) / (x2 - x1)))) / 2; };
/** f’nin grafiğinde yürüyüş: f′ integrali kot farkını, |f′| integrali inip çıkılan bütün yolu verir. */
function Yuruyus({ s, set }) {
  const { x, m } = s; const y = wave(x); const legs = WALK.slice(1).map(([b], i) => [WALK[i][0], Math.min(x, b)]).filter(([a, b]) => b > a + 1e-6).map(([a, b]) => ({ a, b, d: wave(b) - wave(a) })); const net = y - 1; const all = add(legs.map(({ d }) => Math.abs(d))); const at = scaleOf(-1, 12, 30, 530); const v = m ? all : net;
  let from = 0; const arrows = legs.map(({ d }) => { const to = from + (m ? Math.abs(d) : d); const r = { from, to, d }; from = to; return r; });
  return <>
    <Plot x={[-0.4, 7.5]} y={[0, 6.8]} height={270} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`f grafiği: 1, 5, 2, 6 yüksekliklerinden geçiyor; x = ${one(x, 1)} için yükseklik ${one(y, 1)}`} items={[
      { type: 'fn', f: wave, domain: [0, 7], color: 'line', width: 5 }, ...legs.map(({ a, b, d }) => ({ type: 'fn', f: wave, domain: [a, b], color: d > 0 ? 'green' : 'red', width: 6 })), { type: 'segment', from: [0, 1], to: [x, 1], color: tone('slate'), width: 1.8, dashed: true },
      ...(m ? [] : [{ type: 'segment', from: [x, 1], to: [x, y], color: 'navy', width: 6 }]), { type: 'point', x: 0, y: 1, color: tone('slate'), r: 7 }, { type: 'point', x, y, color: 'navy', r: 9 },
    ]} />
    <Stage h={134} label={`Adımlar: ${legs.map(({ d }) => one(d, 1)).join(', ') || 'yok'}; ${m ? 'yolun toplamı' : 'yükseklik farkı'} ${one(v, 1)}`}>
      <Axis map={at} min={-1} max={12} y={96} every={1} size={12} color="slate" />{arrows.map((r, i) => Math.abs(r.to - r.from) > 0.08 && <g key={i}><Arrow from={[at(r.from), 20 + 24 * i]} to={[at(r.to), 20 + 24 * i]} color={r.d > 0 ? 'green' : 'red'} width={6} head={10} /></g>)}
      <Line from={[at(v), 8]} to={[at(v), 96]} color="navy" width={2} dashed /><Dot x={at(v)} y={96} r={9} color="navy" />
    </Stage>
    <Kutular label={`Çıkış ${one(add(legs.map(({ d }) => Math.max(0, d))), 1)}, iniş ${one(add(legs.map(({ d }) => Math.max(0, -d))), 1)}, ${m ? 'toplam yol' : 'fark'} ${one(v, 1)}`} items={[['çıkış', one(add(legs.map(({ d }) => Math.max(0, d))), 1), 'green', false], ['iniş', one(add(legs.map(({ d }) => Math.max(0, -d))), 1), 'red', false], [m ? 'çıkış + iniş' : 'çıkış − iniş', one(v, 1), 'navy', true]]} />
    <Pills label="integral" value={m} onChange={(k) => set({ m: k })} options={[[0, "$\\int f'(x)\\,dx$"], [1, "$\\int |f'(x)|\\,dx$"]]} /><Range label="$x$" value={x} min={0} max={7} step={0.5} onChange={(k) => set({ x: k })} format={(k) => one(k, 1)} color="navy" />
    <Live color={m ? 'warn' : 'navy'}>{m ? `$\\int_0^{${tex(cut(x, 1))}} |f'(x)|\\,dx ${equals(all, 1)}$: inişler de **artı** yazıldı, bütün yol toplandı.` : `$\\int_0^{${tex(cut(x, 1))}} f'(x)\\,dx = f(${tex(cut(x, 1))}) - f(0) ${equals(y, 1)} - 1 = ${tex(cut(net, 1))}$.`}</Live>
  </>;
}

const FALL = [[0, 3, 6], [3, 7, -8], [7, 9, 5]];
const slopeAt = (x) => { const [a, b, A] = FALL.find(([, q]) => x <= q) ?? FALL[2]; return ((Math.PI * A) / (2 * (b - a))) * Math.sin((Math.PI * (x - a)) / (b - a)); };
const gained = (x) => add(FALL.filter(([a]) => x > a).map(([a, b, A]) => (A * (1 - Math.cos((Math.PI * (Math.min(x, b) - a)) / (b - a)))) / 2));
/** Üstte f′ ile eksen arasındaki alanlar, altta f’nin yüksekliği: her alan f’ye eklenir ya da ondan çıkar. */
function Selale({ s, set }) {
  const { x, b } = s; const net = gained(x); const B = cut(b, 1); const color = net < -0.05 ? 'bad' : 'green';
  return <>
    <Plot x={[-0.4, 9.5]} y={[-4, 4.7]} height={220} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f′" ariaLabel={`f türevinin grafiği; alanlar sırayla 6 üstte, 8 altta, 5 üstte. x = ${one(x, 1)} noktasına kadar net ${one(net, 1)}`} items={[
      ...FALL.map(([a, q, A]) => ({ type: 'area', f: slopeAt, from: a, to: Math.min(q, x), color: A > 0 ? 'green' : 'red', opacity: 0.42 })), { type: 'fn', f: slopeAt, domain: [0, 9], color: 'blue', width: 4.4 }, ...FALL.map(([a, q, A]) => ({ type: 'text', x: (a + q) / 2, y: A > 0 ? 1.1 : -2.3, text: String(Math.abs(A)), anchor: 'middle', dy: 5 })), { type: 'vline', x, color: 'navy', width: 2 },
    ]} />
    <Plot x={[-0.4, 9.5]} y={[-5.6, 10.8]} height={230} xTickStep={1} yTickStep={2} xLabel="x" yLabel="f" ariaLabel={`f, ${say(B)} yüksekliğinden başlıyor; x = ${one(x, 1)} için ${one(b + net, 1)}`} items={[
      { type: 'segment', from: [0, b], to: [9, b], color: tone('slate'), width: 1.8, dashed: true }, { type: 'fn', f: (t) => b + gained(t), domain: [0, 9], color: 'line', width: 4 }, { type: 'fn', f: (t) => b + gained(t), domain: [0, x], color: 'navy', width: 5 }, { type: 'segment', from: [x, b], to: [x, b + net], color, width: 6 }, { type: 'point', x: 0, y: b, color: tone('slate'), r: 7 }, { type: 'point', x, y: b + net, color: 'navy', r: 9 },
    ]} />
    <Kutular label={`Başlangıç ${say(B)}, değişim ${one(net, 1)}, varılan ${one(b + net, 1)}`} items={[['başta: f(0)', say(B), 'slate', false], ['değişim: ∫ f′ dx', one(net, 1), color, true], [`f(${one(x, 1)})`, one(b + net, 1), 'navy', true]]} />
    <Range label="$x$" value={x} min={0} max={9} step={0.5} onChange={(v) => set({ x: v })} format={(v) => one(v, 1)} color="navy" /><Range label="$f(0)$" value={b} min={-3} max={4} step={1} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="slate" />
    <Live color="navy">{`$f(${tex(cut(x, 1))}) = f(0) + \\int_0^{${tex(cut(x, 1))}} f'(x)\\,dx ${eq([net], 1)} ${tex(B)} ${signed(cut(net, 1))} = ${tex(cut(b + net, 1))}$. Üstteki alan ekler, alttaki alan **eksiltir**.`}</Live>
  </>;
}

const HILL = { f: (x) => x * x - x ** 3 / 6, d: (x) => 2 * x - (x * x) / 2 };
/** İki noktadaki teğet: f″ integrali eğimlerin farkıdır, yüksekliklere bakmaz. */
function EgimFark({ s, set }) {
  const { a, b } = s; const [m1, m2] = [HILL.d(a), HILL.d(b)]; const D = m2 - m1; const touch = (x, m, color) => [{ type: 'segment', from: [x - 0.85, HILL.f(x) - 0.85 * m], to: [x + 0.85, HILL.f(x) + 0.85 * m], color, width: 5 }, { type: 'point', x, y: HILL.f(x), color, r: 8 }];
  return <>
    <Plot x={[-0.9, 5.1]} y={[-1.2, 6.6]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`Eğri üzerinde iki teğet: x = ${one(a, 1)} için eğim ${one(m1)}, x = ${one(b, 1)} için eğim ${one(m2)}`} items={[{ type: 'fn', f: HILL.f, domain: [-0.8, 5], color: 'navy', width: 4 }, ...touch(a, m1, 'blue'), ...touch(b, m2, 'warn')]} />
    <Kutular label={`Baştaki eğim ${one(m1)}, sondaki eğim ${one(m2)}, fark ${one(D)}`} items={[['sonda: f′(b)', one(m2), 'warn', false], ['başta: f′(a)', one(m1), 'blue', false], ['fark: ∫ f″ dx', one(D), D < -0.005 ? 'bad' : 'green', true]]} />
    <Range label="$a$" value={a} min={0} max={4} step={1} onChange={(v) => set({ a: v, b: Math.max(v, b) })} format={(v) => one(v, 1)} color="blue" /><Range label="$b$" value={b} min={0} max={4} step={1} onChange={(v) => set({ b: v, a: Math.min(v, a) })} format={(v) => one(v, 1)} color="warn" />
    <Live color={D < -0.005 ? 'bad' : 'green'}>{`$\\int_{${tex(cut(a, 1))}}^{${tex(cut(b, 1))}} f''(x)\\,dx = f'(${tex(cut(b, 1))}) - f'(${tex(cut(a, 1))}) = ${tex(cut(m2))} ${drop(cut(m1))} = ${tex(cut(D))}$. ${Math.abs(D) < 0.005 ? (Math.abs(a - b) < 0.05 ? 'Sınırlar aynı.' : 'Teğetler **paralel**: fark 0.') : D > 0 ? 'Eğri bu arada dikleşti.' : 'Eğri bu arada yatıklaştı ya da aşağı döndü.'}`}</Live>
  </>;
}

/** f·f′: x silinir, f’nin uç değerleri sınır olur; alan u doğrusunun (ya da u² eğrisinin) altındadır. */
function Trapez({ s, set }) {
  const { k, p, q } = s; const n = k + 2; const g = (u) => u ** (k + 1); const [lo, hi] = [Math.min(p, q), Math.max(p, q)]; const back = q < p; const v = (q ** n - p ** n) / n; const [P, Q] = [cut(p, 1), cut(q, 1)]; const pieces = [[lo, Math.min(hi, 0)], [Math.max(lo, 0), hi]].filter(([a, b]) => b > a);
  const pow = (t) => (t < 0 ? `(${tex(t)})^${n}` : `${tex(t)}^${n}`); const third = rat(Q ** n - P ** n, n); const exact = Number.isInteger(P) && Number.isInteger(Q) && third.d === 3 ? `= ${tex(third)} ` : '';
  return <>
    <Plot x={[-3.6, 4.6]} y={k ? [-1.6, 17] : [-3.7, 4.7]} height={320} xTickStep={1} yTickStep={k ? 4 : 1} xLabel="u = f(x)" yLabel={k ? 'u²' : 'u'} ariaLabel={`y = u${k ? '²' : ''} çizgisi; ${say(P)} ile ${say(Q)} arası boyalı, integral ${one(v)}`} items={[
      ...pieces.map(([a, b]) => ({ type: 'area', f: g, from: a, to: b, color: (g((a + b) / 2) > 0) !== back ? 'green' : 'red', opacity: 0.4 })), { type: 'fn', f: g, color: 'navy', width: 4.4 }, { type: 'vline', x: p, color: 'blue', width: 2.6 }, { type: 'vline', x: q, color: 'warn', width: 2.6 },
    ]} />
    <Kutular label={`Son değerden ${one(q ** n / n)}, ilk değerden ${one(p ** n / n)}, fark ${one(v)}`} items={[[`f(b)${k ? '³' : '²'} ÷ ${n}`, one(q ** n / n), 'warn', false], [`f(a)${k ? '³' : '²'} ÷ ${n}`, one(p ** n / n), 'blue', false], ['fark: integral', one(v), v < -0.005 ? 'bad' : 'green', true]]} />
    <Pills label="içeride" value={k} onChange={(x) => set({ k: x })} options={[[0, "$f(x) \\cdot f'(x)$"], [1, "$f^2(x) \\cdot f'(x)$"]]} /><Range label="$f(a)$" value={p} min={-3} max={4} step={1} onChange={(x) => set({ p: x })} format={(x) => one(x, 1)} color="blue" /><Range label="$f(b)$" value={q} min={-3} max={4} step={1} onChange={(x) => set({ q: x })} format={(x) => one(x, 1)} color="warn" />
    <Live color="navy">{`$\\int_a^b ${k ? 'f^2(x)' : 'f(x)'} \\cdot f'(x)\\,dx = \\int_{${tex(P)}}^{${tex(Q)}} ${k ? 'u^2' : 'u'}\\,du = \\dfrac{${pow(Q)} - ${pow(P)}}{${n}} ${exact}${equals(v)}$. $a$ ile $b$’nin kaç olduğu sorulmadı bile.`}</Live>
  </>;
}

const ROOT = (x) => 2 * Math.sqrt(Math.max(0, x));
/** b·f(b) dikdörtgeninden a·f(a) çıkınca kalan köşe iki parçadır: eğrinin altı ve solu. */
function Cerceve({ s, set }) {
  const { m, b } = s; const y = ROOT(b); const under = (4 / 3) * (b ** 1.5 - 1); const left = b * y - 2 - under; const arc = times(41, (i) => { const x = 1 + ((b - 1) * i) / 40; return [x, ROOT(x)]; }); const B = one(b, 1);
  return <>
    <Plot x={[0, 6.6]} y={[0, 5.5]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`(1, 2) ile (${B}, ${one(y)}) arasındaki artan eğri; altındaki alan ${one(under)}, solundaki alan ${one(left)}`} items={[
      { type: 'rect', x: 0, y: 0, w: 1, h: 2, color: tone('slate'), opacity: 0.22 }, { type: 'area', f: ROOT, from: 1, to: b, color: 'warn', opacity: 0.42 }, { type: 'poly', points: [[0, 2], ...arc, [0, y]], closed: true, stroke: false, fill: 'blue', fillOpacity: 0.36 },
      { type: 'poly', points: [[0, 0], [0, y], [b, y], [b, 0]], closed: true, color: 'navy', width: 3 }, { type: 'poly', points: [[0, 2], [1, 2], [1, 0]], color: tone('slate'), width: 2.4 }, { type: 'fn', f: ROOT, color: 'line', width: 3.4 }, { type: 'fn', f: ROOT, domain: [1, b], color: 'navy', width: 5 }, { type: 'point', x: 1, y: 2, color: tone('slate'), r: 7 }, { type: 'point', x: b, y, color: 'navy', r: 8 },
    ]} />
    <Kutular label={`Altta ${one(under)}, solda ${one(left)}, toplam ${one(b * y - 2)}`} items={[['altta: ∫ f dx', one(under), 'warn', false], [m ? 'solda: ∫ f⁻¹ dx' : 'solda: ∫ x·f′ dx', one(left), 'blue', true], ['büyük − küçük', one(b * y - 2), 'navy', true]]} />
    <Pills label="soldaki parça" value={m} onChange={(v) => set({ m: v })} options={[[0, "$\\int x \\cdot f'(x)\\,dx$"], [1, '$\\int f^{-1}(x)\\,dx$']]} /><Range label="$b$" value={b} min={1} max={6} step={0.5} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="navy" />
    <Live color="navy">{b < 1.05 ? 'İki dikdörtgen aynı: arada alan yok. $b$’yi büyüt.' : `Büyük dikdörtgen $b \\cdot f(b) ${equals(b * y)}$, küçük $a \\cdot f(a) = 2$. Aradaki ${about(b * y - 2)}: altta ${about(under)}, solda ${about(left)}. ${m ? '$\\int_a^b f(x)\\,dx + \\int_{f(a)}^{f(b)} f^{-1}(x)\\,dx = b \\cdot f(b) - a \\cdot f(a)$.' : "$\\int_a^b (f(x) + x \\cdot f'(x))\\,dx = b \\cdot f(b) - a \\cdot f(a)$."}`}</Live>
  </>;
}

/** f(x) = 2x + A, A ise f’nin kendi integrali: yazılan sayı ile hesaplanan sayı yalnız bir yerde tutar. */
function Ayar({ s, set }) {
  const { A } = s; const a = cut(A, 1); const v = 4 + 2 * A; const ok = Math.abs(v - A) < 0.05; const at = scaleOf(-10, 8, 24, 536); const bar = (y, x, color, name) => <g><Tile x={Math.min(at(0), at(x))} y={y} w={Math.abs(at(x) - at(0))} h={26} color={color} strong /><T x={24} y={y - 9} anchor="start" size={13} bold color={color}>{name}</T></g>;
  return <>
    <Plot x={[-0.4, 2.6]} y={[-7.4, 6.4]} height={250} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`2x ${a < 0 ? 'eksi' : 'artı'} ${say(Math.abs(a))} doğrusu; 0 ile 2 arası integral ${one(v, 1)}`} items={[
      ...[[0, Math.max(0, Math.min(2, -A / 2))], [Math.max(0, Math.min(2, -A / 2)), 2]].map(([l, r], i) => ({ type: 'area', f: (x) => 2 * x + A, from: l, to: r, color: i ? 'green' : 'red', opacity: 0.4 })), { type: 'fn', f: (x) => 2 * x + A, domain: [0, 2], color: 'navy', width: 4.6 }, { type: 'vline', x: 2, color: 'line', width: 2 },
    ]} />
    <Stage h={138} label={`Yazılan sayı ${say(a)}, integralin verdiği ${one(v, 1)}`}>
      {bar(24, A, 'purple', `kurala yazdığın A: ${say(a)}`)}{bar(84, v, ok ? 'green' : 'bad', `integralin verdiği 4 + 2A: ${one(v, 1)}`)}<Line from={[at(0), 14]} to={[at(0), 122]} color="ink" width={2.4} />{ok && [[14, 56], [84, 122]].map(([p, q]) => <Line key={p} from={[at(A), p]} to={[at(A), q]} color="green" width={2.6} dashed />)}
    </Stage>
    <Range label="$A$" value={A} min={-7} max={2} step={1} onChange={(x) => set({ A: x })} format={(x) => one(x, 1)} color="purple" />
    <Live color={ok ? 'green' : 'bad'}>{ok ? '$A = 4 + 2A$ tuttu: $A = -4$, $f(x) = 2x - 4$. Kural ile integral artık **aynı sayıyı** söylüyor.' : `$A = ${tex(a)}$ yazdın, integral $\\int_0^2 (2x ${signed(a)})\\,dx = ${tex(cut(v, 1))}$ verdi. İkisi aynı olmalıydı.`}</Live>
  </>;
}

/** Üstteki alan P, alttaki alan N: ileri gidersen P + N, geri dönersen P − N; P ikisinin tam ortasıdır. */
function Bolge({ s, set }) {
  const { p, n } = s; const at = scaleOf(-9, 20, 28, 532); const y = 122; const [S, D] = [p + n, p - n];
  return <>
    <Stage h={248} label={`Üstteki alan ${say(p)}, alttaki alan ${say(n)}; toplam ${say(S)}, fark ${say(D)}`}>
      <Axis map={at} min={-9} max={20} y={y} every={3} size={12} color="slate" />
      <Arrow from={[at(0), y - 72]} to={[at(p), y - 72]} color="green" width={7} head={11} /><Arrow from={[at(p), y - 72]} to={[at(S), y - 72]} color="red" width={7} head={11} /><Arrow from={[at(p), y + 62]} to={[at(D), y + 62]} color="red" width={7} head={11} />
      <Line from={[at(p), y - 84]} to={[at(p), y + 74]} color="green" width={2} dashed /><Dot x={at(p)} y={y} r={10} color="green" ms={500} /><Dot x={at(S)} y={y} r={10} color="warn" ms={500} /><Dot x={at(D)} y={y} r={10} color="navy" ms={500} />
      <T x={at((p + S) / 2)} y={y - 92} size={14} bold color="red">{`+ ${say(n)}`}</T><T x={at((p + D) / 2)} y={y + 94} size={14} bold color="red">{`− ${say(n)}`}</T><T x={at(p / 2)} y={y - 92} size={14} bold color="green">{say(p)}</T>
      <T x={at(S)} y={y - 22} size={16} bold color="warn">{say(S)}</T><T x={at(D)} y={y - 22} size={16} bold color="navy">{say(D)}</T>
    </Stage>
    <Kutular label={`İntegral ${say(D)}, üstteki alan ${say(p)}, bütün alan ${say(S)}`} items={[['∫ f dx = P − N', say(D), 'navy', true], ['P: tam ortada', say(p), 'green', false], ['∫ |f| dx = P + N', say(S), 'warn', true]]} />
    <Tools><Stepper label="üstteki alan $P$" value={p} min={1} max={10} onChange={(v) => set({ p: v })} color="green" /><Stepper label="alttaki alan $N$" value={n} min={1} max={10} onChange={(v) => set({ n: v })} color="red" /></Tools>
    <Live color="green">{`$P$’den $N$ kadar ileri: ${say(S)}. $N$ kadar geri: ${say(D)}. $P$ ikisinin ortası: $\\dfrac{${S} ${signed(D)}}{2} = ${p}$. $N$ farkın yarısı: $\\dfrac{${S} ${drop(D)}}{2} = ${n}$.`}</Live>
  </>;
}

const ROAD = [[0, 2], [3, 2], [4, 0], [5, -2], [6, -2], [8, 0]];
const SHAPES = [['dikdörtgen', '3 · 2', 6], ['üçgen', '1 · 2 ÷ 2', 1], ['üçgen', '− 1 · 2 ÷ 2', -1], ['dikdörtgen', '− 1 · 2', -2], ['üçgen', '− 2 · 2 ÷ 2', -2]];
/** Kırık çizgi grafiği tanıdık şekillere ayrılır; her şeklin alanı işaretiyle toplanır. */
function Sekil({ s, set }) {
  const { k } = s; const total = add(SHAPES.slice(0, k).map(([, , v]) => v)); const [name, how, v] = SHAPES[k - 1];
  return <>
    <Plot x={[-0.5, 8.7]} y={[-2.9, 3]} height={270} xTickStep={1} yTickStep={1} axisLabelsAtEdge xLabel="x" yLabel="f" ariaLabel={`Kırık çizgi grafiği; ilk ${k} şeklin işaretli toplamı ${say(total)}`} items={[
      ...SHAPES.slice(0, k).map(([, , a], i) => ({ type: 'poly', points: [[ROAD[i][0], 0], ROAD[i], ROAD[i + 1], [ROAD[i + 1][0], 0]], closed: true, color: a > 0 ? 'green' : 'red', fill: a > 0 ? 'green' : 'red', fillOpacity: i === k - 1 ? 0.5 : 0.2, width: i === k - 1 ? 3.4 : 1.4 })), { type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'poly', points: ROAD, color: 'navy', width: 4.6 },
      ...SHAPES.slice(0, k).map(([, , a], i) => ({ type: 'text', x: { 1: 3.35, 2: 4.65, 4: 6.66 }[i] ?? (ROAD[i][0] + ROAD[i + 1][0]) / 2, y: { 1: 0.5, 2: -0.62, 4: -0.72 }[i] ?? (a > 0 ? 1 : -1), text: say(a), anchor: 'middle', dy: 5 })),
    ]} />
    <Kutular label={`${name}: ${how} = ${say(v)}; toplam ${say(total)}`} items={[[`${k}: ${name}`, how, v > 0 ? 'green' : 'red', false], ['işaretli alanı', say(v), v > 0 ? 'green' : 'red', true], ['buraya kadar', say(total), 'navy', true]]} />
    <Range label="kaçıncı şekle kadar" value={k} min={1} max={5} step={1} onChange={(x) => set({ k: x })} color="navy" />
    <Live color="navy">{`$${SHAPES.slice(0, k).map(([, , a], i) => (i ? signed(a) : tex(a))).join(' ')}${k > 1 ? ` = ${tex(total)}` : ''}$. ${k < 5 ? 'Kırılma noktalarından eksene dik in, sıradaki şekli ekle.' : 'Formül aranmadı: bütün integral dikdörtgen ve üçgenle bitti.'}`}</Live>
  </>;
}

/** Kural 2’de değişiyor; tek kuralla devam edilirse 2’den sonrası yanlış sayılır. */
function Kirik({ s, set }) {
  const { a, b, g } = s; const wrong = g === 'tek'; const left = (4 - a * a) / 2; const right = wrong ? (b * b - 4) / 2 : 5 * b - (b * b) / 2 - 8; const after = (x) => (wrong ? x : 5 - x); const split = Math.min(b, 5);
  return <>
    <Plot x={[-2.4, 6.5]} y={[-2.6, 6.6]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`Kural 2 noktasında değişiyor; ${one(a, 1)} ile ${one(b, 1)} arası ${wrong ? 'yalnız ilk kuralla' : 'iki kuralla'} ${one(left + right)}`} items={[
      { type: 'area', f: (x) => x, from: a, to: Math.min(0, b), color: 'red', opacity: 0.4 }, { type: 'area', f: (x) => x, from: Math.max(0, a), to: 2, color: 'blue', opacity: 0.4 }, ...(wrong ? [{ type: 'area', f: after, from: 2, to: b, color: 'bad', opacity: 0.4 }] : [{ type: 'area', f: after, from: 2, to: split, color: 'warn', opacity: 0.42 }, { type: 'area', f: after, from: 5, to: b, color: 'red', opacity: 0.4 }]),
      { type: 'vline', x: 2, color: 'navy', width: 2 }, ...(wrong ? [{ type: 'fn', f: (x) => x, domain: [2, 6], color: 'bad', width: 3.4, dashed: true }] : []), { type: 'fn', f: (x) => x, domain: [-2.2, 2], color: 'blue', width: 4.6 }, { type: 'fn', f: (x) => 5 - x, domain: [2, 6.4], color: 'warn', width: 4.6 }, { type: 'point', x: 2, y: 2, color: 'blue', r: 7, hollow: true }, { type: 'point', x: 2, y: 3, color: 'warn', r: 7 },
    ]} />
    <Kutular label={`2’ye kadar ${one(left)}, 2’den sonra ${one(right)}, toplam ${one(left + right)}`} items={[['x < 2: x', one(left), 'blue', false], [`x ≥ 2: ${wrong ? 'yine x' : '5 − x'}`, one(right), wrong ? 'bad' : 'warn', false], ['toplam', one(left + right), wrong ? 'bad' : 'green', true]]} />
    <Pills label="2’den sonra" value={g} onChange={(v) => set({ g: v })} options={[['iki', 'kuralı değiştir'], ['tek', 'aynı kuralla git']]} /><Range label="$a$" value={a} min={-2} max={2} step={1} onChange={(v) => set({ a: v })} format={(v) => one(v, 1)} color="blue" /><Range label="$b$" value={b} min={2} max={6} step={1} onChange={(v) => set({ b: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color={wrong ? 'bad' : 'green'}>{wrong ? 'Kesikli çizgi $f$ değil: $x \\ge 2$ için kural $5 - x$. Bu toplam **yanlış**.' : `$\\int_{${tex(cut(a, 1))}}^{2} x\\,dx + \\int_{2}^{${tex(cut(b, 1))}} (5 - x)\\,dx = ${tex(cut(left))} ${signed(cut(right))} = ${tex(cut(left + right))}$. Dikiş yeri 2; aralık orada bölündü.`}</Live>
  </>;
}

/** |x − c|: iki dik üçgen. |x − c| / (x − c): −1 ve 1 yüksekliğinde iki dikdörtgen. */
function Vsekil({ s, set }) {
  const { k, c } = s; const C = cut(c, 1); const [l, r] = k ? [-c, 4 - c] : [(c * c) / 2, ((4 - c) ** 2) / 2]; const f = (x) => (k ? Math.sign(x - c) : Math.abs(x - c));
  return <>
    <Plot x={[-0.5, 4.6]} y={k ? [-1.8, 1.8] : [-4.3, 4.6]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`${k ? 'İşaret' : 'Mutlak değer'} grafiği ${say(C)} noktasında kırılıyor; soldaki ${one(l)}, sağdaki ${one(r)}`} items={[
      { type: 'area', f, from: 0, to: c - 1e-6, color: k ? 'red' : 'blue', opacity: 0.4 }, { type: 'area', f, from: c + 1e-6, to: 4, color: 'green', opacity: 0.4 }, ...(k ? [] : [{ type: 'fn', f: (x) => x - c, domain: [0, c], color: 'red', width: 3, dashed: true }]),
      { type: 'fn', f, domain: [0, c - 1e-6], color: 'navy', width: 4.8 }, { type: 'fn', f, domain: [c + 1e-6, 4], color: 'navy', width: 4.8 }, { type: 'vline', x: c, color: tone('purple'), width: 2.2 }, ...(k ? [[c, -1], [c, 1]].map(([x, y]) => ({ type: 'point', x, y, color: 'navy', r: 7, hollow: true })) : [{ type: 'point', x: c, y: 0, color: tone('purple'), r: 8 }]),
    ]} />
    <Kutular label={`Solda ${one(l)}, sağda ${one(r)}, toplam ${one(l + r)}`} items={[[k ? 'solda: −1 boy' : 'soldaki üçgen', one(l), k ? 'red' : 'blue', false], [k ? 'sağda: +1 boy' : 'sağdaki üçgen', one(r), 'green', false], ['toplam', one(l + r), 'navy', true]]} />
    <Pills label="integralin içi" value={k} onChange={(v) => set({ k: v })} options={[[0, '$|x - c|$'], [1, '$\\dfrac{|x - c|}{x - c}$']]} /><Range label="$c$" value={c} min={0} max={4} step={0.5} onChange={(v) => set({ c: v })} format={(v) => one(v, 1)} color="purple" />
    <Live color="navy">{k ? `${say(C)} sayısının solunda oran $-1$, sağında $1$: $${tex(cut(l, 1))} ${signed(cut(r, 1))} = ${tex(cut(l + r, 1))}$.` : `İçerisi ${say(C)} sayısında 0: grafik orada kırıldı. $\\dfrac{${tex(C)} \\cdot ${tex(C)}}{2} + \\dfrac{${tex(cut(4 - c, 1))} \\cdot ${tex(cut(4 - c, 1))}}{2} = ${tex(cut(l + r))}$.`}</Live>
  </>;
}

const DISK = [
  { pill: '$\\int_{-2}^{2} \\sqrt{4 - x^2}\\,dx$', o: 0, a: -2, b: 2, name: 'yarım daire', area: '2π', say: 'Yarıçap 2, sınırlar çemberin iki ucu: **yarım** daire, $\\dfrac{4\\pi}{2} = 2\\pi$.' },
  { pill: '$\\int_{0}^{2} \\sqrt{4 - x^2}\\,dx$', o: 0, a: 0, b: 2, name: 'çeyrek daire', area: 'π', say: 'Merkezden kenara kadar: **çeyrek** daire, $\\dfrac{4\\pi}{4} = \\pi$.' },
  { pill: '$\\int_{0}^{1} \\sqrt{4 - x^2}\\,dx$', o: 0, a: 0, b: 1, name: 'dilim + üçgen', area: 'π/3 + √3/2', say: 'Sınır çemberin ucu değil. Yarıçapı çiz: 30°’lik dilim $\\dfrac{\\pi}{3}$, dik üçgen $\\dfrac{1 \\cdot \\sqrt{3}}{2}$.' },
  { pill: '$\\int_{0}^{4} \\sqrt{4x - x^2}\\,dx$', o: 2, a: 0, b: 4, name: 'yarım daire', area: '2π', say: '$4x - x^2 = 4 - (x - 2)^2$: aynı çember, merkezi 2’ye kaymış. Yine yarım daire: $2\\pi$.' },
];
/** Kök içinde r² − x²: eğri bir yarım çember; integral daire parçasının alanıdır. */
function Cember({ s, set }) {
  const d = DISK[s.m]; const f = (x) => Math.sqrt(Math.max(0, 4 - (x - d.o) ** 2)); const wedgeOnly = s.m === 2;
  return <>
    <Plot x={[-2.5, 4.5]} y={[-2.2, 2.5]} equal width={600} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Yarıçapı 2 olan çember, merkezi (${d.o}, 0); boyalı bölge ${d.name}, alanı ${d.area}`} items={[
      { type: 'circle', cx: d.o, cy: 0, r: 2, color: 'line', width: 3, dashed: true }, ...(wedgeOnly ? [{ type: 'sector', cx: 0, cy: 0, r: 2, from: 60, to: 90, color: 'warn', opacity: 0.45 }, { type: 'poly', points: [[0, 0], [1, 0], [1, Math.sqrt(3)]], closed: true, color: 'green', fill: 'green', fillOpacity: 0.4, width: 2.4 }] : [{ type: 'area', f, from: d.a, to: d.b, color: 'green', opacity: 0.4 }]),
      { type: 'fn', f, domain: [d.o - 2, d.o + 2], color: 'navy', width: 4.8 }, { type: 'segment', from: [d.o, 0], to: wedgeOnly ? [1, Math.sqrt(3)] : [d.o + Math.SQRT2, Math.SQRT2], color: 'warn', width: 3.4 }, { type: 'point', x: d.o, y: 0, color: 'warn', r: 7 },
    ]} />
    <Kutular label={`Bölge ${d.name}, alan ${d.area}`} items={[['boyalı bölge', d.name, 'green', false], ['integral', d.area, 'navy', true]]} />
    <Pills label="integral" value={s.m} onChange={(v) => set({ m: v })} options={DISK.map((x, i) => [i, x.pill])} />
    <Live color="green">{d.say}</Live>
  </>;
}

const CURVE = (x) => (3 * x * x) / 8 + 1;
/** Eksen yerine y = c doğrusu: üstte ve altta kalan alanın farkı, ∫ f − 4c. */
function Seviye({ s, set }) {
  const { c } = s; const C = cut(c, 1); const x0 = Math.min(4, Math.sqrt(Math.max(0, (8 * (c - 1)) / 3))); const below = c * x0 - (x0 ** 3 / 8 + x0); const above = 12 - 4 * c + below;
  return <>
    <Plot x={[-0.3, 4.6]} y={[0, 7.6]} height={320} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Eğri ve y = ${say(C)} doğrusu; üstte ${one(above)}, altta ${one(below)}`} items={[
      { type: 'rect', x: 0, y: 0, w: 4, h: c, color: tone('slate'), opacity: 0.12 }, { type: 'area', f: CURVE, base: () => c, from: 0, to: x0, color: 'red', opacity: 0.42 }, { type: 'area', f: CURVE, base: () => c, from: x0, to: 4, color: 'green', opacity: 0.42 },
      { type: 'segment', from: [0, c], to: [4, c], color: 'warn', width: 4 }, { type: 'fn', f: CURVE, domain: [0, 4], color: 'navy', width: 4.6 }, { type: 'vline', x: 4, color: 'line', width: 2 },
    ]} />
    <Kutular label={`Dikdörtgen ${one(4 * c)}, üstte ${one(above)}, altta ${one(below)}, integral 12`} items={[['4 · c', one(4 * c), 'slate', false], ['üstte', one(above), 'green', false], ['altta', one(below), 'red', false], ['∫ f dx', '12', 'navy', true]]} />
    <Range label="$c$" value={c} min={0} max={7} step={0.5} onChange={(v) => set({ c: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color={Math.abs(c - 3) < 0.05 ? 'green' : 'navy'}>{`$${tex(cut(4 * c))} + ${tex(cut(above))} - ${tex(cut(below))} = 12$${roughly([above]) && ' (parçalar yuvarlandı)'}. ${Math.abs(c - 3) < 0.05 ? 'Üst ile alt **eşit**: dikdörtgen eğrinin altındaki alanın aynısı.' : 'Doğru nereye konursa konsun sonuç 12: üstteki eklenir, alttaki çıkar.'}`}</Live>
  </>;
}

const LAYERS = [
  { pill: '$x + 2x + 3x + 4x$', end: 2, y: [0, 21], step: 5, f: (j) => (x) => (j * (j + 1) * x) / 2, part: [2, 4, 6, 8], name: ['x', '2x', '3x', '4x'] },
  { pill: '$1 + 3x + 3x^2 + x^3$', end: 1, y: [0, 8.6], step: 2, f: (j) => (x) => [0, 1, 1 + 3 * x, 1 + 3 * x + 3 * x * x, (1 + x) ** 3][j], part: [1, 1.5, 1, 0.25], name: ['1', '3x', '3x²', 'x³'] },
];
const FLOORS = ['blue', 'green', 'warn', tone('purple')];
/** Sınırları aynı olan integraller üst üste konan katlardır; toplamın integrali tek seferde alınır. */
function Istif({ s, set }) {
  const { k, n } = s; const d = LAYERS[k]; const sum = add(d.part.slice(0, n));
  return <>
    <Plot x={[-0.06 * d.end, 1.12 * d.end]} y={d.y} height={310} xTickStep={d.end / 2} yTickStep={d.step} xLabel="x" yLabel="y" ariaLabel={`${n} kat üst üste; toplam alan ${one(sum)}`} items={[
      ...times(n, (i) => ({ type: 'area', f: d.f(i + 1), base: d.f(i), from: 0, to: d.end, color: FLOORS[i], opacity: 0.42 })), ...times(n, (i) => ({ type: 'fn', f: d.f(i + 1), domain: [0, d.end], color: FLOORS[i], width: i === n - 1 ? 5 : 2.6 })), ...times(n, (i) => ({ type: 'text', x: 0.86 * d.end, y: (d.f(i + 1)(0.86 * d.end) + d.f(i)(0.86 * d.end)) / 2, text: d.name[i], anchor: 'middle', dy: 5 })),
    ]} />
    <Kutular label={`Son katın alanı ${one(d.part[n - 1])}, toplam ${one(sum)}`} items={[['son kat', d.name[n - 1], 'slate', false], ['son katın alanı', one(d.part[n - 1]), 'slate', false], ['toplam alan', one(sum), 'navy', true]]} />
    <Pills label="katlar" value={k} onChange={(v) => set({ k: v, n: 1 })} options={LAYERS.map((l, i) => [i, l.pill])} /><Range label="kat sayısı" value={n} min={1} max={4} step={1} onChange={(v) => set({ n: v })} color="navy" />
    <Live color="navy">{k ? (n < 4 ? `Şimdilik ${d.name.slice(0, n).join(' + ')}. Bütün katlar tamamlanınca $(1 + x)^3$ olacak.` : 'Dört kat birlikte $(1 + x)^3$: $\\int_0^1 (1 + x)^3\\,dx = \\dfrac{2^4 - 1^4}{4} = 3{,}75$. **Tek** integral yetti.') : `$(${times(n, (i) => i + 1).join(' + ')}) \\cdot \\int_0^2 x\\,dx = ${(n * (n + 1)) / 2} \\cdot 2 = ${sum}$. Sınırlar aynı: önce **içler** toplanır.`}</Live>
  </>;
}

const FOLD = [
  { pill: 'tek: $\\dfrac{x^3}{2}$', f: (x) => x ** 3 / 2, l: -2, r: 2, say: 'Sol yarı, sağın **ters çevrilmişi**: $-2 + 2 = 0$.' },
  { pill: 'çift: $\\dfrac{3x^2}{4}$', f: (x) => (3 * x * x) / 4, l: 2, r: 2, say: 'Sol yarı, sağın **aynası**: $2 + 2 = 4$, bir yarının 2 katı.' },
  { pill: 'karışık: $\\dfrac{x^3}{2} + 1$', f: (x) => x ** 3 / 2 + 1, l: 0, r: 4, say: 'Tek terim silindi, çift terim (1) kaldı: $1 \\cdot 4 = 4$.' },
];
/** Sol yarı y ekseninden sağa katlanır: tekte biri artı biri eksi, çiftte ikisi üst üste. */
function Katla({ s, set }) {
  const d = FOLD[s.g]; const t = useAnim(s.k ? 1 : 0, 800); const curve = times(41, (i) => { const u = (2 * i) / 40; return [-u * (1 - 2 * t), d.f(-u)]; });
  return <>
    <Plot x={[-2.5, 2.5]} y={[-4.4, 5.6]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Simetrik aralıkta ${['tek', 'çift', 'karışık'][s.g]} fonksiyon; sol yarı ${say(d.l)}, sağ yarı ${say(d.r)}${s.k ? '; sol yarı sağa katlandı' : ''}`} items={[
      { type: 'area', f: d.f, from: 0, to: 2, color: 'green', opacity: 0.36 }, { type: 'poly', points: [[0, 0], ...curve, [curve[40][0], 0]], closed: true, stroke: false, fill: tone('purple'), fillOpacity: 0.36 }, { type: 'fn', f: d.f, domain: [0, 2], color: 'green', width: 4.8 }, { type: 'poly', points: curve, color: tone('purple'), width: 4.8 },
    ]} />
    <Kutular label={`Sol yarı ${say(d.l)}, sağ yarı ${say(d.r)}, toplam ${say(d.l + d.r)}`} items={[['sol yarı', say(d.l), 'purple', false], ['sağ yarı', say(d.r), 'green', false], ['toplam', say(d.l + d.r), 'navy', true]]} />
    <Pills label="fonksiyon" value={s.g} onChange={(v) => set({ g: v, k: 0 })} options={FOLD.map((x, i) => [i, x.pill])} /><Tools><Switch label="sol yarıyı sağa katla" checked={!!s.k} onChange={(v) => set({ k: v ? 1 : 0 })} /></Tools>
    <Live color={d.l + d.r ? 'green' : 'purple'}>{s.k ? d.say : 'Sınırlar $-2$ ile $2$: aralık 0’a göre simetrik. Sol yarıyı sağa katlayıp karşılaştır.'}</Live>
  </>;
}

const PAIR = [['$f(x) = \\sqrt{x}$', (x) => Math.sqrt(x)], ['$f(x) = x^2$', (x) => x * x], ['$f(x) = 2^x$', (x) => 2 ** x]];
/** f(x) / (f(x) + f(4 − x)): x ile aynasındaki boylar hep 1’e tamamlanır, alan dikdörtgenin yarısıdır. */
function Yarim({ s, set }) {
  const { k, x } = s; const f = PAIR[k][1]; const g = (t) => f(t) / (f(t) + f(4 - t)); const [u, v] = [g(x), g(4 - x)];
  return <>
    <Plot x={[-0.3, 5.3]} y={[0, 1.18]} height={290} xTickStep={1} yTickStep={0.5} xLabel="x" yLabel="y" ariaLabel={`Oranın grafiği 0 ile 4 arasında; ${one(x, 1)} noktasında ${one(u)}, aynası ${one(4 - x, 1)} noktasında ${one(v)}`} items={[
      { type: 'area', f: g, from: 0, to: 4, color: 'blue', opacity: 0.2 }, { type: 'poly', points: [[0, 0], [0, 1], [4, 1], [4, 0]], closed: true, color: tone('slate'), width: 2 }, { type: 'vline', x: 2, color: tone('slate'), width: 1.6 }, { type: 'fn', f: g, domain: [0, 4], color: 'navy', width: 4.6 },
      { type: 'segment', from: [x, 0], to: [x, u], color: 'green', width: 8 }, { type: 'segment', from: [4 - x, 0], to: [4 - x, v], color: 'warn', width: 8 }, { type: 'rect', x: 4.5, y: 0, w: 0.4, h: u, color: 'green', opacity: 0.85 }, { type: 'rect', x: 4.5, y: u, w: 0.4, h: v, color: 'warn', opacity: 0.85 },
    ]} />
    <Kutular label={`x noktasında ${one(u)}, aynasında ${one(v)}, toplam 1`} items={[[`${one(x, 1)} boyu`, one(u), 'green', false], [`aynası ${one(4 - x, 1)} boyu`, one(v), 'warn', false], ['ikisi birlikte', '1', 'navy', true]]} />
    <Pills label="kural" value={k} onChange={(i) => set({ k: i })} options={PAIR.map((p, i) => [i, p[0]])} /><Range label="$x$" value={x} min={0} max={4} step={0.5} onChange={(t) => set({ x: t })} format={(t) => one(t, 1)} color="green" />
    <Live color="navy">{`$\\int_0^4 \\dfrac{f(x)}{f(x) + f(4 - x)}\\,dx = 2$. Boylar ikişer ikişer 1’e tamamlanıyor: alan, $4 \\cdot 1$ dikdörtgeninin **yarısı**. $f$’nin ne olduğu önemli değil.`}</Live>
  </>;
}

const BUMP = (u) => { const t = (u - 2) / 4; return t < 0 || t > 1 ? NaN : 1 + 24 * t * t * (1 - t); };
const FORMS = [['$f(x)$', 1, 0, 'f(x)'], ['$f(x + 2)$', 1, 2, 'f(x + 2)'], ['$f(2x)$', 2, 0, 'f(2x)'], ['$f(2x + 2)$', 2, 2, 'f(2x + 2)']];
/** İçeriye hep 2’den 6’ya giden sayı girer; x’in sınırları ve taban buna göre değişir. */
function Tasi({ s, set }) {
  const { t, u } = s; const [, k, m, name] = FORMS[t]; const back = (v) => (v - m) / k; const [lo, hi, x] = [back(2), back(6), back(u)]; const A = 12 / k; const g = (v) => BUMP(k * v + m); const h = BUMP(u);
  return <>
    <Plot x={[-0.4, 6.8]} y={[0, 5.4]} height={300} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`f eğrisi 2 ile 6 arasında; ${name} eğrisi ${say(lo)} ile ${say(hi)} arasında, alanı ${say(A)}`} items={[
      { type: 'area', f: BUMP, from: 2, to: 6, color: tone('slate'), opacity: 0.16 }, { type: 'fn', f: BUMP, domain: [2, 6], color: tone('slate'), width: 3, dashed: true }, { type: 'area', f: g, from: lo, to: hi, color: 'blue', opacity: 0.4 }, { type: 'fn', f: g, domain: [lo, hi], color: 'navy', width: 4.8 },
      ...(t ? [{ type: 'segment', from: [x, h], to: [u, h], color: 'warn', width: 2, dashed: true }, { type: 'point', x: u, y: h, color: tone('slate'), r: 7 }] : []), { type: 'point', x, y: h, color: 'warn', r: 9 },
    ]} />
    <Kutular label={`İçeri 2’den 6’ya; x sınırları ${say(lo)} ile ${say(hi)}; alan ${say(A)}`} items={[['içeri giren', '2 → 6', 'warn', false], ['x sınırları', `${say(lo)} → ${say(hi)}`, 'blue', true], ['alan', say(A), 'navy', true]]} />
    <Pills label="eğri" value={t} onChange={(v) => set({ t: v })} options={FORMS.map((r, i) => [i, r[0]])} /><Range label="içeri giren sayı" value={u} min={2} max={6} step={0.5} onChange={(v) => set({ u: v })} format={(v) => one(v, 1)} color="warn" />
    <Live color="navy">{`İçeriye ${one(u, 1)} girsin diye $x = ${tex(cut(x))}$ olmalı. ${t ? `$\\int_{${tex(lo)}}^{${tex(hi)}} ${name}\\,dx = ${k > 1 ? `\\dfrac{1}{${k}}` : ''}\\int_2^6 f(u)\\,du = ${tex(A)}$.` : '$\\int_2^6 f(x)\\,dx = 12$.'} ${['', 'Yalnız kaydı: alan **aynı**.', 'Taban yarıya sıkıştı: alan da yarı.', 'Hem kaydı hem sıkıştı; alanı yalnız **sıkışma** değiştirdi.'][t]}`}</Live>
  </>;
}

const MAPS = [
  { pill: '$u = x^2$', X: [0, 1, 2, 3], g: (x) => x * x, top: 'x dx', low: '½ du', k: '\\dfrac{1}{2}', body: 'x \\cdot f(x^2)' },
  { pill: '$u = x^3$', X: [0, 1, 2], g: (x) => x ** 3, top: 'x² dx', low: '⅓ du', k: '\\dfrac{1}{3}', body: 'x^2 \\cdot f(x^3)' },
  { pill: '$u = \\sqrt{x}$', X: [0, 1, 4, 9], g: (x) => Math.sqrt(x), top: 'dx/√x', low: '2 du', k: '2', body: '\\dfrac{f(\\sqrt{x})}{\\sqrt{x}}' },
];
/** Aynı yol iki cetvelde: uçlar karşılığına bağlanır, dışarıdaki çarpan tabanı çevirir. */
function IkiCetvel({ s, set }) {
  const { k, p, q } = s; const d = MAPS[k]; const [a, b] = [d.X[p], d.X[q]]; const [A, B] = [d.g(a), d.g(b)]; const top = d.X.at(-1); const [m1, m2] = [scaleOf(0, top, 60, 500), scaleOf(0, d.g(top), 60, 500)]; const [y1, y2] = [54, 176];
  const ruler = (m, end, y, color, name, below) => <g><Arrow from={[m(0) - 14, y]} to={[m(end) + 22, y]} color={color} width={3} head={8} />{times(end + 1, (i) => <g key={i}><Line from={[m(i), y - 6]} to={[m(i), y + 6]} color={color} width={2} /><T x={m(i)} y={below ? y + 27 : y - 15} size={14} bold={i === (below ? A : a) || i === (below ? B : b)} color={i === (below ? A : a) || i === (below ? B : b) ? 'navy' : 'slate'}>{i}</T></g>)}<T x={28} y={y} dy=".35em" size={16} bold color={color}>{name}</T></g>;
  return <>
    <Stage h={218} label={`x cetvelinde ${a} ile ${b} arası, u cetvelinde ${A} ile ${B} arası`}>
      <path d={`${trace([[m1(a), y1], [m1(b), y1], [m2(B), y2], [m2(A), y2]])}Z`} fill={soft('warn', 30)} />{ruler(m1, top, y1, 'blue', 'x', false)}{ruler(m2, d.g(top), y2, 'purple', 'u', true)}
      <Line from={[m1(a), y1]} to={[m1(b), y1]} color="blue" width={9} /><Line from={[m2(A), y2]} to={[m2(B), y2]} color="purple" width={9} />{[[a, A], [b, B]].map(([x, u], i) => <Arrow key={i} from={[m1(x), y1 + 8]} to={[m2(u), y2 - 8]} color="navy" width={3} head={9} />)}
    </Stage>
    <Kutular label={`Sınırlar ${a} ve ${b} yerine ${A} ve ${B}; ${d.top} yerine ${d.low}`} items={[['x sınırları', `${a} → ${b}`, 'blue', false], ['u sınırları', `${A} → ${B}`, 'purple', true], [`${d.top} yerine`, d.low, 'warn', false]]} />
    <Pills label="dönüşüm" value={k} onChange={(v) => set({ k: v, p: 0, q: 1 })} options={MAPS.map((r, i) => [i, r.pill])} /><Pills label="$x$ başı" value={p} onChange={(v) => set({ p: v, q: Math.max(q, v + 1) })} options={d.X.slice(0, -1).map((x, i) => [i, String(x)])} /><Pills label="$x$ sonu" value={q} onChange={(v) => set({ q: v, p: Math.min(p, v - 1) })} options={d.X.slice(1).map((x, i) => [i + 1, String(x)])} />
    <Live color="purple">{`$\\int_{${a}}^{${b}} ${d.body}\\,dx = ${d.k}\\int_{${A}}^{${B}} f(u)\\,du$. ${a === A && b === B ? 'Sayılar burada rastlantıyla aynı kaldı; yine de çevirmeyi unutma.' : 'İki uç da karşılığına taşındı.'}`}</Live>
  </>;
}

/** Üstte x(x² + 1), altta u cetvelinde u/2: her x için boyanan alanlar eşittir. */
function Donustur({ s, set }) {
  const { x } = s; const u = x * x + 1; const v = (u * u - 1) / 4;
  return <>
    <Plot x={[-0.1, 2.3]} y={[0, 10.6]} height={220} xTickStep={0.5} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`y = x çarpı x kare artı 1 eğrisi; 0 ile ${one(x)} arası alan ${one(v)}`} items={[{ type: 'area', f: (t) => t * (t * t + 1), from: 0, to: x, color: 'blue', opacity: 0.4 }, { type: 'fn', f: (t) => t * (t * t + 1), domain: [0, 2.05], color: 'navy', width: 4.4 }, { type: 'vline', x, color: 'blue', width: 2.4 }]} />
    <Plot x={[-0.25, 5.75]} y={[0, 3]} height={200} xTickStep={1} yTickStep={1} xLabel="u" yLabel="y" ariaLabel={`y = u bölü 2 doğrusu; 1 ile ${one(u)} arası alan ${one(v)}`} items={[{ type: 'area', f: (t) => t / 2, from: 1, to: u, color: tone('purple'), opacity: 0.4 }, { type: 'fn', f: (t) => t / 2, domain: [0, 5.6], color: tone('purple'), width: 4.4 }, { type: 'vline', x: 1, color: tone('slate'), width: 2 }, { type: 'vline', x: u, color: tone('purple'), width: 2.4 }]} />
    <Kutular label={`Üstteki alan ${one(v)}, u = ${one(u)}, alttaki alan ${one(v)}`} items={[['üstteki alan', one(v), 'blue', true], ['u = x² + 1', `1 → ${one(u)}`, 'slate', false], ['alttaki alan', one(v), 'purple', true]]} />
    <Range label="$x$" value={x} min={0} max={2} step={0.25} onChange={(t) => set({ x: t })} format={(t) => one(t)} color="blue" />
    <Live color="purple">{`$\\int_0^{${tex(cut(x))}} x(x^2 + 1)\\,dx = \\int_1^{${tex(cut(u, 4))}} \\dfrac{u}{2}\\,du ${equals(v)}$. Eğri başka, sınırlar başka, alan **aynı**. Alttaki bölge düz kenarlı bir yamuk.`}</Live>
  </>;
}

const COINS = [['içi', '1/(√x + 1)', '1/(u + 1)', 'içi'], ['taban', 'dx', '2u du', '$dx$'], ['alt sınır', '4', '2', 'alt sınırı'], ['üst sınır', '9', '3', 'üst sınırı']];
const PLACE = [[4, 190], [200, 116], [322, 116], [444, 112]];
const TRUE_AREA = '≈ 1,42';
/** u = √x: dört kalem de çevrilmeden yeni integral bitmez; sınırı unutan bambaşka bir alan bulur. */
function Bilet({ s, set }) {
  const keys = ['a', 'b', 'c', 'd']; const on = keys.map((k) => !!s[k]); const n = on.filter(Boolean).length; const only = on[0] && on[1] && !on[2] && !on[3]; const color = n === 4 ? 'purple' : n ? 'bad' : 'blue'; const value = n === 4 || n === 0 ? TRUE_AREA : only ? '≈ 8,61' : 'yok';
  return <>
    <Stage h={104} label={`Kalemler: ${COINS.map((r, i) => r[on[i] ? 2 : 1]).join(', ')}`}>
      {COINS.map((r, i) => <g key={r[0]}><Tile x={PLACE[i][0]} y={6} w={PLACE[i][1]} h={92} rx={14} color={on[i] ? 'purple' : 'blue'} strong={on[i]} /><T x={PLACE[i][0] + PLACE[i][1] / 2} y={28} dy=".35em" size={13} color={on[i] ? 'surface' : 'blue'}>{r[0]}</T><T x={PLACE[i][0] + PLACE[i][1] / 2} y={66} dy=".35em" size={17} bold color={on[i] ? 'surface' : 'blue'}>{r[on[i] ? 2 : 1]}</T></g>)}
    </Stage>
    <Kutular label={`Çevrilen kalem ${n}, çıkan değer ${value}`} items={[['çevrilen kalem', `${n} / 4`, color, false], ['çıkan değer', value, value === TRUE_AREA ? 'green' : 'bad', true], ['gerçek değer', TRUE_AREA, 'green', false]]} />
    <Tools>{keys.map((k, i) => <Switch key={k} label={`${COINS[i][3]} çevir`} checked={on[i]} onChange={(v) => set({ [k]: v ? 1 : 0 })} />)}</Tools>
    <Live color={color}>{n === 4 ? '$\\int_4^9 \\dfrac{1}{\\sqrt{x} + 1}\\,dx = \\int_2^3 \\dfrac{2u}{u + 1}\\,du$. Dört kalem de $u$ cinsinden; $x$’e dönmeye gerek yok.' : n === 0 ? '$\\int_4^9 \\dfrac{1}{\\sqrt{x} + 1}\\,dx$ için $u = \\sqrt{x}$ dedin. Çevrilecek **dört** kalem var.' : only ? 'İçerisi $u$ oldu, sınırlar $x$’in sayıları kaldı: değer yaklaşık 8,61 çıktı. **Başka bir alan** bu.' : `${4 - n} kalem daha $x$ cinsinden: yarısı eski, yarısı yeni birimle hesap yapılmaz.`}</Live>
  </>;
}

export default {
  serit: Serit, sayac: Sayac, ayna: Ayna, basamak: Basamak, esnet: Esnet, altust: AltUst, arada: Arada, hedef: Hedef, yuruyus: Yuruyus, selale: Selale, egimfark: EgimFark, trapez: Trapez,
  cerceve: Cerceve, ayar: Ayar, bolge: Bolge, sekil: Sekil, kirik: Kirik, vsekil: Vsekil, cember: Cember, seviye: Seviye, istif: Istif, katla: Katla, yarim: Yarim, tasi: Tasi, ikicetvel: IkiCetvel, donustur: Donustur, bilet: Bilet,
};
