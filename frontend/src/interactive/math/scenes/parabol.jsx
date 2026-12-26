import Plot from '../../kit/Plot.jsx';
import { Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { tex } from '../make.js';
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
    <Live color="purple">{r === null ? 'Kollar yön değiştiriyor.' : B === 0 ? 'Tepe $y$ ekseninin **üstünde**: $b = 0$.' : `$r = -\\dfrac{b}{2a} = ${num(r)}$: tepe $y$ ekseninin **${r > 0 ? 'sağında' : 'solunda'}**. $a$ ile $b$ ${a * b > 0 ? 'aynı' : 'zıt'} işaretli.`}</Live>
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

export default { eksen: Eksen, katsayi: Katsayi, bicim: Bicim, yaz: Yaz, bahce: Bahce };
