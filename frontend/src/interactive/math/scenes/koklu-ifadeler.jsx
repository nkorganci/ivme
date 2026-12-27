import { Act, Line, Live, Pills, Range, Span, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { about, range, say, tex } from '../make.js';

const nice = (v) => Number(v.toFixed(2));
const whole = (n) => Number.isInteger(Math.sqrt(n));
/** Ekran yazısı: √9 → 3, √10 → √10 */
const rt = (n) => (whole(n) ? String(Math.sqrt(n)) : `√${n}`);
const kt = (n) => (whole(n) ? String(Math.sqrt(n)) : `\\sqrt{${n}}`);
/** KaTeX: yaklaşık değerle birlikte. */
const near = (n) => (whole(n) ? `\\sqrt{${n}} = ${Math.sqrt(n)}` : `\\sqrt{${n}} \\approx ${tex(nice(Math.sqrt(n)))}`);

/** Alanı A olan kare; altında ve üstünde en yakın tam sayı kenarlı kareler. */
function Kare({ s, set }) {
  const { A } = s; const a = Math.round(A); const r = Math.sqrt(A); const u = 36; const x0 = 40; const y0 = 308; const f = Math.floor(Math.sqrt(a)); const exact = f * f === a;
  const sq = (side, props) => <rect x={x0} y={y0 - side * u} width={side * u} height={side * u} {...props} />;
  return <>
    <Stage h={330} label={`Alanı ${a}, kenarı ${say(nice(Math.sqrt(a)))}`}>
      {!exact && sq(f + 1, { fill: 'none', stroke: tone('red'), strokeWidth: 2, strokeDasharray: '7 5' })}
      {sq(r, { fill: soft('blue', 34), stroke: tone('blue'), strokeWidth: 3 })}
      {!exact && f > 0 && sq(f, { fill: 'none', stroke: tone('green'), strokeWidth: 2, strokeDasharray: '7 5' })}
      <T x={x0 + (r * u) / 2} y={y0 - (r * u) / 2} dy=".35em" size={17} bold color="blue" halo>{a}</T>
      <T x={430} y={96} size={17} bold>kenar {rt(a)}</T>
      {!exact && <><T x={430} y={150} size={15} bold color="navy">≈ {say(nice(Math.sqrt(a)))}</T>
        <T x={430} y={214} size={15} bold><tspan fill={tone('green')}>{f * f}</tspan> &lt; <tspan fill={tone('blue')}>{a}</tspan> &lt; <tspan fill={tone('red')}>{(f + 1) ** 2}</tspan></T>
        <T x={430} y={258} size={15} bold><tspan fill={tone('green')}>{f}</tspan> &lt; <tspan fill={tone('blue')}>√{a}</tspan> &lt; <tspan fill={tone('red')}>{f + 1}</tspan></T></>}
    </Stage>
    <Range label="Alan" color="blue" value={a} min={1} max={60} onChange={(v) => set({ A: v })} />
    <Live color={exact ? 'green' : 'navy'}>{exact ? `$${f} \\cdot ${f} = ${a}$: kenar tam ${f}. $\\sqrt{${a}} = ${f}$.` : `$${f}^2 = ${f * f}$ az, $${f + 1}^2 = ${(f + 1) ** 2}$ çok. $${near(a)}$.`}</Live>
  </>;
}

/** Alanı N olan kare k × k eş kareye bölünür. */
function Bolme({ s, set }) {
  const { N, k } = s; const fits = N % (k * k) === 0; const part = N / (k * k); const side = 236; const c = side / k; const x0 = 40; const y0 = 24; const left = fits ? range(2, 6).find((d) => part % (d * d) === 0) : null;
  return <>
    <Stage h={306} label={`Alanı ${N} olan kare ${k} çarpı ${k} parça`}>
      {range(0, k * k - 1).map((i) => <Tile key={i} x={x0 + (i % k) * c} y={y0 + Math.floor(i / k) * c} w={c} h={c} rx={0} color={fits ? 'blue' : 'red'} label={fits ? part : ''} size={k > 4 ? 13 : 17} dashed={!fits} />)}
      <Span from={x0} to={x0 + c} y={y0 + side + 8} below color="blue" label={fits ? rt(part) : ''} size={15} />
      <T x={420} y={92} size={18} bold>√{N}</T>
      {fits ? <>{k > 1 && <T x={420} y={146} size={18} bold color="blue">= {k} · {rt(part)}</T>}<T x={420} y={204} size={14} bold color={left ? 'warn' : 'green'}>{left ? `${part} içinde ${left * left} var` : 'başka kare çıkmaz'}</T></>
        : <T x={420} y={146} size={14} bold color="red">{N} ÷ {k * k} tam değil</T>}
    </Stage>
    <Pills label="Alan" value={N} onChange={(v) => set({ N: v, k: 1 })} options={[12, 18, 45, 48, 72]} />
    <Tools><Stepper label="Kenardaki parça $k$" color="blue" value={k} min={1} max={6} onChange={(v) => set({ k: v })} /></Tools>
    <Live color={!fits ? 'red' : left ? 'warn' : 'green'}>{!fits ? `${N}, ${k * k} eş parçaya tam bölünmüyor.` : k === 1 ? `Bölmedik: $\\sqrt{${N}}$.` : `${k * k} parça, her biri $${part}$: $\\sqrt{${N}} = \\sqrt{${k * k} \\cdot ${part}} = ${k}\\sqrt{${part}}$.`}</Live>
  </>;
}

/** Dik kenarlar √a ve √b, kestirme √(a+b); altta iki yolun boyu. */
function Yol({ s, set }) {
  const { a, b } = s; const p = Math.sqrt(a); const q = Math.sqrt(b); const h = Math.sqrt(a + b); const u = 32; const x0 = 190; const y0 = 196; const sum = p + q; const same = Math.abs(sum - h) < 1e-9;
  return <>
    <Stage h={318} label={`Köşeden ${say(nice(sum))}, kestirme ${say(nice(h))}`}>
      <path d={`M${x0},${y0}h${p * u}L${x0},${y0 - q * u}Z`} fill={soft('green', 16)} />
      <Line from={[x0, y0]} to={[x0 + p * u, y0]} color="blue" width={6} /><Line from={[x0, y0]} to={[x0, y0 - q * u]} color="red" width={6} /><Line from={[x0 + p * u, y0]} to={[x0, y0 - q * u]} color="green" width={6} />
      {a > 0 && <T x={x0 + (p * u) / 2} y={y0 + 12} dy=".8em" size={15} bold color="blue">√{a}</T>}{b > 0 && <T x={x0 - 14} y={y0 - (q * u) / 2} dy=".35em" size={15} anchor="end" bold color="red">√{b}</T>}
      {a > 0 && b > 0 && <T x={x0 + (p * u) / 2 + 16} y={y0 - (q * u) / 2 - 8} size={15} anchor="start" bold color="green" halo>√{a + b}</T>}
      <rect x={34} y={240} width={p * u} height="24" fill={tone('blue')} /><rect x={34 + p * u} y={240} width={q * u} height="24" fill={tone('red')} /><T x={44 + sum * u} y={252} dy=".35em" size={15} anchor="start" bold>{say(nice(sum))}</T>
      <rect x={34} y={278} width={h * u} height="24" fill={tone('green')} /><T x={44 + h * u} y={290} dy=".35em" size={15} anchor="start" bold color="green">{say(nice(h))}</T>
    </Stage>
    <Tools><Stepper label="$a$" color="blue" value={a} min={0} max={25} onChange={(v) => set({ a: v })} /><Stepper label="$b$" color="red" value={b} min={0} max={25} onChange={(v) => set({ b: v })} /></Tools>
    <Live color={same ? 'green' : 'navy'}>{same ? `Köşe kalmadı: iki yol da ${about(h)}. Eşitlik yalnız biri 0 iken olur.` : `$\\sqrt{${a}} + \\sqrt{${b}} ${whole(a) && whole(b) ? '=' : '\\approx'} ${tex(nice(sum))}$ ama $\\sqrt{${a} + ${b}} ${whole(a + b) ? '=' : '\\approx'} ${tex(nice(h))}$.`}</Live>
  </>;
}

/** a − b alanı: L biçimi iki parçaya ayrılır, biri dönünce dikdörtgen olur. */
function Kes({ s, set, go }) {
  const { a, b, t } = s; const u = 62; const P = Math.sqrt(a) * u; const Q = Math.sqrt(b) * u; const d = P - Q; const x0 = 60; const y0 = 58; const mix = (p, q) => p + (q - p) * t; const cx = mix(x0 + d / 2, x0 + P + Q / 2); const cy = mix(y0 + Q / 2, y0 + Q + d / 2); const done = t === 1;
  return <>
    <Stage h={316} label={`(√${a} − √${b})(√${a} + √${b}) = ${a - b}`}>
      <T x={280} y={30} size={16} bold color={done ? 'green' : 'navy'}>{done ? `(${rt(a)} − ${rt(b)}) · (${rt(a)} + ${rt(b)}) = ${a - b}` : `kalan alan ${a} − ${b} = ${a - b}`}</T>
      <rect x={x0 + d} y={y0} width={Q} height={Q} fill="none" stroke={tone('slate')} strokeWidth="2" strokeDasharray="6 5" />
      {!done && <T x={x0 + d + Q / 2} y={y0 + Q / 2} dy=".35em" size={15} bold color="slate">{b}</T>}
      <rect x={x0} y={y0 + Q} width={P} height={d} fill={soft('blue', 42)} stroke={tone('blue')} strokeWidth="2.4" />
      <g transform={`translate(${cx},${cy}) rotate(${90 * t})`}><rect x={-d / 2} y={-Q / 2} width={d} height={Q} fill={soft('warn', 52)} stroke={tone('warn')} strokeWidth="2.4" /></g>
      {done ? <Span from={x0} to={x0 + P + Q} y={y0 + P + 8} below color="green" label={`${rt(a)} + ${rt(b)}`} size={15} /> : <Span from={x0} to={x0 + P} y={y0 + P + 8} below color="blue" label={rt(a)} size={15} />}
    </Stage>
    <Tools><Stepper label="Büyük kare $a$" color="blue" value={a} min={b + 1} max={10} onChange={(v) => set({ a: v })} /><Stepper label="Kesilen $b$" value={b} min={1} max={a - 1} onChange={(v) => set({ b: v })} /><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1200)}>{t > 0 ? 'Geri koy' : 'Döndür'}</Act></Tools>
    <Live color={done ? 'green' : 'navy'}>{done ? `Kısa kenar $\\sqrt{${a}} - \\sqrt{${b}}$, uzun kenar $\\sqrt{${a}} + \\sqrt{${b}}$. Çarpım $${a} - ${b} = ${a - b}$.` : `Alanı ${a} olan kareden alanı ${b} olan kare kesildi. Turuncu parçayı döndür.`}</Live>
  </>;
}

/** Kenarı √m + √n olan karenin dört parçası. */
function Icice({ s, set }) {
  const { m, n } = s; const u = 54; const M = Math.sqrt(m) * u; const N = Math.sqrt(n) * u; const x0 = 62; const y0 = 30; const square = whole(m * n);
  return <>
    <Stage h={310} label={`Alan ${m + n} + 2√${m * n}`}>
      <Tile x={x0} y={y0} w={M} h={M} rx={0} color="blue" label={m} size={18} /><Tile x={x0 + M} y={y0 + M} w={N} h={N} rx={0} color="red" label={n} size={16} />
      <Tile x={x0 + M} y={y0} w={N} h={M} rx={0} color="purple" label={rt(m * n)} size={14} /><Tile x={x0} y={y0 + M} w={M} h={N} rx={0} color="purple" label={rt(m * n)} size={14} />
      <T x={430} y={86} size={14}>alan</T><T x={430} y={126} size={17} bold><tspan fill={tone('navy')}>{m + n}</tspan> <tspan fill={tone('purple')}>+ 2√{m * n}</tspan></T>
      <T x={430} y={186} size={14}>kenar</T><T x={430} y={226} size={17} bold><tspan fill={tone('blue')}>{rt(m)}</tspan> + <tspan fill={tone('red')}>{rt(n)}</tspan></T>
    </Stage>
    <Tools><Stepper label="$m$" color="blue" value={m} min={1} max={6} onChange={(v) => set({ m: v })} /><Stepper label="$n$" color="red" value={n} min={1} max={6} onChange={(v) => set({ n: v })} /></Tools>
    <Live color="purple">{square ? `$${m} \\cdot ${n} = ${m * n}$ tam kare: içte kök kalmaz, alan $${m + n + 2 * Math.sqrt(m * n)}$.` : `$\\sqrt{${m + n} + 2\\sqrt{${m * n}}} = ${kt(m)} + ${kt(n)}$: toplam ${m + n}, çarpım ${m * n}.`}</Live>
  </>;
}

export default { kare: Kare, bolme: Bolme, yol: Yol, kes: Kes, icice: Icice };
