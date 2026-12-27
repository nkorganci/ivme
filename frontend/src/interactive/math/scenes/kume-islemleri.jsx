import { Act, Arrow, Dot, Line, Live, Pills, Range, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { CLUES, NAMES, NEED, REGION, TARGETS, mask, tx } from '../topics/kume-islemleri.js';

// A merkez (212,132), B merkez (332,132), yarıçap 88: kesişim noktaları x = 272, y = 67,6 ve 196,4.
const PARTS = [
  'M272,67.6A88,88 0 1,0 272,196.4A88,88 0 0,1 272,67.6Z', 'M272,67.6A88,88 0 0,0 272,196.4A88,88 0 0,0 272,67.6Z', 'M272,67.6A88,88 0 1,1 272,196.4A88,88 0 0,0 272,67.6Z',
  'M12,10H548V246H12ZM272,67.6A88,88 0 1,0 272,196.4A88,88 0 1,0 272,67.6Z',
];
const SPOTS = [[1, 166, 108, 0], [2, 166, 160, 0], [3, 272, 132, 1], [4, 380, 108, 2], [5, 380, 160, 2], [6, 56, 216, 3], [7, 504, 216, 3]];
/** Dört bölge; boyalı bölgeler seçilen ifadenin bölgeleriyle aynı mı? */
function Boya({ s, set }) {
  const goal = mask(TARGETS[s.hedef]); const now = s.boya.join(''); const ok = goal === now; const miss = [0, 1, 2, 3].filter((i) => goal[i] === '1' && !s.boya[i]).length; const extra = [0, 1, 2, 3].filter((i) => goal[i] === '0' && s.boya[i]).length; const inside = SPOTS.filter(([, , , r]) => s.boya[r]).map(([v]) => v); const paint = (i) => set({ boya: s.boya.map((v, j) => (j === i ? +!v : v)) });
  return <>
    <Stage h={284} label={`Boyalı bölgeler ${ok ? 'hedefle aynı' : 'hedeften farklı'}`}>
      {[3, 0, 1, 2].map((i) => <path key={i} className="mx-tap" onClick={() => paint(i)} d={PARTS[i]} fillRule="evenodd" fill={s.boya[i] ? soft(ok ? 'green' : 'purple', 46) : 'var(--surface)'} stroke={tone('line')} strokeWidth="1.5" style={{ transition: 'fill .25s' }} />)}
      <g pointerEvents="none"><circle cx="212" cy="132" r="88" fill="none" stroke={tone('blue')} strokeWidth="3.4" /><circle cx="332" cy="132" r="88" fill="none" stroke={tone('red')} strokeWidth="3.4" /><rect x="12" y="10" width="536" height="236" rx="8" fill="none" stroke={tone('navy')} strokeWidth="2.6" />
        <T x={128} y={52} size={20} bold color="blue">A</T><T x={416} y={52} size={20} bold color="red">B</T><T x={36} y={40} size={18} bold color="navy">E</T>{SPOTS.map(([v, x, y, r]) => <T key={v} x={x} y={y} dy=".35em" size={17} bold color={s.boya[r] ? 'ink' : 'slate'}>{v}</T>)}</g>
      <T x={280} y={272} size={17} bold color={ok ? 'green' : 'ink'}>boyalı: {inside.length ? `{${inside.join(', ')}}` : '∅'} {ok ? '✓' : ''}</T>
    </Stage>
    <Pills label="Hedef" value={s.hedef} onChange={(v) => set({ hedef: v, boya: [0, 0, 0, 0] })} options={Object.entries(TARGETS).map(([k, f]) => [k, `$${tx(f)}$`])} />
    <Tools>{['yalnız A', 'ortak', 'yalnız B', 'dışarı'].map((t, i) => <Act key={t} main={Boolean(s.boya[i])} onClick={() => paint(i)}>{t}</Act>)}</Tools>
    <Live color={ok ? 'green' : 'navy'}>{ok ? `$${tx(TARGETS[s.hedef])}$: ${NAMES[goal]}.` : `Hedef $${tx(TARGETS[s.hedef])}$: ${miss} bölge eksik${extra ? `, ${extra} bölge fazla` : ''}.`}</Live>
  </>;
}

const LEFT = [[176, 66], [128, 84], [184, 108], [130, 128], [184, 150], [128, 172], [176, 192]];
const RIGHT = [[384, 66], [432, 96], [380, 128], [432, 160], [384, 192]];
const MID = [[280, 128], [280, 96], [280, 160], [280, 64], [280, 192]];
/** 7 ve 5 kişilik iki liste; ortak kişilerin iki işareti aynı yerde birleşir. */
function Ortak({ s, set }) {
  const { k } = s; const u = 12 - k; const place = (i, home) => (i < k ? MID[i] : home[i]);
  return <>
    <Stage h={314} label={`7 ve 5 kişilik iki listede ${k} ortak: birleşim ${u}`}>
      {[[205, 'blue'], [355, 'red']].map(([x, c]) => <circle key={c} cx={x} cy="128" r="112" fill={tone(c)} fillOpacity=".08" stroke={tone(c)} strokeWidth="3" />)}
      <T x={46} y={34} size={16} bold color="blue">futbol 7</T><T x={506} y={34} size={16} bold color="red">basket 5</T>
      {RIGHT.map((_, i) => { const [x, y] = place(i, RIGHT); return <Dot ms={600} key={`b${i}`} x={x} y={y} r={i < k ? 16 : 11} color={i < k ? 'purple' : 'red'} />; })}
      {LEFT.map((_, i) => { const [x, y] = place(i, LEFT); return <Dot ms={600} key={`a${i}`} x={x} y={y} r={i < k ? 14 : 11} color={i < k ? 'purple' : 'blue'}>{i < k && <T x={0} y={0} dy=".35em" size={12} bold color="surface">×2</T>}</Dot>; })}
      <T x={280} y={264} size={15} bold><tspan fill={tone('blue')}>yalnız futbol {7 - k}</tspan> · <tspan fill={tone('purple')}>ortak {k}</tspan> · <tspan fill={tone('red')}>yalnız basket {5 - k}</tspan></T>
      <T x={280} y={306} size={20} bold><tspan fill={tone('blue')}>7</tspan> + <tspan fill={tone('red')}>5</tspan> − <tspan fill={tone('purple')}>{k}</tspan> = <tspan fill={tone('green')}>{u} kişi</tspan></T>
    </Stage>
    <Range label="İki listede de adı olan" value={k} min={0} max={5} onChange={(v) => set({ k: v })} format={(v) => `${v} kişi`} color="purple" />
    <Live color={k ? 'purple' : 'navy'}>{!k ? 'Ortak yok: $7 + 5 = 12$ isim, 12 kişi.' : k === 5 ? 'Basketbol listesi futbol listesinin içinde: $12 - 5 = 7$ kişi, daha azı olamaz.' : `Listelerde 12 isim var; ortak ${k} kişi iki kez yazıldı: $12 - ${k} = ${u}$ kişi.`}</Live>
  </>;
}

const AT = { ABC: [280, 142], AB: [280, 74], AC: [212, 180], BC: [348, 180], A: [164, 88], B: [396, 88], C: [280, 262] };
const ORDER = ['ABC', 'AB', 'AC', 'BC', 'A', 'B', 'C'];
const WHY = { ABC: 'Üç dili de bilen 3 kişi ortada.', AB: '$8 - 3 = 5$: yalnız İngilizce ve Almanca.', AC: '$6 - 3 = 3$: yalnız İngilizce ve Fransızca.', BC: '$5 - 3 = 2$: yalnız Almanca ve Fransızca.', A: '$20 - (5 + 3 + 3) = 9$: yalnız İngilizce.', B: '$18 - (5 + 3 + 2) = 8$: yalnız Almanca.', C: '$15 - (3 + 3 + 2) = 7$: yalnız Fransızca.' };
/** Üç kümeli şema; içi bilinmeden dıştaki bölge açılmaz. */
function Uclu({ s, set }) {
  const { dolu } = s; const has = (k) => dolu.includes(k); const next = ORDER.find((k) => !has(k)); const last = dolu.at(-1); const total = dolu.reduce((x, k) => x + REGION[k], 0);
  const open = (k) => (has(k) ? null : NEED[k].every(has) ? set({ dolu: [...dolu, k], dur: '' }) : set({ dur: k }));
  return <>
    <Stage h={338} label={`Yedi bölgenin ${dolu.length} tanesi dolu`}>
      {[['blue', 220, 114], ['red', 340, 114], ['green', 280, 212]].map(([c, x, y]) => <circle key={c} cx={x} cy={y} r="92" fill={tone(c)} fillOpacity=".12" stroke={tone(c)} strokeWidth="3" />)}
      <T x={118} y={24} size={15} bold color="blue">İng. {CLUES.A}</T><T x={442} y={24} size={15} bold color="red">Alm. {CLUES.B}</T><T x={432} y={290} size={15} bold color="green">Fra. {CLUES.C}</T>
      {ORDER.map((k) => { const [x, y] = AT[k]; const ready = !has(k) && NEED[k].every(has); return <g key={k} className="mx-tap" onClick={() => open(k)}><circle cx={x} cy={y} r="21" fill={has(k) ? tone(k === last ? 'purple' : 'navy') : s.dur === k ? soft('bad', 40) : 'var(--surface)'} stroke={tone(has(k) ? (k === last ? 'purple' : 'navy') : ready ? 'ok' : s.dur === k ? 'bad' : 'slate')} strokeWidth={ready ? 4 : 2} strokeDasharray={has(k) || ready ? undefined : '4 4'} /><T x={x} y={y} dy=".35em" size={17} bold color={has(k) ? 'surface' : 'slate'}>{has(k) ? REGION[k] : '?'}</T></g>; })}
      <T x={280} y={330} size={14} bold>İng–Alm {CLUES.AB} · İng–Fra {CLUES.AC} · Alm–Fra {CLUES.BC} · üçü {CLUES.ABC}</T>
    </Stage>
    <Tools><Act main disabled={!next} onClick={() => next && open(next)}>Sıradaki bölge</Act><Act disabled={!dolu.length} onClick={() => set({ dolu: [], dur: '' })}>Boşalt</Act></Tools>
    <Live color={s.dur ? 'bad' : dolu.length === 7 ? 'green' : 'navy'}>{s.dur ? (s.dur.length === 2 ? `Bu ikili ortak ${CLUES[s.dur]} kişinin içinde üçünü bilenler de var. Önce ortayı doldur.` : 'Bu dairenin içindeki üç ortak bölge bilinmeden kalan bulunamaz. Önce onları doldur.') : dolu.length === 7 ? `Yedi bölgenin toplamı: en az bir dil bilen ${total} kişi.` : last ? WHY[last] : 'Yeşil çerçeveli bölge hemen yazılabilir. Hangisi başka bilgi istemiyor?'}</Live>
  </>;
}

/** A × B ızgarası: sütun birinci bileşen, satır ikinci bileşen. */
function Izgara({ s, set }) {
  const flip = s.yon === 'BA'; const [cols, rows] = flip ? [s.n, s.m] : [s.m, s.n]; const x = Math.min(s.x, cols); const y = Math.min(s.y, rows); const px = (i) => 104 + i * 88; const py = (j) => 232 - j * 48; const [c1, c2] = flip ? ['red', 'blue'] : ['blue', 'red'];
  return <>
    <Stage h={322} label={`${cols} sütun, ${rows} satır: ${cols * rows} ikili; seçilen (${x}, ${y})`}>
      <Arrow from={[104, 232]} to={[536, 232]} color={c1} /><Arrow from={[104, 232]} to={[104, 14]} color={c2} />
      <Line from={[px(x), 232]} to={[px(x), py(y)]} color={c1} width={3} dashed /><Line from={[104, py(y)]} to={[px(x), py(y)]} color={c2} width={3} dashed />
      {Array.from({ length: cols }, (_, i) => i + 1).map((i) => <g key={i}><T x={px(i)} y={258} size={16} bold color={c1}>{i}</T>{Array.from({ length: rows }, (_, j) => j + 1).map((j) => { const on = i === x && j === y; return <g key={j} className="mx-tap" onClick={() => set({ x: i, y: j })}><circle cx={px(i)} cy={py(j)} r={on ? 14 : 10} fill={on ? tone('purple') : soft('navy', 30)} stroke={tone(on ? 'purple' : 'navy')} strokeWidth="2" /><circle cx={px(i)} cy={py(j)} r="22" fill="transparent" /></g>; })}</g>)}
      {Array.from({ length: rows }, (_, j) => j + 1).map((j) => <T key={j} x={84} y={py(j)} dy=".35em" size={16} bold color={c2} anchor="end">{j}</T>)}
      <T x={px(x) + 20} y={py(y) - 12} size={16} bold color="purple" anchor="start" halo>({x}, {y})</T>
      <T x={320} y={284} size={14} color={c1}>birinci bileşen: {flip ? 'B' : 'A'}</T><T x={12} y={20} size={14} color={c2} anchor="start">ikinci</T>
      <T x={280} y={316} size={18} bold>s({flip ? 'B × A' : 'A × B'}) = {cols} · {rows} = {cols * rows}</T>
    </Stage>
    <Pills label="Çarpım" value={s.yon} onChange={(v) => set({ yon: v })} options={[['AB', '$A \\times B$'], ['BA', '$B \\times A$']]} />
    <Tools><Stepper label="$s(A)$" value={s.m} min={1} max={4} onChange={(v) => set({ m: v })} color="blue" /><Stepper label="$s(B)$" value={s.n} min={1} max={3} onChange={(v) => set({ n: v })} color="red" /></Tools>
    <Live color="purple">{`$(${x}, ${y})$: birinci bileşen ${flip ? '$B$’den' : '$A$’dan'}, ikincisi ${flip ? '$A$’dan' : '$B$’den'}. ${cols} sütun, ${rows} satır: ${cols * rows} ikili.`}</Live>
  </>;
}

export default { boya: Boya, ortak: Ortak, uclu: Uclu, izgara: Izgara };
