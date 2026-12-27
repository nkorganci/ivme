import Plot from '../../kit/Plot.jsx';
import { Line, Live, Pills, Range, Span, Stage, Stepper, T, Tile, Tools, say, scaleOf, soft, tone } from '../kit.jsx';
import { LEFT, REST, RIGHT, TERMS, cell, cubic, picked, tiles } from '../topics/polinom-islemleri.js';
import { equals, polyAt } from '../make.js';

const one = (v) => Number(v.toFixed(2));
const num = (v) => String(one(v)).replace('.', '{,}');
const UP = ['', 'x', 'x²', 'x³'];
/** Düz yazıda terim: 1·x² → x², −3·x → −3x. */
const term = (k, d) => (d === 0 ? say(k) : `${k === 1 ? '' : k === -1 ? '−' : say(k)}${UP[d]}`);
const plus = (v) => `${v < 0 ? '−' : '+'} ${say(Math.abs(v))}`;

const HUE = ['warn', 'green', 'blue', 'purple'];
/** Her terim bir çubuk; x = 1’de çubuklar katsayılara, x = 0’da yalnız sabit terime iner. */
function Terim({ s, set }) {
  const { x } = s; const y = (v) => 176 - v * 8.4; const vals = TERMS.map((k, i) => k * x ** i); const total = vals.reduce((a, b) => a + b, 0);
  const bars = [...[3, 2, 1, 0].map((d) => ({ v: vals[d], color: HUE[d], name: term(TERMS[d], d) })), { v: total, color: 'navy', name: 'P(x)' }];
  return <>
    <Stage h={370} label={`x = ${say(one(x))}: terimler ${bars.slice(0, 4).map((b) => say(one(b.v))).join(', ')}; toplam ${say(one(total))}`}>
      <rect x="452" y="8" width="102" height="356" rx="14" fill={soft('navy', 7)} />
      <Line from={[10, y(0)]} to={[550, y(0)]} color="slate" width={2} />
      {bars.map((b, i) => { const cx = 60 + i * 110.5; const top = Math.min(y(b.v), y(0)); const on = Math.abs(b.v) > 0.004; return <g key={b.name}>
        {on && <rect x={cx - 34} y={top} width="68" height={Math.max(2, Math.abs(y(b.v) - y(0)))} rx="6" fill={i === 4 ? tone('navy') : soft(b.color, 46)} stroke={tone(b.color)} strokeWidth="2.4" />}
        <T x={cx} y={b.v >= 0 ? top - 9 : y(b.v)} dy={b.v >= 0 ? undefined : '1.15em'} size={18} bold color={b.color}>{say(one(b.v))}</T>
        <T x={cx} y={354} size={17} bold color={b.color} className="serif">{b.name}</T></g>; })}
    </Stage>
    <Range label="$x$" value={x} min={-1} max={2} step={0.25} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} />
    <Live color="navy">{x === 1 ? 'Çubuklar katsayıların kendisi: $2 - 3 + 1 + 4 = 4$. $P(1)$ katsayılar toplamıdır.' : x === 0 ? '$x$’li terimlerin hepsi 0. $P(0) = 4$: sabit terim.' : x === -1 ? '$x^3$ ve $x$ işaret değiştirdi, $x^2$ ve sabit aynı: $P(-1) = -2$.' : `$P(${num(x)}) ${equals(total)}$. $x$’in kuvvetleri katsayıları büyütüp küçültüyor.`}</Live>
  </>;
}

/** Çarpım ızgarası: aynı dereceler çaprazda dizilir. */
function Izgara({ s, set }) {
  const { sel } = s; const on = picked(sel); const all = on.length === 6; const degrees = [...new Set(on.map((i) => cell(i)[1]))]; const sum = on.reduce((a, i) => a + cell(i)[0], 0); const same = degrees.length === 1;
  const X = (c) => 116 + c * 148; const Y = (r) => 66 + r * 80; const parts = on.map((i) => term(...cell(i)));
  const hue = same ? HUE[degrees[0]] : all ? 'navy' : 'slate'; const line = parts.map((t, i) => (i ? (t[0] === '−' ? ` − ${t.slice(1)}` : ` + ${t}`) : t)).join('');
  return <>
    <Stage h={292} label={`Çarpım ızgarası, seçilen hücreler: ${parts.join(', ') || 'yok'}`}>
      <T x={56} y={36} dy=".35em" size={24} bold color="slate">×</T>
      {RIGHT.map((k, c) => <Tile key={c} x={X(c)} y={10} w={140} h={46} color="navy" label={term(k, 2 - c)} size={20} />)}
      {LEFT.map((k, r) => <Tile key={r} x={8} y={Y(r)} w={98} h={72} color="navy" label={term(k, 1 - r)} size={20} />)}
      {sel.map((v, i) => { const [r, c] = [Math.floor(i / 3), i % 3]; const [k, d] = cell(i); return <g key={i} className="mx-tap" onClick={() => set({ sel: sel.map((w, j) => (j === i ? 1 - w : w)) })}>
        <Tile x={X(c)} y={Y(r)} w={140} h={72} color={HUE[d]} strong={!!v} label={term(k, d)} size={24} rx={10} /></g>; })}
      <rect x="8" y="232" width="540" height="52" rx="12" fill={soft(hue, 12)} stroke={tone(hue)} strokeWidth="1.8" />
      <T x={278} y={258} dy=".35em" size={20} bold color={hue}>{all ? 'x³ − x² − 5x + 2' : !on.length ? 'hücrelere dokun' : same ? `${line}${on.length > 1 ? ` = ${sum ? term(sum, degrees[0]) : '0'}` : ''}` : 'dereceler farklı: toplanmaz'}</T>
    </Stage>
    <Live color={hue}>{all ? 'Altı çarpımın toplamı: $x^3 - x^2 - 5x + 2$.' : !on.length ? 'Aynı renk, aynı derece. Aynı dereceler çapraz diziliyor.' : same ? `${on.length} çarpım seçili, dereceleri ${degrees[0]}. ${on.length === (degrees[0] === 1 || degrees[0] === 2 ? 2 : 1) ? 'Bu dereceyi veren başka hücre yok.' : 'Bu dereceyi veren bir hücre daha var.'}` : 'Yalnız aynı dereceli terimler toplanır.'}</Live>
  </>;
}

const [SX, SU] = [118, 34];
/** Alan modeli: x² karesi, x şeritleri ve birimler; bir kenar x + 2. */
function Doseme({ s, set }) {
  const { q, c } = s; const left = tiles(s); const done = left.strips === 0; const [x0, y0] = [44, 50];
  return <>
    <Stage h={296} label={`Kenarları x + 2 ve x + ${q} olan dikdörtgen; artan ${left.strips} şerit, ${left.units} birim`}>
      <rect x={x0} y={y0} width={SX} height={SX} rx="4" fill={soft('blue', 34)} stroke={tone('blue')} strokeWidth="2.4" /><T x={x0 + SX / 2} y={y0 + SX / 2} dy=".35em" size={24} bold color="blue">x²</T>
      {[0, 1].map((i) => <Tile key={i} x={x0} y={y0 + SX + i * SU} w={SX} h={SU} color="green" label="x" size={15} rx={3} />)}
      {Array.from({ length: q }, (_, i) => { const lack = i >= 3; return <g key={i}><Tile x={x0 + SX + i * SU} y={y0} w={SU} h={SX} color={lack ? 'bad' : 'green'} label="x" size={15} rx={3} dashed={lack} />
        {[0, 1].map((j) => { const miss = 2 * i + j >= c; return <Tile key={j} x={x0 + SX + i * SU} y={y0 + SX + j * SU} w={SU} h={SU} color={miss ? 'bad' : 'warn'} label={miss ? '?' : '1'} size={13} rx={3} dashed={miss} />; })}</g>; })}
      <Span from={x0 + 2} to={x0 + SX + q * SU - 2} y={y0 - 4} label={q ? `x + ${q}` : 'x'} color="purple" size={17} />
      <T x={22} y={y0 + SX / 2} dy=".35em" size={17} bold color="navy">x</T><T x={22} y={y0 + SX + SU} dy=".35em" size={17} bold color="navy">2</T>
      <rect x="352" y="6" width="202" height="284" rx="14" fill="none" stroke={tone('slate')} strokeWidth="1.8" strokeDasharray="6 5" />
      <T x={453} y={34} size={15} bold color="slate">artan</T>
      {Array.from({ length: Math.max(0, left.strips) }, (_, i) => <Tile key={i} x={374 + i * 54} y={50} w={SU} h={SX} color="green" label="x" size={15} rx={3} />)}
      {done && <T x={453} y={112} size={15} bold color="green">şerit: 0 ✓</T>}{left.strips < 0 && <T x={453} y={112} size={15} bold color="bad">şerit: −1</T>}
      {Array.from({ length: Math.max(0, left.units) }, (_, i) => <Tile key={i} x={366 + (i % 5) * 36} y={190 + Math.floor(i / 5) * 40} w={32} h={32} color="warn" strong label="1" size={13} rx={3} />)}
      {left.units === 0 && <T x={453} y={216} size={15} bold color="ok">birim: 0 ✓</T>}{left.units < 0 && <T x={453} y={216} size={15} bold color="bad">{`birim: ${say(left.units)}`}</T>}
    </Stage>
    <Tools><Stepper label="$q$" value={q} min={0} max={4} onChange={(v) => set({ q: v })} color="purple" /><Stepper label="$c$" value={c} min={4} max={9} onChange={(v) => set({ c: v })} color="warn" /></Tools>
    <Live color={done && left.units >= 0 ? 'green' : left.strips < 0 || left.units < 0 ? 'bad' : 'navy'}>{done && left.units >= 0 ? `$x^2 + 5x + ${c} = (x + 2)(x + 3)${left.units ? ` + ${left.units}` : ''}$. Bölüm $x + 3$, kalan ${left.units}.` : left.strips > 0 ? `${left.strips} şerit daha duruyor; üst kenar uzayabilir.` : left.strips < 0 ? '5 şerit vardı, 6 gerekiyor. Bir adım geri.' : 'Birim kareler yetmiyor.'}</Live>
  </>;
}

/** P(x) = (x − a)·Q(x) + K; x = a’da çarpım parçası kapanır. */
function Kalan({ s, set, go }) {
  const { a, x } = s; const K = REST(a); const [u, v] = [x - a, x + a + 2]; const prod = u * v; const P = prod + K; const zero = Math.abs(u) < 1e-9; const map = scaleOf(0, 27, 18, 542); const blue = zero ? 'ok' : 'blue';
  return <>
    <Stage h={250} label={`x = ${say(one(x))}: çarpım ${say(one(prod))}, kalan ${K}, toplam ${say(one(P))}`}>
      {[[8, 132, `x ${plus(-a)}`, u, blue], [166, 132, `x ${plus(a + 2)}`, v, 'blue'], [326, 92, 'kalan', K, 'warn'], [452, 100, 'P(x)', P, 'navy']].map(([x0, w, t, val, c], i) => <g key={i}>
        <rect x={x0} y="8" width={w} height="86" rx="12" fill={soft(c, zero && i < 2 ? 8 : 18)} stroke={tone(c)} strokeWidth="2.4" opacity={zero && i === 1 ? 0.4 : 1} />
        <T x={x0 + w / 2} y={34} size={17} bold color={c} className="serif">{t}</T><T x={x0 + w / 2} y={78} size={24} bold color={c} opacity={zero && i === 1 ? 0.4 : 1}>{say(one(val))}</T></g>)}
      {[[153, '·'], [312, '+'], [435, '=']].map(([x0, t]) => <T key={t} x={x0} y={51} dy=".35em" size={22} bold color="slate">{t}</T>)}
      <Line from={[18, 206]} to={[542, 206]} color="slate" width={2} />
      <rect x={map(0)} y="152" width={map(Math.min(K, P)) - map(0)} height="54" fill={soft('warn', 60)} stroke={tone('warn')} strokeWidth="2.4" />
      {prod > 0.004 && <rect x={map(K)} y="152" width={map(P) - map(K)} height="54" fill={soft('blue', 42)} stroke={tone('blue')} strokeWidth="2.4" />}
      {prod < -0.004 && <rect x={map(P)} y="152" width={map(K) - map(P)} height="54" fill="none" stroke={tone('blue')} strokeWidth="2.4" strokeDasharray="6 5" />}
      <T x={map(0)} y={138} size={15} bold color="warn" anchor="start">{`kalan ${K}`}</T>
      {Math.abs(prod) > 0.004 && <T x={Math.min(538, Math.max(map(Math.max(K, P)), 268))} y={138} size={15} bold color="blue" anchor="end">{`çarpım ${say(one(prod))}`}</T>}
      <T x={280} y={236} size={15} bold color={zero ? 'ok' : 'slate'}>{zero ? 'çarpım yok oldu, yalnız kalan duruyor ✓' : 'şeridin tamamı P(x)'}</T>
    </Stage>
    <Pills label="Bölen" value={a} onChange={(v) => go({ ...s, a: v })} options={[-1, 1, 2, 3].map((v) => [v, `$x ${v < 0 ? '+' : '-'} ${Math.abs(v)}$`])} />
    <Range label="$x$" value={x} min={-2} max={4} step={0.5} onChange={(n) => set({ x: n })} format={(n) => say(one(n))} />
    <Live color={zero ? 'ok' : 'blue'}>{zero ? `$P(${num(x)}) = 0 \\cdot ${num(v)} + ${K} = ${K}$. Kalan, $P(${num(x)})$’in kendisi.` : `$P(${num(x)}) = ${u < 0 ? `(${num(u)})` : num(u)} \\cdot ${v < 0 ? `(${num(v)})` : num(v)} + ${K} = ${num(P)}$. Kalan hep ${K}.`}</Live>
  </>;
}

/** Kökler ve baş katsayı grafiği kurar. */
function Kok({ s, set }) {
  const { a, r } = s; const C = cubic(s); const f = (x) => polyAt(C, x); const count = r.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), new Map()); const zero = f(0);
  const fact = [...count.entries()].sort((p, q) => p[0] - q[0]).map(([k, n]) => `${k ? `(x ${k > 0 ? '-' : '+'} ${Math.abs(k)})` : 'x'}${n > 1 ? `^${n}` : ''}`).join('');
  const twice = [...count.entries()].filter(([, n]) => n === 2).map(([k]) => k);
  return <>
    <Plot x={[-4, 5]} y={[-13, 13]} height={350} xTickStep={1} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`Kökleri ${[...count.keys()].map((k) => say(k)).join(', ')} olan üçüncü dereceden polinomun grafiği`} items={[
      { type: 'fn', f, color: 'blue', width: 3.4 }, ...(Math.abs(zero) <= 13 ? [{ type: 'point', x: 0, y: zero, color: 'warn', r: 6.5, label: `P(0) = ${say(zero)}`, ...(count.has(0) ? { dy: 24 } : { dx: 12, dy: zero > 0 ? -10 : 20 }) }] : []),
      ...[...count.entries()].map(([k, n]) => ({ type: 'point', x: k, y: 0, color: n > 1 ? 'red' : 'green', r: n > 1 ? 9 : 7, snap: 1, aria: `${say(k)} kökü`, onDrag: (x) => { const to = Math.min(4, Math.max(-3, Math.round(x))); const i = r.indexOf(k); set({ r: r.map((v, j) => (j === i ? to : v)) }); } })),
    ]} />
    <Tools>{r.map((k, i) => <Stepper key={i} label={`$r_${i + 1}$`} value={k} min={-3} max={4} onChange={(v) => set({ r: r.map((w, j) => (j === i ? v : w)) })} color="green" />)}</Tools>
    <Pills label="Baş katsayı" value={a} onChange={(v) => set({ a: v })} options={[-2, -1, 1, 2]} />
    <Live color="blue">{`$P(x) = ${a === 1 ? '' : a === -1 ? '-' : a}${fact}$. $P(0) = ${zero}$.${twice.length ? ` $x = ${twice[0]}$ çift katlı kök: grafik dokunup dönüyor.` : ''}`}</Live>
  </>;
}

export default { terim: Terim, izgara: Izgara, doseme: Doseme, kalan: Kalan, kok: Kok };
