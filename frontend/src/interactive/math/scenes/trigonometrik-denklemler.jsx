import { Act, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tools, polar, say, scaleOf, soft, tone, trace, wedge } from '../kit.jsx';
import { poly, range, rat, tex } from '../make.js';
import { INPUT, back } from '../topics/ters-trigonometrik-fonksiyonlar.js';
import { rest } from '../topics/trigonometri-acilar.js';
import { BOX, LEVELS, LOSS, SUMS, quad, roots, sumRoots } from '../topics/trigonometrik-denklemler.js';
import { Golge } from './toplam-fark-iki-kat.jsx';

const RAD = Math.PI / 180;
const sin = (d) => Math.sin(d * RAD);
const cos = (d) => Math.cos(d * RAD);
const deg = (v) => `${say(v)}°`;
const both = (X) => (X.length > 1 ? `${X.slice(0, -1).map(deg).join(', ')} ve ${deg(X.at(-1))}` : X.map(deg).join());
const Point = ({ p, color = 'green', r = 9, hollow = false }) => <circle cx={p[0]} cy={p[1]} r={r} fill={hollow ? tone('surface') : tone(color)} stroke={tone(color)} strokeWidth="3" />;
const Name = ({ p, children, color = 'ink', size = 14 }) => <T x={p[0]} y={p[1]} dy=".35em" size={size} bold halo color={color}>{children}</T>;
const Circle = ({ c, r }) => <g><circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={tone('line')} strokeWidth="3" /><Line from={[c[0] - r - 8, c[1]]} to={[c[0] + r + 8, c[1]]} color="slate" width={1.4} /><Line from={[c[0], c[1] - r - 8]} to={[c[0], c[1] + r + 8]} color="slate" width={1.4} /></g>;
const Ticks = ({ map, y, list = [0, 90, 180, 270, 360] }) => list.map((d) => <T key={d} x={map(d)} y={y} size={12} color="slate">{deg(d)}</T>);

const SX = scaleOf(0, 360, 304, 524);
const NAME = [['sin', '$\\sin x$'], ['cos', '$\\cos x$'], ['tan', '$\\tan x$']];
/** f(x) = a: seviye çizgisi çemberi keser; sağda iki turun kökleri iki renkte. */
function Seviye({ s, set }) {
  const { f, i } = s; const [v, vTex, vSay] = LEVELS(f)[i]; const C = [150, 146]; const R = 92; const X = roots(f, v); const none = !X.length; const flat = f === 'tan'; const a = none ? 0 : rest(back(f, v)); const twin = X.find((x) => x !== a); const color = flat ? ['green', 'green'] : ['red', 'blue'];
  const arms = none ? [] : [[a, color[0]], ...(twin === undefined ? [] : [[twin, color[1]]])]; const E = R + 10;
  const level = flat ? [polar(R + 16, a + 180, C), polar(R + 16, a, C)] : f === 'sin' ? [[C[0] - E, C[1] - v * R], [C[0] + E, C[1] - v * R]] : [[C[0] + v * R, C[1] - E], [C[0] + v * R, C[1] + E]];
  return <>
    <Stage h={292} label={`${f} x = ${vSay}: ${none ? 'kök yok' : `bir turdaki kökler ${both(X)}`}`}>
      <Circle c={C} r={R} />{arms.map(([x, c], j) => <path key={c + j} d={wedge(j ? 52 : 34, 0, x, C)} fill={soft(c, j ? 20 : 42)} />).reverse()}
      <Line from={level[0]} to={level[1]} color={none ? 'bad' : 'warn'} width={4} dashed />
      {arms.map(([x, c], j) => <g key={j}><Line from={C} to={polar(R, x, C)} color={c} width={3} /><Point p={polar(R, x, C)} color={c} /><Name p={polar(R + 30, x, C)} color={c}>{deg(x)}</Name></g>)}
      {[0, 1].map((k) => { const y = 84 + 140 * k; return <g key={k}><T x={414} y={y - 60} size={13} bold color="slate">{k ? '2. tur: 360°–720°' : '1. tur: 0°–360°'}</T><Line from={[SX(0), y]} to={[SX(360), y]} color="slate" width={2} />{[0, 360].map((d) => <Line key={d} from={[SX(d), y - 7]} to={[SX(d), y + 7]} color="slate" width={2} />)}
        {arms.map(([x, c], j) => <g key={j}><Point p={[SX(x), y]} color={c} /><T x={SX(x)} y={j ? y + 36 : y - 18} size={14} bold halo color={c}>{deg(x + 360 * k)}</T></g>)}{none && <T x={414} y={y + 34} size={14} bold color="bad">kök yok</T>}</g>; })}
    </Stage>
    <Range label="seviye $a$" value={i} min={0} max={LEVELS(f).length - 1} onChange={(x) => set({ i: x })} format={(x) => `$${LEVELS(f)[x][1]}$`} color="warn" />
    <Pills label="denklem" value={f} onChange={(x) => set({ f: x, i: x === 'tan' ? 5 : flat ? 6 : i })} options={NAME} />
    <Live color={none ? 'bad' : 'green'}>{none ? `$\\${f} x = ${vTex}$: çizgi çembere değmiyor, kök yok.` : flat ? `$\\tan x = ${vTex}$: $x = ${a}^\\circ + 180^\\circ k$. Karşılıklı iki nokta tek yazımla anlatılır.` : twin === undefined ? `$\\${f} x = ${vTex}$: çizgi çembere teğet. Bir turda tek kök: $x = ${a}^\\circ + 360^\\circ k$.` : `$\\${f} x = ${vTex}$: $x = ${a}^\\circ + 360^\\circ k$ **ya da** $x = ${twin}^\\circ + 360^\\circ k$.`}</Live>
  </>;
}

const HX = scaleOf(0, 360, 206, 530);
const HC = [98, 120]; const HR = 68; const HY = (v) => HC[1] - HR * v;
/** x bir tur dönerken iç açı nx, n tur atar; seviye her turda yeniden kesilir. */
function Hizli({ s, set, go }) {
  const { n, i, x } = s; const [v, vTex, vSay] = INPUT[i]; const N = Math.round(x / 5) * 5; const X = roots('sin', v, { n }); const seen = X.filter((r) => r <= x + 0.01); const seenN = X.filter((r) => r <= N + 0.01).length; const P = polar(HR, n * x, HC); const wave = (to) => trace(range(0, Math.max(1, Math.round(to / 3))).map((j, _, all) => (to * j) / (all.length - 1)).map((d) => [HX(d), HY(sin(n * d))])); const turn = (n * N) / 360;
  return <>
    <Stage h={236} label={`x ${N} derece, iç açı ${n * N} derece; sin ${n}x = ${vSay} için şimdiye kadar ${seenN} kök`}>
      <Circle c={HC} r={HR} />{n * x > 0.5 && <path d={wedge(26, 0, Math.min(360, n * x), HC)} fill={soft('purple', 40)} />}
      {range(1, n).map((k) => <g key={k}><Line from={[HX((360 * k) / n), 36]} to={[HX((360 * k) / n), 204]} color="line" width={2} /><T x={HX((360 * (k - 0.5)) / n)} y={24} size={12} bold color={n * x >= 360 * (k - 1) + 0.5 ? 'purple' : 'slate'}>{`${k}. tur`}</T></g>)}
      <Line from={[HX(0), 36]} to={[HX(0), 204]} color="slate" width={1.6} /><Line from={[HX(0), HY(0)]} to={[HX(360), HY(0)]} color="slate" width={1.6} />
      <path d={wave(360)} fill="none" stroke={soft('blue', 30)} strokeWidth="3" />{x > 1 && <path d={wave(x)} fill="none" stroke={tone('blue')} strokeWidth="5" strokeLinecap="round" />}
      <Line from={[14, HY(v)]} to={[544, HY(v)]} color="warn" width={3} dashed /><Line from={P} to={[HX(x), P[1]]} color="purple" width={1.6} dashed />
      <Line from={HC} to={P} color="purple" width={5} /><Point p={P} color="purple" />
      {X.map((r) => <Point key={r} p={[HX(r), HY(v)]} color={r <= x + 0.01 ? 'green' : 'slate'} hollow={r > x + 0.01} r={8} />)}<Point p={[HX(x), P[1]]} color="blue" r={6} />
      <T x={HC[0]} y={226} size={14} bold color="purple">{`${n === 1 ? '' : n}x = ${n * N}°`}</T><Ticks map={HX} y={226} list={range(0, n).map((k) => (360 * k) / n)} />
    </Stage>
    <Range label="$x$" value={N} min={0} max={360} step={5} onChange={(d) => set({ x: d })} format={deg} color="blue" />
    <Range label="seviye $a$" value={i} min={1} max={9} onChange={(k) => set({ i: k })} format={(k) => `$${INPUT[k][1]}$`} color="warn" />
    <Tools><Stepper label="iç açının katı $n$" value={n} min={1} max={4} onChange={(k) => set({ n: k })} color="purple" /><Act main onClick={() => { set({ x: 0 }); go({ ...s, x: 360 }, 2600); }}>x’i bir tur döndür</Act></Tools>
    <Live color="green">{N === 360 ? `$x$ bir tur döndü, iç açı ${n} tur attı: $\\sin ${n === 1 ? '' : n}x = ${vTex}$ için **${X.length} kök**: ${X.map((r) => deg(Number(r.toFixed(2)))).join(', ')}.` : `$x = ${N}^\\circ$ iken iç açı $${n * N}^\\circ$${turn >= 1 ? `: ${Math.floor(turn)} tur bitti` : ''}. Şimdiye kadar **${seen.length ? seenN : 0} kök**.`}</Live>
  </>;
}

const TX = scaleOf(-2.6, 2.6, 16, 272);
const TY = (v) => 156 - 24 * v;
const half = (t) => rat(2 * t, 2);
/** Solda t'nin kökleri, sağda her t'nin çemberdeki çizgisi. */
function Kutu({ s, set }) {
  const { p, q } = s; const [P, Q] = [BOX[p], BOX[q]]; const C = [420, 146]; const R = 84; const L = P === Q ? [[P, 'blue', -1]] : [[P, 'blue', -1], [Q, 'purple', 1]]; const X = [...new Set(L.flatMap(([t]) => roots('sin', t)))].sort((a, b) => a - b); const curve = range(0, 80).map((j) => -2.6 + (5.2 * j) / 80).map((t) => [TX(t), TY((t - P) * (t - Q))]).filter(([, y]) => y > 14 && y < 276);
  const word = ([t]) => { const n = roots('sin', t).length; return `$t = ${tex(half(t))}$: ${n ? `${n} kök` : 'olamaz'}`; };
  return <>
    <Stage h={292} label={`t kökleri ${say(half(P))} ve ${say(half(Q))}; bir turda ${X.length} kök`}>
      <rect x={TX(-1)} y={14} width={TX(1) - TX(-1)} height={262} rx={10} fill={soft('green', 16)} /><Line from={[8, TY(0)]} to={[282, TY(0)]} color="slate" width={1.8} />
      <T x={TX(0)} y={270} size={12} bold color="green">−1 … 1</T><path d={trace(curve)} fill="none" stroke={tone('navy')} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {L.map(([t, c, side]) => { const ok = Math.abs(t) <= 1; return <g key={c}><Point p={[TX(t), TY(0)]} color={ok ? c : 'bad'} hollow={!ok} /><Name p={[TX(t), TY(0) + side * 27]} color={ok ? c : 'bad'}>{say(half(t))}</Name></g>; })}
      <Circle c={C} r={R} />{L.map(([t, c]) => { const ok = Math.abs(t) <= 1; const y = C[1] - (ok ? t : Math.sign(t) * 1.34) * R; return <g key={c}><Line from={[C[0] - R - 8, y]} to={[C[0] + R + 8, y]} color={ok ? c : 'bad'} width={3.4} dashed />{ok ? roots('sin', t).map((x) => <g key={x}><Point p={polar(R, x, C)} color={c} /><Name p={polar(R + 32, x, C)} color={c}>{deg(x)}</Name></g>) : <Name p={[C[0], y + (t > 0 ? 18 : -18)]} color="bad">{`t = ${say(t)}: değmiyor`}</Name>}</g>; })}
    </Stage>
    <Range label="birinci kök $t_1$" value={p} min={0} max={6} onChange={(v) => set({ p: v })} format={(v) => `$${tex(half(BOX[v]))}$`} color="blue" />
    <Range label="ikinci kök $t_2$" value={q} min={0} max={6} onChange={(v) => set({ q: v })} format={(v) => `$${tex(half(BOX[v]))}$`} color="purple" />
    <Live color={X.length ? 'green' : 'bad'}>{`$${poly(quad(P, Q), 't')} = 0$, $t = \\sin x$. ${L.map(word).join('; ')}. ${X.length ? `Bir turda **${X.length} kök**.` : 'Bir turda **hiç kök yok**.'}`}</Live>
  </>;
}

const KX = scaleOf(0, 360, 34, 526);
const KY = (v) => 114 - 72 * v;
const curveOf = (map, y, f) => trace(range(0, 120).map((j) => 3 * j).map((d) => [map(d), y(f(sin(d), cos(d)))]));
/** İki yanın eğrileri; ortak çarpana bölünce bazı kesişimler silinir. */
function Kayip({ s, set }) {
  const { e, bol } = s; const E = LOSS[e]; const X = [...E.keep, ...E.lost].sort((a, b) => a - b);
  return <>
    <Stage h={252} label={`${X.length} kesişim: ${both(X)}${bol ? `; bölünce kaybolan ${both(E.lost)}` : ''}`}>
      {[0, 90, 180, 270, 360].map((d) => <Line key={d} from={[KX(d), 36]} to={[KX(d), 192]} color="line" width={1.6} />)}<Line from={[KX(0), KY(0)]} to={[KX(360), KY(0)]} color="slate" width={1.8} />
      <path d={curveOf(KX, KY, E.g)} fill="none" stroke={tone('purple')} strokeWidth="4" /><path d={curveOf(KX, KY, E.f)} fill="none" stroke={tone('blue')} strokeWidth="4" />
      {X.map((x) => { const y = KY(E.f(sin(x), cos(x))); const gone = bol && E.lost.includes(x); const low = y > 150; return <g key={x}><Point p={[KX(x), y]} color={gone ? 'bad' : 'green'} hollow={gone} r={10} /><Name p={[KX(x), y + (low ? 26 : -26)]} color={gone ? 'bad' : 'green'} size={15}>{deg(x)}</Name></g>; })}
      <Ticks map={KX} y={244} />
    </Stage>
    <Pills label="denklem" value={e} onChange={(v) => set({ e: v })} options={LOSS.map((o, k) => [k, `$${o.l} = ${o.r}$`])} />
    <Tools><Switch label={`iki yanı $${E.by}$’e böl`} checked={bol} onChange={(v) => set({ bol: v })} /></Tools>
    <Live color={bol ? 'bad' : 'green'}>{bol ? `Geriye $${E.left}$ kaldı: yalnız ${both(E.keep)}. $${E.by} = 0$ yapan ${both(E.lost)} silindi.` : `Mavi $${E.l}$, mor $${E.r}$: ${X.length} kesişim. Çarpanlarla: $${E.fact}$.`}</Live>
  </>;
}

const MX = scaleOf(0, 360, 34, 526);
const MY = (v) => 124 - 56 * v;
/** sin x + cos x eğrisi; kare alınca c'nin yanına −c seviyesi de gelir. */
function Misafir({ s, set }) {
  const { c, kare } = s; const [v, vTex, vSay] = SUMS[c]; const keep = sumRoots(v); const fake = kare && c !== 2 ? sumRoots(-v) : []; const tag = (u) => MX(u < 0 ? 45 : 225);
  const Level = ({ u, name, color, dashed }) => <><Line from={[14, MY(u)]} to={[546, MY(u)]} color={color} width={3.4} dashed={dashed} /><T x={tag(u)} y={MY(u) - 9} size={14} bold halo color={color}>{name}</T></>;
  const dots = (X, u, color, hollow) => X.map((x) => <g key={x}><Point p={[MX(x), MY(u)]} color={color} hollow={hollow} r={10} /><Name p={[MX(x), MY(u) + (u < 0 ? 27 : -27)]} color={color} size={15}>{deg(x)}</Name></g>);
  return <>
    <Stage h={266} label={`sin x + cos x = ${vSay}: kökler ${both(keep)}${fake.length ? `; kare alınca gelen sahte kökler ${both(fake)}` : ''}`}>
      {[0, 90, 180, 270, 360].map((d) => <Line key={d} from={[MX(d), 40]} to={[MX(d), 208]} color="line" width={1.6} />)}<Line from={[MX(0), MY(0)]} to={[MX(360), MY(0)]} color="slate" width={1.8} />
      <path d={curveOf(MX, MY, (a, b) => a + b)} fill="none" stroke={tone('navy')} strokeWidth="4" />
      {kare && c !== 2 && <Level u={-v} name={SUMS[4 - c][2]} color="bad" dashed />}<Level u={v} name={`c = ${vSay}`} color="green" />
      {dots(fake, -v, 'bad', true)}{dots(keep, v, 'green', false)}<Ticks map={MX} y={258} />
    </Stage>
    <Range label="seviye $c$" value={c} min={0} max={4} onChange={(k) => set({ c: k })} format={(k) => `$${SUMS[k][1]}$`} color="green" />
    <Tools><Switch label="iki yanın karesini al" checked={kare} onChange={(k) => set({ kare: k })} /></Tools>
    <Live color={fake.length ? 'bad' : 'green'}>{!kare ? `$\\sin x + \\cos x = ${vTex}$: ${keep.length > 1 ? 'kökler' : 'tek kök'} ${both(keep)}.` : fake.length ? `Karesi: $1 + \\sin 2x = ${Math.round(v * v)}$. Listede ${both([...keep, ...fake].sort((a, b) => a - b))} var; ${both(fake)} **sahte**, orada toplam $${SUMS[4 - c][1]}$.` : 'Karesi: $1 + \\sin 2x = 0$. $-c$ de 0, iki seviye üst üste: sahte kök yok.'}</Live>
  </>;
}

export default { seviye: Seviye, hizli: Hizli, kutu: Kutu, kayip: Kayip, misafir: Misafir, golge: Golge };
