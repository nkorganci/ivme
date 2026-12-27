import Plot from '../../kit/Plot.jsx';
import { Live, Pills, Range, Stage, Stepper, T, Tools, say, soft, tone } from '../kit.jsx';
import { equals } from '../make.js';
import { CURVES, LINES, SF, SG, SIGNS, ZIG, cuts, height, place, touch, valueAt } from '../topics/fonksiyon-grafikleri.js';

const one = (v) => Number(v.toFixed(2));
const num = (v) => String(one(v)).replace('.', '{,}');
/** Önce yatayda yürü, sonra tırman; tersinde yatay çizgi; gölgeler tanım ve görüntü kümesi. */
function Oku({ s, set, go }) {
  const { mod, x, k } = s; const y = valueAt(ZIG, x); const hit = cuts(ZIG, k);
  const layer = mod === 'deger' ? [
    { type: 'arrow', from: [0, 0], to: [x, 0], color: 'red', width: 4 }, { type: 'arrow', from: [x, 0], to: [x, y], color: 'green', width: 4 },
    { type: 'point', x, y, color: tone('purple'), r: 7, label: `(${say(one(x))}; ${say(one(y))})`, dx: x > 3 || x < 0 ? -10 : 12, anchor: x > 3 || x < 0 ? 'end' : 'start', dy: x < 0 ? 5 : y >= 0 ? -12 : 22 },
  ] : mod === 'kok' ? [
    { type: 'hline', y: k, color: 'red', width: 3, dashed: false }, ...hit.map((h) => ({ type: 'segment', from: [h, k], to: [h, 0], color: 'green', dashed: true, width: 2.4 })),
    ...hit.map((h) => ({ type: 'point', x: h, y: k, color: 'red', r: 6.5 })), ...hit.map((h) => ({ type: 'point', x: h, y: 0, color: 'green', r: 4.5 })),
  ] : [
    ...[-4, -3, -2, -1, 1, 2, 3, 4, 5].map((v) => ({ type: 'segment', from: [v, valueAt(ZIG, v)], to: [v, 0], color: 'red', dashed: true, width: 1.4 })),
    { type: 'segment', from: [-4, 0], to: [5, 0], color: 'red', width: 9 }, { type: 'segment', from: [0, -4], to: [0, 4], color: 'green', width: 9 },
    { type: 'text', x: 3.1, y: 0, text: 'tanım', color: 'red', dy: -12 }, { type: 'text', x: 0, y: 3.2, text: 'görüntü', color: 'green', dx: 12 },
  ];
  return <>
    <Plot x={[-5, 6]} y={[-5, 5]} height={340} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel="f grafiği: (−4, 0), (−2, 4), (2, −4), (5, 2) noktalarını birleştiren kırık çizgi" items={[
      { type: 'poly', points: ZIG, color: 'blue', width: 3.6 }, ...[ZIG[0], ZIG[3]].map(([a, b]) => ({ type: 'point', x: a, y: b, color: 'blue', r: 5 })), ...layer,
    ]} />
    <Pills label="Soru" value={mod} onChange={(v) => go({ ...s, mod: v })} options={[['deger', '$f(x)$ kaç?'], ['kok', '$f(x) = k$'], ['golge', 'gölgeler']]} />
    {mod === 'deger' && <Range label="$x$" value={x} min={-4} max={5} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} color="red" />}
    {mod === 'kok' && <Range label="$k$" value={k} min={-5} max={5} onChange={(v) => set({ k: v })} format={(v) => say(one(v))} color="red" />}
    <Live color={mod === 'golge' ? 'green' : 'red'}>{mod === 'deger' ? `Yatayda ${say(one(x))}, orada yükseklik ${say(one(y))}: $f(${num(x)}) = ${num(y)}$.` : mod === 'kok' ? `$f(x) = ${num(k)}$: ${hit.length ? `${hit.length} kesişim, $x = ${hit.map(num).join('$, $')}$.` : 'kesişim yok, çözüm yok.'}` : 'Tanım kümesi $[-4, 5]$, görüntü kümesi $[-4, 4]$.'}</Live>
  </>;
}

/** Cetvel gezer; değdiği noktalar sayılır. */
function Cetvel({ s, set, go }) {
  const { egri, yon, p } = s; const { fn, one: bir, pts } = CURVES[egri]; const hit = touch(s); const up = yon === 'dikey'; const many = hit.length > 1;
  const word = up ? (many ? `$x = ${num(p)}$ girince ${hit.length} cevap çıkıyor: fonksiyon değil.` : hit.length ? `$x = ${num(p)}$ için tek cevap. ${fn ? 'Cetveli gezdir: hep tek nokta, fonksiyon.' : 'Ama başka yerlere de bak.'}` : `$x = ${num(p)}$ için cevap yok.`)
    : !fn ? 'Bu eğri fonksiyon değil; önce dikey cetvelle bak.' : many ? `$y = ${num(p)}$ cevabını ${hit.length} farklı $x$ veriyor: bire bir değil.` : hit.length ? `$y = ${num(p)}$ cevabını tek $x$ veriyor. ${bir ? 'Her yükseklikte böyle: bire bir.' : 'Ama başka yüksekliklere de bak.'}` : `$y = ${num(p)}$ yüksekliğine hiç ulaşmıyor.`;
  return <>
    <Plot x={[-4, 4]} y={[-4, 4]} height={340} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Eğri ve ${up ? 'dikey' : 'yatay'} cetvel: ${hit.length} ortak nokta`} items={[
      { type: 'poly', points: pts, color: 'blue', width: 3.4 }, up ? { type: 'vline', x: p, color: 'warn', width: 5, dashed: false } : { type: 'hline', y: p, color: 'warn', width: 5, dashed: false },
      ...hit.map(([x, y]) => ({ type: 'point', x, y, color: many ? 'bad' : 'ok', r: 8 })),
    ]} />
    <Pills label="Eğri" value={egri} onChange={(v) => set({ egri: v })} options={[['parabol', '∪'], ['yan', '⊂'], ['cember', '○'], ['kubik', '⟋'], ['dalga', '∿']]} />
    <Pills label="Cetvel" value={yon} onChange={(v) => go({ ...s, yon: v })} options={[['dikey', 'dikey'], ['yatay', 'yatay']]} />
    <Range label={up ? '$x$' : '$y$'} value={p} min={-3} max={3} step={0.5} onChange={(v) => set({ p: v })} format={(v) => say(one(v))} color="warn" />
    <Live color={many ? 'bad' : 'ok'}>{word}</Live>
  </>;
}

const REGION = ['x < −2', '−2 ile 1', '1 ile 3', 'x > 3'];
const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '?');
/** İki grafik ve işaret tablosu; f·g satırını öğrenci doldurur. */
function Isaret({ s, set }) {
  const { x, row } = s; const [p, q] = [SF(x), SG(x)]; const at = x < -2 ? 0 : x > -2 && x < 1 ? 1 : x > 1 && x < 3 ? 2 : x > 3 ? 3 : -1; const mark = (v) => (v > 0 ? 'green' : v < 0 ? 'bad' : 'slate');
  const lines = [['f', SIGNS.f, 'blue'], ['g', SIGNS.g, 'red'], ['f · g', row, 'ink']];
  return <>
    <Plot x={[-5, 5]} y={[-5, 5]} height={290} xTickStep={1} yTickStep={2} xLabel="x" ariaLabel={`x = ${say(one(x))} için f ${p > 0 ? 'üstte' : 'altta'}, g ${q > 0 ? 'üstte' : 'altta'}`} items={[
      { type: 'rect', x: -5, y: 0, w: 10, h: 5, color: 'green', opacity: 0.07 }, { type: 'rect', x: -5, y: -5, w: 10, h: 5, color: 'bad', opacity: 0.07 },
      { type: 'fn', f: SF, color: 'blue', width: 3 }, { type: 'fn', f: SG, color: 'red', width: 3 }, { type: 'vline', x, color: 'navy', width: 2.4 },
      { type: 'text', x: 4.4, y: 3.4, text: 'f', color: 'blue', dy: -10 }, { type: 'text', x: 0.6, y: 3.1, text: 'g', color: 'red', dy: -10 },
      ...[[p, 'blue'], [q, 'red']].filter(([v]) => Math.abs(v) <= 5).map(([v, color]) => ({ type: 'point', x, y: v, color, r: 7 })),
    ]} />
    <Range label="$x$" value={x} min={-5} max={5} onChange={(v) => set({ x: v })} format={(v) => say(one(v))} />
    <Stage h={196} label="İşaret tablosu">
      {REGION.map((t, i) => <g key={t}>{i === at && <rect x={86 + i * 118} y="2" width="114" height="190" rx="10" fill={soft('navy', 12)} />}<T x={143 + i * 118} y={24} size={13} bold>{t}</T></g>)}
      {lines.map(([name, list, c], r) => <g key={name}><T x={44} y={58 + r * 52} dy=".35em" size={17} bold color={c}>{name}</T>
        {list.map((v, i) => <g key={i} className={r === 2 ? 'mx-tap' : undefined} onClick={r === 2 ? () => set({ row: row.map((w, j) => (j === i ? (w === 1 ? -1 : 1) : w)) }) : undefined}>
          <rect x={92 + i * 118} y={38 + r * 52} width="102" height="40" rx="9" fill={v ? soft(mark(v), r === 2 ? 34 : 14) : 'var(--surface)'} stroke={tone(v ? mark(v) : 'slate')} strokeWidth={r === 2 ? 2.6 : 1.4} strokeDasharray={v ? undefined : '6 4'} /><T x={143 + i * 118} y={58 + r * 52} dy=".35em" size={22} bold color={v ? mark(v) : 'slate'}>{sign(v)}</T></g>)}</g>)}
    </Stage>
    <Live color={p * q > 0 ? 'green' : p * q < 0 ? 'bad' : 'navy'}>{p * q === 0 ? `$x = ${num(x)}$ bir kök: çarpım 0.` : `$x = ${num(x)}$: $f$ ${p > 0 ? 'üstte $(+)$' : 'altta $(-)$'}, $g$ ${q > 0 ? 'üstte $(+)$' : 'altta $(-)$'}, çarpım $${p * q > 0 ? '+' : '-'}$.`}</Live>
  </>;
}

const AIM = { nokta: [[1, 5], [3, 9]], mum: [[0, 8], [1, 6]], taksi: [[1, 5], [3, 9]], su: [], yok: [] };
const AXIS = { mum: ['saat', 'cm'], taksi: ['km', 'TL'], su: ['saat', 'litre'] };
/** y = mx + n doğrusu ve basamakları. */
function Merdiven({ s, set, go }) {
  const { m, n, hedef } = s; const f = (x) => m * x + n; const whole = Number.isInteger(m) && Number.isInteger(n); const steps = [0, 1, 2, 3, 4].filter((i) => f(i + 1) >= -1.5 && f(i + 1) <= 12); const [across, up] = AXIS[hedef] ?? ['x', 'y']; const pass = AIM[hedef].length > 0 && AIM[hedef].every(([x, y]) => Math.abs(f(x) - y) < 1e-6);
  const eq = `${m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '-' : num(m)}x`}${n || !m ? `${m && n > 0 ? ' + ' : m && n < 0 ? ' - ' : n < 0 ? '-' : ''}${num(Math.abs(n))}` : ''}`;
  return <>
    <Plot x={[-0.8, 6]} y={[-2, 12]} height={350} xTickStep={1} yTickStep={2} xLabel={across} yLabel={up} ariaLabel={`y = ${say(one(m))}x + ${say(one(n))} doğrusu ve basamakları`} items={[
      ...steps.flatMap((i) => [{ type: 'segment', from: [i, f(i)], to: [i + 1, f(i)], color: 'line', width: 5 }, ...(Math.abs(m) > 0.2 ? [{ type: 'arrow', from: [i + 1, f(i)], to: [i + 1, f(i + 1)], color: m > 0 ? 'green' : 'bad', width: 3.4, head: 8 }] : [])]),
      { type: 'fn', f, color: 'blue', width: 3.4 }, ...AIM[hedef].map(([x, y]) => ({ type: 'point', x, y, color: pass ? 'ok' : 'warn', hollow: !pass, r: 8 })),
      { type: 'point', x: 0, y: n, color: tone('purple'), r: 6.5, label: whole && n ? `n = ${say(n)}` : undefined, dx: 14, dy: m > 0 ? (n > 1.5 ? 20 : 7) : -10 },
      ...(whole && m && steps.includes(2) ? [{ type: 'text', x: 3, y: (f(2) + f(3)) / 2, text: `${m > 0 ? '+' : '−'}${Math.abs(m)}`, color: m > 0 ? 'green' : 'bad', dx: 8, dy: 5 }] : []),
    ]} />
    <Pills label="Hedef" value={hedef} onChange={(v) => set({ hedef: v })} options={[['nokta', 'noktalar'], ['mum', 'mum']]} />
    <Tools><Stepper label="$m$" value={Math.round(m)} min={-3} max={4} onChange={(v) => go({ ...s, m: v }, 450)} color="green" /><Stepper label="$n$" value={Math.round(n)} min={-1} max={9} onChange={(v) => go({ ...s, n: v }, 450)} color="purple" /></Tools>
    <Live color="blue">{`$f(x) = ${eq}$. Başlangıç ${say(one(n))}; ${m === 0 ? 'hiç değişmiyor.' : `her adımda ${say(one(Math.abs(m)))} ${m > 0 ? 'artıyor' : 'azalıyor'}.`}${pass ? ' İki noktadan da geçiyor.' : ''}`}</Live>
  </>;
}

const RUN = [['f', 'blue'], ['g', 'red'], ['h', 'green']];
/** Dikey çizgi aynı anı, yatay çizgi aynı yüksekliği gösterir. */
function Yaris({ s, set, go }) {
  const { mod, a, k } = s; const up = mod === 'dikey'; const v = RUN.map(([id, color]) => ({ id, color, w: up ? height(LINES[id], a) : place(LINES[id], k) })); const list = [...v].sort((p, q) => p.w - q.w);
  const chain = list.map((it, i) => `${i ? (Math.abs(it.w - list[i - 1].w) < 1e-6 ? ' = ' : ' < ') : ''}${up ? `${it.id}(${num(a)})` : `x_${it.id}`}`).join('');
  return <>
    <Plot x={[0, 5]} y={[0, 6]} height={340} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Üç doğru; ${up ? 'dikey' : 'yatay'} çizgi`} items={[
      ...RUN.map(([id, color]) => ({ type: 'fn', f: (x) => height(LINES[id], x), color, width: 3.4 })), up ? { type: 'vline', x: a, color: 'navy', width: 3, dashed: false } : { type: 'hline', y: k, color: 'navy', width: 3, dashed: false },
      ...(up ? [] : v.map((it) => ({ type: 'segment', from: [it.w, k], to: [it.w, 0], color: it.color, dashed: true, width: 2.4 }))),
      ...v.map((it) => ({ type: 'point', x: up ? a : it.w, y: up ? it.w : k, color: it.color, r: 7 })), ...(up ? [] : v.map((it) => ({ type: 'point', x: it.w, y: 0, color: it.color, r: 5 }))),
      { type: 'text', x: 4.6, y: height(LINES.f, 4.6), text: 'f', color: 'blue', dy: 20 }, { type: 'text', x: 3.6, y: height(LINES.g, 3.6), text: 'g', color: 'red', dx: -14, dy: -4 }, { type: 'text', x: 4.6, y: height(LINES.h, 4.6), text: 'h', color: 'green', dy: -10 },
    ]} />
    <Pills label="Çizgi" value={mod} onChange={(m) => go({ ...s, mod: m })} options={[['dikey', 'dikey: aynı $x$'], ['yatay', 'yatay: aynı $y$']]} />
    {up ? <Range label="$x$" value={a} min={0.5} max={3.5} step={0.5} onChange={(n) => set({ a: n })} format={(n) => say(one(n))} /> : <Range label="$y$" value={k} min={2.5} max={4} step={0.5} onChange={(n) => set({ k: n })} format={(n) => say(one(n))} />}
    <Live color="navy">{up ? `$x = ${num(a)}$ iken aşağıdan yukarı: $${chain}$.` : `Yükseklik ${say(one(k))}: soldan sağa ${list.map((it) => `$${it.id}$ ($x ${equals(it.w)}$)`).join(', ')}.`}</Live>
  </>;
}

const CUP = (x) => x * x - 4 * x + 2;
const par = (v) => (v < 0 ? `(${num(v)})` : num(v));
/** Eğri üstünde iki nokta; kırmızı yürüyüş, mor tırmanış. Oranları kirişin eğimi: ortalama değişim hızı. */
function Kiris({ s, set, go }) {
  const { a, b } = s; const [p, q] = [CUP(a), CUP(b)]; const m = (q - p) / (b - a); const c = q > p ? 'green' : q < p ? 'bad' : 'warn'; const left = (v) => Math.max(-1, Math.min(Math.round(b) - 1, v)); const right = (v) => Math.min(5, Math.max(Math.round(a) + 1, v)); const [A, B] = [Math.round(a), Math.round(b)];
  return <>
    <Plot x={[-2, 6]} y={[-4, 9]} height={340} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`x = ${say(one(a))} ile x = ${say(one(b))} arasında kirişin eğimi ${say(one(m))}`} items={[
      { type: 'fn', f: CUP, color: 'blue', width: 3.6 }, { type: 'line', a: m, b: -1, c: m * a - p, color: tone(c), width: 2, dashed: true }, { type: 'segment', from: [a, p], to: [b, p], color: 'red', width: 5 }, { type: 'segment', from: [b, p], to: [b, q], color: tone('purple'), width: 5 },
      { type: 'text', x: (a + b) / 2, y: p, text: say(one(b - a)), color: 'red', dy: q >= p ? 20 : -9, anchor: 'middle' }, ...(Math.abs(q - p) > 0.4 ? [{ type: 'text', x: b, y: (p + q) / 2, text: say(one(q - p)), color: tone('purple'), dx: 9, dy: 5 }] : []),
      { type: 'point', x: a, y: p, color: 'navy', r: 8, snap: 1, onDrag: (v) => set({ a: left(v) }), aria: 'Sol nokta' }, { type: 'point', x: b, y: q, color: 'navy', r: 8, snap: 1, onDrag: (v) => set({ b: right(v) }), aria: 'Sağ nokta' },
    ]} />
    <Tools><Stepper label="sol uç" value={A} min={-1} max={B - 1} onChange={(v) => go({ ...s, a: v }, 400)} color="navy" /><Stepper label="sağ uç" value={B} min={A + 1} max={5} onChange={(v) => go({ ...s, b: v }, 400)} color="navy" /></Tools>
    <Live color={c}>{`$\\dfrac{f(${num(b)}) - f(${num(a)})}{${num(b)} - ${par(a)}} = \\dfrac{${num(q)} - ${par(p)}}{${num(b - a)}} = ${num(m)}$. ${q > p ? 'Ortalama olarak **çıkıyor**.' : q < p ? 'Ortalama olarak **iniyor**.' : 'İki uç aynı yükseklikte: ortalama **0**.'}`}</Live>
  </>;
}

export default { oku: Oku, cetvel: Cetvel, isaret: Isaret, merdiven: Merdiven, yaris: Yaris, kiris: Kiris };
