import { Act, Arrow, Axis, Card, Dot, Line, Live, Move, Pills, Range, Span, Stage, Stepper, Strip, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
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

// ---------- Soru tiplerinin filmleri ----------
/** Kök işareti: kutunun solundan başlar, üstünü örter. */
const Radical = ({ x, y, w, h, color = 'ink' }) => <path d={`M${x - 24},${y + h * 0.58}l7,-5l9,${h * 0.42}L${x - 2},${y}H${x + w}`} fill="none" stroke={tone(color)} strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />;
const Cross = ({ x, y, w = 32, h = 26 }) => <Line from={[x - w / 2, y + h / 2]} to={[x + w / 2, y - h / 2]} color="bad" width={2.8} />;
const minus = (v) => (v < 0 ? `−${-v}` : `${v}`);

/** İç içe kökler ya da kökün içindeki kesir: içerisi tek sayı olmadan kök alınmaz. */
function Sogan({ s, set }) {
  const { i, k } = s; const last = i ? 2 : 3; const at = Math.min(k, last);
  return <>
    <Stage h={220} label={i ? 'Kök içinde 1 eksi 25 bölü 169' : 'Kök içinde 13 artı kök içinde 2 artı kök 49'}>
      {i === 0 ? <>
        {at < 3 ? <><Radical x={50} y={24} w={490} h={134} color="blue" /><rect x={50} y={28} width={490} height={130} rx="8" fill={soft('blue', 10)} /><T x={104} y={96} size={24} bold color="blue" className="mid">13 +</T></> : <Tile x={200} y={46} w={160} h={92} rx={16} color="green" strong label="4" size={34} />}
        {at < 2 ? <><Radical x={188} y={44} w={336} h={98} color="red" /><rect x={188} y={48} width={336} height={94} rx="8" fill={soft('red', 12)} /><T x={236} y={96} size={24} bold color="red" className="mid">2 +</T></> : at === 2 && <Tile x={190} y={56} w={120} h={76} rx={12} color="red" strong label="3" size={28} />}
        {at === 0 ? <><Radical x={320} y={64} w={120} h={62} color="green" /><Tile x={320} y={67} w={120} h={58} rx={8} color="green" label="49" size={24} /></> : at === 1 && <Tile x={300} y={64} w={110} h={62} rx={12} color="green" strong label="7" size={26} />}
        <T x={280} y={202} size={18} bold color={at === 3 ? 'green' : 'slate'}>{['en içteki alan: 49', '2 + 7 = 9, kökü 3', '13 + 3 = 16, kökü 4', 'bütün soğan soyuldu'][at]}</T>
      </> : <>
        {at < 2 ? <><Radical x={150} y={30} w={270} h={124} color="blue" /><rect x={150} y={34} width={270} height={120} rx="8" fill={soft('blue', 10)} /></> : null}
        {at === 0 ? <><T x={214} y={96} size={28} bold className="mid">1 −</T><T x={326} y={78} size={24} bold color="red">25</T><Line from={[290, 94]} to={[362, 94]} color="red" width={3} /><T x={326} y={130} size={24} bold color="red">169</T></> : <><T x={284} y={78} size={26} bold color="green">{at === 1 ? 144 : 12}</T><Line from={[240, 94]} to={[328, 94]} color="green" width={3} /><T x={284} y={132} size={26} bold color="green">{at === 1 ? 169 : 13}</T></>}
        <T x={280} y={202} size={18} bold color={at === 2 ? 'green' : 'slate'}>{['iki parça var: önce birleştir', 'alan tek parça oldu', 'pay ile paydanın kenarı'][at]}</T>
      </>}
    </Stage>
    <Pills label="soru" value={i} onChange={(v) => set({ i: v, k: 0 })} options={[[0, 'iç içe kök'], [1, 'kökte kesir']]} />
    <Tools><Stepper label="Adım" value={at} min={0} max={last} onChange={(v) => set({ k: v })} /></Tools>
    <Live color={at === last ? 'green' : 'navy'}>{i ? ['$\\sqrt{1 - \\dfrac{25}{169}}$: kök, çıkarmanın sonucuna bakıyor.', '$1 - \\dfrac{25}{169} = \\dfrac{144}{169}$.', '$\\sqrt{\\dfrac{144}{169}} = \\dfrac{12}{13}$.'][at] : ['$\\sqrt{13 + \\sqrt{2 + \\sqrt{49}}}$: üç kök, en içte tek sayı 49.', '$\\sqrt{49} = 7$. Sıra $2 + 7$’de.', '$\\sqrt{2 + 7} = 3$. Sıra $13 + 3$’te.', '$\\sqrt{13 + 3} = \\sqrt{16} = 4$.'][at]}</Live>
  </>;
}

/** √12 + √75 − √27: her uzunluk √3 çubuklarına bölünür, çubuklar sayılır. */
function Cubuk({ s, set }) {
  const { m } = s; const rows = [[2, '√12', 'blue'], [5, '+ √75', 'green'], [3, '− √27', 'red']]; const u = 84;
  return <>
    <Stage h={232} label="√12 + √75 − √27 = 4√3">
      {m < 2 ? <>{rows.map(([n, name, color], j) => <g key={name}><T x={8} y={42 + j * 60} size={17} bold anchor="start" color={color} className="mid">{name}</T>{m === 0 ? <Tile x={112} y={20 + j * 60} w={n * u - 4} h={44} rx={8} color={color} /> : range(0, n - 1).map((i) => <Tile key={i} x={112 + i * u} y={20 + j * 60} w={u - 4} h={44} rx={8} color={color} label="√3" size={17} />)}</g>)}<T x={280} y={220} size={17} bold color="slate">{m ? '2, 5 ve 3 çubuk' : 'üç ayrı uzunluk gibi'}</T></>
        : <>{range(0, 6).map((i) => <g key={i}><Tile x={34 + i * 71} y={56} w={65} h={56} rx={8} color={i > 3 ? 'red' : i < 2 ? 'blue' : 'green'} label="√3" size={17} opacity={i > 3 ? 0.35 : 1} />{i > 3 && <Cross x={34 + i * 71 + 32} y={84} w={44} h={34} />}</g>)}<Span from={34} to={34 + 4 * 71 - 6} y={122} below color="green" label="4 çubuk" size={16} /><T x={280} y={210} size={22} bold color="green">2√3 + 5√3 − 3√3 = 4√3</T></>}
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'çubuğa böl'], [2, 'say']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? '$\\sqrt{12} + \\sqrt{75} - \\sqrt{27}$: içleri toplanmaz.' : m === 1 ? '$\\sqrt{12} = 2\\sqrt{3}$, $\\sqrt{75} = 5\\sqrt{3}$, $\\sqrt{27} = 3\\sqrt{3}$.' : '$(2 + 5 - 3)\\sqrt{3} = 4\\sqrt{3}$.'}</Live>
  </>;
}

const TEKKOK = [[6, 15, 10, [2, 3, 3, 5], [2, 5], 3], [14, 21, 6, [2, 7, 7, 3], [2, 3], 7]];
/** √a · √b : √c tek kökte toplanır; asallar sadeleşir, eşini bulan çift dışarı çıkar. */
function Tekkok({ s, set }) {
  const { i, m } = s; const [a, b, c, U, D, out] = TEKKOK[i]; const colors = { 2: 'blue', 3: 'red', 5: 'green', 7: 'purple' };
  return <>
    <Stage h={248} label={`√${a} · √${b} : √${c} = ${out}`}>
      {m === 0 ? <>{[[a, 60, 40, 160], [b, 320, 40, 160], [c, 190, 136, 160]].map(([n, x, y, w]) => <g key={n}><Radical x={x} y={y} w={w} h={60} color="navy" /><Tile x={x} y={y + 4} w={w} h={56} rx={8} color="navy" label={n} size={24} /></g>)}<T x={266} y={72} size={26} bold className="mid">·</T><Line from={[24, 118]} to={[510, 118]} width={3} /></>
        : <><Radical x={96} y={22} w={380} h={150} color="navy" />{U.map((p, k) => { const gone = m === 2 && D.includes(p) && p !== out; const pair = m === 2 && p === out; return <g key={k}><Tile x={112 + k * 88} y={34} w={78} h={56} rx={10} color={colors[p]} strong={pair} opacity={gone ? 0.3 : 1} label={p} size={22} />{gone && <Cross x={112 + k * 88 + 39} y={62} w={44} h={34} />}</g>; })}
          <Line from={[108, 100]} to={[464, 100]} width={3} />{D.map((p, k) => <g key={k}><Tile x={200 + k * 88} y={110} w={78} h={56} rx={10} color={colors[p]} opacity={m === 2 ? 0.3 : 1} label={p} size={22} />{m === 2 && <Cross x={200 + k * 88 + 39} y={138} w={44} h={34} />}</g>)}</>}
      <T x={280} y={236} size={18} bold color={m === 2 ? 'green' : 'slate'}>{m === 0 ? 'üç ayrı kök' : m === 1 ? 'tek kök, içinde asallar' : `√(${out} · ${out}) = ${out}`}</T>
    </Stage>
    <Pills label="işlem" value={i} onChange={(v) => set({ i: v, m: 0 })} options={TEKKOK.map(([p, q, r], k) => [k, `$\\frac{\\sqrt{${p}} \\cdot \\sqrt{${q}}}{\\sqrt{${r}}}$`])} />
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'birleştir'], [2, 'sadeleştir']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? `Üç kök de tam çıkmıyor: $${near(a)}$, $${near(b)}$, $${near(c)}$.` : m === 1 ? `$\\sqrt{\\dfrac{${a} \\cdot ${b}}{${c}}}$: çarpma ile bölmede kökler birleşir.` : `$\\dfrac{${a} \\cdot ${b}}{${c}} = ${out * out}$, $\\sqrt{${out * out}} = ${out}$. Eşini bulan ${out} dışarı çıktı.`}</Live>
  </>;
}

const IKIZ = [['4', '√7', '4√7', 16, 7, 18, '4', '\\sqrt{7}', 2], ['√5', '√3', '√15', 5, 3, 6, '\\sqrt{5}', '\\sqrt{3}', 3], ['3', '√2', '3√2', 9, 2, 14, '3', '\\sqrt{2}', 2]];
/** (p + q)(p − q) çarpım tablosu: ortadaki iki köklü kutu birbirini götürür. */
function Ikiz({ s, set }) {
  const { i, m } = s; const [p, q, pq, P, Q, top, tp, tq, k] = IKIZ[i]; const [x0, y0, w, h] = [96, 58, 150, 62]; const cells = [[P, 'green', 0, 0], [`+${pq}`, 'warn', 1, 0], [`−${pq}`, 'warn', 0, 1], [`−${Q}`, 'green', 1, 1]];
  return <>
    <Stage h={252} label={`(${p} + ${q})(${p} − ${q}) = ${P - Q}`}>
      <T x={x0 + w / 2} y={42} size={19} bold color="blue">{p}</T><T x={x0 + w * 1.5} y={42} size={19} bold color="blue">+ {q}</T>
      {m > 0 && <><T x={x0 - 14} y={y0 + h / 2} size={19} bold anchor="end" color="red" className="mid">{p}</T><T x={x0 - 14} y={y0 + h * 1.5} size={19} bold anchor="end" color="red" className="mid">− {q}</T></>}
      {cells.map(([text, color, cx, cy], j) => { const mid = color === 'warn'; const gone = mid && m === 2; return <g key={j}><Tile x={x0 + cx * w + 2} y={y0 + cy * h + 2} w={w - 4} h={h - 4} rx={8} color={m ? color : 'slate'} dashed={!m} label={m ? text : ''} size={19} opacity={gone ? 0.35 : m ? 1 : 0.4} />{gone && <Cross x={x0 + cx * w + w / 2} y={y0 + cy * h + h / 2} w={76} h={34} />}</g>; })}
      {m === 2 && <><T x={420} y={y0 + 44} size={19} bold anchor="start" color="green">{P} − {Q}</T><T x={420} y={y0 + 100} size={24} bold anchor="start" color="green">= {P - Q}</T></>}
      <T x={280} y={228} size={18} bold color={m === 2 ? 'green' : 'slate'}>{['paydada kök var', 'işareti ters ikizi yanına koy', 'köklü kutular birbirini sildi'][m]}</T>
    </Stage>
    <Pills label="kesir" value={i} onChange={(v) => set({ i: v, m: 0 })} options={IKIZ.map(([, , , , , t, a, b], j) => [j, `$\\frac{${t}}{${a} + ${b}}$`])} />
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'soru'], [1, 'ikizini çağır'], [2, 'topla']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? `$\\dfrac{${top}}{${tp} + ${tq}}$: paydada iki terim var, yalnız $${tq}$ ile çarpmak kökü silmez.` : m === 1 ? `$(${tp} + ${tq})(${tp} - ${tq})$ dört kutu eder.` : `$\\dfrac{${top}(${tp} - ${tq})}{${P - Q}} = ${k}(${tp} - ${tq})$.`}</Live>
  </>;
}

const IKILI = [[12, 35], [8, 15], [10, 24]];
/** √(S + 2√P): toplamı S olan ikililer denenir, çarpımı P olan ikili kökleri verir. */
function Ikili({ s, set }) {
  const { i, x, eksi } = s; const [S, P] = IKILI[i]; const y = S - x; const ok = x * y === P; const c = 500 / S; const sign = eksi ? '−' : '+';
  return <>
    <Stage h={226} label={`${x} ile ${y}: toplam ${S}, çarpım ${x * y}`}>
      <T x={280} y={28} size={19} bold color="slate">√({S} {sign} 2√{P})</T>
      {range(0, S - 1).map((k) => <Tile key={k} x={30 + k * c} y={46} w={c - 4} h={48} rx={6} color={k < y ? 'blue' : 'red'} strong={ok} />)}
      <T x={30 + (y * c) / 2} y={122} size={18} bold color="blue">{y}</T><T x={30 + y * c + (x * c) / 2} y={122} size={18} bold color="red">{x}</T>
      <T x={280} y={164} size={17} bold color={ok ? 'green' : 'warn'}>çarpım {y} · {x} = {x * y}{ok ? '' : `, aranan ${P}`}</T>
      <T x={280} y={210} size={21} bold color={ok ? 'green' : 'slate'}>{ok ? `${rt(y)} ${sign} ${rt(x)}` : 'başka böl'}</T>
    </Stage>
    <Pills label="soru" value={i} onChange={(v) => set({ i: v, x: 1 })} options={IKILI.map(([a, b], j) => [j, `$\\sqrt{${a} ${eksi ? '-' : '+'} 2\\sqrt{${b}}}$`])} />
    <Tools><Stepper label="Kırmızı pay" color="red" value={x} min={1} max={Math.floor(S / 2)} onChange={(v) => set({ x: v })} /><Switch label="içeride eksi var" checked={eksi} onChange={(v) => set({ eksi: v })} /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{ok ? `$(${kt(y)} ${eksi ? '-' : '+'} ${kt(x)})^2 = ${y} + ${x} ${eksi ? '-' : '+'} 2\\sqrt{${P}}$. ${eksi ? 'Büyük kök önce: sonuç eksi olamaz.' : 'Dışı toplam, içi çarpım.'}` : `Toplam ${S} tuttu, çarpım ${x * y}. Paylar birbirine yaklaştıkça çarpım büyür.`}</Live>
  </>;
}

const KOKN = { 2: '√', 3: '³√', 4: '⁴√' };
const PAY = { 1: { 2: 'yarım', 3: 'üçte bir', 4: 'çeyrek' }, 2: { 3: 'üçte iki', 4: 'yarım' }, 3: { 4: 'dörtte üç' } };
/** m tane 2, n eş sıraya bölünür: n. dereceden kök bir sıradır; artan 2'ler de sıralara eşit parça dağılır. */
function Usbol({ s, set }) {
  const { m, n } = s; const full = Math.floor(m / n); const rest = m % n; const g = rest ? (m % 2 === 0 && n % 2 === 0 ? 2 : m % 3 === 0 && n % 3 === 0 ? 3 : 1) : n; const text = rest ? `${m / g}/${n / g}` : `${m / n}`; const h = 176 / n;
  const ox = rest ? 24 : 110; const piece = (52 * rest) / n; const w = full * 60 + (rest ? piece + 14 : 8); const mid = (r) => 16 + r * h + (h - 8) / 2;
  return <>
    <Stage h={250} label={`2 üssü ${m} sayısının ${n}. dereceden kökü 2 üssü ${text}`}>
      {range(0, n - 1).map((r) => <g key={r}><rect x={ox} y={16 + r * h} width={w} height={h - 8} rx="10" fill={soft(r ? 'slate' : 'green', 10)} stroke={tone(r ? 'slate' : 'green')} strokeWidth={r ? 1.6 : 3} />{range(0, full - 1).map((c) => <Tile key={c} x={ox + 8 + c * 60} y={mid(r) - 17} w={52} h={34} rx={7} color={r ? 'blue' : 'green'} strong={!r} label="2" size={16} />)}{rest > 0 && <Tile x={ox + 7 + full * 60} y={mid(r) - 17} w={piece} h={34} rx={4} color="warn" strong={!r} />}</g>)}
      <T x={ox + w + 18} y={mid(0)} size={16} bold anchor="start" color="green" className="mid">bir sıra = kök</T>
      {rest > 0 && <><T x={318} y={92} size={15} bold anchor="start" color="warn">artan {rest}, {n} sıraya:</T>{range(0, rest - 1).map((c) => <Tile key={c} x={318 + c * 58} y={102} w={52} h={34} rx={7} color="warn" label="2" size={16} />)}<T x={318} y={162} size={15} bold anchor="start" color="warn">her birine {PAY[rest][n]}</T></>}
      <T x={280} y={234} size={20} bold color="green">{KOKN[n]}(2{sup(m)}) = 2{rest ? <tspan dy="-.42em" fontSize="72%">{text}</tspan> : sup(text)}</T>
    </Stage>
    <Tools><Stepper label="Üs" color="blue" value={m} min={2} max={8} onChange={(v) => set({ m: v })} /><Stepper label="Kökün derecesi" color="green" value={n} min={2} max={4} onChange={(v) => set({ n: v })} /></Tools>
    <Live color={rest ? 'warn' : 'green'}>{`$${n === 2 ? `\\sqrt{2^{${m}}}` : `\\sqrt[${n}]{2^{${m}}}`} = 2^{${m}/${n}}${text !== `${m}/${n}` ? ` = 2^{${text}}` : ''}$. ${rest ? 'Sıralara tam bölünmedi; üs kesirli kaldı.' : `${m} çarpan ${n} eş sıraya tam bölündü.`}`}</Live>
  </>;
}
const sup = (v) => [...String(v)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');

const ESITLE = { kare: [[['3√2', 18, Math.sqrt(18)], ['2√5', 20, Math.sqrt(20)], ['√19', 19, Math.sqrt(19)]], 'kareleri', 2], alti: [[['√3', 27, Math.sqrt(3)], ['³√5', 25, Math.cbrt(5)], ['⁶√26', 26, 26 ** (1 / 6)]], '6. kuvvetleri', 6] };
/** Birbirine çok yakın köklü sayılar: aynı kuvveti alınınca tam sayıya döner, sıra görünür. */
function Esitle({ s, set }) {
  const { m, on } = s; const [list, name, p] = ESITLE[m]; const order = [...list].sort((a, b) => a[1] - b[1]); const max = Math.max(...list.map((e) => e[on ? 1 : 2])); const colors = ['blue', 'red', 'green'];
  return <>
    <Stage h={222} label={on ? `${name}: ${order.map((e) => `${e[0]} için ${e[1]}`).join(', ')}` : 'Üç köklü sayı birbirine çok yakın'}>
      {list.map((e, i) => { const row = on ? order.indexOf(e) : i; const w = (330 * e[on ? 1 : 2]) / max; return <Move key={e[0]} x={0} y={18 + row * 56} ms={700}><T x={14} y={22} size={19} bold anchor="start" color={colors[i]} className="mid">{e[0]}</T><rect x={110} y={0} width={w} height={44} rx="6" fill={on ? tone(colors[i]) : soft(colors[i], 40)} stroke={tone(colors[i])} strokeWidth="1.8" /><T x={122 + w} y={22} size={18} bold anchor="start" color={on ? colors[i] : 'slate'} className="mid">{on ? e[1] : '?'}</T></Move>; })}
      <T x={280} y={210} size={17} bold color={on ? 'green' : 'slate'}>{on ? order.map((e) => e[0]).join(' < ') : 'gözle ayırmak zor'}</T>
    </Stage>
    <Pills label="sayılar" value={m} onChange={(v) => set({ m: v, on: false })} options={[['kare', 'hepsi karekök'], ['alti', 'dereceler farklı']]} />
    <Tools><Act main onClick={() => set({ on: !on })}>{on ? 'Köke dön' : p === 2 ? 'Karelerini al' : '6. kuvvetlerini al'}</Act></Tools>
    <Live color={on ? 'green' : 'navy'}>{on ? (m === 'kare' ? '$(3\\sqrt{2})^2 = 18$, $(2\\sqrt{5})^2 = 20$, $(\\sqrt{19})^2 = 19$.' : '$(\\sqrt{3})^6 = 3^3 = 27$, $(\\sqrt[3]{5})^6 = 5^2 = 25$, $(\\sqrt[6]{26})^6 = 26$.') : m === 'kare' ? 'Kareleri alınınca sıra değişmez; hepsi artı sayı.' : 'Derece 2, 3 ve 6: üçüne de uyan en küçük kuvvet 6.'}</Live>
  </>;
}

/** Üstte alanlar, altta kenarlar: iki tam karenin arasına giren sayının kökü iki tam sayı arasında. */
function Sikistir({ s, set }) {
  const { N, ters } = s; const X = (v) => 30 + v * 7.8; const Y = (v) => 30 + v * 62.4; const k = Math.floor(Math.sqrt(N)); const exact = k * k === N; const name = (v) => (ters ? 9 - v : v); const [y1, y2] = [62, 176];
  return <>
    <Stage h={244} label={`√${N}, ${k} ile ${k + 1} arasında`}>
      <Line from={[X(0), y1]} to={[X(65), y1]} width={2.4} /><Line from={[Y(0), y2]} to={[Y(8.1), y2]} width={2.4} />
      {range(0, 8).map((v) => { const on = v === k || (v === k + 1 && !exact); return <g key={v}><circle cx={X(v * v)} cy={y1} r={on ? 9 : 5} fill={tone(on ? 'blue' : 'slate')} />{(on || (v > 2 && Math.abs(v * v - N) > 7)) && <T x={X(v * v)} y={y1 - 18} size={on ? 16 : 13} bold={on} color={on ? 'blue' : 'slate'}>{v * v}</T>}<circle cx={Y(v)} cy={y2} r={on ? 9 : 5} fill={tone(on ? 'blue' : 'slate')} /><T x={Y(v)} y={y2 + 36} size={on ? 17 : 14} bold={on} color={on ? (ters ? 'red' : 'blue') : 'slate'}>{name(v)}</T>{on && <Line from={[X(v * v), y1 + 10]} to={[Y(v), y2 - 10]} color="blue" dashed width={1.8} />}</g>; })}
      <Line from={[X(N), y1 + 8]} to={[Y(Math.sqrt(N)), y2 - 10]} color="warn" width={3} /><circle cx={X(N)} cy={y1} r="8" fill={tone('warn')} /><circle cx={Y(Math.sqrt(N))} cy={y2} r="10" fill={tone('warn')} />
      <T x={536} y={122} size={17} bold anchor="end" color="warn">{ters ? `9 − √${N}` : `√${N}`}</T>
    </Stage>
    <Range label="Kökün içi" color="warn" value={N} min={2} max={63} onChange={(v) => set({ N: v })} />
    <Tools><Switch label="9 eksi kök sorulsun" checked={ters} onChange={(v) => set({ ters: v })} /></Tools>
    <Live color="warn">{exact ? `$\\sqrt{${N}} = ${k}$: tam kare, arada değil${ters ? `. $9 - ${k} = ${9 - k}$.` : '.'}` : ters ? `$${k} < \\sqrt{${N}} < ${k + 1}$ ise $${9 - k - 1} < 9 - \\sqrt{${N}} < ${9 - k}$: uçlar yer değiştirdi.` : `$${k * k} < ${N} < ${(k + 1) ** 2}$ ise $${k} < \\sqrt{${N}} < ${k + 1}$. Büyük alan, büyük kenar.`}</Live>
  </>;
}

const DILIM = { 150: [5, 6, 2.45], 63: [3, 7, 2.65], 98: [7, 2, 1.41], 48: [4, 3, 1.73] };
/** √N = k√r: bilinmesi gereken tek uzunluk √r; gerisi saymak. */
function Dilim({ s, set }) {
  const { N, open } = s; const [k, r, v] = DILIM[N]; const w = 504 / k; const total = Number((k * v).toFixed(2));
  return <>
    <Stage h={206} label={`√${N} = ${k}√${r}, yaklaşık ${total}`}>
      {open ? range(0, k - 1).map((i) => <Tile key={i} x={28 + i * w} y={36} w={w - 5} h={58} rx={9} color="blue" strong={i === 0} label={`√${r}`} size={18} />) : <Tile x={28} y={36} w={499} h={58} rx={9} color="slate" label={`√${N} = ?`} size={20} />}
      <T x={28} y={132} size={16} bold anchor="start" color="blue">{open ? `bir parça √${r} ≈ ${say(v)}` : 'ezberde böyle bir değer yok'}</T>
      <T x={280} y={186} size={20} bold color={open ? 'green' : 'slate'}>{open ? `${k} · ${say(v)} = ${say(total)}` : `${N} = ${k * k} · ${r}`}</T>
    </Stage>
    <Pills label="sayı" value={N} onChange={(n) => set({ N: n, open: false })} options={[150, 63, 98, 48].map((n) => [n, `$\\sqrt{${n}}$`])} />
    <Tools><Act main onClick={() => set({ open: !open })}>{open ? 'Kapat' : 'Tam kareyi çıkar'}</Act></Tools>
    <Live color={open ? 'green' : 'navy'}>{open ? `$\\sqrt{${N}} = ${k}\\sqrt{${r}} \\approx ${k} \\cdot ${tex(v)} = ${tex(total)}$. Yuvarlanan yalnız $\\sqrt{${r}}$.` : `$${N}$ içindeki en büyük tam kare $${k * k}$. Onu çıkarınca geriye tek bilinmeyen kalacak.`}</Live>
  </>;
}

/** √(x − a) + √(b − x): iki iznin ortak bölgesi. */
function Izin({ s, set }) {
  const { a, b, x } = s; const X = (v) => 34 + (v + 1) * 45; const [p, q] = [x - a, b - x]; const ok = p >= 0 && q >= 0; const [lo, hi] = [-1.2, 10.2];
  return <>
    <Stage h={254} label={`x = ${x}: kök içleri ${p} ve ${q}`}>
      <T x={X(-1) - 14} y={24} size={15} bold anchor="start" color="blue">x − {a} ≥ 0</T><Strip map={X} min={lo} max={hi} y={42} runs={[[a, Infinity, true, false]]} color="blue" width={10} />
      <T x={X(10) + 14} y={86} size={15} bold anchor="end" color="red">{b} − x ≥ 0</T><Strip map={X} min={lo} max={hi} y={104} runs={[[-Infinity, b, false, true]]} color="red" width={10} />
      {a <= b && <rect x={X(a) - (a === b ? 4 : 0)} y={34} width={Math.max(8, X(b) - X(a))} height={112} fill={tone('green')} opacity=".14" />}
      <Axis map={X} min={-1} max={10} y={152} size={14} /><Dot x={X(x)} y={146} r={9} color={ok ? 'green' : 'bad'} ms={300} />
      <T x={150} y={228} size={18} bold color={p < 0 ? 'bad' : 'blue'}>√({minus(p)})</T><T x={280} y={228} size={18} bold color="slate">+</T><T x={410} y={228} size={18} bold color={q < 0 ? 'bad' : 'red'}>√({minus(q)})</T>
    </Stage>
    <Tools><Stepper label="$x$" color={ok ? 'green' : 'bad'} value={x} min={-1} max={10} onChange={(v) => set({ x: v })} /><Stepper label="Birinci sınır" color="blue" value={a} min={0} max={6} onChange={(v) => set({ a: v })} /><Stepper label="İkinci sınır" color="red" value={b} min={3} max={9} onChange={(v) => set({ b: v })} /></Tools>
    <Live color={ok ? 'green' : 'bad'}>{a > b ? `$x \\ge ${a}$ ile $x \\le ${b}$ birlikte olmaz: böyle bir gerçek sayı yok.` : ok ? (a === b ? `Tek ortak yer $x = ${a}$: iki kök de 0.` : `$${a} \\le x \\le ${b}$ aralığında ${b - a + 1} tam sayı var; $x = ${x}$ içeride.`) : `Kökün içi $${Math.min(p, q)}$ çıktı: alanı eksi olan kare yok.`}</Live>
  </>;
}

/** √((x − y)²): iki nokta arasındaki uzaklık; ∛((x − y)³) ise işareti taşır. */
function Uzak({ s, set }) {
  const { x, y, n } = s; const d = x - y; const pow = d ** n; const root = n === 2 ? Math.abs(d) : d; const X = (v) => 280 + v * 40; const yy = 84;
  return <>
    <Stage h={248} label={`x = ${x}, y = ${y}: kökün sonucu ${root}`}>
      {d !== 0 && <><path d={`M${X(x)},${yy - 12}Q${(X(x) + X(y)) / 2},${yy - 74} ${X(y)},${yy - 12}`} fill="none" stroke={tone('green')} strokeWidth="3" /><T x={(X(x) + X(y)) / 2} y={yy - 48} size={16} bold halo color="green">{Math.abs(d)}</T></>}
      <Axis map={X} min={-6} max={6} y={yy} size={13} /><Dot x={X(x)} y={yy - 5} r={8} color="blue" /><Dot x={X(y)} y={yy - 5} r={8} color="red" />
      <T x={X(x)} y={yy + 52} size={16} bold color="blue">x</T>{d !== 0 && <T x={X(y)} y={yy + 52} size={16} bold color="red">y</T>}
      <Card x={24} y={154} w={160} h={80} title="fark: x − y" value={minus(d)} color={d < 0 ? 'bad' : 'blue'} size={21} /><Card x={200} y={154} w={160} h={80} title={n === 2 ? 'karesi' : 'küpü'} value={minus(pow)} color="purple" size={21} /><Card x={376} y={154} w={160} h={80} title={n === 2 ? 'karekökü' : 'küpkökü'} value={minus(root)} color={root < 0 ? 'bad' : 'green'} strong size={21} />
    </Stage>
    <Pills label="derece" value={n} onChange={(v) => set({ n: v })} options={[[2, '$\\sqrt{(x - y)^2}$'], [3, '$\\sqrt[3]{(x - y)^3}$']]} />
    <Tools><Stepper label="$x$" color="blue" value={x} min={-6} max={6} onChange={(v) => set({ x: v })} /><Stepper label="$y$" color="red" value={y} min={-6} max={6} onChange={(v) => set({ y: v })} /></Tools>
    <Live color={root < 0 ? 'bad' : 'green'}>{n === 2 ? (d < 0 ? `$x < y$: fark $${d}$ ama kök uzunluk verir. Sonuç $y - x = ${-d}$.` : d ? `$x > y$: fark zaten artı, sonuç $x - y = ${d}$.` : 'İki nokta üst üste, uzaklık 0.') : `Küp işareti silmez: $\\sqrt[3]{${pow}} = ${d}$. Tek derecede içerisi aynen çıkar.`}</Live>
  </>;
}

/** √(x + 6) = x: iki yanın boyu ve yönü; kareleri eşit olsa da yönleri ters olabilir. */
function Sahte({ s, set }) {
  const { x } = s; const L = Math.sqrt(x + 6); const clean = Number.isInteger(L); const X = (v) => 280 + v * 41; const sq = x * x === x + 6; const ok = sq && x >= 0;
  return <>
    <Stage h={246} label={`x = ${x}: sol ${say(nice(L))}, sağ ${x}`}>
      <T x={14} y={28} size={16} bold anchor="start" color="blue">sol: √({minus(x)} + 6) {clean ? '=' : '≈'} {say(nice(L))}</T>{L > 0.05 ? <Arrow from={[X(0), 54]} to={[X(L), 54]} color="blue" width={8} head={14} /> : <circle cx={X(0)} cy={54} r="6" fill={tone('blue')} />}
      <T x={14} y={96} size={16} bold anchor="start" color="red">sağ: x = {minus(x)}</T>{x ? <Arrow from={[X(0), 122]} to={[X(x), 122]} color="red" width={8} head={14} /> : <circle cx={X(0)} cy={122} r="6" fill={tone('red')} />}
      <Axis map={X} min={-6} max={6} y={160} size={13} /><Line from={[X(0), 40]} to={[X(0), 160]} dashed color="slate" width={1.6} />
      <T x={280} y={230} size={18} bold color={ok ? 'green' : sq ? 'bad' : 'slate'}>{ok ? 'boy aynı, yön aynı' : sq ? 'boy aynı, yön ters: sahte kök' : `kareleri: ${x + 6} ve ${x * x}`}</T>
    </Stage>
    <Tools><Stepper label="$x$" value={x} min={-6} max={6} onChange={(v) => set({ x: v })} /></Tools>
    <Live color={ok ? 'green' : sq ? 'bad' : 'navy'}>{ok ? `$\\sqrt{${x + 6}} = ${x}$: denklemi sağlıyor.` : sq ? `Karesi alınmış denklem tutuyor: $${x + 6} = (${x})^2$. Ama $\\sqrt{${x + 6}} = ${L}$, $${x}$ değil.` : `$\\sqrt{x + 6} = x$ için $x = ${x}$ olmadı: iki yanın karesi ${x + 6} ve ${x * x}.`}</Live>
  </>;
}

const AILE = [['√8', '2√2', 2, 0], ['√3', '√3', 3, 0], ['√20', '2√5', 5, 0], ['√50', '5√2', 2, 1], ['√27', '3√3', 3, 1], ['√5', '√5', 5, 1]];
/** Köklü kartlar içlerindeki sade köke göre aile kurar; aynı aileden iki kart tam sayı verir. */
function Aile({ s, set }) {
  const { m } = s; const fam = { 2: ['blue', 0, 20], 3: ['red', 1, 9], 5: ['green', 2, 10] };
  return <>
    <Stage h={264} label="√8 · √50 = 20, √3 · √27 = 9, √20 · √5 = 10">
      {AILE.map(([raw, part, f, side], i) => { const [color, row] = fam[f]; const [x, y] = m === 2 ? [24 + side * 176, 14 + row * 74] : [24 + (i % 3) * 176, 40 + Math.floor(i / 3) * 86]; return <Move key={raw} x={x} y={y} ms={800}><Tile x={0} y={0} w={156} h={62} rx={12} color={m ? color : 'slate'} label={m ? part : raw} size={22} /></Move>; })}
      {m === 2 && Object.values(fam).map(([color, row, out]) => <g key={row}><T x={190} y={45 + row * 74} size={22} bold className="mid">·</T><T x={384} y={45 + row * 74} size={22} bold anchor="start" color={color} className="mid">= {out}</T></g>)}
      <T x={280} y={254} size={16} bold color="slate">{['altı ayrı kart gibi', 'sade kökü aynı olanlar akraba', 'her kutu bir aile'][m]}</T>
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'kartlar'], [1, 'sadeleştir'], [2, 'eşleştir']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? 'Rastgele iki kart çarpılırsa kök çoğu kez kalır: $\\sqrt{8} \\cdot \\sqrt{3} = 2\\sqrt{6}$.' : m === 1 ? '$\\sqrt{8} = 2\\sqrt{2}$ ile $\\sqrt{50} = 5\\sqrt{2}$ aynı aileden.' : '$2\\sqrt{2} \\cdot 5\\sqrt{2} = 20$, $\\sqrt{3} \\cdot 3\\sqrt{3} = 9$, $2\\sqrt{5} \\cdot \\sqrt{5} = 10$. Toplam 39.'}</Live>
  </>;
}

/** √(23 − a) tam sayı: içerisi 0'dan 23'e kadar yalnız tam karelerde durabilir. */
function Tamkare({ s, set }) {
  const { a, all } = s; const v = 23 - a; const c = 43.5; const at = (n) => [20 + (n % 12) * c, 24 + Math.floor(n / 12) * 96]; const ok = whole(v);
  return <>
    <Stage h={246} label={`√(23 − ${a}) = √${v}${ok ? `, tam sayı ${Math.sqrt(v)}` : ', tam sayı değil'}`}>
      {range(0, 23).map((n) => { const [x, y] = at(n); const sq = whole(n); const here = n === v; return <g key={n}><Tile x={x} y={y} w={c - 5} h={50} rx={8} color={here ? (ok ? 'green' : 'bad') : sq ? 'blue' : 'line'} strong={here || (all && sq)} label={n} size={14} ink={here || (all && sq) ? 'surface' : sq ? 'blue' : 'slate'} />{all && sq && <T x={x + (c - 5) / 2} y={y + 78} size={14} bold color="warn">{23 - n}</T>}</g>; })}
      <T x={20} y={232} size={17} bold anchor="start" color={ok ? 'green' : 'bad'}>√(23 − {a}) = {rt(v)}</T>{all && <T x={536} y={232} size={15} bold anchor="end" color="warn">turuncu: a değerleri</T>}
    </Stage>
    <Tools><Stepper label="$a$" color="warn" value={a} min={0} max={23} onChange={(n) => set({ a: n })} /><Switch label="hepsini göster" checked={all} onChange={(n) => set({ all: n })} /></Tools>
    <Live color={ok ? 'green' : 'navy'}>{all ? 'İçerisi 0, 1, 4, 9 ya da 16 olabilir: $a$ sırayla 23, 22, 19, 14, 7. Beş değer.' : ok ? `$23 - ${a} = ${v}$ tam kare: $\\sqrt{${v}} = ${Math.sqrt(v)}$.` : `$23 - ${a} = ${v}$ tam kare değil; kök tam sayı vermedi.`}</Live>
  </>;
}

/** Alanları 8, 32, 18 olan kareler yan yana: kenarlar √2'nin katı, karınca üstlerinden yürüyor. */
function Yuru({ s, set }) {
  const { m } = s; const u = 49; const base = 226; const list = [[2, 8, 'blue'], [4, 32, 'green'], [3, 18, 'red']]; let at = 56; const place = list.map(([n, A, color]) => { const x = at; at += n * u; return { n, A, color, x }; });
  const path = `M56,${base}V${base - 2 * u}H${56 + 2 * u}V${base - 4 * u}H${56 + 6 * u}V${base - 3 * u}H${56 + 9 * u}V${base}`;
  return <>
    <Stage h={268} label="Kenarları 2√2, 4√2 ve 3√2 olan kareler">
      <Line from={[14, base]} to={[546, base]} color="slate" width={2} />
      {place.map(({ n, A, color, x }) => <g key={A}><rect x={x} y={base - n * u} width={n * u} height={n * u} fill={soft(color, 22)} stroke={tone(color)} strokeWidth="2" /><T x={x + (n * u) / 2} y={base - (n * u) / 2} size={18} bold color={color} className="mid">{m ? `${n}√2` : A}</T></g>)}
      {m === 2 && <path d={path} fill="none" stroke={tone('warn')} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />}
      <T x={280} y={260} size={17} bold color={m === 2 ? 'warn' : 'slate'}>{['alanlar: 8, 32, 18', 'kenarlar aynı kökün katı', 'yatay 9√2, dikey 8√2'][m]}</T>
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'alanlar'], [1, 'kenara in'], [2, 'yürü']]} />
    <Live color={m === 2 ? 'warn' : 'navy'}>{m === 0 ? 'Üç karenin alanı verilmiş; yol ise uzunluk istiyor.' : m === 1 ? '$\\sqrt{8} = 2\\sqrt{2}$, $\\sqrt{32} = 4\\sqrt{2}$, $\\sqrt{18} = 3\\sqrt{2}$.' : 'Çıkış $4\\sqrt{2}$, iniş $4\\sqrt{2}$, yatay $9\\sqrt{2}$: toplam $17\\sqrt{2}$.'}</Live>
  </>;
}

/** Kök alıp yuvarlayan makine: içteki makinenin çıktısı dıştakine girer. */
function Makine({ s, set }) {
  const { a, m, k } = s; const rule = m === 'yakin' ? Math.round : Math.floor; const r = Math.sqrt(a); const A = rule(r); const b = A + 3; const q = Math.sqrt(b); const B = rule(q); const word = m === 'yakin' ? 'en yakın' : 'tam kısmı';
  const row = (y, input, root, out, color) => <g><Tile x={12} y={y} w={92} h={58} rx={12} color="slate" label={input} size={20} /><Arrow from={[109, y + 29]} to={[137, y + 29]} /><Tile x={142} y={y} w={148} h={58} rx={12} color="blue" label={`√ ${whole(root) ? '=' : '≈'} ${say(nice(Math.sqrt(root)))}`} size={17} /><Arrow from={[295, y + 29]} to={[325, y + 29]} /><Tile x={330} y={y} w={86} h={58} rx={12} color={color} strong label={out} size={26} /><T x={426} y={y + 29} size={13} bold anchor="start" color={color} className="mid">{word}</T></g>;
  return <>
    <Stage h={236} label={`Makine ${a} için ${A}${k ? `, sonra ${b} için ${B}` : ''} verdi`}>
      {row(16, a, a, A, 'warn')}<path d="M373,76V111H58V132" fill="none" stroke={tone('warn')} strokeWidth="2.6" strokeDasharray="6 5" /><T x={216} y={104} size={15} bold color="warn">üstüne 3 ekle</T>{k ? row(136, b, b, B, 'green') : <><Tile x={12} y={136} w={92} h={58} rx={12} color="warn" dashed label={`${A} + 3`} size={20} /><T x={142} y={165} size={16} bold anchor="start" color="slate" className="mid">sırası gelmedi</T></>}
      <T x={280} y={227} size={15} bold color="slate">önce içteki, sonra dıştaki makine</T>
    </Stage>
    <Pills label="giren" value={a} onChange={(v) => set({ a: v, k: 0 })} options={[60, 30, 45, 72]} />
    <Pills label="adım" value={k} onChange={(v) => set({ k: v })} options={[[0, 'içteki makine'], [1, 'dıştaki makine']]} />
    <Pills label="kural" value={m} onChange={(v) => set({ m: v })} options={[['yakin', 'en yakın doğal sayı'], ['tam', 'tam kısmı']]} />
    <Live color={k ? 'green' : 'navy'}>{!k ? `İçteki: $${near(a)}$, ${word} ${A}. Dıştakine $${A} + 3$ girecek.` : `İçteki: $${near(a)}$, ${word} ${A}. Dıştaki: $${A} + 3 = ${b}$, $${near(b)}$, ${word} ${B}.`}</Live>
  </>;
}

/** B = (√7 + √3)/(√5 − 2) kesrini A = (√5 + 2)/(√7 − √3) türünden kur: her eşlenik yalnız bir kat bırakır. */
function Kat({ s, set }) {
  const { m } = s; const box = (key, x, y, text, color, strong, h = 54) => <Move key={key} x={x} y={y} ms={800}><Tile x={0} y={0} w={156} h={h} rx={11} color={color} strong={strong} label={text} size={20} /></Move>;
  return <>
    <Stage h={236} label="B = 4A">
      <T x={6} y={96} size={20} bold anchor="start" className="mid">A =</T>{box('a1', 70, 30, '√5 + 2', 'blue', true)}<Line from={[66, 96]} to={[230, 96]} width={3} />{box('a2', 70, 108, '√7 − √3', 'red', true)}
      <T x={242} y={96} size={20} bold anchor="start" className="mid">B =</T>{m >= 2 && <T x={336} y={96} size={22} bold color="warn" className="mid">4 ·</T>}<Line from={[376, 96]} to={[546, 96]} width={3} />
      {m === 0 ? <>{box('b1', 383, 30, '√7 + √3', 'red')}{box('b2', 383, 108, '√5 − 2', 'blue')}</> : m === 1 ? <>{box('b1', 383, 46, '√7 + √3', 'red', false, 42)}{box('b2', 383, 0, '√5 + 2', 'blue', true, 42)}<T x={368} y={44} size={22} bold className="mid">·</T><Tile x={383} y={108} w={156} h={54} rx={11} color="slate" label="1" size={20} /></> : <>{box('b2', 383, 30, '√5 + 2', 'blue', true)}{box('b1', 383, 108, '√7 − √3', 'red', true)}</>}
      <T x={280} y={210} size={19} bold color={m >= 2 ? 'green' : 'slate'}>{['parçalar birbirinin ikizi', '(√5 − 2)(√5 + 2) = 1', 'B = 4 · A'][m]}</T>
    </Stage>
    <Pills label="adım" value={m} onChange={(v) => set({ m: v })} options={[[0, 'iki kesir'], [1, 'paydayı çevir'], [2, 'payı çevir']]} />
    <Live color={m === 2 ? 'green' : 'navy'}>{m === 0 ? '$B = \\dfrac{\\sqrt{7} + \\sqrt{3}}{\\sqrt{5} - 2}$: $A$’nın parçaları, işaretleri ters.' : m === 1 ? '$\\dfrac{1}{\\sqrt{5} - 2} = \\sqrt{5} + 2$. Paydadaki parça paya çıktı.' : '$\\sqrt{7} + \\sqrt{3} = \\dfrac{4}{\\sqrt{7} - \\sqrt{3}}$, çünkü $7 - 3 = 4$. Kat dışında iki kesir aynı.'}</Live>
  </>;
}

export default {
  kare: Kare, bolme: Bolme, yol: Yol, kes: Kes, icice: Icice,
  sogan: Sogan, cubuk: Cubuk, tekkok: Tekkok, ikiz: Ikiz, ikili: Ikili, usbol: Usbol, esitle: Esitle, sikistir: Sikistir, dilim: Dilim, izin: Izin, uzak: Uzak, sahte: Sahte, aile: Aile, tamkare: Tamkare, yuru: Yuru, makine: Makine, kat: Kat,
};
