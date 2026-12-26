import { Act, Arrow, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { range, say, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));
const EPS = 1e-6;
const clock = (t) => { const m = Math.round(t * 60); return `${m >= 60 ? `${Math.floor(m / 60)} saat ` : ''}${m % 60 || !m ? `${m % 60} dakika` : ''}`.trim(); };

/** Ön ucu (x) noktasında duran araç; flip sola bakar. */
const Car = ({ x, y, color, flip = false }) => <g transform={`translate(${x},${y})${flip ? ' scale(-1,1)' : ''}`}>
  <path d="M-46,-6v-9q0,-3 5,-4l8,-1 8,-9h13l9,9 6,2q3,1 3,4v8z" fill={tone(color)} /><circle cx="-35" cy="-6" r="6" fill={tone('ink')} /><circle cx="-11" cy="-6" r="6" fill={tone('ink')} /></g>;

/** Her saat bir blok: blok boyu hız. */
function Yol({ s, set, go }) {
  const { v, t } = s; const km = v * t; const u = 1.16; const x0 = 54;
  return <>
    <Stage h={186} label={`${clock(t)}da ${say(nice(km))} km`}>
      <T x={280} y={30} size={18} bold>{clock(t)}: <tspan fill={tone('blue')}>{say(nice(km))} km</tspan></T>
      <Car x={x0 + km * u} y={96} color="blue" />
      <rect x={x0} y={98} width={400 * u} height={38} rx="4" fill={soft('slate', 14)} />
      {range(0, Math.ceil(t - EPS) - 1).map((i) => { const w = (Math.min((i + 1) * v, km) - i * v) * u; return <Tile key={i} x={x0 + i * v * u} y={98} w={w} h={38} rx={3} color={i % 2 ? 'cyan' : 'blue'} label={w >= 74 ? `${i + 1}. saat` : ''} size={13} />; })}
      {range(0, 400, 100).map((k) => <g key={k}><line x1={x0 + k * u} x2={x0 + k * u} y1={136} y2={144} stroke={tone('ink')} strokeWidth="1.8" /><T x={x0 + k * u} y={156} dy=".6em" size={14}>{k}</T></g>)}
    </Stage>
    <Range label="Hız (km/sa)" color="blue" value={v} min={40} max={100} step={5} onChange={(n) => set({ v: n })} />
    <Range label="Süre (saat)" value={nice(t)} min={0} max={4} step={0.1} onChange={(n) => set({ t: n })} />
    <Tools><Act onClick={() => go({ ...s, t: Math.min(4, Math.floor(t + EPS) + 1) }, 900)} disabled={t >= 4 - EPS}>1 saat ilerlet</Act></Tools>
    <Live color="blue">{`$x = v \\cdot t = ${v} \\cdot ${tex(nice(t))} = ${tex(nice(km))}$ km. ${tex(nice(t)).includes('{,}') ? `Virgülden sonrası: $${tex(nice(t % 1))} \\cdot 60 = ${Math.round((t % 1) * 60)}$ dakika.` : ''}`}</Live>
  </>;
}

/** İki araç aynı yolu iki uçtan yer; buluştuktan sonra birbirini geçip uzaklaşırlar. */
function Karsi({ s, set, go }) {
  const { a, b } = s; const T0 = 360 / (a + b); const t = Math.min(s.t, 360 / Math.max(a, b)); const W = 448; const u = W / 360; const x0 = 56; const [p, q] = [a * t, b * t];
  const left = Math.abs(360 - p - q); const met = left < 0.01; const past = !met && t > T0; const red = x0 + W - q * u;
  return <>
    <Stage h={200} label={`${say(nice(t))} saat sonra arada ${say(nice(left))} km`}>
      <T x={280} y={30} size={18} bold>{say(nice(t))} saat: {met ? <tspan fill={tone('green')}>karşılaştılar ✓</tspan> : `${past ? 'geçtiler, ' : ''}arada ${say(nice(left))} km`}</T>
      <Car x={x0 + p * u} y={98} color="blue" /><Car x={red} y={98} color="red" flip />
      <rect x={x0} y={100} width={W} height={30} rx="4" fill={soft('slate', 14)} /><rect x={x0} y={100} width={past ? red - x0 : p * u} height={30} rx="4" fill={tone('blue')} /><rect x={red} y={100} width={q * u} height={30} rx="4" fill={tone('red')} />
      {past && <rect x={red} y={100} width={x0 + p * u - red} height={15} fill={tone('blue')} />}
      <T x={280} y={154} dy=".6em" size={17} bold><tspan fill={tone('blue')}>{say(nice(p))} km</tspan> + <tspan fill={tone('red')}>{say(nice(q))} km</tspan>{met ? ' = 360 km' : past ? ` = 360 + ${say(nice(left))} km` : ''}</T>
    </Stage>
    <Tools><Stepper label="Mavi (km/sa)" color="blue" value={a} min={30} max={100} step={10} onChange={(v) => set({ a: v, t: 0 })} /><Stepper label="Kırmızı (km/sa)" color="red" value={b} min={30} max={100} step={10} onChange={(v) => set({ b: v, t: 0 })} /></Tools>
    <Range label="Geçen süre (saat)" value={nice(t)} min={0} max={6} step={0.25} onChange={(v) => set({ t: v })} />
    <Tools><Act main disabled={t > T0 - EPS} onClick={() => go({ ...s, t: T0 }, 2400)}>Karşılaşana kadar yürüt</Act></Tools>
    <Live color="navy">{`Ara saatte $${a} + ${b} = ${a + b}$ km kapanır: $360 \\div ${a + b} ${Math.abs(nice(T0) - T0) < 1e-9 ? '=' : '\\approx'} ${tex(nice(T0))}$ saat.`}</Live>
  </>;
}

/** Konum–zaman: kırmızı 120 km önden başlar. */
function Yetis({ s, set, go }) {
  const { a, b, t } = s; const [p, q] = [a * t, 120 + b * t]; const gap = q - p; const T0 = a > b ? 120 / (a - b) : null; const inside = T0 !== null && T0 <= 8 && a * T0 <= 640; const end = (m, n) => Math.min(8, (640 - n) / m); const same = Math.abs(gap) < 0.5;
  const items = [{ type: 'fn', f: (x) => a * x, domain: [0, end(a, 0)], color: 'blue', width: 3.2 }, { type: 'fn', f: (x) => 120 + b * x, domain: [0, end(b, 120)], color: 'red', width: 3.2 },
    ...(p <= 640 && q <= 640 ? [...(same ? [] : [{ type: 'segment', from: [t, p], to: [t, q], color: 'green', width: 5 }]), { type: 'point', x: t, y: p, r: 7, color: 'blue', label: same ? 'yetişti' : '', dx: 12, dy: 24 }, { type: 'point', x: t, y: q, r: 7, color: 'red' }] : [])];
  return <>
    <Plot x={[0, 8]} y={[0, 640]} height={320} items={items} xTickStep={1} yTickStep={80} xLabel="saat" yLabel="km" ariaLabel="İki aracın konum zaman grafiği" />
    <Tools><Stepper label="Mavi (km/sa)" color="blue" value={a} min={50} max={120} step={10} onChange={(v) => set({ a: v })} /><Stepper label="Kırmızı (km/sa)" color="red" value={b} min={30} max={90} step={10} onChange={(v) => set({ b: v })} /></Tools>
    <Range label="Geçen süre (saat)" value={nice(t)} min={0} max={8} step={0.25} onChange={(v) => set({ t: v })} />
    <Tools><Act main disabled={!inside || t >= T0 - EPS} onClick={() => go({ ...s, t: T0 }, 2200)}>Yetişene kadar yürüt</Act></Tools>
    <Live color="green">{T0 === null ? `Mavi kırmızıdan hızlı değil: ara ${a === b ? 'hep 120 km kalır' : 'açılır'}, yetişemez.` : `Ara saatte $${a} - ${b} = ${a - b}$ km kapanır: $120 \\div ${a - b} ${Math.abs(nice(T0) - T0) < 1e-9 ? '=' : '\\approx'} ${tex(nice(T0))}$ saat. Şimdi mavi $${tex(nice(p))}$, kırmızı $${tex(nice(q))}$. km’de.`}</Live>
  </>;
}

const SPEEDS = [30, 36, 45, 60, 90, 120];
/** Dikdörtgen: en süre, boy hız, alan 180 km. */
function Ortalama({ s, set }) {
  const { p, q } = s; const [t1, t2] = [180 / p, 180 / q]; const avg = 360 / (t1 + t2); const u = 39; const k = 1.42; const base = 212; const x0 = 46; const [w1, w2] = [t1 * u, t2 * u];
  return <>
    <Stage h={252} label={`Gidiş ${p}, dönüş ${q}, ortalama ${say(nice(avg))}`}>
      <T x={280} y={24} size={17} bold color="green">ortalama {nice(avg) === avg ? '' : '≈ '}{say(nice(avg))} km/sa</T>
      <Tile x={x0} y={base - p * k} w={w1 - 2} h={p * k} rx={2} color="blue" /><Tile x={x0 + w1} y={base - q * k} w={w2 - 2} h={q * k} rx={2} color="red" />
      <T x={x0 + w1 / 2} y={base - 18} size={18} bold color="blue" className="mid">{p}</T><T x={x0 + w1 + w2 / 2} y={base - 18} size={18} bold color="red" className="mid">{q}</T>
      <Line from={[x0 - 8, base - avg * k]} to={[x0 + w1 + w2 + 8, base - avg * k]} color="green" width={3.4} dashed />
      <Line from={[x0 - 10, base]} to={[x0 + 12 * u + 6, base]} width={2} />
      <T x={x0 + w1 / 2} y={base + 12} dy=".85em" size={15} bold color="blue">{say(nice(t1))} sa</T><T x={x0 + w1 + w2 / 2} y={base + 12} dy=".85em" size={15} bold color="red">{say(nice(t2))} sa</T>
    </Stage>
    <Pills label="Gidiş (km/sa)" value={p} onChange={(v) => set({ p: v })} options={SPEEDS} />
    <Pills label="Dönüş (km/sa)" value={q} onChange={(v) => set({ q: v })} options={SPEEDS} />
    <Live color="green">{`Toplam yol 360 km, toplam süre $${tex(nice(t1))} + ${tex(nice(t2))} = ${tex(nice(t1 + t2))}$ saat: $360 \\div ${tex(nice(t1 + t2))} ${nice(avg) === avg ? '=' : '\\approx'} ${tex(nice(avg))}$.${p === q ? '' : ` İki hızın ortası $${tex((p + q) / 2)}$ olurdu.`}`}</Live>
  </>;
}

/** x: ön ucun tünel girişinden aldığı yol. */
function Tren({ s, set, go }) {
  const { L, T: tunnel, x } = s; const k = 0.435; const o = 148; const at = (m) => o + m * k; const need = tunnel + L; const out = x >= need - EPS; const wagons = L / 50;
  return <>
    <Stage h={206} label={`Ön uç ${Math.round(x)} metre gitti`}>
      <T x={280} y={28} size={17} bold color={out ? 'green' : 'ink'}>{out ? `tamamen çıktı: ${need} m ✓` : x >= tunnel - EPS ? 'ön uç çıktı, kuyruk içeride' : `ön uç ${Math.round(x)} m`}</T>
      <Line from={[8, 134]} to={[552, 134]} color="ink" width={3} />
      {range(0, wagons - 1).map((i) => <rect key={i} x={at(x - (i + 1) * 50) + 1} y={98} width={50 * k - 2} height={30} rx="4" fill={tone('blue')} />)}
      <path d={`M${at(0)},134V78q0,-18 18,-18H${at(tunnel) - 18}q18,0 18,18V134z`} fill={tone('slate')} opacity="0.42" stroke={tone('slate')} strokeWidth="2.4" />
      <circle cx={at(x)} cy={113} r="7" fill={tone('red')} stroke="var(--surface)" strokeWidth="2" />
      <Arrow from={[at(0), 156]} to={[at(x), 156]} color="red" width={3} />
      <T x={280} y={174} dy=".7em" size={16} bold><tspan fill={tone('slate')}>tünel {tunnel} m</tspan> + <tspan fill={tone('blue')}>tren {L} m</tspan> = {need} m</T>
    </Stage>
    <Range label="Ön ucun aldığı yol (m)" color="red" value={Math.round(x)} min={0} max={need} step={50} onChange={(v) => set({ x: v })} />
    <Tools><Stepper label="Tünel (m)" color="slate" value={tunnel} min={300} max={600} step={100} onChange={(v) => set({ T: v, x: 0 })} /><Stepper label="Tren (m)" color="blue" value={L} min={100} max={300} step={50} onChange={(v) => set({ L: v, x: 0 })} /><Act main disabled={out} onClick={() => go({ ...s, x: need }, 2600)}>Treni geçir</Act></Tools>
    <Live color="navy">{x < tunnel ? `Ön uç $${Math.round(x)}$ m gitti; çıkışa $${Math.round(tunnel - x)}$ m var.` : out ? `Kuyruk da çıktı: $${tunnel} + ${L} = ${need}$ m.` : `Trenin $${Math.round(need - x)}$ metresi daha içeride. Tamamen çıkmak için $${tunnel} + ${L} = ${need}$ m gerekir.`}</Live>
  </>;
}

export default { yol: Yol, karsi: Karsi, yetis: Yetis, ortalama: Ortalama, tren: Tren };
