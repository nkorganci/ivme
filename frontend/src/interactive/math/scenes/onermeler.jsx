import { Line, Live, Pills, Stage, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { envs, form, symbol, truth } from '../logic.js';
import { TREES, leftOf, rightOf } from '../topics/onermeler.js';

const SIGN = { ve: '∧', veya: '∨', yada: '⊻' };
const keyOf = (s) => `${s.bag}${+s.p}${+s.q}`;
const wire = (on) => (on ? 'warn' : 'slate');

/** Basılı kol yolu kapatır; kolun iki ucu sabittir. */
function Lever({ from, to, open, on, onClick, live }) {
  const target = on ? to : open; const angle = (Math.atan2(target[1] - from[1], target[0] - from[0]) * 180) / Math.PI; const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  return <g className="mx-tap" onClick={onClick}>
    <rect x={Math.min(from[0], to[0]) - 14} y={Math.min(from[1], to[1], open[1]) - 12} width={Math.abs(to[0] - from[0]) + 28} height={Math.max(from[1], to[1], open[1]) - Math.min(from[1], to[1], open[1]) + 30} fill="transparent" />
    <g style={{ transform: `translate(${from[0]}px, ${from[1]}px) rotate(${angle}deg)`, transition: 'transform .28s' }}><line x1="0" y1="0" x2={len} y2="0" stroke={tone(live ? 'warn' : 'navy')} strokeWidth="7" strokeLinecap="round" /></g>
    <circle cx={from[0]} cy={from[1]} r="7" fill={tone('navy')} /></g>;
}

/** Arka arkaya (ve), yan yana (veya) ya da merdiven (ya da) bağlı iki düğme. */
function Devre({ s, set }) {
  const { bag } = s; const [p, q] = [Boolean(s.p), Boolean(s.q)]; const y = 112; const lit = truth([bag, 'p', 'q'], s); const go = (patch) => { const next = { ...s, ...patch }; set({ ...patch, seen: [...new Set([...s.seen, keyOf(s), keyOf(next)])] }); };
  const flipP = () => go({ p: +!p }); const flipQ = () => go({ q: +!q }); const name = (x, at, n, v) => <T x={x} y={at} dy=".35em" size={15} bold color={v ? 'warn' : 'navy'}>{n} ≡ {+v}</T>;
  const seen = new Set([...s.seen, keyOf(s)]);
  return <>
    <Stage h={272} label={`p ${+p}, q ${+q}: lamba ${lit ? 'yanıyor' : 'sönük'}`}>
      <T x={280} y={26} size={18} bold>p {SIGN[bag]} q ≡ {+p} {SIGN[bag]} {+q} ≡ <tspan fill={tone(lit ? 'warn' : 'navy')}>{+lit}</tspan></T>
      <path d={`M500,138V198H22V${y}H34`} fill="none" stroke={tone(wire(lit))} strokeWidth="3" /><path d={`M36,${y - 22}v44M48,${y - 11}v22`} stroke={tone('navy')} strokeWidth="5" strokeLinecap="round" />
      {bag === 've' && <><Line from={[50, y]} to={[128, y]} color="warn" width={3} /><Line from={[198, y]} to={[290, y]} color={wire(p)} width={3} /><Line from={[360, y]} to={[474, y]} color={wire(lit)} width={3} />
        <Lever from={[128, y]} to={[198, y]} open={[188, y - 38]} on={p} live={p} onClick={flipP} /><Lever from={[290, y]} to={[360, y]} open={[350, y - 38]} on={q} live={lit} onClick={flipQ} />{name(163, y + 28, 'p', p)}{name(325, y + 28, 'q', q)}</>}
      {bag === 'veya' && <><Line from={[50, y]} to={[130, y]} color="warn" width={3} /><Line from={[130, 82]} to={[130, 156]} color="warn" width={3} />
        {[[82, p, flipP, 'p'], [156, q, flipQ, 'q']].map(([h, v, f, n]) => <g key={n}><Line from={[130, h]} to={[212, h]} color="warn" width={3} /><Line from={[282, h]} to={[400, h]} color={wire(v)} width={3} /><Lever from={[212, h]} to={[282, h]} open={[274, h - 32]} on={v} live={v} onClick={f} />{name(336, h + 20, n, v)}</g>)}
        <Line from={[400, 82]} to={[400, y]} color={wire(p)} width={3} /><Line from={[400, 156]} to={[400, y]} color={wire(q)} width={3} /><Line from={[400, y]} to={[474, y]} color={wire(lit)} width={3} /></>}
      {bag === 'yada' && <><Line from={[50, y]} to={[130, y]} color="warn" width={3} /><Line from={[206, 76]} to={[344, 76]} color={wire(!p)} width={3} /><Line from={[206, 148]} to={[344, 148]} color={wire(p)} width={3} /><Line from={[420, y]} to={[474, y]} color={wire(lit)} width={3} />
        <Lever from={[130, y]} to={[206, 148]} open={[206, 76]} on={p} live onClick={flipP} /><Lever from={[420, y]} to={[344, 76]} open={[344, 148]} on={q} live={lit} onClick={flipQ} />{name(104, y + 48, 'p', p)}{name(448, y + 48, 'q', q)}</>}
      {lit && [0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={500 + 33 * Math.cos((a * Math.PI) / 180)} y1={y + 33 * Math.sin((a * Math.PI) / 180)} x2={500 + 44 * Math.cos((a * Math.PI) / 180)} y2={y + 44 * Math.sin((a * Math.PI) / 180)} stroke={tone('warn')} strokeWidth="4" strokeLinecap="round" />)}
      <circle cx={500} cy={y} r="26" fill={lit ? tone('warn') : 'var(--surface)'} stroke={tone(lit ? 'warn' : 'navy')} strokeWidth="3" /><path d={`M490,${y + 10}v-10l5,-8 5,8 5,-8 5,8v10`} fill="none" stroke={tone(lit ? 'surface' : 'navy')} strokeWidth="2.4" />
      {envs(['p', 'q']).map((e, i) => { const k = keyOf({ bag, ...e }); const v = truth([bag, 'p', 'q'], e); const open = seen.has(k); return <Tile key={k} x={12 + i * 136} y={222} w={128} h={38} color={open && v ? 'warn' : 'navy'} strong={e.p === p && e.q === q} dashed={!open} label={`${+e.p} ${SIGN[bag]} ${+e.q} ≡ ${open ? +v : '?'}`} size={14} />; })}
    </Stage>
    {bag !== 'yada' && <Pills label="Bağlantı" value={bag} onChange={(v) => set({ bag: v })} options={[['ve', 've: arka arkaya'], ['veya', 'veya: yan yana']]} />}
    <Tools><Switch label={bag === 'yada' ? 'Alttaki düğme ($p$)' : '$p$ basılı'} checked={p} onChange={flipP} /><Switch label={bag === 'yada' ? 'Üstteki düğme ($q$)' : '$q$ basılı'} checked={q} onChange={flipQ} /></Tools>
    <Live color={lit ? 'warn' : 'navy'}>{bag === 've' ? (lit ? 'İki düğme de basılı; yol kesintisiz: $1 \\wedge 1 \\equiv 1$.' : `Yol ${!p ? '$p$’de' : '$q$’da'} kesik: $${+p} \\wedge ${+q} \\equiv 0$.`) : bag === 'veya' ? (lit ? `${p && q ? 'İki yol da' : `${p ? 'Üst' : 'Alt'} yol`} açık: $${+p} \\vee ${+q} \\equiv 1$.` : 'İki yol da kesik: $0 \\vee 0 \\equiv 0$.') : `Değerler ${p === q ? 'aynı; kollar farklı tellerde' : 'farklı; kollar aynı telde buluştu'}: $${+p} \\veebar ${+q} \\equiv ${+lit}$.`}</Live>
  </>;
}

const text = (x) => form(x).replaceAll('\\wedge', '∧').replaceAll('\\vee', '∨').replaceAll("'", '′');
/** Dört durum dört kutu; ifade 1 olduğu kutuları boyar. */
function Harita({ s, set }) {
  const [L, R] = [leftOf(s), rightOf(s)]; const rows = envs(['p', 'q']); const hit = rows.filter((e) => truth(L, e) === truth(R, e)).length; const ok = hit === 4;
  const map = (x0, f, color) => <g>
    <T x={x0 + 76} y={30} size={18} bold color={color}>{text(f)}</T>
    {[['p', 38], ['p′', 114]].map(([t, dx]) => <T key={t} x={x0 + dx} y={64} size={15} bold>{t}</T>)}{[['q', 104], ['q′', 164]].map(([t, y]) => <T key={t} x={x0 - 16} y={y} dy=".35em" size={15} bold anchor="end">{t}</T>)}
    {rows.map((e) => { const v = truth(f, e); return <g key={keyOf({ bag: '', ...e })}><rect x={x0 + (e.p ? 0 : 76)} y={e.q ? 74 : 134} width={76} height={60} fill={v ? soft(color, 62) : 'var(--surface)'} stroke={tone('navy')} strokeWidth="2" /><T x={x0 + (e.p ? 38 : 114)} y={e.q ? 104 : 164} dy=".35em" size={17} bold color={v ? 'ink' : 'slate'}>{+v}</T></g>; })}</g>;
  return <>
    <Stage h={250} label={`${text(L)} ile ${text(R)}: 4 kutunun ${hit} tanesi aynı`}>
      {map(66, L, 'blue')}{map(350, R, 'red')}<T x={284} y={134} dy=".35em" size={34} bold color={ok ? 'green' : 'bad'}>{ok ? '≡' : '≢'}</T>
      <T x={280} y={226} size={17} bold color={ok ? 'green' : 'ink'}>{ok ? 'dört kutu da aynı: denk ✓' : `dört kutunun ${hit} tanesi aynı`}</T>
    </Stage>
    <Pills label="Soldaki" value={s.sol} onChange={(v) => set({ sol: v })} options={[['ve', "$(p \\wedge q)'$"], ['veya', "$(p \\vee q)'$"]]} />
    <Tools><Switch label="$p$ yerine $p'$" checked={Boolean(s.np)} onChange={(v) => set({ np: +v })} /><Switch label="$q$ yerine $q'$" checked={Boolean(s.nq)} onChange={(v) => set({ nq: +v })} /></Tools>
    <Pills label="Sağdaki bağlaç" value={s.bag} onChange={(v) => set({ bag: v })} options={[['ve', '$\\wedge$ ve'], ['veya', '$\\vee$ veya']]} />
    <Live color={ok ? 'green' : 'navy'}>{ok ? `$${form(L)} \\equiv ${form(R)}$: iki harf değillendi, bağlaç değişti.` : `$${form(L)}$ ${rows.filter((e) => truth(L, e)).length} kutu, $${form(R)}$ ${rows.filter((e) => truth(R, e)).length} kutu boyuyor.`}</Live>
  </>;
}

const NODES = {
  a: [['p', 'p', 60, 66], ['q', 'q', 60, 142], ['r', 'r', 60, 220], ['nq', ['degil', 'q'], 172, 142, ['q'], 'değil'], ['or', TREES.a[1][1], 284, 104, ['p', 'nq'], '∨'], ['not', TREES.a[1], 390, 104, ['or'], 'değil'], ['end', TREES.a, 496, 162, ['not', 'r'], '∧']],
  b: [['p', 'p', 60, 66], ['q', 'q', 60, 142], ['r', 'r', 60, 220], ['and', TREES.b[1], 220, 104, ['p', 'q'], '∧'], ['nr', TREES.b[2], 220, 220, ['r'], 'değil'], ['end', TREES.b, 420, 162, ['and', 'nr'], '∨']],
};
/** Yapraktan sonuca ifade ağacı; yeşil dal 1 taşır. */
function Agac({ s, set }) {
  const nodes = NODES[s.f]; const at = Object.fromEntries(nodes.map((n) => [n[0], n])); const end = truth(TREES[s.f], s);
  return <>
    <Stage h={258} label={`${text(TREES[s.f])} ifadesinin değeri ${+end}`}>
      <T x={300} y={28} size={18} bold>{text(TREES[s.f])} ≡ <tspan fill={tone(end ? 'green' : 'red')}>{+end}</tspan></T>
      {nodes.flatMap(([id, , x, y, from = []]) => from.map((k) => <Line key={`${id}${k}`} from={[at[k][2], at[k][3]]} to={[x, y]} color={truth(at[k][1], s) ? 'green' : 'slate'} width={truth(at[k][1], s) ? 5 : 2.4} />))}
      {nodes.map(([id, x, cx, cy, from, sign]) => { const v = truth(x, s); const leaf = !from; const r = id === 'end' ? 27 : 22; return <g key={id} className={leaf ? 'mx-tap' : undefined} onClick={leaf ? () => set({ [id]: +!v }) : undefined}><circle cx={cx} cy={cy} r={r} fill={v ? tone('green') : soft('slate', 22)} stroke={tone(v ? 'green' : 'slate')} strokeWidth="2.6" /><T x={cx} y={cy} dy=".35em" size={16} bold color={v ? 'surface' : 'ink'}>{+v}</T>
        <T x={leaf ? cx - 30 : cx} y={leaf ? cy : cy - r - 9} dy={leaf ? '.35em' : undefined} anchor={leaf ? 'end' : 'middle'} size={leaf ? 17 : 15} bold color={leaf ? 'navy' : 'purple'}>{leaf ? id : sign}</T></g>; })}
    </Stage>
    <Pills label="İfade" value={s.f} onChange={(v) => set({ f: v })} options={Object.entries(TREES).map(([k, f]) => [k, `$${form(f)}$`])} />
    <Tools>{['p', 'q', 'r'].map((n) => <Switch key={n} label={`$${n} \\equiv 1$`} checked={Boolean(s[n])} onChange={(v) => set({ [n]: +v })} />)}</Tools>
    <Live color={end ? 'green' : 'navy'}>{`$${form(TREES[s.f], s)} \\equiv ${+end}$. Son bağlaç $${symbol(TREES[s.f][0])}$: ${s.f === 'a' ? (end ? 'iki kol da 1.' : 'bir kol 0 olduğu için sonuç 0.') : end ? 'bir kol 1 olduğu için sonuç 1.' : 'iki kol da 0.'}`}</Live>
  </>;
}

export default { devre: Devre, merdiven: Devre, harita: Harita, agac: Agac };
