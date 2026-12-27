import Plot from '../../kit/Plot.jsx';
import { Axis, Dot, Handle, Line, Live, Pills, Range, Stage, Stepper, Strip, Switch, T, Tile, Tools, onAxis, say, scaleOf, soft, tone } from '../kit.jsx';
import { range, roughly, tex } from '../make.js';
import { HALF, fac, inside, ints, lift, lifted, setTex, solve } from '../topics/ikinci-derece-esitsizlikler.js';

const one = (v) => Number(v.toFixed(1));
const RELS = [['<', '$< 0$'], ['\\le', '$\\le 0$'], ['>', '$> 0$'], ['\\ge', '$\\ge 0$']];
const lin = (v) => (v === 0 ? 'x' : `x ${v > 0 ? '−' : '+'} ${Math.abs(v)}`);
const hue = (s) => (s > 0 ? 'green' : s < 0 ? 'bad' : 'slate');
const mark = (s) => (s > 0 ? '+' : s < 0 ? '−' : '0');
/** Bir satırın bölgeleri: her bölgede işaret; at: üstünde balon duran x, orada işaret yinelenmez. */
const Row = ({ X, lo, hi, y, name, color, roots, open, strong, at = null }) => { const cuts = open ? [lo, ...[...roots].sort((a, b) => a - b), hi] : [lo, hi]; return <g>
  <T x={78} y={y + 25} dy=".35em" size={18} bold color={color}>{name}</T>
  {cuts.slice(1).map((b, j) => { const a = cuts[j]; const s = Math.sign(roots.reduce((p, v) => p * ((a + b) / 2 - v), 1)); return <g key={j}><rect x={X(a) + 2} y={y} width={X(b) - X(a) - 4} height="50" rx="9" fill={open ? soft(hue(s), strong ? 42 : 16) : soft('navy', 5)} stroke={tone(open ? hue(s) : 'line')} strokeWidth={strong ? 2.6 : 1.4} />{open && (at === null || Math.abs((X(a) + X(b)) / 2 - X(at)) > 46) && <T x={(X(a) + X(b)) / 2} y={y + 25} dy=".35em" size={22} bold color={hue(s)}>{mark(s)}</T>}</g>; })}</g>; };
const shade = ([a, b], [c, d]) => [{ type: 'rect', x: a, y: 0, w: b - a, h: d, color: 'green', opacity: 0.08 }, { type: 'rect', x: a, y: c, w: b - a, h: -c, color: 'bad', opacity: 0.08 }];

const SX = scaleOf(-4, 8, 158, 540);
/** x çizgisi gezer; iki çarpanın ve çarpımın işareti baloncukta. */
function Cizelge({ s, set }) {
  const { x, tablo } = s; const rows = [['x − 1', [1], 'blue'], ['x − 4', [4], 'red'], ['çarpım', [1, 4], 'ink']]; const at = (r) => Math.sign(r.reduce((p, v) => p * (x - v), 1)); const move = (v) => set({ x: Math.max(-4, Math.min(8, Math.round(v * 2) / 2)) }); const all = at([1, 4]);
  return <>
    <Stage h={332} label={`x = ${say(one(x))}; x − 1 ${mark(at([1]))}, x − 4 ${mark(at([4]))}, çarpım ${mark(all)}`}>
      {rows.map(([name, roots, color], i) => <Row key={name} X={SX} lo={-4} hi={8} y={22 + i * 72} name={name} color={color} roots={roots} open={tablo === 1} strong={i === 2} at={x} />)}
      <Line from={[SX(x), 8]} to={[SX(x), 268]} color="navy" width={2.6} />
      {rows.map(([name, roots], i) => <g key={name}><circle cx={SX(x)} cy={47 + i * 72} r="21" fill={tone(hue(at(roots)))} stroke="var(--surface)" strokeWidth="3" /><T x={SX(x)} y={47 + i * 72} dy=".35em" size={22} bold color="surface">{mark(at(roots))}</T></g>)}
      <Axis map={SX} min={-4} max={8} y={270} step={1} every={2} /><Dot x={SX(1)} y={270} r={7} color="blue" /><Dot x={SX(4)} y={270} r={7} color="red" />
      <Handle x={SX(x)} y={270} color="navy" label="x" now={x} min={-4} max={8} text={say(one(x))} onMove={([v]) => move(SX.invert(v))} onStep={(d) => move(x + d / 2)} />
    </Stage>
    <Tools><Switch label="Tabloyu aç" checked={tablo === 1} onChange={(v) => set({ tablo: v ? 1 : 0 })} /></Tools>
    <Range label="$x$" value={x} min={-4} max={8} step={0.5} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} color="navy" />
    <Live color={hue(all)}>{`$x = ${tex(one(x))}$: $x - 1 = ${tex(one(x - 1))}$ ve $x - 4 = ${tex(one(x - 4))}$. Çarpım ${all > 0 ? '**pozitif**' : all < 0 ? '**negatif**' : '**0**: tam kökün üstündesin'}.`}</Live>
  </>;
}

/** Kökler, yön ve eşitsizlik; çözüm eksenin üstünde turuncu. */
function Parabol({ s, set }) {
  const { a, p, q, rel } = s; const { runs } = solve({ roots: [[p, 1], [q, 1]], a, rel }); const lhs = `${a < 0 ? '-' : ''}${fac(p)}${fac(q)}`; const [xr, yr] = [[-6, 7], [-9, 9]];
  return <>
    <Plot x={xr} y={yr} height={310} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`Kolları ${a > 0 ? 'yukarı' : 'aşağı'} parabol, kökler ${say(p)} ve ${say(q)}`} items={[...shade(xr, yr), { type: 'fn', f: (x) => a * (x - p) * (x - q), color: 'blue', width: 3.4 }, ...onAxis(runs, xr)]} />
    <Pills label="Eşitsizlik" value={rel} onChange={(v) => set({ rel: v })} options={RELS} />
    <Tools><Stepper label="kök $p$" value={p} min={-5} max={q - 1} onChange={(v) => set({ p: v })} color="blue" /><Stepper label="kök $q$" value={q} min={p + 1} max={6} onChange={(v) => set({ q: v })} color="blue" /></Tools>
    <Pills label="Kollar" value={a} onChange={(v) => set({ a: v })} options={[[1, 'yukarı, $a = 1$'], [-1, 'aşağı, $a = -1$']]} />
    <Live color="warn">{`$${lhs} ${rel} 0$ çözümü: $${setTex(runs)}$. Eksenin ${rel === '<' || rel === '\\le' ? '**altında**' : '**üstünde**'} kalan yer.`}</Live>
  </>;
}

/** c büyüdükçe parabol eksenden kopar. */
function Kaldir({ s, set, go }) {
  const { a, c, rel } = s; const runs = lifted(s); const D = one(16 - 4 * c); const [xr, yr] = [[-3, 7], [-9, 9]]; const cc = one(c); const lhs = a > 0 ? `x^2 - 4x${cc ? ` + ${tex(cc)}` : ''}` : `-x^2 + 4x${cc ? ` - ${tex(cc)}` : ''}`;
  return <>
    <Plot x={xr} y={yr} height={310} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`Parabol; diskriminant ${say(D)}`} items={[...shade(xr, yr), { type: 'fn', f: lift(c, a), color: 'blue', width: 3.4 }, ...onAxis(runs, xr), { type: 'point', x: 2, y: a * (c - 4), color: 'blue', r: 5 }]} />
    <Pills label="Eşitsizlik" value={rel} onChange={(v) => set({ rel: v })} options={RELS} />
    <Tools><Stepper label="$c$" value={cc} min={0} max={9} onChange={(v) => (go ? go({ ...s, c: v }, 400) : set({ c: v }))} color="blue" /><Pills value={a} onChange={(v) => set({ a: v })} options={[[1, '$a = 1$'], [-1, '$a = -1$']]} /></Tools>
    <Live color={D < 0 ? 'green' : 'warn'}>{`$\\Delta = 16 - 4 \\cdot ${tex(cc)} = ${tex(D)}$: ${D > 0 ? 'iki kök' : D === 0 ? 'tek kök, parabol eksene **değiyor**' : 'kök yok, işaret **hiç değişmiyor**'}. $${lhs} ${rel} 0$ çözümü${roughly(runs.flat().filter(Number.isFinite)) ? ' yaklaşık' : ':'} $${setTex(runs.map(([u, v, l, h]) => [Number(u.toFixed(2)), Number(v.toFixed(2)), l, h]))}$.`}</Live>
  </>;
}

const KX = scaleOf(-5, 7, 18, 542); const BASE = 132; const H = 104;
/** Üç kök arasında eğri parçası: tek katta geçer, çift katta seker. */
function wave(signs, powers) {
  const at = [-5, -2, 1, 4, 7].map(KX); const y = (s, t) => BASE - s * H * t;
  return signs.map((s, i) => { const [a, b] = [at[i], at[i + 1]]; const w = b - a; const [ka, kb] = [powers[i - 1], powers[i]]; const soft1 = ka > 1 ? [a + w * 0.28, BASE] : [a + w * 0.1, y(s, 0.62)]; const soft2 = kb > 1 ? [b - w * 0.28, BASE] : [b - w * 0.1, y(s, 0.62)]; const mid = (a + b) / 2;
    if (i === 0) return `M${a},${y(s, 1.05)}C${a + w * 0.25},${y(s, 0.72)} ${soft2} ${b},${BASE}`; if (i === 3) return `M${a},${BASE}C${soft1} ${b - w * 0.25},${y(s, 0.72)} ${b},${y(s, 1.05)}`;
    return `M${a},${BASE}C${soft1} ${mid - w * 0.2},${y(s, 0.8)} ${mid},${y(s, 0.8)}C${mid + w * 0.2},${y(s, 0.8)} ${soft2} ${b},${BASE}`; });
}
function Katli({ s, set }) {
  const { m, n, k, rel } = s; const roots = [[-2, m], [1, n], [4, k]]; const { runs, signs } = solve({ roots, rel }); const lhs = roots.map(([v, e]) => `${fac(v)}${e > 1 ? `^${e}` : ''}`).join(' \\cdot '); const names = ['m', 'n', 'k'];
  return <>
    <Stage h={334} label={`Kökler −2, 1, 4; üsler ${m}, ${n}, ${k}; bölgelerin işaretleri ${signs.map(mark).join(' ')}`}>
      <rect x="18" y="14" width="524" height={BASE - 14} rx="12" fill={soft('green', 8)} /><rect x="18" y={BASE} width="524" height="126" rx="12" fill={soft('bad', 8)} />
      <Line from={[14, BASE]} to={[546, BASE]} color="ink" width={2.4} />
      {wave(signs, [m, n, k]).map((d, i) => <path key={i} d={d} fill="none" stroke={tone(hue(signs[i]))} strokeWidth="5.5" strokeLinecap="round" />)}
      {signs.map((v, i) => <T key={i} x={KX([-3.6, -0.5, 2.5, 5.6][i])} y={BASE - v * 30} dy=".35em" size={24} bold color={hue(v)}>{mark(v)}</T>)}
      {roots.map(([v, e], i) => <g key={v}><Dot x={KX(v)} y={BASE} r={9} color={e % 2 ? 'navy' : 'purple'} /><Tile x={KX(v) - 58} y={221} w={116} h={34} color={e % 2 ? 'navy' : 'purple'} strong={e % 2 === 0} label={e % 2 ? 'geçer' : 'seker'} size={14} rx={9} /></g>)}
      <Strip map={KX} min={-5} max={7} y={286} runs={runs} />{roots.map(([v]) => <T key={v} x={KX(v)} y={326} size={15} bold>{v < 0 ? `−${-v}` : v}</T>)}
    </Stage>
    <Tools>{[m, n, k].map((v, i) => <Stepper key={i} label={`$${names[i]}$`} value={v} min={1} max={4} onChange={(x) => set({ [names[i]]: x })} color={v % 2 ? 'navy' : 'purple'} />)}</Tools>
    <Pills label="Eşitsizlik" value={rel} onChange={(v) => set({ rel: v })} options={RELS} />
    <Live color="warn">{`$${lhs} ${rel} 0$ çözümü: $${setTex(runs)}$.`}</Live>
  </>;
}

const PX = scaleOf(-5, 7, 158, 540);
/** Pay, payda ve kesrin işareti; paydanın kökü hep boş uç. */
function Payda({ s, set }) {
  const { p, q, rel, hata } = s; const { runs } = solve({ roots: [[p, 1], [q, 1, true]], rel }); const bad = solve({ roots: [[p, 1]], rel }).runs; const miss = range(-4, 6).filter((v) => v !== q && inside(runs, v) !== inside(bad, v));
  return <>
    <Stage h={hata ? 396 : 336} label={`Payın kökü ${say(p)}, paydanın kökü ${say(q)}`}>
      <Row X={PX} lo={-5} hi={7} y={8} name={lin(p)} color="blue" roots={[p]} open /><Row X={PX} lo={-5} hi={7} y={74} name={lin(q)} color="red" roots={[q]} open /><Row X={PX} lo={-5} hi={7} y={140} name="kesir" color="ink" roots={[p, q]} open strong />
      <Strip map={PX} min={-5} max={7} y={222} runs={runs} /><T x={78} y={222} dy=".35em" size={15} bold color="warn">çözüm</T>
      {hata === 1 && <><Strip map={PX} min={-5} max={7} y={274} runs={bad} color="bad" /><T x={78} y={274} dy=".35em" size={15} bold color="bad">yanlış yol</T></>}
      <Axis map={PX} min={-5} max={7} y={hata ? 330 : 274} step={1} every={2} />
      <T x={PX(p)} y={hata ? 388 : 328} size={14} bold color="blue">pay</T><T x={PX(q)} y={hata ? 388 : 328} size={14} bold color="red">payda</T>
    </Stage>
    <Tools><Stepper label="pay kökü $p$" value={p} min={-4} max={6} onChange={(v) => v !== q && set({ p: v })} color="blue" /><Stepper label="payda kökü $q$" value={q} min={-4} max={6} onChange={(v) => v !== p && set({ q: v })} color="red" /></Tools>
    <Pills label="Eşitsizlik" value={rel} onChange={(v) => set({ rel: v })} options={RELS} /><Tools><Switch label="Paydayla çarpsaydık" checked={hata === 1} onChange={(v) => set({ hata: v ? 1 : 0 })} /></Tools>
    <Live color={hata ? 'bad' : 'warn'}>{hata ? `Yanlış yol $${setTex(bad)}$ verirdi. ${miss.length ? `Örneğin $x = ${miss[0]}$ için iki şerit farklı.` : ''}` : `$\\dfrac{${lin(p).replace('−', '-')}}{${lin(q).replace('−', '-')}} ${rel} 0$ çözümü: $${setTex(runs)}$. $x = ${q}$ hiçbir zaman dahil değil.`}</Live>
  </>;
}

const NX = scaleOf(-4, 11, 24, 536);
/** Sabit kök 3,5; kayan kök a; aradaki tam sayılar yanar. */
function Say({ s, set }) {
  const { a, eq } = s; const rel = eq ? '\\le' : '<'; const { runs } = solve({ roots: [[a, 1], [HALF, 1]], a: 2, rel }); const list = ints(runs); const move = (v) => set({ a: Math.max(-3, Math.min(10, Math.round(v))) });
  return <>
    <Stage h={236} label={`a = ${say(a)}; çözümde ${list.length} tam sayı`}>
      <Tile x={150} y={6} w={260} h={54} color="green" strong label={`${list.length} tam sayı`} size={21} rx={13} />
      <Strip map={NX} min={-4} max={11} y={120} runs={runs} />
      {range(-3, 10).map((v) => { const on = inside(runs, v); return <g key={v}><circle cx={NX(v)} cy="172" r="14" fill={on ? tone('green') : 'var(--surface)'} stroke={tone(on ? 'green' : 'line')} strokeWidth="2" /><T x={NX(v)} y={172} dy=".35em" size={12} bold color={on ? 'surface' : 'slate'}>{v < 0 ? `−${-v}` : v}</T></g>; })}
      <T x={NX(HALF)} y={96} size={14} bold color="navy">3,5</T><T x={NX(a)} y={220} size={15} bold color="red">a</T>
      <Handle x={NX(a)} y={120} color="red" label="a" now={a} min={-3} max={10} text={say(a)} onMove={([v]) => move(NX.invert(v))} onStep={(d) => move(a + d)} />
    </Stage>
    <Tools><Stepper label="$a$" value={a} min={-3} max={10} onChange={(v) => set({ a: v })} color="red" /><Switch label="$\le$ olsun" checked={eq === 1} onChange={(v) => set({ eq: v ? 1 : 0 })} /></Tools>
    <Live color="green">{`$(x ${a < 0 ? '+' : '-'} ${Math.abs(a)})(2x - 7) ${rel} 0$ çözümü $${setTex(runs)}$. ${list.length ? `Tam sayılar: ${list.map((v) => say(v)).join('; ')}.` : 'İçinde tam sayı yok.'}`}</Live>
  </>;
}

export default { cizelge: Cizelge, parabol: Parabol, kaldir: Kaldir, katli: Katli, payda: Payda, say: Say };
