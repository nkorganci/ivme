import { Act, Line, Live, Move, Pills, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { RULES, WORDS, fact, fill, groups, perm, universe } from '../topics/sayma-permutasyon.js';

const SHIRT = 'M-13,-8L-5,-12Q0,-7 5,-12L13,-8L9,0L6,-2V12H-6V-2L-9,0Z';
const PANTS = 'M-8,-12H8L10,12H3L0,-2L-3,12H-10Z';
const SHIRTS = ['blue', 'red', 'green', 'purple']; const TROUSERS = ['warn', 'cyan', 'magenta', 'slate'];
const Wear = ({ d, x, y, k, color }) => <path d={d} transform={`translate(${x},${y}) scale(${k})`} fill={tone(color)} stroke="var(--surface)" strokeWidth="1" />;
/** “Ve”: her gömlek pantolonlara yeniden dallanır. “Veya”: tek kat dal. */
function Agac({ s, set }) {
  const { a, b, mod } = s; const ve = mod === 've'; const n = ve ? a * b : a + b; const H = 300; const at = (i) => (H * (i + 0.5)) / n; const k = Math.min(1, H / n / 28); const root = [52, H / 2];
  const shirt = (i) => (ve ? (at(i * b) + at(i * b + b - 1)) / 2 : at(i));
  return <>
    <Stage h={H} label={ve ? `${a} gömlek, her birinden ${b} pantolon dalı: ${n} yaprak` : `${a} gömlek veya ${b} pantolon: ${n} seçenek`}>
      {Array.from({ length: a }, (_, i) => <g key={`s${i}`}><Line from={root} to={[176, shirt(i)]} color={SHIRTS[i]} width={3.4} />
        {ve && Array.from({ length: b }, (_, j) => <Line key={j} from={[212, shirt(i)]} to={[356, at(i * b + j)]} color={SHIRTS[i]} width={2.6} />)}</g>)}
      {!ve && Array.from({ length: b }, (_, j) => <Line key={j} from={root} to={[176, at(a + j)]} color={TROUSERS[j]} width={3.4} />)}
      <circle cx={root[0]} cy={root[1]} r="28" fill={tone('navy')} /><T x={root[0]} y={root[1]} dy=".35em" size={14} bold color="surface">seç</T>
      {Array.from({ length: a }, (_, i) => <Wear key={i} d={SHIRT} x={194} y={shirt(i)} k={ve ? 1.3 : Math.min(1.3, k * 1.3)} color={SHIRTS[i]} />)}
      {ve ? Array.from({ length: n }, (_, i) => <g key={i}><Wear d={PANTS} x={374} y={at(i)} k={k} color={TROUSERS[i % b]} /><circle cx="404" cy={at(i)} r="4" fill={tone(SHIRTS[Math.floor(i / b)])} /></g>)
        : Array.from({ length: b }, (_, j) => <Wear key={j} d={PANTS} x={194} y={at(a + j)} k={Math.min(1.3, k * 1.3)} color={TROUSERS[j]} />)}
      <Tile x={428} y={96} w={126} h={108} color={ve ? 'green' : 'warn'} strong label="" rx={14} /><T x={491} y={146} size={34} bold color="surface">{n}</T><T x={491} y={182} size={14} bold color="surface">{ve ? 'yaprak' : 'seçenek'}</T>
    </Stage>
    <Pills label="Seçim" value={mod} onChange={(v) => set({ mod: v })} options={[['ve', '**ve**: ikisi birden'], ['veya', '**veya**: yalnız biri']]} />
    <Tools><Stepper label="gömlek" value={a} min={1} max={4} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="pantolon" value={b} min={1} max={4} onChange={(v) => set({ b: v })} color="warn" /></Tools>
    <Live color={ve ? 'green' : 'warn'}>{ve ? `${a} gömleğin her biri ${b} pantolonla dallanıyor: $${a} \\cdot ${b} = ${n}$.` : `Yalnız bir parça alıyorsun, dallanma yok: $${a} + ${b} = ${n}$.`}</Live>
  </>;
}

const PLACE = ['yüzler', 'onlar', 'birler'];
/** Kutular dokunma sırasıyla dolar; her kutuda kalan seçenek gerçekten sayılır. */
function Kutu({ s, set }) {
  const { kural, order } = s; const { counts, clean } = fill(s); const R = RULES[kural]; const full = order.length === 3; const vague = counts.findIndex((c) => c.length > 1); const step = (pos) => order.indexOf(pos);
  const product = [0, 1, 2].map((p) => counts[step(p)]?.[0]);
  return <>
    <Stage h={306} label={`Rakamlar ${R.digits.join(', ')}; ${R.say}. ${order.map((p, i) => `${PLACE[p]}: ${counts[i].join(' ya da ')}`).join(', ')}`}>
      {R.digits.map((d, i) => <Tile key={d} x={103 + i * 72} y={6} w={62} h={46} color={{ sifir: d ? 'slate' : 'bad', tek: d % 2 ? 'green' : 'slate', cift: d % 2 ? 'slate' : 'green' }[kural]} label={d} size={20} rx={10} />)}
      <T x={280} y={82} size={15} bold color="bad">{`koşul: ${R.say}`}</T>
      {PLACE.map((name, p) => { const i = step(p); const on = i >= 0; const c = on ? counts[i] : null; const color = !on ? 'slate' : c.length > 1 ? 'bad' : 'blue'; return <g key={name} className="mx-tap" onClick={() => { if (!on) set({ order: [...order, p] }); }}>
        <rect x={14 + p * 182} y="100" width="168" height="124" rx="16" fill={soft(color, on ? 16 : 5)} stroke={tone(color)} strokeWidth="3" strokeDasharray={on ? undefined : '8 6'} />
        <T x={98 + p * 182} y={132} size={16} bold color={color}>{name}</T><T x={98 + p * 182} y={176} dy=".3em" size={!on ? 15 : c.length > 1 ? 19 : 32} bold color={color}>{!on ? 'dokun' : c.join(' ya da ')}</T>
        {on && <T x={98 + p * 182} y={215} size={12} bold color="slate">{`${i + 1}. sırada`}</T>}</g>; })}
      <Tile x={14} y={240} w={532} h={56} color={full ? (clean ? 'ok' : 'bad') : 'slate'} strong={full && clean} label={full ? (clean ? `${product.join(' · ')} = ${product.reduce((x, y) => x * y, 1)}` : 'çarpım yazılamaz') : 'üç kutuyu sırayla doldur'} size={19} rx={12} />
    </Stage>
    <Pills label="Kural" value={kural} onChange={(v) => set({ kural: v, order: [] })} options={[['sifir', '0–4, yüzler 0 değil'], ['tek', '1–5, sayı tek'], ['cift', '0–4, sayı çift']]} />
    <Tools><Act onClick={() => set({ order: [] })} disabled={!order.length}>Kutuları boşalt</Act></Tools>
    <Live color={vague >= 0 ? 'bad' : full ? 'ok' : 'blue'}>{vague >= 0 ? `Kutu “${PLACE[order[vague]]}”: seçenek ${counts[vague].join(' ya da ')}. Hangisi olduğu, önceki kutulara ne yazıldığına bağlı.` : full ? 'Her kutu tek sayı verdi, çarpılabilir.' : order.length ? `Dolan kutular: ${order.map((p) => PLACE[p]).join(', ')}.` : 'Önce hangi kutuyu doldurursun?'}</Live>
  </>;
}

const PEOPLE = [['A', 'blue'], ['B', 'red'], ['C', 'green'], ['D', 'purple'], ['E', 'warn'], ['F', 'cyan']];
/** r koltuk, r çarpan: n(n − 1)… */
function Koltuk({ s, set }) {
  const { n, r } = s; const X = (i) => 60 + i * 88; const all = Array.from({ length: n }, (_, i) => n - i);
  return <>
    <Stage h={326} label={`${n} kişiden ${r} kişi oturuyor: ${all.slice(0, r).join(' çarpı ')} = ${perm(n, r)}`}>
      <T x={16} y={24} size={14} bold color="slate" anchor="start">{n > r ? 'ayakta' : 'ayakta kimse yok'}</T>
      {all.slice(0, r).map((c, i) => <g key={i}><path d={`M${X(i) - 26},118V196M${X(i) - 26},164H${X(i) + 26}V196`} fill="none" stroke={tone('slate')} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <Tile x={X(i) - 32} y={208} w={64} h={42} color="navy" label={c} size={20} rx={9} /></g>)}
      {PEOPLE.slice(0, n).map(([name, color], i) => <Move key={name} x={i < r ? X(i) + 2 : X(i - r) + 90} y={i < r ? 138 : 46} ms={700}><circle r="22" fill={tone(color)} /><T x={0} y={0} dy=".35em" size={16} bold color="surface">{name}</T></Move>)}
      <rect x="8" y="264" width="544" height="54" rx="12" fill={soft('green', 14)} stroke={tone('green')} strokeWidth="2" />
      <text x="280" y="291" dy=".35em" textAnchor="middle" className="mx-t bold" style={{ fontSize: 'calc(19px * var(--u))', fill: tone('green') }}>{all.slice(0, r).join(' · ')}{r < n && <tspan fill={tone('slate')} opacity=".55" textDecoration="line-through">{` · ${all.slice(r).join(' · ')}`}</tspan>} = {perm(n, r)}</text>
    </Stage>
    <Tools><Stepper label="kişi $n$" value={n} min={2} max={6} onChange={(v) => set({ n: v, r: Math.min(r, v) })} color="blue" /><Stepper label="koltuk $r$" value={r} min={1} max={n} onChange={(v) => set({ r: v })} color="navy" /></Tools>
    <Live color="green">{r === n ? `Herkes oturdu: $${n}! = ${fact(n)}$.` : `$P(${n}, ${r}) = \\dfrac{${n}!}{${n - r}!} = ${perm(n, r)}$. Ayaktaki ${n - r} kişinin sırası sayılmaz.`}</Live>
  </>;
}

const SPOT = { hepsi: [40, 140, 240, 340, 440], yan: [40, 104, 232, 336, 440], ayri: [14, 322, 91, 245, 399], solda: [40, 340, 140, 240, 440] };
const SAY = { hepsi: ['5! = 120', 'Koşul yok: $5! = 120$.'], yan: ['4! · 2! = 48', 'AB bloğu ve C, D, E: 4 parça, $4! = 24$. Blok içinde 2 sıra: 48.'], ayri: ['120 − 48 = 72', 'Yan yana olmayanlar: $120 - 48 = 72$. Boşluk yöntemiyle: $3! \\cdot 4 \\cdot 3 = 72$.'], solda: ['5! : 2 = 60', 'A solda, B sağda: dizilişlerin yarısı. Bitişik olmaları gerekmez.'] };
/** 120 dizilişin hepsi; koşulu sağlayanlar yanar. */
function Evren({ s, set }) {
  const { kosul } = s; const list = universe(kosul); const n = list.filter((x) => x.on).length; const glue = kosul === 'yan'; const X = SPOT[kosul]; const paint = (c) => (c === 'A' ? 'blue' : c === 'B' ? 'red' : 'slate');
  return <>
    <Stage h={352} label={`120 dizilişten ${n} tanesi koşulu sağlıyor`}>
      {glue && <rect x="34" y="6" width="142" height="62" rx="14" fill={soft('green', 22)} stroke={tone('green')} strokeWidth="3" />}
      {kosul === 'ayri' && [14, 168, 322, 476].map((x) => <rect key={x} x={x - 3} y="8" width="72" height="58" rx="12" fill="none" stroke={tone('green')} strokeWidth="2.4" strokeDasharray="6 5" />)}
      {[...'ABCDE'].map((c, i) => <Move key={c} x={X[i]} y={12} ms={700}><Tile x={0} y={0} w={kosul === 'ayri' ? 66 : 64} h={50} color={paint(c)} strong={i < 2} label={c} size={20} rx={10} /></Move>)}
      {list.map(({ p, on }, i) => <g key={i} transform={`translate(${10 + (i % 15) * 36.2},${84 + Math.floor(i / 15) * 25})`} opacity={on ? 1 : 0.16}>
        {on && kosul !== 'hepsi' && <rect x="-2" y="-2" width="33" height="22" rx="4" fill={soft('green', 40)} />}{p.map((c, j) => <rect key={j} x={j * 6} y="1" width="5" height="16" rx="1.5" fill={c === 'A' ? tone('blue') : c === 'B' ? tone('red') : soft('slate', 45)} />)}</g>)}
      <Tile x={8} y={294} w={544} h={50} color={kosul === 'hepsi' ? 'navy' : 'green'} strong label={`${n} diziliş:  ${SAY[kosul][0]}`} size={18} rx={12} />
    </Stage>
    <Pills label="Koşul" value={kosul} onChange={(v) => set({ kosul: v })} options={[['hepsi', 'koşul yok'], ['yan', 'yan yana'], ['ayri', 'ayrı'], ['solda', 'A, B’nin solunda']]} />
    <Live color="green">{SAY[kosul][1]}</Live>
  </>;
}

const INK = { A: ['blue', 'red'], B: ['green', 'purple'] };
/** Aynı harfler renkliyken ayrı sayılır; renk silinince gruplar tek kelimeye iner. */
function Harf({ s, set }) {
  const { kelime, renk } = s; const list = groups(kelime); const k = WORDS[kelime]; const total = list.length * k; const cols = Math.min(6, list.length); const W = 544 / cols; const boxH = k * 36 + 12;
  return <>
    <Stage h={236} label={renk ? `${kelime}: renkli ${total} diziliş` : `${kelime}: ${list.length} farklı kelime`}>
      {list.map(([key, members], g) => { const x = 8 + (g % cols) * W; const y = 8 + Math.floor(g / cols) * (boxH + 8); return <g key={key}><rect x={x + 3} y={y} width={W - 6} height={renk ? boxH : 44} rx="9" fill={soft(renk ? 'slate' : 'green', 10)} stroke={tone(renk ? 'slate' : 'green')} strokeWidth="1.8" style={{ transition: 'height .6s' }} />
        {members.map((m, i) => <Move key={i} x={x + W / 2} y={y + 24 + (renk ? i * 36 : 0)} opacity={renk || !i ? 1 : 0} ms={700}><text textAnchor="middle" dy=".35em" className="mx-t bold" style={{ fontSize: 'calc(17px * var(--u))' }}>{m.map((l, j) => <tspan key={j} fill={tone(renk && kelime.split(l.ch).length > 2 ? INK[l.ch][l.copy] : 'ink')}>{l.ch}</tspan>)}</text></Move>)}</g>; })}
      <Tile x={8} y={180} w={544} h={50} color={renk ? 'navy' : 'green'} strong label={renk ? `renkli: ${total} diziliş` : `${total} : ${k} = ${list.length} farklı kelime`} size={18} rx={12} />
    </Stage>
    <Tools><Act main onClick={() => set({ renk: renk ? 0 : 1 })}>{renk ? 'Renkleri sil' : 'Renklendir'}</Act></Tools>
    <Pills label="Kelime" value={kelime} onChange={(v) => set({ kelime: v, renk: 1 })} options={Object.keys(WORDS).map((w) => [w, w])} />
    <Live color={renk ? 'navy' : 'green'}>{renk ? `Her kutudaki ${k} diziliş, renkler silinince aynı okunur.` : `Her kelime ${k} kez sayılmıştı: $${total} : ${k} = ${list.length}$.`}</Live>
  </>;
}

export default { agac: Agac, kutu: Kutu, koltuk: Koltuk, evren: Evren, harf: Harf };
