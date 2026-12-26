import { Act, Arrow, Dot, Handle, Line, Live, Move, Pills, Stage, Stepper, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { range } from '../make.js';
import { DIVIDE, FACTORS, cx, times, turn } from '../topics/karmasik-sayilar.js';

const U = 28; const O = 180; const X = (v) => O + v * U; const Y = (v) => O - v * U;
const plain = (a, b) => cx(a, b).replace(/-/g, '−');
const snap = (v, m) => Math.max(-m, Math.min(m, Math.round(v)));

/** −6…6 karmaşık düzlem; yatay gerçek, dikey sanal eksen. */
const Plane = ({ children }) => <>
  <rect x={X(-6)} y={Y(6)} width={12 * U} height={12 * U} fill={soft('navy', 3)} stroke={tone('line')} strokeWidth="1.4" />
  {range(-5, 5).filter(Boolean).map((v) => <path key={v} d={`M${X(v)},${Y(6)}V${Y(-6)}M${X(-6)},${Y(v)}H${X(6)}`} stroke={tone('line')} strokeWidth="1" />)}
  <Arrow from={[X(-6), O]} to={[X(6.35), O]} color="ink" width={2} head={8} /><Arrow from={[O, Y(-6)]} to={[O, Y(6.35)]} color="ink" width={2} head={8} />
  {[-3, 3].map((v) => <g key={v}><T x={X(v)} y={O + 21} size={12} color="slate">{v < 0 ? '−3' : '3'}</T><T x={O - 9} y={Y(v)} dy=".35em" size={12} color="slate" anchor="end">{v < 0 ? '−3i' : '3i'}</T></g>)}
  <T x={X(5.9)} y={O - 9} size={12} color="slate" anchor="end">gerçek</T><T x={O + 26} y={Y(5.5)} size={12} color="slate" anchor="start">sanal</T>
  {children}
</>;
const Vec = ({ z: [a, b], color, width = 4, dashed }) => <Line from={[O, O]} to={[X(a), Y(b)]} color={color} width={width} dashed={dashed} />;
/** Başlıklı değer kutusu. */
const Card = ({ y, h = 72, color, name, value, strong }) => { const up = y + (h - 72) / 2; return <g><rect x="372" y={y} width="180" height={h} rx="12" fill={strong ? tone(color) : soft(color, 16)} stroke={tone(color)} strokeWidth="2" /><T x={462} y={up + 22} size={12} color={strong ? 'surface' : color}>{name}</T><T x={462} y={up + 60} size={18} bold color={strong ? 'surface' : color}>{value}</T></g>; };
const mult = (p, q) => `${p[0] && p[1] ? `(${cx(...p)})` : cx(...p)} \\cdot (${cx(...q)})`;
const Drag = ({ s, set, ka, kb, m, color, label }) => <Handle x={X(s[ka])} y={Y(s[kb])} color={color} label={label} text={plain(s[ka], s[kb])} onMove={([x, y]) => set({ [ka]: snap((x - O) / U, m), [kb]: snap((O - y) / U, m) })} onStep={(_, [dx, dy]) => set({ [ka]: snap(s[ka] + dx, m), [kb]: snap(s[kb] + dy, m) })} />;

/** i^n: her adım çeyrek tur. */
function Teker({ s, set }) {
  const { n } = s; const r = n % 4; const R = 122; const names = ['1', 'i', '−1', '−i']; const at = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  return <>
    <Stage h={344} label={`i üssü ${n} eşittir ${names[r]}`}>
      <circle cx="172" cy="172" r={R} fill={soft('navy', 5)} stroke={tone('line')} strokeWidth="2" /><Line from={[14, 172]} to={[330, 172]} color="ink" width={1.8} /><Line from={[172, 14]} to={[172, 330]} color="ink" width={1.8} />
      <Move x={172} y={172} rotate={-90 * n} ms={650}><path d={`M0,0H${R - 24}`} stroke={tone('green')} strokeWidth="8" strokeLinecap="round" /><path d={`M${R - 38},-13L${R - 20},0L${R - 38},13`} fill="none" stroke={tone('green')} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /></Move><circle cx="172" cy="172" r="8" fill={tone('ink')} />
      {at.map(([a, b], i) => <g key={i}><circle cx={172 + a * R} cy={172 - b * R} r="25" fill={i === r ? tone('green') : 'var(--surface)'} stroke={tone(i === r ? 'green' : 'slate')} strokeWidth="2.6" /><T x={172 + a * R} y={172 - b * R} dy=".35em" size={16} bold color={i === r ? 'surface' : 'ink'}>{names[i]}</T></g>)}
      {names.map((v, i) => <Tile key={v} x={352} y={14 + i * 56} w={200} h={46} color={i === r ? 'green' : 'slate'} strong={i === r} label={`kalan ${i}:  ${v}`} size={16} rx={11} />)}
      <Tile x={352} y={254} w={200} h={74} color="navy" label={`${n} = 4 · ${Math.floor(n / 4)} + ${r}`} size={16} rx={12} />
    </Stage>
    <Tools><Stepper label="üs $n$" value={n} min={0} max={40} onChange={(v) => set({ n: v })} color="green" /><Act onClick={() => set({ n: Math.min(40, n + 4) })}>Tam tur (+4)</Act></Tools>
    <Live color="green">{n < 4 ? `$i^{${n}} = ${cx(...turn(n))}$. Dört adımda tam tur.` : `$i^{${n}} = i^{${r}} = ${cx(...turn(n))}$. ${Math.floor(n / 4)} tam tur atıldı; sonucu yalnız kalan ${r} belirledi.`}</Live>
  </>;
}

/** z ve w okları; toplam ya da fark uç uca eklenerek bulunur. */
function Duzlem({ s, set }) {
  const { a, b, c, d, is } = s; const k = is === '+' ? 1 : -1; const [p, q] = [a + k * c, b + k * d]; const inside = Math.abs(p) <= 6 && Math.abs(q) <= 6;
  return <>
    <Stage h={362} label={`z = ${plain(a, b)}, w = ${plain(c, d)}, sonuç ${plain(p, q)}`}>
      <Plane>{inside && <><Line from={[X(a), Y(b)]} to={[X(p), Y(q)]} color="red" width={3} dashed /><Vec z={[p, q]} color="green" width={5} /></>}<Vec z={[a, b]} color="blue" /><Vec z={[c, d]} color="red" />
        {inside && <Dot x={X(p)} y={Y(q)} r={11} color="green" />}<Drag s={s} set={set} ka="a" kb="b" m={4} color="blue" label="z" /><Drag s={s} set={set} ka="c" kb="d" m={4} color="red" label="w" /></Plane>
      <Card y={12} h={88} color="blue" name="z" value={plain(a, b)} /><Card y={112} h={88} color="red" name="w" value={plain(c, d)} /><Card y={224} h={120} color="green" strong name={is === '+' ? 'z + w' : 'z − w'} value={plain(p, q)} />
    </Stage>
    <Pills label="İşlem" value={is} onChange={(v) => set({ is: v })} options={[['+', 'topla'], ['-', 'çıkar']]} />
    <Live color="green">{`Gerçek: $${a} ${is} ${c < 0 ? `(${c})` : c} = ${p}$. Sanal: $${b} ${is} ${d < 0 ? `(${d})` : d} = ${q}$.${!p && q ? ' Yalnız sanal.' : !q && p ? ' Yalnız gerçek.' : ''}`}</Live>
  </>;
}

const NAMES = ['i', '−1', '2i', '1 + i'];
/** z’nin sağa ve yukarı parçaları; çarpınca ikisi birlikte döner. */
function Carp({ s, set, go }) {
  const { a, b, t } = s; const w = FACTORS[s.w]; const turnBy = Math.atan2(w[1], w[0]) * t; const grow = 1 + (Math.hypot(...w) - 1) * t; const move = ([x, y]) => [grow * (x * Math.cos(turnBy) - y * Math.sin(turnBy)), grow * (x * Math.sin(turnBy) + y * Math.cos(turnBy))]; const [r1, r2] = times([a, b], w); const done = t > 0.999; const P = (z) => [X(z[0]), Y(z[1])]; const corner = move([a, 0]); const tip = move([a, b]);
  return <>
    <Stage h={362} label={`z = ${plain(a, b)}, çarpan ${NAMES[s.w]}${done ? `, sonuç ${plain(r1, r2)}` : ''}`}>
      <Plane><Line from={P([0, 0])} to={P([a, 0])} color="blue" width={3} dashed opacity={0.5} /><Line from={P([a, 0])} to={P([a, b])} color="red" width={3} dashed opacity={0.5} /><Vec z={[a, b]} color="slate" width={2.4} dashed />
        <Line from={P([0, 0])} to={P(corner)} color="blue" width={6} /><Line from={P(corner)} to={P(tip)} color="red" width={6} /><Line from={P([0, 0])} to={P(tip)} color="green" width={4} /><circle cx={P(tip)[0]} cy={P(tip)[1]} r="11" fill={tone('green')} stroke="var(--surface)" strokeWidth="2.5" />
        {t < 0.001 && <Drag s={s} set={(v) => set({ ...v, t: 0 })} ka="a" kb="b" m={3} color="navy" label="z" />}</Plane>
      <Card y={12} color="navy" name="z" value={plain(a, b)} /><Card y={94} color="warn" name="çarpan" value={NAMES[s.w]} /><Card y={176} h={84} color="green" strong name="çarpım" value={done ? plain(r1, r2) : '?'} />
      <T x={462} y={294} size={13} bold color="blue">sağa giden parça</T><T x={462} y={334} size={13} bold color="red">yukarı giden parça</T>
    </Stage>
    <Pills label="Çarpan" value={s.w} onChange={(v) => set({ w: v, t: 0 })} options={NAMES.map((v, i) => [i, `$${v.replace('−', '-')}$`])} />
    <Tools><Act main disabled={done} onClick={() => (go ? go({ ...s, t: 1 }, 1100) : set({ t: 1 }))}>Çarp</Act><Act disabled={t === 0} onClick={() => set({ t: 0 })}>Geri al</Act><Stepper label="gerçek" value={a} min={-3} max={3} onChange={(v) => set({ a: v, t: 0 })} color="blue" /><Stepper label="sanal" value={b} min={-3} max={3} onChange={(v) => set({ b: v, t: 0 })} color="red" /></Tools>
    <Live color="green">{done ? `$(${cx(...w)}) \\cdot (${cx(a, b)}) = ${cx(r1, r2)}$. ${['Çeyrek tur döndü.', 'Yarım tur döndü.', 'Çeyrek tur döndü ve 2 kat uzadı.', 'Kendisi ile çeyrek tur dönmüş hâlinin toplamı.'][s.w]}` : `$${cx(a, b)}$: ${Math.abs(a)} birim ${a < 0 ? 'sola' : 'sağa'}, ${Math.abs(b)} birim ${b < 0 ? 'aşağı' : 'yukarı'}. Çarpınca nereye gider?`}</Live>
  </>;
}

/** Gerçek eksen ayna; z ile eşleniği. */
function Ayna({ s, set }) {
  const { a, b } = s; const N = a * a + b * b;
  return <>
    <Stage h={362} label={`z = ${plain(a, b)}, eşleniği ${plain(a, -b)}, çarpımları ${N}`}>
      <Plane><rect x={X(-6)} y={O - 4} width={12 * U} height="8" fill={tone('cyan')} opacity=".35" /><Line from={[X(a), Y(b)]} to={[X(a), Y(-b)]} color="slate" width={2.4} dashed /><Vec z={[a, b]} color="blue" /><Vec z={[a, -b]} color="purple" />
        <Dot x={X(a)} y={Y(-b)} r={11} color="purple" />{Math.abs(2 * a) <= 6 && <Dot x={X(2 * a)} y={O} r={8} color="warn" />}<Drag s={s} set={set} ka="a" kb="b" m={5} color="blue" label="z" /></Plane>
      <Card y={12} color="blue" name="z" value={plain(a, b)} /><Card y={94} color="purple" name="eşleniği" value={plain(a, -b)} /><Card y={176} color="warn" name="toplamları" value={plain(2 * a, 0)} />
      <Card y={258} h={92} color="green" strong name="çarpımları" value={`${a * a} + ${b * b} = ${N}`} />
    </Stage>
    <Tools><Stepper label="gerçek kısım" value={a} min={-5} max={5} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="sanal kısım" value={b} min={-5} max={5} onChange={(v) => set({ b: v })} color="red" /></Tools>
    <Live color="green">{`$z + \\bar{z} = ${2 * a}$, $z \\cdot \\bar{z} = ${a < 0 ? `(${a})` : a}^2 + ${b < 0 ? `(${b})` : b}^2 = ${N}$. İkisi de gerçek: $i$ kalmadı.`}</Live>
  </>;
}

/** Bölme: q·w noktası z halkasına oturmalı. */
function Bolme({ s, set }) {
  const { soru, a, b } = s; const { z, w } = DIVIDE[soru]; const r = times([a, b], w); const hit = r[0] === z[0] && r[1] === z[1]; const inside = r.every((v) => Math.abs(v) <= 6);
  return <>
    <Stage h={362} label={`q = ${plain(a, b)}, q çarpı w = ${plain(...r)}, hedef ${plain(...z)}`}>
      <Plane><circle cx={X(z[0])} cy={Y(z[1])} r="19" fill={soft('red', 20)} stroke={tone('red')} strokeWidth="4" strokeDasharray={hit ? undefined : '7 5'} /><Vec z={[a, b]} color="blue" width={3} />
        {inside && <><Vec z={r} color="green" width={4} /><Dot x={X(r[0])} y={Y(r[1])} r={11} color="green" /></>}<Drag s={s} set={set} ka="a" kb="b" m={5} color="blue" label="q" /></Plane>
      <Card y={12} color="red" name="hedef z" value={plain(...z)} /><Card y={94} color="slate" name="w" value={plain(...w)} /><Card y={176} color="blue" name="q" value={plain(a, b)} />
      <Card y={258} h={92} color={hit ? 'green' : 'navy'} strong name="q · w" value={plain(...r)} />
    </Stage>
    <Pills label="Soru" value={soru} onChange={(v) => set({ soru: v, a: 2, b: 0 })} options={DIVIDE.map((x, i) => [i, `$\\dfrac{${cx(...x.z)}}{${cx(...x.w)}}$`])} />
    <Tools><Stepper label="$q$ gerçek" value={a} min={-5} max={5} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="$q$ sanal" value={b} min={-5} max={5} onChange={(v) => set({ b: v })} color="red" /></Tools>
    <Live color={hit ? 'green' : 'navy'}>{hit ? `Oturdu: $${mult([a, b], w)} = ${cx(...z)}$, öyleyse $\\dfrac{${cx(...z)}}{${cx(...w)}} = ${cx(a, b)}$.` : `$${mult([a, b], w)} = ${cx(...r)}$. Hedef $${cx(...z)}$.${inside ? '' : ' Nokta çerçevenin dışında.'}`}</Live>
  </>;
}

export default { teker: Teker, duzlem: Duzlem, carp: Carp, ayna: Ayna, bolme: Bolme };
