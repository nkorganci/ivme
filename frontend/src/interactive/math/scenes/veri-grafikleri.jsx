import { Arrow, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, scaleOf, soft, tone } from '../kit.jsx';
import { range, rat, say, tex } from '../make.js';
import { AGES, MONTHS } from '../topics/veri-grafikleri.js';

const EPS = 1e-6;
const polar = (cx, cy, r, deg) => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
/** Saat 12’den başlayıp sağa dönen dilim. */
function Slice({ cx, cy, r, from, to, color, strong = false }) {
  const fill = strong ? tone(color) : soft(color, 34);
  if (to - from >= 359.9) return <circle cx={cx} cy={cy} r={r} fill={fill} />;
  if (to - from < 0.1) return null;
  const [x1, y1] = polar(cx, cy, r, from); const [x2, y2] = polar(cx, cy, r, to);
  return <path d={`M${cx},${cy}L${x1},${y1}A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2},${y2}Z`} fill={fill} stroke="var(--surface)" strokeWidth="2.5" />;
}

/** Çemberdeki her nokta bir kişi; dilim onların bir kısmını örter. */
function Dilim({ s, set }) {
  const { N, d } = s; const step = 360 / N; const inside = Math.floor((N * d) / 360 + EPS); const [cx, cy] = [280, 166]; const dot = { 12: 9, 24: 8, 36: 6.6, 60: 4.6 }[N] ?? 6;
  return <>
    <Stage h={286} label={`${N} kişinin ${inside} tanesi ${Math.round(d)} derecelik dilimde`}>
      <T x={280} y={30} size={18} bold><tspan fill={tone('green')}>{Math.round(d)}°</tspan> → {N} kişide <tspan fill={tone('green')}>{inside} kişi</tspan></T>
      <circle cx={cx} cy={cy} r="82" fill={soft('slate', 16)} /><Slice cx={cx} cy={cy} r={82} from={0} to={d} color="green" />
      {range(0, N - 1).map((i) => { const [x, y] = polar(cx, cy, 102, (i + 0.5) * step); const on = (i + 0.5) * step < d; return <circle key={i} cx={x} cy={y} r={dot} fill={on ? tone('green') : soft('slate', 40)} />; })}
    </Stage>
    <Pills label="Kişi sayısı" value={N} onChange={(v) => set({ N: v })} options={[12, 24, 36, 60]} />
    <Range label="Dilimin açısı" color="green" value={Math.round(d)} min={0} max={360} step={30} format={(v) => `${v}°`} onChange={(v) => set({ d: v })} />
    <Live color="green">{`Kişi başına $360 \\div ${N} = ${step}$ derece. $${N} \\cdot \\dfrac{${Math.round(d)}}{360} = ${tex((N * Math.round(d)) / 360, 2)}$ kişi.`}</Live>
  </>;
}

const INK = ['blue', 'cyan', 'olive', 'magenta'];
/** Aynı dört sayı: sütun, çizgi ya da daire. */
function Ucu({ s, set }) {
  const { tip, d } = s; const list = [...MONTHS, d]; const total = list.reduce((x, y) => x + y, 0); const base = 226; const u = 3; const at = (i) => 142 + i * 108; const best = Math.max(...list); let from = 0;
  const pie = list.map((v) => { const a = (360 * v) / total; const seg = [from, from + a]; from += a; return seg; });
  return <>
    <Stage h={262} label={`${{ sutun: 'Sütun', cizgi: 'Çizgi', daire: 'Daire' }[tip]} grafiği: ${list.map((v) => Math.round(v)).join(', ')}`}>
      {tip !== 'daire' && <>
        {range(0, 60, 20).map((v) => <g key={v}><Line from={[84, base - v * u]} to={[520, base - v * u]} color={v ? 'line' : 'ink'} width={v ? 1.2 : 2} /><T x={72} y={base - v * u} dy=".35em" size={13} anchor="end">{v}</T></g>)}
        {list.map((v, i) => <T key={i} x={at(i)} y={base + 14} dy=".7em" size={14} bold color={INK[i]}>{i + 1}. ay</T>)}
      </>}
      {tip === 'sutun' && list.map((v, i) => <g key={i}><rect x={at(i) - 32} y={base - v * u} width={64} height={v * u} rx="4" fill={tone(INK[i])} /><T x={at(i)} y={base - v * u - 8} size={15} bold color={INK[i]}>{Math.round(v)}</T></g>)}
      {tip === 'cizgi' && <>{list.slice(1).map((v, i) => <Line key={i} from={[at(i), base - list[i] * u]} to={[at(i + 1), base - v * u]} color="navy" width={3.4} />)}{list.map((v, i) => <g key={i}><circle cx={at(i)} cy={base - v * u} r="7" fill={tone(INK[i])} /><T x={at(i)} y={base - v * u - 14} size={15} bold halo color={INK[i]}>{Math.round(v)}</T></g>)}</>}
      {tip === 'daire' && <>{pie.map(([a, b], i) => <Slice key={i} cx={280} cy={132} r={100} from={a} to={b} color={INK[i]} strong />)}
        {pie.map(([a, b], i) => { if (b - a < 6) return null; const right = (a + b) / 2 < 180; const [x, y] = polar(280, 132, 112, (a + b) / 2); return <T key={i} x={x + (right ? 4 : -4)} y={y} dy=".35em" size={14} bold anchor={right ? 'start' : 'end'} color={INK[i]}>{i + 1}. ay: {Math.round(b - a)}°</T>; })}</>}
    </Stage>
    <Pills label="Grafik" value={tip} onChange={(v) => set({ tip: v })} options={[['sutun', 'Sütun'], ['cizgi', 'Çizgi'], ['daire', 'Daire']]} />
    <Range label="4. ay satışı" color="magenta" value={Math.round(d)} min={0} max={60} step={5} onChange={(v) => set({ d: v })} />
    <Live color="magenta">{tip === 'sutun' ? `Karşılaştırma: en uzun sütun ${list.indexOf(best) + 1}. ay, ${say(Math.round(best))} kitap.` : tip === 'cizgi' ? `Değişim: 2. ayda 10 arttı, 3. ayda 5 azaldı, 4. ayda ${Math.round(d) === 15 ? 'değişmedi' : d > 15 ? `${Math.round(d - 15)} arttı` : `${Math.round(15 - d)} azaldı`}.` : `Pay: toplam ${Math.round(total)}, 4. ay $360 \\cdot \\dfrac{${Math.round(d)}}{${Math.round(total)}} ${Number.isInteger((360 * d) / total) ? '=' : '\\approx'} ${Math.round((360 * d) / total)}$ derece.`}</Live>
  </>;
}

/** Değerler sabit; yalnız eksenin alt ucu değişir. */
function Eksen({ s, set, go }) {
  const start = s.s; const top = 150; const base = 236; const H = 176; const y = (v) => base - ((v - start) * H) / (top - start); const cut = start > 0.5; const real = 140 / 120; const seen = (140 - start) / (120 - start);
  const marks = range(0, 140, start < 40 ? 40 : 20).filter((v) => base - y(v) > 32);
  return <>
    <Stage h={268} label={`Eksen ${Math.round(start)} sayısından başlıyor; görünen oran ${say(Number(seen.toFixed(2)))}`}>
      <T x={280} y={28} size={17} bold><tspan fill={tone('red')}>görünen {say(Number(seen.toFixed(2)))} kat</tspan> · gerçek {say(Number(real.toFixed(2)))} kat</T>
      <Line from={[110, 48]} to={[110, base]} /><Line from={[110, base]} to={[500, base]} />
      {marks.map((v) => <g key={v}><Line from={[104, y(v)]} to={[500, y(v)]} color="line" width={1.2} /><T x={96} y={y(v)} dy=".35em" size={13} anchor="end">{v}</T></g>)}
      <T x={96} y={base} dy=".35em" size={15} bold anchor="end" color={cut ? 'red' : 'ink'}>{Math.round(start)}</T>
      {cut && <path d={`M102,${base - 10}l16,-6m-16,14l16,-6`} stroke={tone('red')} strokeWidth="3" strokeLinecap="round" />}
      {[[120, 'blue', 210], [140, 'red', 370]].map(([v, color, x]) => <g key={v}><rect x={x - 46} y={y(v)} width={92} height={base - y(v)} fill={tone(color)} rx="3" /><T x={x} y={y(v) - 9} size={17} bold color={color} halo>{v}</T></g>)}
    </Stage>
    <Range label="Eksenin başladığı sayı" color="red" value={Math.round(start)} min={0} max={110} step={10} onChange={(v) => set({ s: v })} />
    <Live color="red">{`Görünen boylar $120 - ${Math.round(start)} = ${120 - Math.round(start)}$ ve $140 - ${Math.round(start)} = ${140 - Math.round(start)}$. Değerler hep 120 ve 140: ikinci, birinciden yaklaşık %17 fazla.`}</Live>
  </>;
}

/** Açık parça eski satış, koyu parça artış. */
function Artis({ s, set }) {
  const base = 224; const u = 1.12; const rows = [['A', 20, s.a, 'blue', 170], ['B', 80, s.b, 'red', 390]]; const pct = (o, n) => (100 * (n - o)) / o;
  return <>
    <Stage h={266} label={`A yüzde ${Math.round(pct(20, s.a))}, B yüzde ${Math.round(pct(80, s.b))} arttı`}>
      <T x={280} y={28} size={17} bold><tspan fill={tone('blue')}>A: +{Math.round(s.a - 20)}, %{Math.round(pct(20, s.a))}</tspan>{'   ·   '}<tspan fill={tone('red')}>B: +{Math.round(s.b - 80)}, %{Math.round(pct(80, s.b))}</tspan></T>
      <Line from={[50, base]} to={[510, base]} />
      {rows.map(([name, o, n, color, x]) => <g key={name}>
        <rect x={x - 76} y={base - o * u} width={66} height={o * u} rx="3" fill={soft(color, 30)} stroke={tone(color)} strokeWidth="1.8" />
        <rect x={x + 10} y={base - o * u} width={66} height={o * u} fill={soft(color, 30)} stroke={tone(color)} strokeWidth="1.8" />
        {n > o + EPS && <rect x={x + 10} y={base - n * u} width={66} height={(n - o) * u} rx="3" fill={tone(color)} />}
        <Line from={[x - 76, base - o * u]} to={[x + 76, base - o * u]} color={color} dashed width={1.6} />
        <T x={x - 43} y={base - o * u - 8} size={15} bold color={color}>{o}</T><T x={x + 43} y={base - n * u - 8} size={15} bold color={color}>{Math.round(n)}</T>
        <T x={x} y={base + 14} dy=".7em" size={15} bold color={color}>{name}: eski → yeni</T></g>)}
    </Stage>
    <Range label="A’nın yeni satışı" color="blue" value={Math.round(s.a)} min={20} max={60} step={5} onChange={(v) => set({ a: v })} />
    <Range label="B’nin yeni satışı" color="red" value={Math.round(s.b)} min={80} max={160} step={10} onChange={(v) => set({ b: v })} />
    <Live color="navy">{`A: $\\dfrac{${Math.round(s.a - 20)}}{20} = ${tex(rat(Math.round(s.a - 20), 20))}$, B: $\\dfrac{${Math.round(s.b - 80)}}{80} = ${tex(rat(Math.round(s.b - 80), 80))}$. Artış, kendi eski satışına bölünür.`}</Live>
  </>;
}

/** Kutular en küçük yaştan başlar; dışarıda kalan yaş kırmızı. */
function Histo({ s, set }) {
  const { k, w } = s; const [lo, hi] = [AGES[0], AGES.at(-1)]; const map = scaleOf(10, 62, 24, 540); const base = 190; const end = lo + k * w - 1; const out = AGES.filter((v) => v > end); const bins = range(0, k - 1).map((i) => [lo + i * w, lo + (i + 1) * w - 1]).filter(([a]) => a <= hi); const need = Math.floor((hi - lo) / k) + 1; const u = 13.5;
  return <>
    <Stage h={256} label={`${k} grup, genişlik ${w}; ${out.length} veri açıkta`}>
      <T x={280} y={26} size={17} bold color={out.length ? 'red' : 'green'}>{k} grup · {w} = {k * w} sayı: {out.length ? `${out.length} kişi açıkta` : 'herkes içeride ✓'}</T>
      {bins.map(([a, b], i) => { const n = AGES.filter((v) => v >= a && v <= b).length; return <g key={a}><Tile x={map(a)} y={base - n * u} w={map(b + 1) - map(a)} h={n * u} rx={0} color={i % 2 ? 'cyan' : 'blue'} /><T x={(map(a) + map(b + 1)) / 2} y={base - n * u - 7} size={14} bold color={i % 2 ? 'cyan' : 'blue'}>{n || ''}</T></g>; })}
      <Line from={[map(10), base]} to={[map(62), base]} />
      {AGES.map((v) => <circle key={v} cx={map(v + 0.5)} cy={base + 13} r={v > end ? 7 : 4.6} fill={tone(v > end ? 'red' : 'navy')} />)}
      {bins.map(([a]) => <g key={a}><Line from={[map(a), base]} to={[map(a), base + 26]} color="slate" width={1.6} />{(w >= 6 || (a - lo) % (2 * w) === 0) && <T x={map(a)} y={base + 34} dy=".7em" size={14}>{a}</T>}</g>)}
      {end + 1 <= 61 && <g><Line from={[map(end + 1), base]} to={[map(end + 1), base + 26]} color={out.length ? 'red' : 'green'} width={2.4} /></g>}
      {out.length > 0 && <Arrow from={[map(out[0] + 0.5), base - 34]} to={[map(out[0] + 0.5), base - 4]} color="red" />}
    </Stage>
    <Tools><Stepper label="Grup sayısı" value={k} min={3} max={7} onChange={(v) => set({ k: v })} /><Stepper label="Grup genişliği" color="blue" value={w} min={4} max={14} onChange={(v) => set({ w: v })} /></Tools>
    <Live color={out.length ? 'red' : 'green'}>{`Gruplar ${lo}–${lo + w - 1}, ${lo + w}–${lo + 2 * w - 1}, … son grup ${lo + (k - 1) * w}–${end}. ${out.length ? `Açıkta kalan: ${out.join(', ')}.` : w === need ? `$35 \\div ${k} ${35 % k ? '\\approx' : '='} ${tex(35 / k, 1)}$; bundan büyük ilk tam sayı ${w}.` : 'Herkes sığıyor; daha dar grup da yeter.'}`}</Live>
  </>;
}

export default { dilim: Dilim, ucu: Ucu, eksen: Eksen, artis: Artis, histo: Histo };
