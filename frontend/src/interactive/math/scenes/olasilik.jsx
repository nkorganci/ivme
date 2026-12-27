import { useMemo } from 'react';
import { Act, Line, Live, Pills, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { about, range, rat, tex } from '../make.js';
import { afterFive, cells, draw, heads, kart, six, toss } from '../topics/olasilik.js';

const cut = (n, d) => { const r = rat(n, d); return r.d === d ? '' : ` = ${r.n}/${r.d}`; };
const frac = (n, d) => { const r = rat(n, d); return `\\dfrac{${n}}{${d}}${r.d === d ? '' : ` = ${tex(r)}`}`; };

/** 36 eş olası kutu; sağda aynı kutular toplama göre üst üste. */
function Zarlar({ s, set }) {
  const { olay, t } = s; const lit = cells(s); const on = (m, k) => lit.some(([a, b]) => a === m && b === k); const X = (m) => 5 + m * 40; const Y = (k) => 5 + (k - 1) * 40 + 40; const sums = range(2, 12);
  return <>
    <Stage h={378} label={`36 kutunun ${lit.length} tanesi yanıyor`}>
      {range(1, 6).map((v) => <g key={v}><Tile x={X(v) + 3} y={6} w={33} h={32} color="blue" strong label={v} size={15} rx={8} /><Tile x={6} y={Y(v) + 3} w={33} h={33} color="red" strong label={v} size={15} rx={8} /></g>)}
      {range(1, 6).flatMap((k) => range(1, 6).map((m) => <g key={`${m}${k}`} className="mx-tap" onClick={() => set({ olay: 'toplam', t: m + k })}><rect x={X(m)} y={Y(k)} width="39" height="39" rx="6" fill={on(m, k) ? tone('green') : soft('slate', 12)} stroke="var(--surface)" strokeWidth="1.5" /><T x={X(m) + 19.5} y={Y(k) + 19.5} dy=".35em" size={13} bold={on(m, k)} color={on(m, k) ? 'surface' : 'slate'}>{m + k}</T></g>))}
      <T x={430} y={108} size={13} bold color="slate">toplama göre</T>
      {sums.map((v) => { const list = range(1, 6).filter((m) => v - m >= 1 && v - m <= 6); const x = 306 + (v - 2) * 22.6; const show = v % 2 === 0 || (olay === 'toplam' && v === t); return <g key={v} className="mx-tap" onClick={() => set({ olay: 'toplam', t: v })}><rect x={x} y="120" width="22.6" height="190" fill="transparent" />
        {list.map((m, i) => <rect key={m} x={x + 1} y={262 - i * 24} width="20.6" height="22" rx="4" fill={on(m, v - m) ? tone('green') : soft('slate', 26)} />)}{show && <T x={x + 11} y={305} size={12} bold={olay === 'toplam' && v === t} color={olay === 'toplam' && v === t ? 'green' : 'slate'}>{v}</T>}</g>; })}
      <Tile x={6} y={322} w={548} h={50} color="green" strong label={`${lit.length} kutu : 36 kutu${cut(lit.length, 36)}`} size={18} rx={12} />
    </Stage>
    <Pills label="Olay" value={olay} onChange={(v) => set({ olay: v })} options={[['toplam', 'toplam'], ['cift', 'ikisi aynı'], ['buyuk', 'mavi büyük']]} />
    {olay === 'toplam' && <Tools><Stepper label="toplam" value={t} min={2} max={12} onChange={(v) => set({ t: v })} color="green" /></Tools>}
    <Live color="green">{`${olay === 'toplam' ? `Toplam ${t}` : olay === 'cift' ? 'İki zar aynı' : 'Mavi, kırmızıdan büyük'}: $${frac(lit.length, 36)}$.`}</Live>
  </>;
}

const X0 = 56; const X1 = 546; const Y = (r) => 236 - r * 180;
/** Tura oranı atış atış; “iz” açıkken 5 turadan hemen sonraki atışlar noktalanır. */
function Para({ s, set, go }) {
  const { tohum, iz } = s; const n = Math.max(1, Math.round(s.n)); const list = useMemo(() => toss(tohum), [tohum]);
  const sums = useMemo(() => { let t = 0; return list.map((x) => { t += x; return t; }); }, [list]); const next = afterFive(list, n); const up = next.filter((i) => list[i]).length;
  const px = (i) => X0 + ((X1 - X0) * i) / n; const step = Math.max(1, Math.floor(n / 240)); const at = [...range(1, n, step), n]; const h = heads(list, n); const last = range(Math.max(0, n - 12), n - 1);
  return <>
    <Stage h={iz ? 384 : 330} label={`${n} atışta ${h} tura, oran ${say(h / n, 3)}`}>
      {last.map((i, j) => <g key={i}><circle cx={64 + j * 40} cy="22" r="16" fill={list[i] ? tone('warn') : soft('slate', 30)} stroke={tone(list[i] ? 'warn' : 'slate')} strokeWidth="2" /><T x={64 + j * 40} y={22} dy=".35em" size={13} bold color={list[i] ? 'surface' : 'ink'}>{list[i] ? 'T' : 'Y'}</T></g>)}
      {[0, 0.5, 1].map((v) => <g key={v}><Line from={[X0, Y(v)]} to={[X1, Y(v)]} color={v === 0.5 ? 'green' : 'line'} width={v === 0.5 ? 2.6 : 1.6} dashed={v === 0.5} /><T x={X0 - 8} y={Y(v)} dy=".35em" size={13} anchor="end" color={v === 0.5 ? 'green' : 'slate'} bold={v === 0.5}>{say(v)}</T></g>)}
      <polyline points={at.map((i) => `${px(i)},${Y(sums[i - 1] / i)}`).join(' ')} fill="none" stroke={tone('blue')} strokeWidth="3" strokeLinejoin="round" />
      {iz === 1 && next.map((i) => <circle key={i} cx={px(i + 1)} cy={Y(sums[i] / (i + 1))} r="5.5" fill={tone(list[i] ? 'warn' : 'slate')} stroke="var(--surface)" strokeWidth="1.5" />)}
      <circle cx={X1} cy={Y(h / n)} r="7" fill={tone('blue')} />
      <T x={X0} y={262} size={13} color="slate">0</T><T x={X1} y={262} size={13} color="slate" anchor="end">{`${n}. atış`}</T>
      <Tile x={8} y={274} w={544} h={48} color="blue" strong label={`${h} tura : ${n} atış = ${say(h / n, 3)}`} size={18} rx={12} />
      {iz === 1 && <Tile x={8} y={330} w={544} h={48} color="warn" label={next.length ? `5 turadan sonra: ${up} tura, ${next.length - up} yazı` : '5 tura üst üste gelmedi'} size={17} rx={12} />}
    </Stage>
    <Pills label="Atış" value={s.n} onChange={(v) => (go ? go({ ...s, n: v }, 1400) : set({ n: v }))} options={[[10, '10'], [100, '100'], [1000, '1000']]} />
    <Tools><Act main onClick={() => set({ tohum: (tohum % 400) + 1 })}>Yeni deneme</Act><Switch label="5 turadan sonrası" checked={iz === 1} onChange={(v) => set({ iz: v ? 1 : 0 })} /></Tools>
    <Live color="blue">{iz === 1 && next.length ? `5 tura üst üste ${next.length} kez geldi; hemen ardından ${up} tura, ${next.length - up} yazı. Sıra yazıya geçmiyor.` : `Oran 0,5’ten ${about(Math.abs(h / n - 0.5), 3)} uzak.${n < 50 ? ' Az atışta bu fark büyük olabilir.' : ''}`}</Live>
  </>;
}

/** 1–30 kartları: a’nın katları mavi, b’nin katları kırmızı, ikisi birden mor. */
function Kart({ s, set }) {
  const { a, b } = s; const { A, B, AB } = kart(a, b); const u = A.length + B.length - AB.length; const row = [[A.length, 'blue', 14], [B.length, 'red', 150], [AB.length, 'purple', 286], [u, 'green', 422]];
  return <>
    <Stage h={302} label={`Mavi ${A.length}, kırmızı ${B.length}, ortak ${AB.length} kart; birleşim ${u}`}>
      {range(1, 30).map((v, i) => { const [p, q] = [v % a === 0, v % b === 0]; const color = p && q ? 'purple' : p ? 'blue' : q ? 'red' : 'slate'; return <Tile key={v} x={8 + (i % 10) * 54.6} y={6 + Math.floor(i / 10) * 57} w={50} h={51} color={color} strong={p || q} label={v} size={16} rx={9} opacity={p || q ? 1 : 0.55} />; })}
      {row.map(([v, color, x]) => <Tile key={color} x={x} y={186} w={x === 422 ? 130 : 104} h={48} color={color} strong={color === 'green'} label={v} size={20} rx={11} />)}
      {[['+', 134], ['−', 270], ['=', 406]].map(([c, x]) => <T key={c} x={x} y={210} dy=".35em" size={20} bold>{c}</T>)}
      <Tile x={14} y={246} w={538} h={50} color="green" strong label={`${u} kart : 30 kart${cut(u, 30)}`} size={18} rx={12} />
    </Stage>
    <Tools><Stepper label="mavi: katları" value={a} min={2} max={7} onChange={(v) => set({ a: v })} color="blue" /><Stepper label="kırmızı: katları" value={b} min={2} max={7} onChange={(v) => set({ b: v })} color="red" /></Tools>
    <Live color={AB.length ? 'purple' : 'green'}>{!AB.length ? `Ortak kart yok, olaylar ayrık: $${A.length} + ${B.length} = ${u}$.` : a !== b && (AB.length === A.length || AB.length === B.length) ? `Bir renk öbürünün içinde: ortak kart ${AB.length}, birleşim ${u}.` : `Mor ${AB.length} kart iki sayımda da var; bir kez çıkar: $${A.length} + ${B.length} - ${AB.length} = ${u}$.`}</Live>
  </>;
}

const yuzde = (p) => `%${Math.round(100 * p)}`;
/** Her satır bir zar daha: gri (hiç 6 yok) parçanın altıda biri yeşile döner. */
function Alti({ s, set }) {
  const { n } = s; const p = six(n); const W = 528; const x = (v) => 16 + W * v;
  return <>
    <Stage h={352} label={`${n} zarda en az bir 6 gelme olasılığı ${yuzde(p)}`}>
      {range(1, n).map((i) => { const [a, b] = [six(i - 1), six(i)]; const y = 32 + (i - 1) * 17; return <g key={i}><rect x={x(b)} y={y} width={W * (1 - b)} height="15" fill={soft('slate', 34)} /><rect x={x(0)} y={y} width={W * a} height="15" fill={soft('green', 45)} /><rect x={x(a)} y={y} width={W * (b - a)} height="15" fill={tone('green')} /></g>; })}
      {[[0.5, 'yarı'], [0.9, '%90']].map(([v, name]) => <g key={name}><Line from={[x(v), 26]} to={[x(v), 288]} color="ink" width={2} dashed /><T x={x(v)} y={20} size={13} bold>{name}</T></g>)}
      <Tile x={8} y={298} w={268} h={48} color="slate" label={`hiç 6 yok: ${yuzde(1 - p)}`} size={16} rx={12} /><Tile x={284} y={298} w={268} h={48} color="green" strong label={`en az bir 6: ${yuzde(p)}`} size={16} rx={12} />
    </Stage>
    <Tools><Stepper label="zar" value={n} min={1} max={15} onChange={(v) => set({ n: v })} color="green" /></Tools>
    <Live color="green">{n === 1 ? 'Bir zar: 6 gelme olasılığı $\\dfrac{1}{6}$.' : `$1 - \\left(\\dfrac{5}{6}\\right)^{${n}} \\approx ${tex(p, 2)}$. ${n >= 6 ? `Toplayan ($${n} \\cdot \\dfrac{1}{6}$), birden çok 6 gelenleri tekrar tekrar sayar.` : `${n}. zar yalnız kalan gri parçayı böldü.`}`}</Live>
  </>;
}

const MODE = { sirali: 'art arda, geri koymadan', ayni: 'aynı anda', geri: 'art arda, geri koyarak' };
/** Satır birinci, sütun ikinci top; sayılmayan kutular soluk kalır. */
function Torba({ s, set }) {
  const { k, m, mod, olay } = s; const n = k + m; const { all, hit } = draw(s); const c = Math.min(48, 246 / n); const has = (list, i, j) => list.some(([a, b]) => a === i && b === j); const ball = (i) => tone(i < k ? 'red' : 'blue'); const X = (j) => 44 + j * c; const Yc = (i) => 44 + i * c;
  return <>
    <Stage h={298} label={`${k} kırmızı, ${m} mavi top; ${MODE[mod]}: ${hit.length} uygun kutu, ${all.length} kutu`}>
      {range(0, n - 1).map((i) => <g key={i}><circle cx={X(i) + c / 2} cy="22" r="13" fill={ball(i)} /><circle cx="22" cy={Yc(i) + c / 2} r="13" fill={ball(i)} /></g>)}
      {range(0, n - 1).flatMap((i) => range(0, n - 1).map((j) => { const counted = has(all, i, j); const good = has(hit, i, j); return <g key={`${i}${j}`} opacity={counted ? 1 : 0.22}><rect x={X(j) + 1} y={Yc(i) + 1} width={c - 2} height={c - 2} rx="6" fill={good ? tone('green') : soft('slate', counted ? 14 : 8)} stroke={tone(good ? 'green' : 'slate')} strokeWidth="1.2" strokeDasharray={counted ? undefined : '4 3'} />
        {counted && <><circle cx={X(j) + c * 0.32} cy={Yc(i) + c / 2} r={c * 0.14} fill={ball(i)} stroke="var(--surface)" strokeWidth="1.4" /><circle cx={X(j) + c * 0.68} cy={Yc(i) + c / 2} r={c * 0.14} fill={ball(j)} stroke="var(--surface)" strokeWidth="1.4" /></>}</g>; }))}
      <Tile x={318} y={44} w={234} h={58} color="green" strong label={`uygun: ${hit.length}`} size={18} rx={12} /><Tile x={318} y={112} w={234} h={58} color="slate" label={`hepsi: ${all.length}`} size={18} rx={12} />
      <Tile x={318} y={196} w={234} h={72} color="navy" strong label={hit.length ? `${hit.length}/${all.length}${cut(hit.length, all.length)}` : 'olasılık 0'} size={20} rx={14} />
    </Stage>
    <Pills label="Çekiş" value={mod} onChange={(v) => set({ mod: v })} options={[['sirali', 'art arda'], ['ayni', 'aynı anda'], ['geri', 'geri koyarak']]} />
    <Pills label="Olay" value={olay} onChange={(v) => set({ olay: v })} options={[['kk', 'ikisi de kırmızı'], ['farkli', 'farklı renk']]} />
    <Tools><Stepper label="kırmızı" value={k} min={1} max={4} onChange={(v) => set({ k: v })} color="red" /><Stepper label="mavi" value={m} min={1} max={3} onChange={(v) => set({ m: v })} color="blue" /></Tools>
    <Live color="green">{`${mod === 'ayni' ? 'Aynı anda: sıra yok, tablonun yarısı sayılır' : mod === 'geri' ? 'Geri koyarak: aynı top yeniden gelebilir, köşegen de sayılır' : 'Geri koymadan: aynı top iki kez çekilmez, köşegen boş'}. ${hit.length ? `$${frac(hit.length, all.length)}$.` : ''}`}</Live>
  </>;
}

export default { zarlar: Zarlar, para: Para, kart: Kart, alti: Alti, torba: Torba };
