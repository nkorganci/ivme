import { Act, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { BOX, HELD, equalSets, isIn, isSub, setA, setB } from '../topics/kumeler-temel.js';

const NAME = { ikiUc: '{2, 3}', bir: '1', iki: '2', birDort: '{1, 4}', bos: '∅' };
const TEX = { ikiUc: '$\\{2, 3\\}$', bir: '$1$', iki: '$2$', birDort: '$\\{1, 4\\}$', bos: '$\\varnothing$' };
const TELL = {
  ikiUc: '$A$’da $\\{2, 3\\}$ kutusu duruyor: $\\in$ doğru. 2 ile 3 tek başına yok: $\\subseteq$ yanlış.', bir: '1, $A$’da duruyor: $1 \\in A$. Sayı küme değildir; $\\subseteq$ için $\\{1\\}$ yazılır.', iki: '2 yalnız iç kutunun içinde; $A$’nın elemanı değil.',
  birDort: '1 de 4 de $A$’da var: $\\subseteq$ doğru. Hazır bir $\\{1, 4\\}$ kutusu yok: $\\in$ yanlış.', bos: 'Boş kutu $A$’da duruyor: $\\in$ doğru. İçinde $A$’da olmayan bir şey de yok: $\\subseteq$ doğru.',
};
/** Kutudaki dört eşya ve eldeki şey: ∈ bütün eşyayı, ⊆ içindekileri arar. */
function Kutu({ s, set }) {
  const held = HELD[s.el]; const inner = Array.isArray(held) ? held : []; const [there, sub] = [isIn(s.el), isSub(s.el)]; const box = Array.isArray(held);
  const thing = (x, cx, cy, mark) => { const color = mark ?? 'navy'; const w = Array.isArray(x) ? (x.length ? 104 : 56) : 46;
    return Array.isArray(x) ? <g><rect x={cx - w / 2} y={cy - 32} width={w} height={64} rx="8" fill={soft('warn', 16)} stroke={tone(color)} strokeWidth={mark ? 5 : 2.4} />{x.map((v, i) => <T key={v} x={cx + (i - 0.5) * 44} y={cy} dy=".35em" size={20} bold>{v}</T>)}</g>
      : <g><circle cx={cx} cy={cy} r="23" fill={soft('blue', 16)} stroke={tone(color)} strokeWidth={mark ? 5 : 2.4} /><T x={cx} y={cy} dy=".35em" size={20} bold>{x}</T></g>; };
  const at = [[52, 1], [150, [2, 3]], [250, []], [318, 4]];
  return <>
    <Stage h={256} label={`Elindeki ${NAME[s.el]}: ${there ? 'A kümesinin elemanı' : 'A kümesinin elemanı değil'}`}>
      <T x={186} y={26} size={17} bold>A = {'{'}1, {'{'}2, 3{'}'}, ∅, 4{'}'}</T><rect x="12" y="40" width="348" height="140" rx="16" fill={soft('blue', 6)} stroke={tone('blue')} strokeWidth="3" />
      {at.map(([x, v], i) => { const whole = JSON.stringify(v) === JSON.stringify(held); const part = inner.includes(v); return <g key={i}>{thing(v, x, 98, whole ? 'purple' : part ? 'green' : undefined)}<T x={x} y={168} size={14} bold color={whole ? 'purple' : part ? 'green' : 'slate'}>{whole ? 'aynısı' : part ? 'var' : ['1', '{2, 3}', '∅', '4'][i]}</T></g>; })}
      <T x={468} y={26} size={16} bold color="purple">Elindeki</T>{thing(held, 468, 98, there ? 'purple' : undefined)}
      {inner.map((v, i) => { const ok = BOX.includes(v); return <T key={v} x={468 + (i - 0.5) * 44} y={168} size={17} bold color={ok ? 'green' : 'bad'}>{ok ? '✓' : '✗'}</T>; })}{!inner.length && <T x={468} y={168} size={14} color="slate">{box ? 'içi boş' : 'bir sayı'}</T>}
      <Tile x={12} y={200} w={262} h={46} color={there ? 'green' : 'bad'} label={`${NAME[s.el]} ∈ A ${there ? '✓' : '✗'}`} size={18} /><Tile x={286} y={200} w={262} h={46} color={!box ? 'slate' : sub ? 'green' : 'bad'} dashed={!box} label={box ? `${NAME[s.el]} ⊆ A ${sub ? '✓' : '✗'}` : 'küme değil'} size={18} />
    </Stage>
    <Pills label="Eline al" value={s.el} onChange={(v) => set({ el: v })} options={['ikiUc', 'bir', 'iki', 'birDort', 'bos'].map((k) => [k, TEX[k]])} />
    <Live color={there && sub ? 'green' : 'navy'}>{TELL[s.el]}</Live>
  </>;
}

const L = ['a', 'b', 'c', 'd'];
const SUP = ['⁰', '¹', '²', '³', '⁴'];
const word = (bits, n) => L.slice(0, n).filter((_, i) => (bits >> i) & 1).join('') || '∅';
/** Alt küme tablosu: üst satırda son eleman yok, alt satırda var. */
function Table({ n, y, look, onPick }) {
  const cols = 2 ** (n - 1); const w = Math.min(112, 460 / cols - 6); const last = L[n - 1];
  return <g>{[0, 1].map((r) => <g key={r}><T x={78} y={y + 22 + r * 54} dy=".35em" size={14} bold anchor="end" color={r ? 'green' : 'blue'}>{last} {r ? 'var' : 'yok'}</T>
    {Array.from({ length: cols }, (_, c) => { const bits = c + r * cols; const v = look(bits); return <g key={bits} className={onPick ? 'mx-tap' : undefined} onClick={onPick ? () => onPick(bits) : undefined}><Tile x={90 + c * (w + 6)} y={y + r * 54} w={w} h={44} color={v.color} strong={v.strong} opacity={v.off ? 0.32 : 1} label={word(bits, n)} size={14} /></g>; })}</g>)}</g>;
}

/** Şalterler bir alt küme seçer; eleman eklenince tablo ikiye katlanır. */
function Salter({ s, set }) {
  const { n } = s; const on = s.on.slice(0, n); const bits = on.reduce((x, v, i) => x + (v ? 2 ** i : 0), 0); const total = 2 ** n; const flip = (i) => set({ on: s.on.map((v, j) => (j === i ? +!v : v)) }); const full = bits === total - 1;
  return <>
    <Stage h={214} label={`${n} elemanın ${total} alt kümesi; seçilen ${word(bits, n)}`}>
      {on.map((v, i) => <g key={L[i]} className="mx-tap" onClick={() => flip(i)}><rect x={90 + i * 118} y={8} width={82} height={38} rx="19" fill={v ? soft('purple', 40) : soft('slate', 16)} stroke={tone(v ? 'purple' : 'slate')} strokeWidth="2" /><g style={{ transform: `translateX(${v ? 44 : 0}px)`, transition: 'transform .25s' }}><circle cx={109 + i * 118} cy={27} r="17" fill={tone(v ? 'purple' : 'slate')} /><T x={109 + i * 118} y={27} dy=".35em" size={17} bold color="surface">{L[i]}</T></g></g>)}
      <Table n={n} y={62} look={(b) => ({ color: b === bits ? 'purple' : b >= total / 2 ? 'green' : 'blue', strong: b === bits })} onPick={(b) => set({ on: s.on.map((v, i) => (i < n ? (b >> i) & 1 : v)) })} />
      <T x={316} y={196} size={18} bold>{Array.from({ length: n }, () => '2').join(' · ')} = {n === 1 ? '2' : `2${SUP[n]} = ${total}`} alt küme</T>
    </Stage>
    <Tools><Stepper label="Eleman sayısı" value={n} min={1} max={4} onChange={(v) => set({ n: v })} /></Tools>
    <Tools>{on.map((v, i) => <Act key={L[i]} main={Boolean(v)} onClick={() => flip(i)}>{L[i]}: {v ? 'al' : 'alma'}</Act>)}</Tools>
    <Live color="purple">{!bits ? 'Hiçbirini almadın: boş küme de bir alt kümedir.' : full ? `Hepsini aldın: kümenin kendisi. Onu saymazsan öz alt küme: $${total} - 1 = ${total - 1}$.` : `Seçtiğin alt küme $\\{${word(bits, n).split('').join(', ')}\\}$. Toplam $2^{${n}} = ${total}$.`}</Live>
  </>;
}

const STATE = ['serbest', 'var', 'yok'];
/** Kilitli eleman tabloyu yarıya indirir; “veya” ise bir köşeyi söndürür. */
function Kilit({ s, set }) {
  const pair = s.iki !== 'yok'; const k = s.k.map((v, i) => (pair && i < 2 ? 0 : v)); const has = (b, i) => Boolean((b >> i) & 1);
  const fits = (b) => k.every((v, i) => !v || has(b, i) === (v === 1)) && (s.iki === 'veya' ? has(b, 0) || has(b, 1) : s.iki === 'biri' ? has(b, 0) !== has(b, 1) : true);
  const count = Array.from({ length: 16 }, (_, b) => b).filter(fits).length; const free = k.filter((v) => !v).length; const m = 2 ** (free - (pair ? 2 : 0)); const turn = (i) => set({ k: s.k.map((v, j) => (j === i ? (v + 1) % 3 : v)) }); const color = (v) => ['slate', 'green', 'bad'][v];
  return <>
    <Stage h={214} label={`Koşula uyan ${count} alt küme`}>
      {pair && <Tile x={12} y={8} w={264} h={40} color="purple" strong label={s.iki === 'veya' ? 'a ya da b ya da ikisi' : 'a ile b’den yalnız biri'} size={15} />}
      {L.map((l, i) => (pair && i < 2 ? null : <g key={l} className="mx-tap" onClick={() => turn(i)}><Tile x={12 + i * 136} y={8} w={128} h={40} color={color(k[i])} strong={k[i] > 0} dashed={!k[i]} label={`${l} ${STATE[k[i]]}`} size={15} /></g>))}
      <Table n={4} y={62} look={(b) => ({ color: fits(b) ? 'green' : 'slate', strong: fits(b), off: !fits(b) })} />
      <T x={280} y={196} size={18} bold>{s.iki === 'veya' ? `${4 * m} − ${m} (ikisi de yok) = ${count}` : s.iki === 'biri' ? `yalnız a ${m} + yalnız b ${m} = ${count}` : `serbest ${free} eleman: 2${SUP[free]} = ${count}`}</T>
    </Stage>
    <Tools>{L.map((l, i) => <Act key={l} disabled={pair && i < 2} main={k[i] > 0} onClick={() => turn(i)}>{l}: {STATE[k[i]]}</Act>)}</Tools>
    <Pills label="a ile b" value={s.iki} onChange={(v) => set({ iki: v })} options={[['yok', 'ayrı ayrı'], ['veya', 'en az biri'], ['biri', 'yalnız biri']]} />
    <Live color="green">{s.iki === 'veya' ? `İkisinin de bulunmadığı ${m} alt küme söndü: $${4 * m} - ${m} = ${count}$.` : s.iki === 'biri' ? `İki ayrı durum: $${m} + ${m} = ${count}$.` : free === 4 ? 'Hiç karar yok: $2^4 = 16$ alt kümenin hepsi yanıyor.' : `Kararı verilen ${4 - free} eleman kenarda; serbest ${free} eleman $2^{${free}} = ${count}$ alt küme verir.`}</Live>
  </>;
}

/** {a + 2, 4} ile {7, b − 1}: eşit değerler yeşil yayla bağlanır. */
function Esle({ s, set }) {
  const left = [[s.a + 2, 'a + 2', 78], [4, '', 180]]; const right = [[7, '', 380], [s.b - 1, 'b − 1', 482]]; const [A, B] = [setA(s), setB(s)]; const ok = equalSets(s); const links = left.flatMap(([v, , x]) => right.filter(([w]) => w === v).map(([, , y]) => [x, y])); const lonely = [...A.filter((x) => !B.includes(x)), ...B.filter((x) => !A.includes(x))]; const list = (l) => `{${l.map((x) => say(x)).join(', ')}}`;
  return <>
    <Stage h={232} label={`A ${list(A)}, B ${list(B)}: ${ok ? 'eşit' : 'eşit değil'}`}>
      {[['A', A, 129, 'blue'], ['B', B, 431, 'red']].map(([n, l, x, c]) => <g key={n}><T x={x} y={26} size={18} bold color={c}>{n} = {list(l)}</T><rect x={x - 115} y={40} width={230} height={104} rx="16" fill={soft(c, 7)} stroke={tone(c)} strokeWidth="3" /></g>)}
      {links.map(([x, y]) => <path key={`${x}${y}`} d={`M${x},134Q${(x + y) / 2},206 ${y},134`} fill="none" stroke={tone('green')} strokeWidth="4" strokeLinecap="round" />)}
      {[...left, ...right].map(([v, t, x]) => { const mate = links.some((l) => l.includes(x)); const twin = x < 200 && s.a === 2; return <g key={x}><T x={x} y={66} size={15} bold color="slate">{t || 'sayı'}</T><Tile x={x - 40} y={76} w={80} h={56} color={mate ? 'green' : twin ? 'purple' : 'navy'} strong={mate} label={say(v)} size={22} /></g>; })}
      <T x={280} y={216} size={17} bold color={ok ? 'green' : 'bad'}>{ok ? 'A = B ✓' : `eşi olmayan: ${lonely.map((x) => say(x)).join(', ')}`}</T>
    </Stage>
    <Range label="$a$" value={s.a} min={0} max={8} onChange={(v) => set({ a: v })} color="blue" /><Range label="$b$" value={s.b} min={0} max={10} onChange={(v) => set({ b: v })} color="red" />
    <Live color={ok ? 'green' : 'navy'}>{ok ? '$a + 2 = 7$ ve $b - 1 = 4$: her elemanın karşıda eşi var.' : s.a === 2 ? '$a + 2 = 4$: $A = \\{4, 4\\} = \\{4\\}$, tek elemanlı.' : `${lonely.map((x) => say(x)).join(', ')} karşı kümede yok; $A \\neq B$.`}</Live>
  </>;
}

export default { kutu: Kutu, salter: Salter, kilit: Kilit, esle: Esle };
