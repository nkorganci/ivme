import Plot from '../../kit/Plot.jsx';
import { Act, Arrow, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { F, G, curve, hits, isEven, isFunction, isOdd, isOne, isOnto } from '../topics/fonksiyon-kavrami.js';

const PRODUCT = ['çay', 'su', 'kahve'];
/** Ok şeması: solda girdiler, sağda çıktılar. kural: fonksiyon mu; cesit: bire bir ve örten mi. */
function Oklar({ s, set }) {
  const kural = s.mod === 'kural'; const m = s.ok.length; const { n, sec } = s; const h = hits(s); const fn = isFunction(s); const [one, onto] = [isOne(s), isOnto(s)]; const ly = (i) => 162 + (i - (m - 1) / 2) * 60; const ry = (j) => 162 + (j - (n - 1) / 2) * 60;
  const point = (j) => set({ ok: s.ok.map((l, i) => (i !== sec ? l : !kural ? [j] : l.includes(j) ? l.filter((x) => x !== j) : [...l, j].sort())) }); const who = (i) => (kural ? `${i + 1}` : ['Ece', 'Can', 'Su'][i]); const what = (j) => (kural ? PRODUCT[j] : `${j + 1}`); const bad = s.ok.map((l, i) => [l.length, i]).filter(([c]) => c !== 1);
  return <>
    <Stage h={kural ? 334 : 346} label={kural ? (fn ? 'Fonksiyon' : 'Fonksiyon değil') : `${one ? 'Bire bir' : 'Bire bir değil'}, ${onto ? 'örten' : 'örten değil'}`}>
      <ellipse cx="124" cy="162" rx="72" ry="132" fill={soft('blue', 7)} stroke={tone('blue')} strokeWidth="2.6" /><ellipse cx="436" cy="162" rx="72" ry="132" fill={soft('green', 7)} stroke={tone('green')} strokeWidth="2.6" />
      <T x={124} y={22} size={16} bold color="blue">{kural ? 'tuş (A)' : 'öğrenci (A)'}</T><T x={436} y={22} size={16} bold color="green">{kural ? 'ürün (B)' : 'dolap (B)'}</T>
      {s.ok.flatMap((l, i) => l.map((j) => <Arrow key={`${i}${j}`} from={[150, ly(i)]} to={[396, ry(j)]} color={l.length > 1 || (!kural && h[j] > 1) ? 'bad' : i === sec ? 'purple' : 'navy'} width={i === sec ? 4 : 3} head={11} />))}
      {s.ok.map((l, i) => <g key={i} className="mx-tap" onClick={() => set({ sec: i })}><circle cx="124" cy={ly(i)} r="25" fill={i === sec ? tone('purple') : 'var(--surface)'} stroke={tone(l.length === 1 ? 'navy' : 'bad')} strokeWidth={l.length === 1 ? 2.4 : 4} /><T x={124} y={ly(i)} dy=".35em" size={kural ? 18 : 14} bold color={i === sec ? 'surface' : 'ink'}>{who(i)}</T></g>)}
      {h.map((c, j) => { const flag = kural ? null : c === 0 ? 'boş' : c > 1 ? `${c} kişi` : null; return <g key={j} className="mx-tap" onClick={() => point(j)}><rect x="398" y={ry(j) - 23} width="76" height="46" rx="8" fill={c ? soft('green', 34) : 'var(--surface)'} stroke={tone(c || kural ? 'green' : 'warn')} strokeWidth="2.4" strokeDasharray={c ? undefined : '5 4'} /><T x={436} y={ry(j)} dy=".35em" size={kural ? 14 : 18} bold>{what(j)}</T>{flag && <T x={514} y={ry(j)} dy=".35em" size={14} bold color={c ? 'bad' : 'warn'} anchor="start">{c ? '×2' : flag}</T>}</g>; })}
      {kural ? <T x={280} y={326} size={18} bold color={fn ? 'green' : 'bad'}>{fn ? 'fonksiyon ✓' : 'fonksiyon değil ✗'}</T> : [['bire bir', one], ['örten', onto]].map(([t, v], i) => <Tile key={t} x={12 + i * 274} y={304} w={262} h={38} color={v ? 'green' : 'bad'} label={`${t} ${v ? '✓' : '✗'}`} size={17} />)}
    </Stage>
    <Pills label={kural ? 'Tuş' : 'Öğrenci'} value={sec} onChange={(v) => set({ sec: v })} options={s.ok.map((_, i) => [i, who(i)])} />
    <Tools>{h.map((_, j) => <Act key={j} main={s.ok[sec].includes(j)} onClick={() => point(j)}>→ {what(j)}</Act>)}{!kural && <Stepper label="Dolap" value={n} min={2} max={4} onChange={(v) => set({ n: v, ok: s.ok.map((l) => l.map((j) => Math.min(j, v - 1))) })} />}</Tools>
    <Live color={(kural ? fn : one || onto) ? 'green' : 'bad'}>{kural ? (fn ? `Her tuştan tam bir ok çıkıyor. Görüntü kümesi: $\\{${h.map((c, j) => (c ? PRODUCT[j] : '')).filter(Boolean).map((x) => `\\text{${x}}`).join(', ')}\\}$.` : bad.map(([c, i]) => (c ? `${i + 1}. tuştan ${c} ok çıkıyor.` : `${i + 1}. tuştan ok çıkmıyor.`)).join(' ')) : `${one ? 'Kimse dolabını paylaşmıyor: bire bir.' : 'Aynı dolapta iki kişi var: bire bir değil.'} ${onto ? 'Boş dolap yok: örten.' : 'Boş dolap var: örten değil.'}`}</Live>
  </>;
}

const INNER = (x) => 2 * x - 1;
const OUTER = (x) => 6 * x + 1;
/** f(2x − 1) = 6x + 1: x seçilir, makineye parantezin içi girer. */
function Makine({ s, set }) {
  const { x } = s; const seen = new Set([...s.seen, x]); const [a, b] = [INNER(x), OUTER(x)];
  return <>
    <Stage h={284} label={`x = ${x} iken makineye ${a} giriyor, ${b} çıkıyor`}>
      <Tile x={8} y={34} w={92} h={56} color="slate" label={`x = ${say(x)}`} size={16} /><Arrow from={[104, 62]} to={[130, 62]} color="slate" />
      <Tile x={134} y={34} w={156} h={56} color="blue" strong label={`2x − 1 = ${say(a)}`} size={16} /><Arrow from={[294, 62]} to={[322, 62]} color="blue" width={4} />
      <rect x="326" y="22" width="84" height="80" rx="14" fill={tone('navy')} /><T x={368} y={62} dy=".35em" size={30} bold color="surface" className="serif">f</T><Arrow from={[414, 62]} to={[442, 62]} color="green" width={4} /><Tile x={446} y={34} w={106} h={56} color="green" strong label={say(b)} size={22} />
      <T x={212} y={118} size={14} bold color="blue">giren</T><T x={498} y={118} size={14} bold color="green">çıkan</T><T x={280} y={174} size={26} bold color="purple">f({say(a)}) = {say(b)}</T>
      <T x={76} y={220} dy=".35em" size={14} bold color="blue" anchor="end">giren</T><T x={76} y={258} dy=".35em" size={14} bold color="green" anchor="end">çıkan</T>
      {[-1, 0, 1, 2, 3, 4, 5].map((v, i) => { const on = v === x; const open = seen.has(v); return <g key={v} className="mx-tap" onClick={() => set({ x: v, seen: [...new Set([...seen, v])] })}>{[[202, INNER(v), 'blue'], [240, OUTER(v), 'green']].map(([y, t, c]) => <Tile key={c} x={86 + i * 67} y={y} w={62} h={36} color={open ? c : 'slate'} strong={on} dashed={!open} label={open ? say(t) : '·'} size={15} />)}</g>; })}
    </Stage>
    <Range label="$x$" value={x} min={-1} max={5} onChange={(v) => set({ x: v, seen: [...new Set([...seen, v])] })} color="purple" />
    <Live color="purple">{`$x = ${x}$ yazınca makineye $2 \\cdot ${x < 0 ? `(${x})` : x} - 1 = ${a}$ giriyor, $6 \\cdot ${x < 0 ? `(${x})` : x} + 1 = ${b}$ çıkıyor: $f(${a}) = ${b}$.`}</Live>
  </>;
}

const TERM = ['x^3', 'x^2', 'x', '1'];
const write = (list) => list.reduce((t, [sign, u]) => (t ? `${t} ${sign} ${u}` : sign === '-' ? `-${u}` : u), '') || '0';
/** Kırmızı kopya katlanır ya da yarım tur döner; mavi asıl grafik. */
function Simetri({ s, set, go }) {
  const f = curve(s.k); const w = Math.PI * s.don; const fold = s.mod === 'katla'; const [ux, uy] = [92, 20]; const ghost = [];
  for (let x = -2.4; x <= 2.4001; x += 0.04) { const [X, Y] = [x * ux, f(x) * uy]; ghost.push(fold ? [x * Math.cos(w), f(x)] : [(X * Math.cos(w) - Y * Math.sin(w)) / ux, (X * Math.sin(w) + Y * Math.cos(w)) / uy]); }
  const [even, odd] = [isEven(s.k), isOdd(s.k)]; const match = fold ? even : odd; const done = s.don === 1; const terms = TERM.map((t, i) => [s.k[i], t, i]).filter(([v]) => v); const toggle = (i) => { const k = s.k.map((v, j) => (j === i ? +!v : v)); if (k.some(Boolean)) set({ k }); };
  return <>
    <Plot x={[-2.6, 2.6]} y={[-6, 6]} height={310} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`${write(terms.map(([, t]) => ['+', t]))} grafiği ve ${fold ? 'katlanan' : 'dönen'} kopyası`} items={[
      { type: 'fn', f, color: 'blue', width: 5, opacity: 0.55 }, { type: 'poly', points: ghost, color: 'red', width: 2.8, dashed: true }, ...(fold ? [{ type: 'vline', x: 0, color: tone('purple'), width: 3 }] : [{ type: 'point', x: 0, y: 0, color: tone('purple'), r: 7 }]),
    ]} />
    <Tools>{TERM.map((t, i) => <button key={t} type="button" className={`btn ${s.k[i] ? 'btn-primary' : 'btn-secondary'} btn-sm`} aria-pressed={Boolean(s.k[i])} onClick={() => toggle(i)}>{['x³', 'x²', 'x', '1'][i]}</button>)}</Tools>
    <Pills label="Hareket" value={s.mod} onChange={(v) => set({ mod: v, don: 0 })} options={[['katla', 'katla'], ['cevir', 'yarım tur çevir']]} />
    <Tools><Act main onClick={() => go({ ...s, don: done ? 0 : 1 }, 1100)}>{done ? 'Geri al' : fold ? 'Katla' : 'Çevir'}</Act></Tools>
    <Live color={done ? (match ? 'green' : 'bad') : 'navy'}>{`$f(x) = ${write(terms.map(([, t]) => ['+', t]))}$, $f(-x) = ${write(terms.map(([, t, i]) => [i % 2 ? '+' : '-', t]))}$. ${done ? (match ? `Üst üste geldi: **${fold ? 'çift' : 'tek'}** fonksiyon.` : 'Üst üste gelmedi.') : 'Oynatınca kopya hareket eder.'}`}</Live>
  </>;
}

const OPS = { topla: ['+', (p, q) => p + q], cikar: ['−', (p, q) => p - q], carp: ['·', (p, q) => p * q], bol: ['÷', (p, q) => (Math.abs(q) < 1e-9 ? NaN : p / q)] };
const NAME = { topla: 'f + g', cikar: 'f - g', carp: 'f \\cdot g', bol: '\\dfrac{f}{g}' };
/** Aynı a için iki yükseklik; toplamda üst üste konur. */
function Islem({ s, set, go }) {
  const { a, op } = s; const [p, q] = [F(a), G(a)]; const [sign, f] = OPS[op]; const r = f(p, q); const shown = Number.isInteger(a); const par = (v) => (v < 0 ? `(${say(v)})` : say(v)); const stack = op === 'topla' || op === 'cikar'; const t = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', '{,}'));
  return <>
    <Plot x={[-3.8, 4.2]} y={[-6, 11]} height={330} xTickStep={1} yTickStep={2} xLabel="x" ariaLabel={`x = ${say(a)} noktasında f ve g yükseklikleri`} items={[
      { type: 'fn', f: F, color: 'blue', width: 3 }, { type: 'fn', f: G, color: 'red', width: 3 }, { type: 'fn', f: (x) => f(F(x), G(x)), color: 'green', width: 2.4, dashed: true, opacity: 0.8 },
      { type: 'rect', x: a - 0.2, y: 0, w: 0.2, h: p, color: 'blue', opacity: 0.75 }, { type: 'rect', x: a, y: stack ? p : 0, w: 0.2, h: op === 'cikar' ? -q : q, color: 'red', opacity: 0.75 },
      ...(Number.isFinite(r) ? [{ type: 'point', x: a, y: r, color: 'green', r: 8, label: shown ? say(Number(r.toFixed(2))) : undefined, dx: a < 0 ? -14 : 14, anchor: a < 0 ? 'end' : 'start', dy: 5 }] : []),
      { type: 'text', x: 3.75, y: F(3.75), text: 'f', color: 'blue', dy: -10 }, { type: 'text', x: 3.75, y: G(3.75), text: 'g', color: 'red', dy: -10 },
    ]} />
    <Range label="$a$" value={a} min={-3} max={3} onChange={(v) => set({ a: v })} format={(v) => say(Number(v.toFixed(1)))} color="purple" />
    <Pills label="İşlem" value={op} onChange={(v) => go({ ...s, op: v })} options={Object.keys(OPS).map((k) => [k, `$${NAME[k]}$`])} />
    <Live color="green">{!shown ? `$f(a)$ ile $g(a)$ aynı $a$ için okunur.` : Number.isFinite(r) ? `$\\left(${NAME[op]}\\right)(${a})$: ${say(p)} ${sign} ${par(q)} = $${t(r)}$.` : `$g(${a}) = 0$: payda 0 olduğu için $\\dfrac{f}{g}$ burada tanımsız.`}</Live>
  </>;
}

export default { otomat: Oklar, makine: Makine, dolap: Oklar, simetri: Simetri, islem: Islem };
