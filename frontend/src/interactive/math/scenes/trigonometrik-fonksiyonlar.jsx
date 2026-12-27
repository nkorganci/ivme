import Plot from '../../kit/Plot.jsx';
import { Act, Dot, Handle, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, polar as at, say, scaleOf, soft, tone, trace as path, useAnim, wedge } from '../kit.jsx';
import { coef, range, signed, tex } from '../make.js';
import { piTex, rest } from '../topics/trigonometri-acilar.js';
import { TWIN, exactSay, exactTex, ratio } from '../topics/trigonometrik-fonksiyonlar.js';

const RAD = Math.PI / 180;
const two = (v) => tex(Number(v.toFixed(2)) || 0);
/** "= √3/2", "≈ 0,26" ya da "tanımsız" (KaTeX). */
const eq = (fn, deg) => { const v = ratio(fn, deg); if (Number.isNaN(v)) return '\\text{ tanımsız}'; const t = exactTex(fn, deg); return t ? `= ${t}` : `\\approx ${two(v)}`; };

/** Birim çember: mavi yatay uzaklık cos, kırmızı yükseklik sin. */
function Cember({ s, set, go }) {
  const { n } = s; const N = rest(Math.round(n), 24); const D = N * 15; const C = [176, 156]; const R = 120; const P = at(R, n * 15, C); const foot = [P[0], C[1]]; const ant = at(R + 24, n * 15, C);
  const turn = ([x, y]) => set({ n: rest(Math.round(Math.atan2(C[1] - y, x - C[0]) / RAD / 15), 24) });
  return <>
    <Stage h={312} label={`Birim çemberde ${D} derecelik nokta: cos ${exactSay('cos', D)}, sin ${exactSay('sin', D)}`}>
      <path d={wedge(36, 0, n * 15, C)} fill={soft('navy', 24)} /><circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" />
      <Line from={[C[0] - R - 16, C[1]]} to={[C[0] + R + 16, C[1]]} color="slate" width={1.6} /><Line from={[C[0], C[1] - R - 16]} to={[C[0], C[1] + R + 16]} color="slate" width={1.6} />
      <T x={C[0] + R - 14} y={C[1] + 24} size={13} color="slate">1</T><T x={C[0] - R + 18} y={C[1] + 24} size={13} color="slate">−1</T><T x={C[0] - 15} y={C[1] - R + 26} size={13} color="slate">1</T><T x={C[0] - 18} y={C[1] + R - 12} size={13} color="slate">−1</T>
      <Line from={C} to={P} color="navy" width={4} /><Line from={C} to={foot} color="blue" width={9} /><Line from={foot} to={P} color="red" width={9} /><T x={ant[0]} y={ant[1]} dy=".35em" size={18}>🐜</T>
      <Handle x={P[0]} y={P[1]} onMove={turn} onStep={(d) => set({ n: rest(N + d, 24) })} label="çember üzerindeki nokta" now={D} min={0} max={345} text={`${D} derece`} />
      <T x={446} y={40} size={14} bold color="blue">{`yatay: cos ${D}°`}</T><Tile x={356} y={52} w={180} h={50} color="blue" strong rx={12} size={19} label={exactSay('cos', D)} />
      <T x={446} y={142} size={14} bold color="red">{`dikey: sin ${D}°`}</T><Tile x={356} y={154} w={180} h={50} color="red" strong rx={12} size={19} label={exactSay('sin', D)} />
      <T x={446} y={246} size={14} bold color="green">{`eğim: tan ${D}°`}</T><T x={446} y={278} size={16} bold color="green">{exactSay('tan', D)}</T>
    </Stage>
    <Tools>{[2, 3, 4, 10, 14, 20].map((v) => <Act key={v} onClick={() => go({ ...s, n: v }, 700)}>{`${v * 15}°`}</Act>)}</Tools>
    <Live color="navy">{`$\\cos ${D}^\\circ ${eq('cos', D)}$ ve $\\sin ${D}^\\circ ${eq('sin', D)}$.`}</Live>
  </>;
}

const WX = scaleOf(0, 540, 204, 540);
/** Çemberdeki çubuk, açının üstüne dikilerek dalgaya kopyalanır. */
function Dalga({ s, set, go }) {
  const { f, t } = s; const sin = f === 'sin'; const C = [88, 104]; const R = 70; const D = Math.round(t / 15) * 15; const color = sin ? 'red' : 'blue'; const P = at(R, t, C); const foot = [P[0], C[1]]; const Y = (v) => C[1] - v * R; const G = [WX(t), Y(ratio(f, t))]; const E = rest(D);
  return <>
    <Stage h={218} label={`${f} ${D} derece: ${exactSay(f, D)}`}>
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><Line from={[8, C[1]]} to={[168, C[1]]} color="slate" width={1.6} /><Line from={[C[0], C[1] - R - 12]} to={[C[0], C[1] + R + 12]} color="slate" width={1.6} />
      <Line from={[WX(0), C[1]]} to={[552, C[1]]} color="slate" width={1.6} /><Line from={[WX(0), Y(1.15)]} to={[WX(0), Y(-1.15)]} color="slate" width={1.6} />
      <T x={WX(0) - 13} y={Y(1)} dy=".35em" size={12} anchor="end" color="slate">1</T><T x={WX(0) - 13} y={Y(-1)} dy=".35em" size={12} anchor="end" color="slate">−1</T>
      {range(1, 6).map((i) => <g key={i}><Line from={[WX(i * 90), Y(1.05)]} to={[WX(i * 90), Y(-1.05)]} color="line" width={i === 4 ? 3 : 1.4} dashed={i !== 4} /><T x={WX(i * 90)} y={Y(-1) + 32} size={12} color={i === 4 ? 'navy' : 'slate'} bold={i === 4}>{`${i * 90}°`}</T></g>)}
      <path d={path([...range(0, Math.floor(t / 4)).map((i) => i * 4), t].map((d) => [WX(d), Y(ratio(f, d))]))} fill="none" stroke={tone(color)} strokeWidth="4" strokeLinejoin="round" />
      {sin && <Line from={P} to={G} color="slate" width={1.6} dashed />}
      <Line from={C} to={P} color="navy" width={3.4} /><Line from={sin ? foot : C} to={sin ? P : foot} color={color} width={9} /><Dot x={P[0]} y={P[1]} r={8} color="navy" />
      <Line from={[G[0], C[1]]} to={G} color={color} width={9} /><Dot x={G[0]} y={G[1]} r={8} color={color} />
    </Stage>
    <Range label="dönme açısı" value={D} min={0} max={540} step={15} onChange={(v) => set({ t: v })} format={(v) => `${v}°`} color={color} />
    <Pills label="çubuk" value={f} onChange={(v) => set({ f: v })} options={[['sin', 'sin: yükseklik'], ['cos', 'cos: yatay uzaklık']]} />
    <Tools><Act onClick={() => go({ ...s, t: t < 360 ? 360 : 0 }, t < 360 ? 2600 : 900)}>{t < 360 ? 'Turu tamamla' : 'Geri sar'}</Act></Tools>
    <Live color={color}>{D > 359 ? `İkinci tur: $\\${f} ${D}^\\circ = \\${f} ${E}^\\circ ${eq(f, E)}$.` : `$\\${f} ${D}^\\circ ${eq(f, D)}$.`}</Live>
  </>;
}

/** Dar açının üçgeni eksenlere göre yansır; uzunluk kalır, işaret değişir. */
function Ayna({ s, set }) {
  const { a, yer } = s; const [name, to, sy, sx] = TWIN[yer]; const [mx, my] = useAnim([sx, sy], 700); const A = Math.round(a); const D = to(A); const C = [180, 148]; const R = 116; const reach = [R * Math.cos(a * RAD), R * Math.sin(a * RAD)];
  const P = [C[0] + mx * reach[0], C[1] - my * reach[1]]; const G = [C[0] + reach[0], C[1] - reach[1]]; const here = { a: 0, '180-a': 1, '180+a': 2, '-a': 3 }[yer]; const arg = D < 0 ? `(${D}^\\circ)` : ` ${D}^\\circ`;
  return <>
    <Stage h={296} label={`${name}: ${say(D)} derece; sin ${exactSay('sin', D)}, cos ${exactSay('cos', D)}, tan ${exactSay('tan', D)}`}>
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><Line from={[C[0] - R - 14, C[1]]} to={[C[0] + R + 14, C[1]]} color="slate" width={1.6} /><Line from={[C[0], C[1] - R - 14]} to={[C[0], C[1] + R + 14]} color="slate" width={1.6} />
      {['hepsi +', 'sin +', 'tan +', 'cos +'].map((text, i) => <T key={text} x={C[0] + (i === 0 || i === 3 ? 1 : -1) * 124} y={C[1] + (i < 2 ? -1 : 1) * 114} dy=".35em" size={13} bold={i === here} color={i === here ? 'ok' : 'slate'}>{text}</T>)}
      {yer !== 'a' && <path d={`${path([C, [G[0], C[1]], G])}Z`} fill={soft('slate', 14)} stroke={tone('line')} strokeWidth="2.4" strokeDasharray="6 5" />}
      <path d={`${path([C, [P[0], C[1]], P])}Z`} fill={soft('navy', 16)} /><Line from={C} to={P} color="navy" width={4} /><Line from={C} to={[P[0], C[1]]} color="blue" width={9} /><Line from={[P[0], C[1]]} to={P} color="red" width={9} /><Dot x={P[0]} y={P[1]} r={9} color="navy" />
      <T x={452} y={26} size={15} bold color="navy">{yer === 'a' ? `θ = ${A}°` : `${name} = ${say(D)}°`}</T>
      {['sin', 'cos', 'tan'].map((f, i) => { const v = ratio(f, D); return <Tile key={f} x={360} y={46 + i * 78} w={184} h={60} color={v > 0 ? 'ok' : 'bad'} strong rx={12} size={16} label={`${f} = ${say(Number(v.toFixed(2)))}`} />; })}
    </Stage>
    <Pills label="açı" value={yer} onChange={(v) => set({ yer: v })} options={Object.entries(TWIN).map(([k, [text]]) => [k, text])} />
    <Range label="dar açı θ" value={A} min={5} max={85} step={5} onChange={(v) => set({ a: v })} format={(v) => `${v}°`} color="navy" />
    <Live color="navy">{yer === 'a' ? `$${A}^\\circ$ dar açı: üçü de pozitif.` : ['sin', 'cos', 'tan'].map((f, i) => `$\\${f}${arg} = ${[sy, sx, sy * sx][i] < 0 ? '-' : ''}\\${f} ${A}^\\circ$`).join(', ') + '.'}</Live>
  </>;
}

const TX = scaleOf(0, 270, 244, 540);
/** Fenerin ışığı 1 birim uzaktaki duvarda tan kadar yükselir. */
function Duvar({ s, set, go }) {
  const { t } = s; const D = Math.round(t / 5) * 5; const C = [88, 162]; const R = 55; const X = C[0] + R; const v = ratio('tan', t); const none = Math.abs(Math.cos(t * RAD)) < 0.02; const Y = (k) => C[1] - k * R; const L = 2.82; const seen = !none && Math.abs(v) <= L; const P = at(R, t, C); const back = Math.cos(t * RAD) < 0;
  const end = none ? L * Math.sign(Math.sin(t * RAD)) : Math.max(-L, Math.min(L, v)); const spot = none ? [C[0], Y(end)] : [C[0] + (seen ? R : R * Math.abs(end / v)), Y(end)];
  const curve = (lo, hi) => path(range(0, 60).map((i) => lo + ((hi - lo) * i) / 60).map((d) => [TX(d), Y(ratio('tan', d))])); const edge = 70.4; const pieces = [[0, edge], [180 - edge, 180 + edge]];
  return <>
    <Stage h={344} label={none ? `tan ${D} derece tanımsız: ışın duvara paralel` : `tan ${D} derece: ${exactSay('tan', D)}`}>
      <rect x={X} y={C[1] - 158} width="14" height="316" fill={soft('slate', 26)} /><Line from={[X, 4]} to={[X, 320]} color="slate" width={3} /><Line from={[14, C[1]]} to={[X, C[1]]} color="slate" width={1.6} />
      <circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" />
      {back && !none && <Line from={C} to={spot} color="warn" width={3} dashed />}<Line from={C} to={back && !none ? at(R + 22, t, C) : spot} color="warn" width={5} />
      <Line from={C} to={[P[0], C[1]]} color="blue" width={6} /><Line from={[P[0], C[1]]} to={P} color="red" width={6} /><Dot x={P[0]} y={P[1]} r={6} color="navy" />
      {!none && <Line from={[X, C[1]]} to={[X, Y(end)]} color="green" width={9} />}{seen && <Dot x={X} y={Y(v)} r={8} color="green" />}
      <Line from={[TX(0), C[1]]} to={[552, C[1]]} color="slate" width={1.6} /><Line from={[TX(0), 4]} to={[TX(0), 320]} color="slate" width={1.6} />
      {[1, -1].map((k) => <T key={k} x={TX(0) - 8} y={Y(k)} dy=".35em" size={12} anchor="end" color="slate">{say(k)}</T>)}
      {[0, 90, 180, 270].map((d) => <g key={d}>{d % 180 === 90 && <Line from={[TX(d), 4]} to={[TX(d), 320]} color="bad" width={1.8} dashed />}<T x={TX(d) - (d === 270 ? 6 : 0)} y={341} size={12} color={d % 180 === 90 ? 'bad' : 'slate'}>{`${d}°`}</T></g>)}
      {pieces.map(([lo, hi]) => <g key={lo}><path d={curve(lo, hi)} fill="none" stroke={soft('green', 34)} strokeWidth="3" />{t > lo && <path d={curve(lo, Math.min(t, hi))} fill="none" stroke={tone('green')} strokeWidth="4.4" />}</g>)}
      {seen && <><Line from={[X, Y(v)]} to={[TX(t), Y(v)]} color="slate" width={1.6} dashed /><Dot x={TX(t)} y={Y(v)} r={8} color="green" /></>}
    </Stage>
    <Range label="fenerin açısı" value={D} min={0} max={270} step={5} onChange={(x) => set({ t: x })} format={(x) => `${x}°`} color="warn" />
    <Tools>{[45, 90, 135, 225].map((x) => <Act key={x} onClick={() => go({ ...s, t: x }, 900)}>{`${x}°`}</Act>)}</Tools>
    <Live color="green">{D % 180 === 90 ? `$\\cos ${D}^\\circ = 0$: ışın duvara paralel, $\\tan ${D}^\\circ$ tanımsız.` : `Duvardaki yükseklik $\\tan ${D}^\\circ ${eq('tan', D)}$. ${back ? `Işını geriye uzattık: $\\sec ${D}^\\circ ${eq('sec', D)}$, eksi.` : `Merkezden duvara yol $\\sec ${D}^\\circ ${eq('sec', D)}$.`}`}</Live>
  </>;
}

const SIDES = { 1: ['cos θ', 'sin θ', '1'], cos: ['1', 'tan θ', 'sec θ'], sin: ['cot θ', '1', 'csc θ'] };
/** Aynı üçgen, 1 yapılan kenara göre büyür; Pisagor üç özdeşliği verir. */
function Ucgen({ s, set }) {
  const { t, bol } = s; const D = Math.round(t); const K = bol === '1' ? 1 : 1 / ratio(bol, t); const k = useAnim(K, 700); const U = 112; const A = [80, 262]; const [c, h] = [ratio('cos', t), ratio('sin', t)]; const B = [A[0] + k * c * U, A[1]]; const Q = [B[0], A[1] - k * h * U]; const names = SIDES[bol]; const one = { 1: 2, cos: 0, sin: 1 }[bol];
  const vals = [K * c, K * h, K]; const col = ['blue', 'red', 'navy']; const sq = (f) => Number((ratio(f, t) ** 2).toFixed(2)); const mid = [(A[0] + Q[0]) / 2, (A[1] + Q[1]) / 2];
  const text = bol === '1' ? `$\\sin^2 ${D}^\\circ + \\cos^2 ${D}^\\circ \\approx ${tex(sq('sin'))} + ${tex(Number((1 - sq('sin')).toFixed(2)))} = 1$.` : bol === 'cos' ? `$1 + \\tan^2 ${D}^\\circ \\approx 1 + ${tex(sq('tan'))} = ${tex(Number((1 + sq('tan')).toFixed(2)))}$, bu da $\\sec^2 ${D}^\\circ$.` : `$\\cot^2 ${D}^\\circ + 1 \\approx ${tex(sq('cot'))} + 1 = ${tex(Number((1 + sq('cot')).toFixed(2)))}$, bu da $\\csc^2 ${D}^\\circ$.`;
  return <>
    <Stage h={304} label={`Açısı ${D} derece olan dik üçgen: yatay ${say(Number(vals[0].toFixed(2)))}, dikey ${say(Number(vals[1].toFixed(2)))}, hipotenüs ${say(Number(vals[2].toFixed(2)))}`}>
      <path d={`${path([A, B, Q])}Z`} fill={soft('navy', 12)} /><path d={`M${B[0] - 14},${B[1]}v-14h14`} fill="none" stroke={tone('slate')} strokeWidth="1.8" /><path d={wedge(24, 0, t, A)} fill={soft('green', 40)} />
      <Line from={A} to={Q} color="navy" width={one === 2 ? 9 : 5} /><Line from={A} to={B} color="blue" width={one === 0 ? 9 : 5} /><Line from={B} to={Q} color="red" width={one === 1 ? 9 : 5} />
      <T x={A[0] - 12} y={A[1]} dy=".35em" size={16} bold color="green" anchor="end">θ</T><T x={(A[0] + B[0]) / 2} y={A[1] + 32} size={17} bold color="blue">{names[0]}</T><T x={B[0] + 13} y={(A[1] + Q[1]) / 2} dy=".35em" size={17} bold color="red" anchor="start">{names[1]}</T><T x={mid[0] - 12} y={mid[1] - 8} size={17} bold color="navy" anchor="end">{names[2]}</T>
      {['yatay', 'dikey', 'hipotenüs'].map((name, i) => <g key={name}><T x={482} y={30 + i * 90} size={13} color="slate">{name}</T><Tile x={414} y={42 + i * 90} w={136} h={46} color={i === one ? 'ok' : col[i]} strong rx={12} size={17} label={say(Number(vals[i].toFixed(2)))} /></g>)}
    </Stage>
    <Pills label="1 olsun" value={bol} onChange={(v) => set({ bol: v })} options={[['1', 'hipotenüs'], ['cos', 'yatay'], ['sin', 'dikey']]} />
    <Range label="açı θ" value={D} min={25} max={65} step={5} onChange={(v) => set({ t: v })} format={(v) => `${v}°`} color="green" />
    <Live color="ok">{text}</Live>
  </>;
}

/** y = a sin(bx) + c: boy, hız, zemin. */
function Ayar({ s, set, go }) {
  const { a, b, c } = s; const A = Math.round(a) || 1; const K = Math.round(c); const m = Math.abs(A); const T1 = (2 * Math.PI) / b;
  return <>
    <Plot x={[0, 3 * Math.PI + 0.2]} y={[-6, 7.4]} height={330} piTicks yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Zemini ${say(K)}, boyu ${m}, 2π içinde ${b} kez yinelenen dalga; en büyük ${say(K + m)}, en küçük ${say(K - m)}`} items={[
      { type: 'fn', f: Math.sin, color: 'line', width: 3 }, { type: 'hline', y: c + Math.abs(a), color: 'red' }, { type: 'hline', y: c - Math.abs(a), color: 'green' }, { type: 'hline', y: c, color: tone('purple'), width: 2.4 },
      { type: 'segment', from: [0, c], to: [T1, c], color: 'warn', width: 7 }, { type: 'fn', f: (x) => a * Math.sin(b * x) + c, color: 'blue', width: 3.8 },
      { type: 'point', x: 0, y: c, color: 'warn', r: 6 }, { type: 'point', x: T1, y: c, color: 'warn', r: 6 },
    ]} />
    <Tools><Stepper label="boy $a$" value={A} min={-3} max={3} onChange={(v) => go({ ...s, a: v === 0 ? (A > 0 ? -1 : 1) : v }, 600)} color="blue" /><Stepper label="hız $b$" value={b} min={1} max={4} onChange={(v) => set({ b: v })} color="warn" /><Stepper label="zemin $c$" value={K} min={-3} max={4} onChange={(v) => go({ ...s, c: v }, 600)} color="purple" /></Tools>
    <Live color="blue">{`$y = ${coef(A, '\\sin ')}${b === 1 ? '' : b}x${K ? ` ${signed(K)}` : ''}$: en büyük **${say(K + m)}**, en küçük **${say(K - m)}**, periyot $${piTex(2, b)}$.`}</Live>
  </>;
}

const BARS = [['sin', 'red'], ['cos', 'blue'], ['tan', 'green'], ['cot', 'purple']];
/** Aynı dar açının dört oranı yan yana; 1 çizgisi ve 45° terazisi. */
function Boylar({ s, set, go }) {
  const { t } = s; const D = Math.round(t); const H = 68; const y = 250; const top = 3.25; const short = (v, n) => say(Number(v.toFixed(n)));
  const order = [...BARS.map(([f]) => [f, ratio(f, D)]), ['1', 1]].sort((a, b) => a[1] - b[1]); const name = (f) => (f === '1' ? '1' : `\\${f} ${D}^\\circ`);
  const word = order.map(([f, v], i) => (i ? `${v - order[i - 1][1] < 1e-9 ? ' = ' : ' < '}${name(f)}` : name(f))).join('');
  return <>
    <Stage h={284} label={`${D} derecede sin ${exactSay('sin', D)}, cos ${exactSay('cos', D)}, tan ${exactSay('tan', D)}, cot ${exactSay('cot', D)}`}>
      <Line from={[16, y]} to={[548, y]} color="slate" width={2} />
      {BARS.map(([f, color], i) => { const v = ratio(f, t); const h = Math.min(v, top) * H; const x = 52 + i * 130; const over = v > top; const inside = over || (v > 0.62 && v < 1.06); return <g key={f}>
        <Tile x={x} y={y - h} w={86} h={h} color={color} strong rx={7} /><T x={x + 43} y={y - h + (inside ? 27 : -10)} size={15} bold color={inside ? 'surface' : color}>{over ? `↑ ${short(ratio(f, D), 1)}` : short(ratio(f, D), 2)}</T><T x={x + 43} y={y + 25} size={15} bold color={color}>{f}</T>
      </g>; })}
      <Line from={[16, y - H]} to={[548, y - H]} color="ink" width={2} dashed /><T x={22} y={y - H - 9} size={14} bold anchor="start">1</T>
    </Stage>
    <Range label="dar açı" value={D} min={5} max={85} step={5} onChange={(v) => set({ t: v })} format={(v) => `${v}°`} color="navy" />
    <Tools>{[20, 45, 70].map((v) => <Act key={v} onClick={() => go({ ...s, t: v }, 800)}>{`${v}°`}</Act>)}</Tools>
    <Live color="navy">{`$${word}$. ${D < 45 ? '45°’nin altında $\\sin < \\cos$ ve $\\tan < 1$.' : D > 45 ? '45°’nin üstünde $\\cos < \\sin$ ve $\\tan > 1$.' : 'Terazi tam dengede.'}`}</Live>
  </>;
}

const PAIR = [['tumler', 'toplam 90°'], ['butunler', 'toplam 180°'], ['ters', 'paralel doğrular']];
/** Tümler: aynı üçgene öteki köşeden bakmak. */
function Tumler({ t }) {
  const A = [52, 250]; const B = [A[0] + 240 * ratio('cos', t), 250]; const C = [B[0], 250 - 240 * ratio('sin', t)]; const D = Math.round(t);
  return <>
    <path d={`${path([A, B, C])}Z`} fill={soft('navy', 10)} /><path d={wedge(40, 0, t, A)} fill={soft('warn', 55)} /><path d={wedge(36, 180 + t, 270, C)} fill={soft('green', 50)} /><path d={`M${B[0] - 14},${B[1]}v-14h14`} fill="none" stroke={tone('slate')} strokeWidth="1.8" />
    <Line from={A} to={C} color="navy" width={6} /><Line from={A} to={B} color="blue" width={8} /><Line from={B} to={C} color="red" width={8} />
    <T x={A[0] - 8} y={A[1] - 10} size={14} bold halo anchor="end" color="warn">{`${D}°`}</T><T x={C[0] + 12} y={C[1] + 6} size={14} bold halo anchor="start" color="green">{`${90 - D}°`}</T>
  </>;
}
/** Bütünler: yükseklik aynı, yatay uzaklık ters yönde. */
function Butunler({ t }) {
  const O = [180, 236]; const R = 158; const D = Math.round(t); const P = at(R, t, O); const Q = at(R, 180 - t, O);
  return <>
    <path d={path(range(0, 45).map((i) => at(R, i * 4, O)))} fill="none" stroke={tone('line')} strokeWidth="3" /><Line from={[10, O[1]]} to={[352, O[1]]} color="ink" width={3} /><path d={wedge(58, 0, 180 - t, O)} fill={soft('green', 40)} /><path d={wedge(36, 0, t, O)} fill={soft('warn', 65)} />
    <Line from={O} to={P} color="warn" width={5} /><Line from={O} to={Q} color="green" width={5} />
    {[P, Q].map((X) => <g key={X[0]}><Line from={[X[0], O[1]]} to={X} color="red" width={8} /><Line from={O} to={[X[0], O[1]]} color="blue" width={8} /></g>)}<Dot x={O[0]} y={O[1]} r={6} color="ink" />
    <T x={P[0] + 4} y={P[1] - 14} size={14} bold halo color="warn">{`${D}°`}</T><T x={Q[0] - 4} y={Q[1] - 14} size={14} bold halo color="green">{`${180 - D}°`}</T>
  </>;
}
/** İç ters açı: paralel doğrular açıyı dik üçgenin içine taşır. */
function Ters({ k }) {
  const U = 43; const [top, low] = [84, 84 + 3 * U]; const X0 = 62; const X1 = X0 + k * U; const up = Math.atan2(3, k) / RAD;
  return <>
    {range(0, 6).map((i) => <Line key={i} from={[X0 + i * U, top]} to={[X0 + i * U, low]} color="line" width={1.4} />)}{[1, 2].map((i) => <Line key={i} from={[X0, top + i * U]} to={[X0 + 6 * U, top + i * U]} color="line" width={1.4} />)}
    <path d={`${path([[X0, low], [X1, low], [X1, top]])}Z`} fill={soft('green', 18)} />{[top, low].map((y) => <Line key={y} from={[24, y]} to={[348, y]} color="ink" width={3} />)}
    <path d={wedge(44, 180, 180 + up, [X1, top])} fill={soft('warn', 60)} /><path d={wedge(44, 0, up, [X0, low])} fill={soft('green', 60)} />
    <Line from={[X0, low]} to={[X1, top]} color="navy" width={6} /><Line from={[X1, top]} to={[X1, low]} color="red" width={6} /><Line from={[X0, low]} to={[X1, low]} color="blue" width={6} />
    <T x={(X0 + X1) / 2} y={low + 28} size={15} bold color="blue">{Math.round(k)}</T><T x={X1 + 9} y={(top + low) / 2} dy=".35em" size={15} bold halo anchor="start" color="red">3</T>
  </>;
}
/** Bir açının oranlarını başka yerdeki eşinden okumak. */
function Es({ s, set }) {
  const { tur, t, k } = s; const D = Math.round(t); const K = Math.round(k); const E = tur === 'tumler' ? 90 - D : 180 - D; const v = (f, d) => say(Number(ratio(f, d).toFixed(2))); const [f, g] = tur === 'tumler' ? ['cos', 'sin'] : ['sin', 'cos']; const deg = `≈ ${say(Number((Math.atan2(3, K) / RAD).toFixed(1)))}°`;
  const rows = tur === 'ters' ? [['üstteki açı', deg, 'warn'], ['alttaki eşi', deg, 'green']] : [[`sin ${D}°`, v('sin', D), 'red'], [`${f} ${E}°`, v(f, E), 'red'], [`cos ${D}°`, v('cos', D), 'blue'], [`${g} ${E}°`, v(g, E), 'blue']];
  return <>
    <Stage h={276} label={tur === 'ters' ? `Paralel doğrular arasında eş açılar; dik üçgende karşı 3, komşu ${K}` : `${D} derece ile ${E} derecenin oranları`}>
      {tur === 'tumler' ? <Tumler t={t} /> : tur === 'butunler' ? <Butunler t={t} /> : <Ters k={k} />}
      {rows.map(([name, value, color], i) => <g key={i}><T x={466} y={(tur === 'ters' ? 70 : 20) + i * (tur === 'ters' ? 94 : 66)} size={14} bold color={color}>{name}</T><Tile x={382} y={(tur === 'ters' ? 80 : 28) + i * (tur === 'ters' ? 94 : 66)} w={168} h={36} color={color} strong={i % 2 === 0} rx={10} size={16} label={value} /></g>)}
    </Stage>
    <Pills label="eşlik" value={tur} onChange={(x) => set({ tur: x })} options={PAIR} />
    {tur === 'ters' ? <Range label="sağa gidiş" value={K} min={1} max={6} onChange={(x) => set({ k: x })} color="blue" /> : <Range label="açı" value={D} min={20} max={70} step={5} onChange={(x) => set({ t: x })} format={(x) => `${x}°`} color="warn" />}
    <Live color="navy">{tur === 'tumler' ? `$${D}^\\circ$’nin karşısı, $${E}^\\circ$’nin komşusu: $\\sin ${D}^\\circ = \\cos ${E}^\\circ$ ve $\\tan ${D}^\\circ = \\cot ${E}^\\circ$.` : tur === 'butunler' ? `Yükseklik aynı, yön ters: $\\sin ${E}^\\circ = \\sin ${D}^\\circ$ ve $\\cos ${E}^\\circ = -\\cos ${D}^\\circ$.` : `Alttaki eş, dik üçgenin içinde: $\\tan = \\dfrac{3}{${K}}${K === 6 ? ' = \\dfrac{1}{2}' : 3 % K === 0 ? ` = ${3 / K}` : ''}$. Üstteki açının tanjantı da bu.`}</Live>
  </>;
}

export default { cember: Cember, dalga: Dalga, ayna: Ayna, duvar: Duvar, ucgen: Ucgen, ayar: Ayar, boylar: Boylar, es: Es };
