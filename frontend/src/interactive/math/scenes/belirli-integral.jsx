import Plot from '../../kit/Plot.jsx';
import { Arrow, Card, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone, trace, useAnim } from '../kit.jsx';
import { rat, signed, tex } from '../make.js';
import { DIP, MARKS, PART, RAMP, SHAPE, STEPS, areas, matched, ride, sides, strips, total } from '../topics/belirli-integral.js';

/** k basamağa yuvarlar; tam yarıda kalan (8,555 gibi) hep yukarı gider. */
const cut = (v, k = 2) => Number((v + Math.sign(v) * 1e-9).toFixed(k));
const one = (v, k = 2) => say(cut(v, k));
const less = (v) => (v < 0 ? `(${say(v)})` : say(v));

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
    <Live color={color}>{`${n} parça, her birinin tabanı $${tex(rat(3, n))}$ sn. Dikdörtgenlerin toplamı ${one(S)} m; ${left ? 'eğrinin altında boşluk kalıyor, yol bundan **çok**.' : 'eğrinin üstüne taşıyor, yol bundan **az**.'}`}</Live>
  </>;
}

/** Üstte f ile eksen arası, altta biriken alanı gösteren F; çubuk iki okumanın farkı. */
function Sayac({ s, set }) {
  const { a, b } = s; const { f, F } = RAMP; const [A, B] = [F(a), F(b)]; const D = B - A; const [plus, minus] = [F(Math.min(3, b)) - F(Math.min(3, a)), F(Math.max(3, a)) - F(Math.max(3, b))]; const color = D < -0.005 ? 'bad' : 'green';
  return <>
    <Plot x={[0, 6.4]} y={[-3.6, 4.4]} height={240} xTickStep={1} yTickStep={1} xLabel="x" yLabel="f" ariaLabel={`f(x) = 3 − x; ${one(a, 1)} ile ${one(b, 1)} arasında üstte ${one(plus)}, altta ${one(minus)} birimkare`} items={[
      { type: 'area', f, from: a, to: Math.min(3, b), color: 'green', opacity: 0.4 }, { type: 'area', f, from: Math.max(3, a), to: b, color: 'red', opacity: 0.4 }, { type: 'fn', f, domain: [0, 6], color: 'navy', width: 4 }, { type: 'segment', from: [b, 0], to: [b, f(b)], color: f(b) < 0 ? 'red' : 'green', width: 6 },
    ]} />
    <Plot x={[0, 6.4]} y={[-0.5, 5.4]} height={230} xTickStep={1} yTickStep={1} xLabel="x" yLabel="F" ariaLabel={`Sayaç F; x = ${one(a, 1)} için ${one(A)}, x = ${one(b, 1)} için ${one(B)}`} items={[
      { type: 'segment', from: [a, A], to: [6.2, A], color: 'slate', width: 1.8, dashed: true }, { type: 'fn', f: F, domain: [0, 6], color: tone('purple'), width: 4 }, { type: 'segment', from: [b, A], to: [b, B], color, width: 8 }, { type: 'point', x: a, y: A, color: tone('slate'), r: 7.5 }, { type: 'point', x: b, y: B, color: tone('purple'), r: 7.5 },
    ]} />
    <Stage h={68} label={`İlk okuma ${one(A)}, son okuma ${one(B)}, fark ${one(D)}`}>
      <Card x={4} y={2} w={178} h={64} title="son okuma: F(b)" value={one(B)} color="purple" size={18} /><Card x={191} y={2} w={178} h={64} title="ilk okuma: F(a)" value={one(A)} color="slate" size={18} /><Card x={378} y={2} w={178} h={64} title="fark: integral" value={one(D)} color={color} strong size={18} />
    </Stage>
    <Range label="$a$" value={a} min={0} max={6} step={0.5} onChange={(v) => set({ a: v, b: Math.max(v, b) })} format={(v) => one(v, 1)} color="slate" /><Range label="$b$" value={b} min={0} max={6} step={0.5} onChange={(v) => set({ b: v, a: Math.min(v, a) })} format={(v) => one(v, 1)} color="purple" />
    <Live color={color}>{`$\\int_{${tex(cut(a, 1))}}^{${tex(cut(b, 1))}} (3 - x)\\,dx = ${tex(cut(B))} - ${tex(cut(A))} = ${tex(cut(D))}$. Yeşil ${one(plus)}, kırmızı ${one(minus)}; $x = ${tex(cut(b, 1))}$ için sayacın hızı $${tex(cut(f(b)))}$.`}</Live>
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
    <Live color={ok ? 'green' : 'bad'}>{ok ? `Şeritlerin boyları bire bir aynı, tabanlar 2 kat. $\\int_{${near[0]}}^{${near[1]}} f(2x)\\,dx = \\dfrac{1}{2}\\int_{${near[2]}}^{${near[3]}} f(u)\\,du = ${tex(cut(top, 1))}$.` : `Boylar tutmuyor. Başta: mavi ${one(f(2 * lo), 1)}, turuncu ${one(f(p), 1)}. Sonda: mavi ${one(f(2 * hi), 1)}, turuncu ${one(f(q), 1)}.`}</Live>
  </>;
}

export default { serit: Serit, sayac: Sayac, ayna: Ayna, basamak: Basamak, esnet: Esnet };
