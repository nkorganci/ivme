import { Dot, Line, Live, Pills, Stage, Switch, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { CLAIMS, KATLAR, SET, holds, kept } from '../topics/kosullu-onerme.js';

const key = (p, q) => `${+p}${+q}`;
/** Yağmur (p) ve şemsiye (q): söz yalnız 1 ⇒ 0 satırında bozulur. */
function Soz({ s, set }) {
  const [p, q] = [Boolean(s.p), Boolean(s.q)]; const ok = !p || q; const color = ok ? 'green' : 'bad'; const seen = new Set([...s.seen, key(p, q)]);
  const go = (next) => { const n = { p: s.p, q: s.q, ...next }; set({ ...next, seen: [...new Set([...seen, key(n.p, n.q)])] }); };
  const top = (x) => (q && x > 230 && x < 362 ? 60 + ((x - 296) / 64) ** 2 * 30 : 196);
  return <>
    <Stage h={300} label={`Yağmur ${p ? 'var' : 'yok'}, şemsiye ${q ? 'var' : 'yok'}: söz ${ok ? 'bozulmadı' : 'bozuldu'}`}>
      <rect x="12" y="10" width="536" height="192" rx="10" fill={p ? soft('slate', 24) : soft('warn', 13)} style={{ transition: 'fill .4s' }} />
      {p && <g className="mx-rain">{Array.from({ length: 21 }, (_, i) => 24 + i * 25.6).map((x, i) => <line key={x} x1={x} x2={x} y1={(q && x > 230 && x < 362 ? 14 : 76) + (i % 3) * 7} y2={top(x)} stroke={tone('blue')} strokeWidth="2.4" strokeDasharray="9 13" strokeLinecap="round" opacity=".7" />)}</g>}
      <g className="mx-tap" onClick={() => go({ p: +!p })}><rect x="30" y="18" width="126" height="86" fill="transparent" />
        {p ? <path d="M62,86a20,20 0 0 1 2,-40a28,28 0 0 1 52,-5a22,22 0 0 1 10,45Z" fill={tone('slate')} /> : <><circle cx="92" cy="62" r="24" fill={tone('warn')} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [c, n] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return <line key={a} x1={92 + 31 * c} y1={62 + 31 * n} x2={92 + 41 * c} y2={62 + 41 * n} stroke={tone('warn')} strokeWidth="4" strokeLinecap="round" />; })}</>}</g>
      <g className="mx-tap" onClick={() => go({ q: +!q })}><rect x="226" y="50" width="140" height="152" fill="transparent" />
        {q && <><path d="M296,88V150" stroke={tone('navy')} strokeWidth="4" strokeLinecap="round" /><path d="M232,90Q296,22 360,90Q344,80 328,90Q312,80 296,90Q280,80 264,90Q248,80 232,90Z" fill={tone('purple')} stroke={tone('navy')} strokeWidth="2" strokeLinejoin="round" /></>}
        <path d={`M280,136V172M280,172L266,199M280,172L294,199M280,146L262,164M280,146L${q ? '296,140' : '298,164'}`} fill="none" stroke={tone(ok ? 'navy' : 'blue')} strokeWidth="6" strokeLinecap="round" /><circle cx="280" cy="122" r="14" fill="var(--surface)" stroke={tone(ok ? 'navy' : 'blue')} strokeWidth="3.4" />
        <circle cx="275" cy="119" r="1.8" fill={tone('navy')} /><circle cx="285" cy="119" r="1.8" fill={tone('navy')} /><path d={ok ? 'M274,126Q280,131 286,126' : 'M274,129Q280,124 286,129'} fill="none" stroke={tone('navy')} strokeWidth="2" strokeLinecap="round" /></g>
      <Line from={[12, 202]} to={[548, 202]} color="navy" width={3} /><Tile x={374} y={62} w={168} h={42} color={color} strong label={ok ? (p ? 'söz tutuldu ✓' : 'bozulmadı ✓') : 'söz bozuldu ✗'} size={15} />
      <T x={92} y={232} size={15} bold color={p ? 'blue' : 'slate'}>yağmur: p ≡ {+p}</T><T x={288} y={232} size={15} bold color={q ? 'purple' : 'slate'}>şemsiye: q ≡ {+q}</T><T x={470} y={232} size={16} bold color={color}>p ⇒ q ≡ {+ok}</T>
      {[[1, 1], [1, 0], [0, 1], [0, 0]].map(([a, b], i) => { const open = seen.has(key(a, b)); const v = !a || b; return <Tile key={key(a, b)} x={12 + i * 136} y={250} w={128} h={38} color={!open ? 'slate' : v ? 'green' : 'bad'} strong={key(a, b) === key(p, q)} dashed={!open} label={`${a} ⇒ ${b} ≡ ${open ? +Boolean(v) : '?'}`} size={14} />; })}
    </Stage>
    <Tools><Switch label="$p$: yağmur yağıyor" checked={p} onChange={(v) => go({ p: +v })} /><Switch label="$q$: şemsiye aldı" checked={q} onChange={(v) => go({ q: +v })} /></Tools>
    <Live color={color}>{p ? (q ? 'Yağdı, aldı: söz tutuldu. $1 \\Rightarrow 1 \\equiv 1$.' : 'Yağdı, almadı: söz bozuldu. $1 \\Rightarrow 0 \\equiv 0$.') : q ? 'Yağmadı ama aldı. Söz bunu yasaklamıyordu: $0 \\Rightarrow 1 \\equiv 1$.' : 'Yağmadı, almadı. Söz sınanmadı, bozulmadı: $0 \\Rightarrow 0 \\equiv 1$.'}</Live>
  </>;
}

const WHO = { ic: ['İzmirli biri', 1, 1, 150, 178], halka: ['Manisalı biri', 0, 1, 222, 104], dis: ['Ankaralı biri', 0, 0, 294, 222] };
const SAYS = {
  asil: ['p ⇒ q', 'p \\Rightarrow q', 'İzmirli ise Egelidir.', (p, q) => [p, q]], karsit: ['q ⇒ p', 'q \\Rightarrow p', 'Egeli ise İzmirlidir.', (p, q) => [q, p]],
  ters: ['p′ ⇒ q′', "p' \\Rightarrow q'", 'İzmirli değilse Egeli değildir.', (p, q) => [1 - p, 1 - q]], kt: ['q′ ⇒ p′', "q' \\Rightarrow p'", 'Egeli değilse İzmirli değildir.', (p, q) => [1 - q, 1 - p]],
};
/** İç içe iki bölge: karşıtı ve tersi bozan kişi aynı halkada durur. */
function Halka({ s, set }) {
  const [name, p, q] = WHO[s.yer]; const [plain, math, sentence, order] = SAYS[s.cumle]; const [a, b] = order(p, q); const ok = !a || b; const color = ok ? 'green' : 'bad';
  return <>
    <Stage h={266} label={`${sentence} ${name} bunu ${ok ? 'bozmuyor' : 'bozuyor'}`}>
      <circle cx="150" cy="134" r="120" fill={!ok ? soft('bad', 30) : soft('blue', s.yer === 'halka' ? 34 : 14)} stroke={tone('blue')} strokeWidth="3" /><circle cx="150" cy="168" r="64" fill={soft('green', s.yer === 'ic' ? 44 : 22)} stroke={tone('green')} strokeWidth="3" />
      <T x={150} y={48} size={16} bold color="blue">Ege</T><T x={150} y={136} size={15} bold color="green">İzmir</T>
      {Object.entries(WHO).map(([k, [, , , x, y]]) => <g key={k} className="mx-tap" onClick={() => set({ yer: k })}><circle cx={x} cy={y} r="22" fill="transparent" /><Dot ms={600} x={x} y={y} r={k === s.yer ? 13 : 8} color={k === s.yer ? (ok ? 'navy' : 'bad') : 'slate'} hollow={k !== s.yer} /></g>)}
      <T x={432} y={40} size={17} bold color={ok ? 'navy' : 'bad'}>{name}</T>
      <T x={432} y={80} size={14}>İzmirli mi? <tspan fontWeight="700" fill={tone('green')}>p ≡ {p}</tspan></T><T x={432} y={114} size={14}>Egeli mi? <tspan fontWeight="700" fill={tone('blue')}>q ≡ {q}</tspan></T>
      <Line from={[336, 130]} to={[528, 130]} color="line" /><T x={432} y={164} size={18} bold color={color}>{plain} ≡ {+Boolean(ok)}</T><T x={432} y={200} size={15} bold color={color}>{ok ? 'bozmuyor ✓' : 'cümleyi bozuyor ✗'}</T>
    </Stage>
    <Pills label="Cümle" value={s.cumle} onChange={(v) => set({ cumle: v })} options={[['asil', 'asıl'], ['karsit', 'karşıt'], ['ters', 'ters'], ['kt', 'karşıt ters']]} />
    <Pills label="Kişi" value={s.yer} onChange={(v) => set({ yer: v })} options={[['ic', 'İzmirli'], ['halka', 'Manisalı'], ['dis', 'Ankaralı']]} />
    <Live color={color}>{`“${sentence}” ($${math}$) ${name} için $${a} \\Rightarrow ${b} \\equiv ${+Boolean(ok)}$.`}</Live>
  </>;
}

const NUMBERS = Array.from({ length: 24 }, (_, i) => i + 1);
/** 1–24 tablosu: yalnız p mavi, yalnız q kırmızı, ikisi birden yeşil. */
function Sayilar({ s, set }) {
  const [P, Q] = [KATLAR[s.p], KATLAR[s.q]]; const only = (f, g) => NUMBERS.filter((x) => f(x) && !g(x)); const [blue, red] = [only(P[1], Q[1]), only(Q[1], P[1])]; const both = NUMBERS.filter((x) => P[1](x) && Q[1](x)).length; const [there, back] = [holds(s.p, s.q), holds(s.q, s.p)];
  return <>
    <Stage h={258} label={`Yalnız p ${blue.length}, yalnız q ${red.length}, ikisi ${both} sayı`}>
      {NUMBERS.map((x, i) => { const [a, b] = [P[1](x), Q[1](x)]; return <Tile key={x} x={19 + (i % 8) * 66} y={8 + Math.floor(i / 8) * 50} w={60} h={44} color={a && b ? 'green' : a ? 'blue' : b ? 'red' : 'line'} strong={a || b} ink={a || b ? undefined : 'slate'} label={x} size={16} />; })}
      <T x={280} y={188} size={15} bold><tspan fill={tone('blue')}>yalnız p {blue.length}</tspan> · <tspan fill={tone('red')}>yalnız q {red.length}</tspan> · <tspan fill={tone('green')}>ikisi {both}</tspan></T>
      {[['p ⇒ q', there], ['q ⇒ p', back], ['p ⇔ q', there && back]].map(([t, v], i) => <Tile key={t} x={15 + i * 180} y={208} w={170} h={42} color={v ? 'green' : 'bad'} strong={i === 2} label={`${t} ${v ? '✓' : '✗'}`} size={17} />)}
    </Stage>
    <Pills label="p:" value={s.p} onChange={(v) => set({ p: v })} options={['4', '6', '3'].map((k) => [k, KATLAR[k][0]])} />
    <Pills label="q:" value={s.q} onChange={(v) => set({ q: v })} options={['2', '23', '12'].map((k) => [k, KATLAR[k][0]])} />
    <Live color={there && back ? 'green' : 'navy'}>{there && back ? 'İki özellik aynı sayıları boyuyor: $p \\Leftrightarrow q$ doğru.' : [there ? '$p \\Rightarrow q$ doğru.' : `$p \\Rightarrow q$ yanlış: ${blue[0]} bozuyor.`, back ? '$q \\Rightarrow p$ doğru.' : `$q \\Rightarrow p$ yanlış: ${red[0]} bozuyor.`].join(' ')}</Live>
  </>;
}

const PLAIN = { a: 'x² ≥ 0', b: 'x² ≥ x', c: 'x² = x', d: 'x + 5 < 0' };
/** Kümedeki her sayı iddiayla sınanır; dokunulan sayı kümeden çıkar. */
function Kume({ s, set }) {
  const [math, f] = CLAIMS[s.claim]; const list = kept(s); const [all, some] = [list.every(f), list.some(f)]; const bad = list.filter((x) => !f(x)); const good = list.filter(f); const name = (x) => (x === 0.5 ? '1/2' : say(x));
  const flip = (i) => { const out = s.out.includes(i) ? s.out.filter((x) => x !== i) : [...s.out, i]; if (out.length < SET.length) set({ out }); };
  return <>
    <Stage h={236} label={`${PLAIN[s.claim]}: ${good.length} sayı sağlıyor, ${bad.length} sayı sağlamıyor`}>
      <T x={280} y={30} size={20} bold>{PLAIN[s.claim]}</T>
      {SET.map((x, i) => { const out = s.out.includes(i); const v = f(x); return <g key={x} className="mx-tap" onClick={() => flip(i)} style={{ transform: `translateY(${out ? 16 : 0}px)`, transition: 'transform .3s' }}><Tile x={14 + i * 90} y={50} w={82} h={72} color={out ? 'slate' : v ? 'green' : 'bad'} strong={!out} dashed={out} opacity={out ? 0.55 : 1} label={name(x)} size={18} />
        <T x={55 + i * 90} y={150} size={15} bold color={out ? 'slate' : v ? 'green' : 'bad'}>{out ? 'çıktı' : v ? '✓' : '✗'}</T></g>; })}
      {[['her x', all], ['en az bir x', some]].map(([t, v], i) => <Tile key={t} x={14 + i * 270} y={180} w={262} h={46} color={v ? 'green' : 'bad'} label={`${t}: ${v ? 'doğru ✓' : 'yanlış ✗'}`} size={16} />)}
    </Stage>
    <Pills label="İddia" value={s.claim} onChange={(v) => set({ claim: v, out: [] })} options={Object.entries(CLAIMS).map(([k, [t]]) => [k, `$${t}$`])} />
    <Live color={all ? 'green' : 'navy'}>{`$${math}$: ${all ? `kalan ${list.length} sayının hepsi sağlıyor; “her” doğru.` : some ? `${bad.map(name).join(', ')} sağlamıyor, bu yüzden “her” yanlış; ${name(good[0])} sağladığı için “en az bir” doğru.` : 'hiçbiri sağlamıyor; “en az bir” de yanlış.'}`}</Live>
  </>;
}

export default { soz: Soz, halka: Halka, sayilar: Sayilar, kume: Kume };
