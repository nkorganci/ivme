import { Act, Line, Live, Pills, Range, Stage, Stepper, T, Tools, soft, tone } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { range } from '../make.js';

const EPS = 1e-6;
/** Üç bölümlü yürüyüşte t anındaki uzaklık. */
const away = ({ a, b, c }, t) => a * Math.min(t, 10) + b * Math.max(0, Math.min(t, 20) - 10) + c * Math.max(0, t - 20);
const word = (v) => (v === 0 ? 'durdu' : v > 0 ? `dakikada ${v} m uzaklaştı` : `dakikada ${-v} m eve döndü`);

/** Üstte yol ve yürüyen, altta aynı anın grafiği. */
function Yuruyus({ s, set, go }) {
  const { a, b, c, t } = s; const pts = [[0, 0], [10, 10 * a], [20, 10 * (a + b)], [30, 10 * (a + b + c)]]; const now = away(s, t); const x0 = 66; const u = 460 / 1200; const colors = [a, b, c].map((v) => (v === 0 ? 'warn' : v > 0 ? 'blue' : 'red'));
  const items = [0, 1, 2].filter((i) => t > i * 10 + EPS).map((i) => ({ type: 'segment', from: pts[i], to: t >= (i + 1) * 10 ? pts[i + 1] : [t, now], color: colors[i], width: 4 }));
  // Hızlar evden geriye düşmeyecek biçimde sınırlanır.
  const fix = (p) => { const n = { a, b, c, ...p }; n.b = Math.max(n.b, -n.a); n.c = Math.max(n.c, -(n.a + n.b)); set({ ...n, t: 30 }); };
  return <>
    <Stage h={92} label={`${Math.round(t)}. dakikada evden ${Math.round(now)} metre uzakta`}>
      <Line from={[x0 - 24, 66]} to={[x0 + 476, 66]} color="slate" width={4} />
      <path d={`M${x0 - 46},66V38l20,-18 20,18V66z`} fill={soft('navy', 30)} stroke={tone('navy')} strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx={x0 + now * u} cy={34} r="8" fill={tone('green')} /><path d={`M${x0 + now * u},42v14m0,-10l-8,6m8,-6l8,6m-8,4l-7,10m7,-10l7,10`} stroke={tone('green')} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <T x={x0 + now * u + (now > 800 ? -20 : 20)} y={30} dy=".35em" size={16} bold anchor={now > 800 ? 'end' : 'start'} color="green">{Math.round(now)} m</T>
    </Stage>
    <Plot x={[0, 35]} y={[0, 1200]} height={250} items={[...items, { type: 'point', x: t, y: now, r: 7, color: 'green' }]} xTickStep={5} yTickStep={200} xLabel="dakika" yLabel="metre" ariaLabel="Evden uzaklık zaman grafiği" />
    <Tools><Stepper label="0–10. dk hızı" color={colors[0]} value={a} min={0} max={40} step={20} onChange={(v) => fix({ a: v })} /><Stepper label="10–20. dk hızı" color={colors[1]} value={b} min={-Math.min(40, a)} max={40} step={20} onChange={(v) => fix({ b: v })} /><Stepper label="20–30. dk hızı" color={colors[2]} value={c} min={-Math.min(40, a + b)} max={40} step={20} onChange={(v) => fix({ c: v })} /></Tools>
    <Tools><Range label="Dakika" color="green" value={Math.round(t)} min={0} max={30} onChange={(v) => set({ t: v })} /><Act main onClick={() => { set({ t: 0 }); go({ ...s, t: 30 }, 3200); }}>Baştan yürüt</Act></Tools>
    <Live color="green">{`Birinci bölümde ${word(a)}, ikincide ${word(b)}, üçüncüde ${word(c)}. ${a + b + c === 0 && a > 0 ? 'Sonunda evde.' : `Sonunda ${10 * (a + b + c)} metre uzakta.`}`}</Live>
  </>;
}

const fee = (t) => 40 + 15 * Math.max(0, Math.ceil(t - 2 - 1e-9));
/** Merdiven grafiği: her basamak başlayan bir saat. */
function Otopark({ s, set }) {
  const { t } = s; const p = fee(t); const steps = [[0, 2], ...range(2, 7).map((h) => [h, h + 1])]; const last = p === 40 ? 2 : 2 + (p - 40) / 15;
  const items = [...steps.flatMap(([m, n]) => { const y = fee(n); const on = t > m && t <= n; return [{ type: 'segment', from: [m, y], to: [n, y], color: on ? 'red' : 'blue', width: on ? 6 : 3.4 }, { type: 'point', x: n, y, r: 4.5, color: on ? 'red' : 'blue' }, ...(m ? [{ type: 'point', x: m, y, r: 4.5, color: on ? 'red' : 'blue', hollow: true }] : [])]; }),
    { type: 'segment', from: [t, 0], to: [t, p], color: 'green', width: 2.4, dashed: true }, { type: 'point', x: t, y: p, r: 8, color: 'green', label: `${p} lira`, dx: t < 1.2 ? 0 : -6, dy: -14, anchor: t < 1.2 ? 'start' : 'end' }];
  const minutes = Math.round((t % 1) * 60);
  return <>
    <Plot x={[0, 8]} y={[0, 150]} height={300} items={items} xTickStep={1} yTickStep={15} xLabel="saat" yLabel="lira" ariaLabel="Otopark ücret grafiği" />
    <Range label="Kalınan süre (saat)" color="green" value={t} min={0.5} max={8} step={0.25} onChange={(v) => set({ t: v })} />
    <Live color="green">{t <= 2 ? `${Math.floor(t)} saat${minutes ? ` ${minutes} dakika` : ''}: ilk 2 saatin içinde, $40$ lira.` : `${Math.floor(t)} saat${minutes ? ` ${minutes} dakika` : ''}: 2 saatten sonra ${Math.ceil(t - 2 - 1e-9)} saat başladı. $40 + ${Math.ceil(t - 2 - 1e-9)} \\cdot 15 = ${p}$ lira. Bu ücretle en çok ${last} saat kalınır.`}</Live>
  </>;
}

const BALLS = [['r', 5, 'red', 'Kırmızı'], ['b', 4, 'blue', 'Mavi'], ['g', 3, 'green', 'Yeşil']];
/** Çekilen bilyeler dolu; amaç üçlüyü geciktirmek. */
function Torba({ s, set }) {
  const total = s.r + s.b + s.g; const triple = Math.max(s.r, s.b, s.g) >= 3;
  return <>
    <Stage h={236} label={`${total} bilye çekildi`}>
      <T x={280} y={32} size={18} bold color={triple ? 'red' : 'navy'}>{total} bilye çekildi: {triple ? 'üçlü oluştu' : 'üçlü yok'}</T>
      {BALLS.map(([key, n, color, name], i) => <g key={key}><T x={24} y={84 + i * 62} dy=".35em" size={16} bold anchor="start" color={color}>{name}</T>
        {range(0, n - 1).map((j) => { const on = j < s[key]; return <g key={j} className="mx-tap" onClick={() => set({ [key]: on ? j : j + 1 })}><circle cx={186 + j * 66} cy={84 + i * 62} r="29" fill="transparent" /><circle cx={186 + j * 66} cy={84 + i * 62} r="23" fill={on ? tone(color) : soft(color, 14)} stroke={tone(color)} strokeWidth="2.6" strokeDasharray={on ? undefined : '4 4'} /></g>; })}</g>)}
    </Stage>
    <Tools>{BALLS.map(([key, n, color, name]) => <Stepper key={key} label={name} color={color} value={s[key]} min={0} max={n} onChange={(v) => set({ [key]: v })} />)}</Tools>
    <Live color={triple ? 'red' : 'navy'}>{`${s.r} kırmızı, ${s.b} mavi, ${s.g} yeşil. ${triple ? (total <= 6 ? 'Üçlü oluştu ama kaçmak mümkündü: her renkten 2 al.' : `${total} bilyede üçlüden kaçılamaz.`) : total === 6 ? 'Her renkten 2 tane: üçlü olmadan çekilebilecek en çok bilye.' : 'Üçlü olmadan daha çekebilirsin.'}`}</Live>
  </>;
}

/** Baştaki kibrit kırmızı; her şekil kendi eklediği kibritlerle. */
function Kibrit({ s, set }) {
  const { tip, n } = s; const kare = tip === 'kare'; const add = kare ? 3 : 2; const total = add * n + 1; const w = kare ? Math.min(58, 500 / n) : Math.min(76, 1000 / (n + 1)); const h = kare ? w : w * 0.866; const cy = 122; const top = cy - h / 2; const bot = cy + h / 2; const x0 = 280 - (kare ? n * w : ((n + 1) * w) / 2) / 2;
  const stick = (key, x1, y1, x2, y2, color) => { const [dx, dy] = [(x2 - x1) * 0.07, (y2 - y1) * 0.07]; return <g key={key}><line x1={x1 + dx} y1={y1 + dy} x2={x2 - dx} y2={y2 - dy} stroke={tone(color)} strokeWidth="5" strokeLinecap="round" /></g>; };
  const P = (i) => [x0 + (i * w) / 2, i % 2 ? top : bot];
  return <>
    <Stage h={208} label={`${n} ${kare ? 'kare' : 'üçgen'} için ${total} kibrit`}>
      <T x={280} y={34} size={19} bold><tspan fill={tone('red')}>1</tspan> + <tspan fill={tone('blue')}>{n} · {add}</tspan> = {total} kibrit</T>
      {kare ? <>{stick('0', x0, top, x0, bot, 'red')}{range(0, n - 1).map((i) => { const x = x0 + i * w; const c = i % 2 ? 'cyan' : 'blue'; return <g key={i}>{stick('u', x, top, x + w, top, c)}{stick('r', x + w, top, x + w, bot, c)}{stick('d', x, bot, x + w, bot, c)}</g>; })}</>
        : <>{stick('0', ...P(0), ...P(1), 'red')}{range(0, n - 1).map((i) => { const c = i % 2 ? 'cyan' : 'blue'; return <g key={i}>{stick('a', ...P(i + 1), ...P(i + 2), c)}{stick('b', ...P(i), ...P(i + 2), c)}</g>; })}</>}
      <T x={280} y={188} size={16} color="slate">{n} {kare ? 'kare' : 'üçgen'}</T>
    </Stage>
    <Pills value={tip} onChange={(v) => set({ tip: v })} options={[['kare', 'Kareler'], ['ucgen', 'Üçgenler']]} />
    <Range label="Adım $n$" color="blue" value={n} min={1} max={12} onChange={(v) => set({ n: v })} />
    <Live color="blue">{`Baştaki 1 kibrit, her ${kare ? 'kare' : 'üçgen'} ${add} ekler. $n = ${n}$ için $${add} \\cdot ${n} + 1 = ${total}$. Harfle $${add}n + 1$.`}</Live>
  </>;
}

export default { yuruyus: Yuruyus, otopark: Otopark, torba: Torba, kibrit: Kibrit };
