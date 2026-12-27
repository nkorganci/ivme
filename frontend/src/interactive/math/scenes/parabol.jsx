import Plot from '../../kit/Plot.jsx';
import { clamp } from '../../kit/num.js';
import { Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone, trace } from '../kit.jsx';
import { equals, range, signed, tex } from '../make.js';
import { FAMILY, area, forms } from '../topics/parabol.js';

const one = (v) => Number(v.toFixed(1)) || 0;
const num = (v) => tex(one(v));

/** Yatay çizgi iner çıkar; değdiği iki noktanın ortası hep aynı doğru. */
function Eksen({ s, set, go }) {
  const { p, q, h } = s; const r = (p + q) / 2; const k = -(((q - p) / 2) ** 2); const f = (x) => (x - p) * (x - q); const gap = h - k; const d = gap >= -1e-9 ? Math.sqrt(Math.max(0, gap)) : null; const two = d !== null && d > 0.05; const exact = two && Number.isInteger(Number((2 * d).toFixed(6)));
  return <>
    <Plot x={[-6, 10]} y={[-10, 14]} height={350} xTickStep={2} yTickStep={4} xLabel="x" yLabel="y" ariaLabel={`Parabol ve ${say(one(h))} yüksekliğindeki yatay çizgi; simetri ekseni x = ${say(one(r))}`} items={[
      { type: 'vline', x: r, color: tone('purple'), width: 3 }, { type: 'fn', f, color: 'blue', width: 3.6 }, { type: 'hline', y: h, color: 'warn', width: 3, dashed: false },
      ...(two ? [-1, 1].flatMap((u) => [{ type: 'arrow', from: [r, h], to: [r + u * d, h], color: 'green', width: 5 }]) : []),
      ...(two ? [-1, 1].map((u) => ({ type: 'text', x: r + (u * d) / 2, y: h, text: say(one(d)), color: 'green', dy: -9, anchor: 'middle' })) : []),
      ...(two ? [-1, 1].map((u) => ({ type: 'point', x: r + u * d, y: h, color: 'warn', r: 7 })) : []), { type: 'point', x: r, y: k, color: tone('purple'), r: 7 },
    ]} />
    <Range label="çizginin yüksekliği" value={h} min={-9} max={12} onChange={(v) => set({ h: v })} format={(v) => say(one(v))} color="warn" />
    <Tools><Stepper label="kök $x_1$" value={Math.round(p)} min={Math.max(-4, Math.round(q) - 6)} max={Math.round(q) - 2} onChange={(v) => go({ ...s, p: v }, 450)} color="blue" /><Stepper label="kök $x_2$" value={Math.round(q)} min={Math.round(p) + 2} max={Math.min(8, Math.round(p) + 6)} onChange={(v) => go({ ...s, q: v }, 450)} color="blue" /></Tools>
    <Live color="purple">{two ? `Değdiği yerler $x ${exact ? '=' : '\\approx'} ${num(r - d)}$ ve $${num(r + d)}$. İkisi de $x = ${num(r)}$ doğrusuna ${exact ? '' : 'yaklaşık '}${say(one(d))} birim uzakta.` : d === null ? 'Çizgi parabolün altında; hiç değmiyor.' : `İki nokta birleşti: tepe $(${num(r)};\\ ${num(k)})$.`}</Live>
  </>;
}

/** Üç katsayının resimdeki karşılığı: kolların yönü, eksen üstündeki nokta, oradaki yeşil eğim. */
function Katsayi({ s, go }) {
  const { a, b, c } = s; const f = (x) => a * x * x + b * x + c; const r = Math.abs(a) > 0.08 ? -b / (2 * a) : null; const top = r === null ? null : f(r); const [B, C] = [one(b), one(c)];
  const box = [[`a = ${say(one(a))}`, a > 0 ? 'kollar yukarı' : 'kollar aşağı', 'blue'], [`b = ${say(B)}`, B > 0 ? 'tırmanıyor' : B < 0 ? 'iniyor' : 'yatay', 'green'], [`c = ${say(C)}`, C > 0 ? 'üstte kesiyor' : C < 0 ? 'altta kesiyor' : 'orijinde', 'red']];
  return <>
    <Plot x={[-5, 5]} y={[-7, 7]} height={320} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`a ${say(one(a))}, b ${say(B)}, c ${say(C)} olan parabol`} items={[
      { type: 'fn', f, color: 'blue', width: 3.6 }, { type: 'segment', from: [-1.2, c - 1.2 * b], to: [1.2, c + 1.2 * b], color: 'green', width: 5 },
      { type: 'point', x: 0, y: c, color: 'red', r: 7.5 }, ...(top !== null && Math.abs(top) < 7 && Math.abs(r) < 5 && Math.hypot(r, top - c) > 0.3 ? [{ type: 'point', x: r, y: top, color: tone('purple'), r: 6 }] : []),
    ]} />
    <Stage h={84} label="Üç katsayının işareti">{box.map(([t, u, col], i) => <g key={col}><rect x={4 + i * 186} y="6" width="180" height="72" rx="12" fill={soft(col, 14)} stroke={tone(col)} strokeWidth="2" /><T x={94 + i * 186} y={32} size={16} bold color={col}>{t}</T><T x={94 + i * 186} y={64} size={12.5} color={col}>{u}</T></g>)}</Stage>
    <Pills label="a" value={a} onChange={(v) => go({ ...s, a: v }, 600)} options={[-2, -1, 1, 2]} />
    <Tools><Stepper label="$b$" value={Math.round(b)} min={-4} max={4} onChange={(v) => go({ ...s, b: v }, 450)} color="green" /><Stepper label="$c$" value={Math.round(c)} min={-4} max={4} onChange={(v) => go({ ...s, c: v }, 450)} color="red" /></Tools>
    <Live color="purple">{r === null ? 'Kollar yön değiştiriyor.' : B === 0 ? 'Tepe $y$ ekseninin **üstünde**: $b = 0$.' : `$r = -\\dfrac{b}{2a} ${equals(r)}$: tepe $y$ ekseninin **${r > 0 ? 'sağında' : 'solunda'}**. $a$ ile $b$ ${a * b > 0 ? 'aynı' : 'zıt'} işaretli.`}</Live>
  </>;
}

const TAB = { genel: ['red', (F) => `Sabit terim **${say(F.c)}**: parabol $y$ eksenini orada keser.`], carpan: ['green', (F, p, q) => `Kökler hazır: **${say(p)}** ve **${say(q)}**.`], tepe: ['purple', (F, p, q, a) => `Tepe hazır: $(${tex(F.r)};\\ ${tex(F.k)})$. En ${a > 0 ? 'küçük' : 'büyük'} değer **${say(F.k)}**.`] };
/** Üç düğme aynı parabolün üç yazımı; seçilen yazım kendi noktasını parlatır. */
function Bicim({ s, set, go }) {
  const { p, q, a, tab } = s; const [P, Q] = [Math.round(p), Math.round(q)]; const F = forms({ p: P, q: Q, a }); const r = (p + q) / 2; const k = a * (r - p) * (r - q); const f = (x) => a * (x - p) * (x - q); const inn = (y) => Math.abs(y) <= 10; const on = (t) => tab === t;
  return <>
    <Plot x={[-4.5, 7.5]} y={[-10, 10]} height={330} xTickStep={1} yTickStep={5} xLabel="x" yLabel="y" ariaLabel={`Kökleri ${say(P)} ve ${say(Q)}, tepesi (${say(F.r)}; ${say(F.k)}) olan parabol`} items={[
      ...(on('tepe') ? [{ type: 'segment', from: [r, 0], to: [r, k], color: tone('purple'), dashed: true, width: 2.4 }, { type: 'segment', from: [0, k], to: [r, k], color: tone('purple'), dashed: true, width: 2.4 }] : []), { type: 'fn', f, color: 'blue', width: 3.6 },
      ...[p, q].map((x) => ({ type: 'point', x, y: 0, color: on('carpan') ? 'green' : 'line', r: on('carpan') ? 9 : 5 })), ...(inn(k) ? [{ type: 'point', x: r, y: k, color: on('tepe') ? tone('purple') : 'line', r: on('tepe') ? 9 : 5 }] : []), ...(inn(f(0)) ? [{ type: 'point', x: 0, y: f(0), color: on('genel') ? 'red' : 'line', r: on('genel') ? 9 : 5 }] : []),
    ]} />
    <Pills label="Yazım" value={tab} onChange={(v) => set({ tab: v })} options={[['genel', `$${F.genel}$`], ['carpan', `$${F.carpan}$`], ['tepe', `$${F.tepe}$`]]} />
    <Tools><Stepper label="kök $x_1$" value={P} min={-3} max={Q - 1} onChange={(v) => go({ ...s, p: v }, 450)} color="blue" /><Stepper label="kök $x_2$" value={Q} min={P + 1} max={6} onChange={(v) => go({ ...s, q: v }, 450)} color="blue" /></Tools>
    <Pills label="Baş katsayı" value={a} onChange={(v) => set({ a: v })} options={[1, -1]} />
    <Live color={TAB[tab][0]}>{TAB[tab][1](F, P, Q, a)}</Live>
  </>;
}

/** Aynı bilgiyi paylaşan eğriler; hedef noktadan yalnız biri geçer. */
function Yaz({ s, set, go }) {
  const { mod, a } = s; const it = FAMILY[mod]; const f = it.of(a); const [x, y] = it.aim; const now = f(x); const hit = Math.abs(now - y) < 1e-6; const A = one(a);
  return <>
    <Plot x={[-4, 7]} y={[-9, 9]} height={340} xTickStep={1} yTickStep={3} xLabel="x" yLabel="y" ariaLabel={`Baş katsayısı ${say(A)} olan aile üyesi; hedef (${x}; ${y}) ${hit ? 'eğrinin üstünde' : 'eğrinin dışında'}`} items={[
      ...[-3, -2, -1, -0.5, 0.5, 1, 2, 3].map((v) => ({ type: 'fn', f: it.of(v), color: 'line', width: 1.8 })), { type: 'fn', f, color: 'blue', width: 4 },
      ...it.marks.map(([u, v]) => ({ type: 'point', x: u, y: v, color: mod === 'kok' ? 'green' : tone('purple'), r: 8 })), { type: 'point', x, y, color: hit ? 'ok' : 'warn', hollow: !hit, r: 9 },
    ]} />
    <Pills label="Verilen" value={mod} onChange={(v) => set({ mod: v })} options={[['kok', 'iki kök: $-1$ ve $3$'], ['tepe', 'tepe: $(2, -3)$']]} />
    <Tools><Stepper label="$a$" value={A} min={-3} max={3} step={0.5} onChange={(v) => go({ ...s, a: v === 0 ? Math.sign(v - A) * 0.5 : v }, 450)} color="blue" /></Tools>
    <Live color={hit ? 'ok' : 'warn'}>{`$y = ${it.eq(A || 0.5)}$. $x = 0$ için $${num(now)}$; ${hit ? 'hedef nokta **eğrinin üstünde**.' : `$${y}$ olmalı.`}`}</Live>
  </>;
}

const K = 13;
/** Bahçe üstten; altında alanın grafiği. Aynı alanı veren ikinci bahçe soluk çizilir. */
function Bahce({ s, set }) {
  const { x } = s; const w = 20 - 2 * x; const A = area(x); const twin = 10 - x; const cx = 225; const best = Math.abs(x - 5) < 1e-9;
  return <>
    <Stage h={176} label={`Duvara dik kenar ${say(one(x))} metre, karşı kenar ${say(one(w))} metre, alan ${say(one(A))} metrekare`}>
      <rect x="20" y="4" width="410" height="18" fill={soft('slate', 45)} /><T x={404} y={13} dy=".35em" size={11.5} bold>duvar</T>
      <rect x={cx - (w * K) / 2} y="22" width={w * K} height={x * K} fill={soft(best ? 'ok' : 'green', 26)} />
      <path d={`M${cx - (w * K) / 2},22v${x * K}h${w * K}v${-x * K}`} fill="none" stroke={tone('warn')} strokeWidth="5" strokeLinejoin="round" />
      <T x={cx - (w * K) / 2 - 10} y={22 + (x * K) / 2} dy=".35em" size={14} bold anchor="end" color="red">{say(one(x))}</T><T x={cx} y={22 + x * K + 26} size={14} bold color="blue">{say(one(w))}</T>
      <Tile x={446} y={44} w={108} h={62} color={best ? 'ok' : 'green'} strong rx={12} size={17} label={`${say(one(A))} m²`} />
    </Stage>
    <Plot x={[0, 10.6]} y={[0, 58]} height={230} xTickStep={1} yTickStep={10} xLabel="x" yLabel="alan" ariaLabel={`Alan grafiği; x = ${say(one(x))} için ${say(one(A))}`} items={[
      { type: 'fn', f: area, domain: [0, 10], color: 'green', width: 3.6 }, ...(best ? [] : [{ type: 'segment', from: [x, A], to: [twin, A], color: 'warn', dashed: true, width: 2.4 }, { type: 'point', x: twin, y: A, color: 'warn', hollow: true, r: 6 }]),
      { type: 'segment', from: [x, 0], to: [x, A], color: 'red', width: 2.6 }, { type: 'point', x, y: A, color: best ? 'ok' : 'red', r: 8 },
    ]} />
    <Range label="duvara dik kenar $x$" value={x} min={0.5} max={9.5} step={0.5} onChange={(v) => set({ x: v })} format={(v) => `${say(one(v))} m`} color="red" />
    <Live color={best ? 'ok' : 'green'}>{`Karşı kenar $20 - 2 \\cdot ${num(x)} = ${num(w)}$. Alan $${num(x)} \\cdot ${num(w)} = ${num(A)}$ m². ${best ? '**En büyük alan.**' : `Aynı alanı $x = ${num(twin)}$ de verir.`}`}</Live>
  </>;
}

const two = (v) => Number(v.toFixed(2)) || 0;
const mat = (v) => tex(two(v));

const WIN = (x) => (x - 1) ** 2 - 4;
/** Aralık bir penceredir: en yüksek ve en alçak nokta yalnız içeride aranır. */
function Pencere({ s, set }) {
  const { l, r } = s; const inn = l <= 1 && r >= 1; const edge = l === 1 || r === 1; const [dl, dr] = [Math.abs(l - 1), Math.abs(r - 1)]; const tie = Math.abs(dl - dr) < 1e-9;
  const hi = dl > dr ? l : r; const lo = inn ? 1 : dl < dr ? l : r; const [m, M] = [WIN(lo), WIN(hi)]; const left = (v) => set({ l: clamp(v, -3, r - 1) }); const right = (v) => set({ r: clamp(v, l + 1, 5) });
  return <>
    <Plot x={[-4, 6]} y={[-6, 14]} height={330} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`[${say(one(l))}; ${say(one(r))}] aralığında en küçük değer ${say(one(m))}, en büyük değer ${say(one(M))}`} items={[
      { type: 'rect', x: l, y: -6, w: r - l, h: 20, color: tone('cyan'), opacity: 0.14 }, { type: 'fn', f: WIN, color: 'line', width: 2.4 }, { type: 'fn', f: WIN, domain: [l, r], color: 'blue', width: 4.8 },
      { type: 'hline', y: M, color: 'red', width: 1.8 }, { type: 'hline', y: m, color: 'green', width: 1.8 },
      ...(tie ? [l, r] : [hi]).map((x) => ({ type: 'point', x, y: M, color: 'red', r: 8 })), { type: 'point', x: lo, y: m, color: 'green', r: 8 },
      { type: 'point', x: l, y: 0, color: 'navy', r: 9, snap: 1, onDrag: left, aria: 'Pencerenin sol kenarı' }, { type: 'point', x: r, y: 0, color: 'navy', r: 9, snap: 1, onDrag: right, aria: 'Pencerenin sağ kenarı' },
    ]} />
    <Tools><Stepper label="sol uç" value={Math.round(l)} min={-3} max={Math.round(r) - 1} onChange={left} color="navy" /><Stepper label="sağ uç" value={Math.round(r)} min={Math.round(l) + 1} max={5} onChange={right} color="navy" /></Tools>
    <Live color={inn ? 'green' : 'red'}>{`${edge ? 'Tepe $x = 1$ tam **kenarda**' : inn ? 'Tepe $x = 1$ pencerenin **içinde**' : 'Tepe $x = 1$ pencerenin **dışında**'}: en küçük $f(${num(lo)}) = ${num(m)}$. ${tie ? 'İki uç tepeye eşit uzak' : 'Uzak uçta en büyük'}: $f(${num(hi)}) = ${num(M)}$.`}</Live>
  </>;
}

/** Kemerde tepeden, halatta en alçak noktadan ölç: fark, uzaklığın karesiyle büyür (x²/4). */
function Kopru({ s, set }) {
  const { tur, x } = s; const arch = tur === 'kemer'; const d = (x * x) / 4; const h = (v) => (arch ? 16 - (v * v) / 4 : 1 + (v * v) / 4); const X = (v) => 280 + v * 29; const Y = (v) => 214 - v * 11.4; const zero = arch ? 16 : 1; const hot = arch ? 'red' : 'purple';
  return <>
    <Stage h={296} label={`${arch ? 'Kemerde ortadan' : 'Halatta en alçak noktadan'} ${say(one(x))} metre uzakta fark ${say(two(d))} metre`}>
      {range(-4, 4).map((i) => <Line key={i} from={[X(2 * i), Y(0)]} to={[X(2 * i), Y(h(2 * i))]} color="line" width={2.4} />)}
      <Line from={[22, Y(0)]} to={[538, Y(0)]} color="slate" width={5} /><Line from={[X(-8), Y(zero)]} to={[X(8), Y(zero)]} color="warn" width={2} dashed />
      <path d={trace(range(-32, 32).map((i) => [X(i / 4), Y(h(i / 4))]))} fill="none" stroke={tone('navy')} strokeWidth="6" strokeLinecap="round" />
      {(x > 0.05 ? [-x, x] : []).map((v) => <g key={Math.sign(v)}><Line from={[X(v), Y(zero)]} to={[X(v), Y(h(v))]} color={hot} width={6} /><Line from={[X(v), Y(0)]} to={[X(v), Y(arch ? h(v) : 1)]} color="green" width={6} /></g>)}
      <circle cx={X(0)} cy={Y(zero)} r="8" fill={tone('warn')} />
      {x > 0.5 && <><T x={X(x) + (x > 7 ? -10 : 10)} y={(Y(zero) + Y(h(x))) / 2} dy=".35em" size={16} bold color={hot} anchor={x > 7 ? 'end' : 'start'} halo>{say(two(d))}</T><T x={X(-x / 2)} y={Y(zero) + (arch ? -9 : 24)} size={15} bold color="warn" halo>{say(one(x))}</T></>}
      {[2, 4, 6, 8].map((v, i) => <Tile key={v} x={8 + i * 137} y={240} w={132} h={48} color={hot} strong={Math.abs(x - v) < 0.05} label={`${v} m → ${(v * v) / 4} m`} size={15} rx={11} />)}
    </Stage>
    <Pills label="Şekil" value={tur} onChange={(v) => set({ tur: v })} options={[['kemer', 'kemer, tünel'], ['halat', 'asma halat, havuz']]} />
    <Range label={arch ? 'ortadan uzaklık' : 'en alçak noktadan uzaklık'} value={x} min={0} max={8} onChange={(v) => set({ x: v })} format={(v) => `${say(one(v))} m`} color="warn" />
    <Live color={hot}>{arch ? `Tepeden ${say(one(x))} m yana gidince iniş $\\dfrac{${num(x)}^2}{4} = ${mat(d)}$ m, yükseklik $16 - ${mat(d)} = ${mat(16 - d)}$ m.${x === 4 ? ' Yolun **yarısı**, inişin **dörtte biri**.' : ''}` : `En alçak noktadan ${say(one(x))} m yana gidince çıkış $\\dfrac{${num(x)}^2}{4} = ${mat(d)}$ m, askı teli $1 + ${mat(d)} = ${mat(1 + d)}$ m.`}</Live>
  </>;
}

const SHAPE = { tek: { f: (x) => 8 - (x * x) / 4, w: (t) => t, top: 5, step: 1, eq: '8 - \\dfrac{x^2}{4}' }, cift: { f: (x) => 8 - x * x, w: (t) => 2 * t, top: 2.5, step: 0.5, eq: '8 - x^2' } };
/** Köşe eğrinin üstünde kayar: eni t'den, boyu f(t)'den gelir. */
function Kose({ s, set }) {
  const { tur, t } = s; const { f, w, top, step, eq } = SHAPE[tur]; const [W, H] = [w(t), f(t)]; const hit = Math.abs(W - H) < 1e-9; const c = hit ? 'ok' : 'green'; const x0 = tur === 'tek' ? 0 : -t; const move = (v) => set({ t: clamp(Math.round(v / step) * step, step, top) });
  return <>
    <Plot equal x={[-6.6, 8.4]} y={[-0.9, 9]} xTickStep={2} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Köşesi (${say(two(t))}; ${say(two(H))}) olan dikdörtgen; eni ${say(two(W))}, boyu ${say(two(H))}`} items={[
      { type: 'rect', x: x0, y: 0, w: W, h: H, color: c, opacity: 0.28 }, { type: 'fn', f, color: 'blue', width: 3.6 }, { type: 'segment', from: [x0, 0], to: [t, 0], color: 'red', width: 5 }, { type: 'segment', from: [t, 0], to: [t, H], color: tone('purple'), width: 5 },
      { type: 'text', x: x0 + W / 2, y: 0, text: say(two(W)), color: 'red', dy: -9, anchor: 'middle' }, { type: 'text', x: t, y: H / 2, text: say(two(H)), color: tone('purple'), dx: 9, anchor: 'start' },
      { type: 'point', x: t, y: H, color: 'warn', r: 9, onDrag: move, aria: 'Eğri üstündeki köşe' },
    ]} />
    <Pills label="Dikdörtgen" value={tur} onChange={(v) => set({ tur: v, t: 1 })} options={[['tek', 'bir köşesi orijinde'], ['cift', '$y$ eksenine göre simetrik']]} />
    <Range label="köşenin apsisi $t$" value={t} min={step} max={top} step={step} onChange={(v) => set({ t: v })} format={(v) => say(two(v))} color="red" />
    <Live color={c}>{`$y = ${eq}$, köşe $(${mat(t)};\\ ${mat(H)})$. En ${tur === 'tek' ? '$t' : `$2 \\cdot ${mat(t)}`} = ${mat(W)}$, boy $f(t) = ${mat(H)}$. ${hit ? '**Kare**: en ile boy eşit.' : `Alan $${mat(W * H)}$.`}`}</Live>
  </>;
}

const NEAR = (x) => x * x - 2 * x + 3;
/** Eğimi belli doğru paralel kayar: iki ortak nokta, teğet, hiç. */
function Dogru({ s, set, go }) {
  const { m, n } = s; const D = (m + 2) ** 2 - 4 * (3 - n); const t = (m + 2) / 2; const kind = D > 1e-6 ? 2 : D > -1e-6 ? 1 : 0; const xs = kind === 2 ? [-1, 1].map((u) => t + (u * Math.sqrt(D)) / 2) : kind ? [t] : []; const c = ['bad', 'warn', 'green'][kind]; const eq = `${m === 0 ? '' : `${tex(m)}x `}${m === 0 ? num(n) : one(n) ? signed(one(n)) : ''}`;
  return <>
    <Plot x={[-4, 6]} y={[-6, 14]} height={340} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`Parabol ile eğimi ${say(m)} olan doğrunun ${kind} ortak noktası var`} items={[
      { type: 'fn', f: (x) => m * x + NEAR(t) - m * t, color: 'line', width: 2, dashed: true }, { type: 'fn', f: NEAR, color: 'blue', width: 3.6 }, { type: 'fn', f: (x) => m * x + n, color: 'red', width: 3.6 },
      ...xs.map((x) => ({ type: 'point', x, y: NEAR(x), color: c, r: 8 })), ...(kind ? [] : [{ type: 'point', x: t, y: NEAR(t), color: tone('purple'), r: 8 }]),
    ]} />
    <Pills label="Eğim" value={m} onChange={(v) => set({ m: v })} options={[-2, 0, 2, 4]} />
    <Tools><Stepper label="doğrunun yüksekliği $n$" value={Math.round(n)} min={-8} max={8} onChange={(v) => (go ? go({ ...s, n: v }, 350) : set({ n: v }))} color="red" /></Tools>
    <Live color={c}>{`$x^2 - 2x + 3 = ${eq}$ için $\\Delta = ${num(D)}$: ${kind === 2 ? '**iki** ortak nokta.' : kind ? `**teğet**, değme noktası $(${tex(t)}, ${tex(NEAR(t))})$.` : `ortak nokta **yok**. Doğruya en yakın yer mor nokta: $(${tex(t)}, ${tex(NEAR(t))})$.`}`}</Live>
  </>;
}

const PATH = (x) => -x * x + 2 * x + 3;
/** Harf değişince parabol taşınır; tepenin bıraktığı iz ve hiç kıpırdamayan nokta. */
function Iz({ s, set, go }) {
  const { m, iz } = s; const k = PATH(m); const f = (v) => (x) => x * x - 2 * v * x + 2 * v + 3; const M = one(m); const c = 2 * M + 3; const eq = `x^2${M ? ` ${M > 0 ? '-' : '+'} ${tex(Math.abs(2 * M))}x` : ''}${c ? ` ${signed(c)}` : ''}`;
  const where = Math.abs(k) < 1e-6 ? ' Tepe **$x$ ekseninde**: $\\Delta = 0$.' : m === 0 ? ' Tepe **$y$ ekseninde**: $b = 0$.' : '';
  return <>
    <Plot x={[-5, 7]} y={[-8, 14]} height={350} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`m = ${say(M)} için tepesi (${say(M)}; ${say(one(k))}) olan parabol`} items={[
      ...(iz ? [...range(-2, 4).map((v) => ({ type: 'fn', f: f(v), color: 'line', width: 1.8 })), { type: 'fn', f: PATH, color: tone('purple'), width: 2.6, dashed: true }, ...range(-2, 4).map((v) => ({ type: 'point', x: v, y: PATH(v), color: tone('purple'), r: 5 }))] : []),
      { type: 'fn', f: f(m), color: 'blue', width: 4 }, { type: 'point', x: m, y: k, color: tone('purple'), r: 9 }, ...(iz ? [{ type: 'point', x: 1, y: 4, color: 'green', r: 8 }] : []),
    ]} />
    <Tools><Stepper label="$m$" value={Math.round(m)} min={-2} max={4} onChange={(v) => (go ? go({ ...s, m: v }, 500) : set({ m: v }))} color="blue" /><Switch label="tepelerin izini göster" checked={Boolean(iz)} onChange={(v) => set({ iz: v ? 1 : 0 })} /></Tools>
    <Live color="purple">{`$y = ${eq}$, tepe $(${num(m)};\\ ${num(k)})$.${where}${iz ? ' Tepeler $y = -x^2 + 2x + 3$ üstünde; hepsi yeşil $(1, 4)$’ten geçiyor.' : ''}`}</Live>
  </>;
}

const PAY = (x) => (40 + 10 * x) * (100 - 10 * x);
/** Her zamda fiyat artar, satış azalır; gelir ikisinin çarpımıdır. */
function Gelir({ s, set }) {
  const { x } = s; const [p, q] = [40 + 10 * x, 100 - 10 * x]; const R = p * q; const twin = 6 - x; const best = Math.abs(x - 3) < 1e-9;
  return <>
    <Stage h={128} label={`Fiyat ${say(one(p))} lira, satış ${say(one(q))} adet, gelir ${say(Math.round(R))} lira`}>
      <Tile x={8} y={8} w={Math.max(4, p * 2.2)} h={48} color="red" strong rx={9} /><Tile x={8} y={68} w={Math.max(4, q * 2.2)} h={48} color="blue" strong rx={9} />
      <T x={22 + p * 2.2} y={32} dy=".35em" size={15} bold color="red" anchor="start">{`${say(one(p))} TL`}</T><T x={22 + q * 2.2} y={92} dy=".35em" size={15} bold color="blue" anchor="start">{`${say(one(q))} adet`}</T>
      <Tile x={412} y={24} w={140} h={76} color={best ? 'ok' : 'green'} strong rx={13} size={19} label={`${say(Math.round(R))} TL`} />
    </Stage>
    <Plot x={[-4.6, 10.8]} y={[0, 5400]} height={230} xTickStep={2} yTickStep={1000} xLabel="zam sayısı" yLabel="gelir" axisLabelsAtEdge ariaLabel={`Gelir grafiği; ${say(one(x))} zam için ${say(Math.round(R))} lira`} items={[
      { type: 'fn', f: PAY, domain: [-4, 10], color: 'green', width: 3.6 }, ...(best ? [] : [{ type: 'segment', from: [x, R], to: [twin, R], color: 'warn', dashed: true, width: 2.4 }, { type: 'point', x: twin, y: R, color: 'warn', hollow: true, r: 6 }]),
      { type: 'segment', from: [x, 0], to: [x, R], color: 'red', width: 2.6 }, { type: 'point', x, y: R, color: best ? 'ok' : 'red', r: 8 },
    ]} />
    <Range label="10 TL’lik zam sayısı $x$" value={x} min={-3} max={9} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} color="red" />
    <Live color={best ? 'ok' : 'green'}>{`Fiyat $40 + 10x = ${num(p)}$, satış $100 - 10x = ${num(q)}$. ${best ? 'İki çarpan eşitlendi: **en büyük gelir**.' : `Aynı geliri $x = ${num(twin)}$ de verir.`}`}</Live>
  </>;
}

export default { eksen: Eksen, katsayi: Katsayi, bicim: Bicim, yaz: Yaz, bahce: Bahce, pencere: Pencere, kopru: Kopru, kose: Kose, dogru: Dogru, iz: Iz, gelir: Gelir };
