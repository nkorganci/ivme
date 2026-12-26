import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Axis, Dot, Handle, Line, Live, Pills, Range, Stage, T, Tile, Tools, say, scaleOf, soft, tone } from '../kit.jsx';
import { POOL, half, lifted, path } from '../topics/ikinci-derece-denklemler.js';

const one = (v) => Number(v.toFixed(2));
const num = (v) => String(one(v)).replace('.', '{,}');
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
const plus = (v) => `${v < 0 ? '−' : '+'} ${say(Math.abs(v))}`;

/** Ad ve değer kutusu. */
const Box = ({ x, w, name, value, color, faint }) => <g opacity={faint ? 0.42 : 1}><rect x={x} y="8" width={w} height="84" rx="12" fill={soft(color, 18)} stroke={tone(color)} strokeWidth="2.4" />
  <T x={x + w / 2} y={34} size={17} bold color={color} className="serif">{name}</T><T x={x + w / 2} y={78} size={24} bold color={color}>{value}</T></g>;

/** İki çarpan, iki ok: x köke gelince oku kaybolur, çarpım 0 olur. */
function Sifir({ s, set }) {
  const { x } = s; const [u, v] = [x - 2, x - 5]; const p = u * v; const [zu, zv] = [Math.abs(u) < 1e-9, Math.abs(v) < 1e-9]; const zero = zu || zv; const map = scaleOf(0, 7, 40, 520);
  return <>
    <Stage h={256} label={`x = ${say(one(x))}: çarpanlar ${say(one(u))} ve ${say(one(v))}, çarpım ${say(one(p))}`}>
      <Box x={8} w={158} name="x − 2" value={say(one(u))} color={zu ? 'ok' : 'blue'} faint={zv} /><T x={184} y={50} dy=".35em" size={22} bold color="slate">·</T><Box x={202} w={158} name="x − 5" value={say(one(v))} color={zv ? 'ok' : 'purple'} faint={zu} />
      <T x={380} y={50} dy=".35em" size={22} bold color="slate">=</T><Box x={400} w={152} name="çarpım" value={say(one(p))} color={zero ? 'ok' : 'navy'} />
      {[[2, 124, 'blue'], [5, 154, 'purple'], [x, 124, 'navy']].map(([v0, y, c], i) => <Line key={i} from={[map(v0), y]} to={[map(v0), 208]} color={c} width={1.8} dashed />)}
      {!zu && <Arrow from={[map(2), 132]} to={[map(x), 132]} color="blue" width={5} head={11} />}{!zv && <Arrow from={[map(5), 166]} to={[map(x), 166]} color="purple" width={5} head={11} />}
      <Axis map={map} min={0} max={7} y={208} /><Dot x={map(2)} y={208} r={8} color="blue" hollow={!zu} /><Dot x={map(5)} y={208} r={8} color="purple" hollow={!zv} /><Dot x={map(x)} y={208} r={10} color={zero ? 'ok' : 'navy'} />
    </Stage>
    <Range label="$x$" value={x} min={0} max={7} step={0.5} onChange={(n) => set({ x: n })} format={(n) => say(one(n))} />
    <Live color={zero ? 'ok' : 'navy'}>{zero ? `$x = ${num(x)}$ bir kök: çarpanlardan biri 0, çarpım 0.` : p === 4 ? `$${par(u)} \\cdot ${par(v)} = 4$. Çarpım 4 ama çarpanların hiçbiri 4 olmak zorunda değil; $2 \\cdot 2$ de 4 eder.` : `$${par(u)} \\cdot ${par(v)} = ${num(p)}$.`}</Live>
  </>;
}

const [KX, KU] = [130, 24];
/** x² + bx: şerit ikiye bölünür, yarısı alta iner, köşe birim karelerle dolar. */
function Kare({ s, set, go }) {
  const { b, cut, add } = s; const h = half(s); const H = h * KU; const need = h * h; const [x0, y0] = [118, 44]; const full = cut === 1 && add === need; const mix = (p, q) => p + (q - p) * cut;
  const low = { x: mix(x0 + KX + H, x0), y: mix(y0, y0 + KX), w: mix(H, KX), h: mix(KX, H) };
  return <>
    <Stage h={y0 + KX + 4 * KU + 66} label={`x² + ${b}x${cut === 1 ? `, köşede ${add} birim kare` : ''}`}>
      <rect x={x0} y={y0} width={KX} height={KX} fill={soft('blue', 34)} stroke={tone('blue')} strokeWidth="2.4" /><T x={x0 + KX / 2} y={y0 + KX / 2} dy=".35em" size={26} bold color="blue">x²</T>
      <rect x={x0 + KX} y={y0} width={H} height={KX} fill={soft('green', 30)} stroke={tone('green')} strokeWidth="2.4" /><T x={x0 + KX + H / 2} y={y0 + KX / 2} dy=".35em" size={19} bold color="green">{`${h}x`}</T>
      <rect x={low.x} y={low.y} width={low.w} height={low.h} fill={soft('green', 30)} stroke={tone('green')} strokeWidth="2.4" /><T x={low.x + low.w / 2} y={low.y + low.h / 2} dy=".35em" size={19} bold color="green">{`${h}x`}</T>
      {cut === 1 && <rect x={x0 + KX} y={y0 + KX} width={H} height={H} fill="none" stroke={tone(full ? 'ok' : 'bad')} strokeWidth="2.6" strokeDasharray={full ? undefined : '6 5'} />}
      {cut === 1 && Array.from({ length: add }, (_, i) => { const over = i >= need; const j = i - need; return <rect key={i} x={(over ? x0 + KX + H + 14 + Math.floor(j / h) * KU : x0 + KX + (i % h) * KU) + 1.5} y={y0 + KX + (over ? j % h : Math.floor(i / h)) * KU + 1.5} width={KU - 3} height={KU - 3} rx="3" fill={tone(over ? 'bad' : 'warn')} />; })}
      <T x={x0 + KX / 2} y={y0 - 12} size={17} bold color="navy">x</T><T x={x0 + KX + (cut > 0.5 ? H / 2 : H)} y={y0 - 12} size={17} bold color="green">{cut > 0.5 ? h : b}</T><T x={x0 - 20} y={y0 + KX / 2} dy=".35em" size={17} bold color="navy">x</T>{cut === 1 && <T x={x0 - 20} y={y0 + KX + H / 2} dy=".35em" size={17} bold color="green">{h}</T>}
      <Tile x={8} y={y0 + KX + 4 * KU + 14} w={544} h={46} color={full ? 'ok' : 'navy'} label={full ? `x² + ${b}x + ${need} = (x + ${h})²` : `x² + ${b}x${add ? ` + ${add}` : ''}`} size={20} rx={10} />
    </Stage>
    <Tools><Act main onClick={() => go({ ...s, cut: cut === 1 ? 0 : 1, add: 0 }, 1200)}>{cut === 1 ? 'Geri birleştir' : 'Şeridi ikiye böl'}</Act></Tools>
    <Pills label="Şerit" value={b} onChange={(v) => set({ b: v, add: 0 })} options={[4, 6, 8].map((v) => [v, `$${v}x$`])} />
    <Range label="eklenen birim kare" value={add} min={0} max={18} onChange={(v) => set({ add: v })} color="warn" />
    <Live color={full ? 'ok' : 'navy'}>{full ? `Köşe doldu: $${h} \\cdot ${h} = ${need}$. $x^2 + ${b}x + ${need} = (x + ${h})^2$.` : cut < 1 ? `Eni ${b} olan şerit, karenin yanında.` : add > need ? `${add - need} kare fazla.` : `Köşede ${need - add} birim kare eksik.`}</Live>
  </>;
}

/** Parabol kalkınca kökler ortada buluşur. */
function Delta({ s, set }) {
  const { c } = s; const D = 16 - 4 * c; const far = D > 0 ? Math.sqrt(D) / 2 : 0; const r = D > 1e-9 ? [2 - far, 2 + far] : Math.abs(D) <= 1e-9 ? [2] : []; const clean = Number.isInteger(far); const col = D > 1e-9 ? 'green' : r.length ? 'warn' : 'bad';
  return <>
    <Plot x={[-2, 6]} y={[-10, 10]} height={350} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`y = x² − 4x ${plus(one(c))} parabolü: ${r.length} gerçek kök`} items={[
      { type: 'vline', x: 2, color: tone('slate'), width: 2 }, { type: 'fn', f: lifted(c), color: 'blue', width: 3.6 },
      ...(far > 0.02 ? [{ type: 'arrow', from: [2, 0], to: [2 + far, 0], color: 'green', width: 4.4, head: 9 }, { type: 'arrow', from: [2, 0], to: [2 - far, 0], color: 'green', width: 4.4, head: 9 }] : []),
      ...r.map((x) => ({ type: 'point', x, y: 0, color: col, r: 8 })), { type: 'text', x: 2, y: 8.4, text: 'orta', color: tone('slate'), dx: 7 },
    ]} />
    <Range label="$c$" value={c} min={-5} max={8} onChange={(v) => set({ c: v })} format={(v) => say(one(v))} />
    <Live color={col}>{`$\\Delta = 16 - 4 \\cdot ${par(c)} = ${num(D)}$. ${r.length === 2 ? `Kökler $2 \\pm ${clean ? far : `\\sqrt{${num(D / 4)}}`}$${clean ? `: ${2 - far < 0 ? `−${far - 2}` : 2 - far} ve ${2 + far}` : ''}.` : r.length ? 'Kökler $x = 2$’de birleşti: çakışık kök.' : 'Eksene değmiyor: gerçek kök yok.'}`}</Live>
  </>;
}

/** Sürüklenen iki kök; toplam ortaya, çarpım sona yazılır. */
function Kokler({ s, set }) {
  const { r, a } = s; const [S, P] = [r[0] + r[1], r[0] * r[1]]; const map = scaleOf(-6, 7, 34, 526); const move = (i, v) => set({ r: r.map((w, j) => (j === i ? Math.min(7, Math.max(-6, Math.round(v))) : w)) }); const c = (k, u) => (k === 1 ? u : k === -1 ? `−${u}` : `${say(k)}${u}`);
  return <>
    <Stage h={284} label={`Kökler ${say(r[0])} ve ${say(r[1])}: toplam ${say(S)}, çarpım ${say(P)}`}>
      <Tile x={8} y={8} w={268} h={50} color="green" label={`toplam: ${say(S)}`} size={18} rx={10} /><Tile x={284} y={8} w={268} h={50} color="purple" label={`çarpım: ${say(P)}`} size={18} rx={10} />
      <rect x="8" y="72" width="544" height="66" rx="12" fill={soft('navy', 10)} stroke={tone('navy')} strokeWidth="2" />
      <text x="280" y="105" dy=".35em" textAnchor="middle" className="mx-t bold serif" style={{ fontSize: 'calc(25px * var(--u))', fill: 'var(--ink)' }}>{c(a, 'x²')}{S !== 0 && <> {S > 0 ? '−' : '+'} <tspan fill={tone('green')}>{Math.abs(S * a) === 1 ? '' : Math.abs(S * a)}</tspan>x</>}{P !== 0 && <> {P > 0 ? '+' : '−'} <tspan fill={tone('purple')}>{Math.abs(P * a)}</tspan></>} = 0</text>
      <Line from={[map(S / 2), 166]} to={[map(S / 2), 226]} color="slate" dashed width={2} /><T x={map(S / 2)} y={160} size={13} bold color="slate">orta</T>
      <Axis map={map} min={-6} max={7} y={226} every={2} />
      {r.map((v, i) => <Handle key={i} x={map(v)} y={226} label={`${i + 1}. kök`} now={v} min={-6} max={7} color={i ? 'red' : 'blue'} onMove={([x]) => move(i, map.invert(x))} onStep={(d) => move(i, v + d)} />)}
    </Stage>
    <Pills label="Baş katsayı" value={a} onChange={(v) => set({ a: v })} options={[1, 2, 3]} />
    <Live color="navy">{`$${a === 1 ? '' : a}(x ${plus(-r[0]).replace('−', '-')})(x ${plus(-r[1]).replace('−', '-')}) = 0$. ${a === 1 ? `Toplam ${say(S)}, denklemde işareti ters; çarpım ${say(P)}, olduğu gibi.` : `Kökler aynı. Okumadan önce ${a} ile böl.`}`}</Live>
  </>;
}

const M = 26;
/** Havuzun çevresindeki yol: kenar şeritleri 20x, köşeler 4x². */
function Yol({ s, set }) {
  const { x } = s; const { sides, corners } = path(x); const [w, h] = [POOL[0] * M, POOL[1] * M]; const d = x * M; const [cx, cy] = [184, 142]; const [l, t] = [cx - w / 2, cy - h / 2];
  return <>
    <Stage h={284} label={`Havuz 6 × 4 metre, yolun eni ${say(one(x))} metre, yolun alanı ${say(one(sides + corners))} metrekare`}>
      {[[l, t - d, w, d], [l, t + h, w, d], [l - d, t, d, h], [l + w, t, d, h]].map(([a, b, p, q], i) => <rect key={i} x={a} y={b} width={p} height={q} fill={soft('green', 36)} stroke={tone('green')} strokeWidth="2" />)}
      {[[l - d, t - d], [l + w, t - d], [l - d, t + h], [l + w, t + h]].map(([a, b], i) => <rect key={i} x={a} y={b} width={d} height={d} fill={soft('warn', 62)} stroke={tone('warn')} strokeWidth="2" />)}
      <rect x={l} y={t} width={w} height={h} fill={soft('cyan', 26)} stroke={tone('cyan')} strokeWidth="2.6" /><T x={cx} y={cy} dy=".35em" size={17} bold color="cyan">6 × 4</T>
      {x >= 1 && <><T x={cx} y={t - d / 2} dy=".35em" size={14} bold color="green">6 · x</T><T x={l - d / 2} y={t - d / 2} dy=".35em" size={14} bold color="ink">{x >= 1.5 ? 'x²' : ''}</T></>}
      <Tile x={360} y={30} w={194} h={52} color="green" label={`kenar: ${say(one(sides))}`} size={17} rx={10} /><Tile x={360} y={94} w={194} h={52} color="warn" label={`köşe: ${say(one(corners))}`} size={17} rx={10} /><Tile x={360} y={172} w={194} h={62} color="navy" strong label={`yol: ${say(one(sides + corners))} m²`} size={18} rx={10} />
    </Stage>
    <Range label="yolun eni $x$ (m)" value={x} min={0.5} max={3} step={0.5} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} />
    <Live color="navy">{`$20x + 4x^2 = 20 \\cdot ${num(x)} + 4 \\cdot ${num(x)}^2 = ${num(sides)} + ${num(corners)} = ${num(sides + corners)}$ m².`}</Live>
  </>;
}

export default { sifir: Sifir, kare: Kare, delta: Delta, kokler: Kokler, yol: Yol };
