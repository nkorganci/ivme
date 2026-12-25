import { Act, Line, Live, Move, Range, Span, Stage, Stepper, T, Tile, Tools, tone, soft } from '../kit.jsx';
import Plot from '../../kit/Plot.jsx';
import { coef, lcm, rat, signed, tex } from '../make.js';

const side = (a, b) => (a ? `${coef(a, 'x')}${b ? ` ${signed(b)}` : ''}` : String(b));

/** Kefelerde x kutuları (mor) ve birim bilyeler; eşitlik bozulursa terazi eğilir. */
function Terazi({ s, set }) {
  const { a, b, c, d, v } = s; const L = a * v + b; const R = c * v + d; const ok = L === R; const deg = Math.max(-9, Math.min(9, (R - L) * 2.2)); const rad = (deg * Math.PI) / 180; const arm = 164;
  const pan = (sign, boxes, units, key) => { const x = 280 + sign * arm * Math.cos(rad); const y = 66 + sign * arm * Math.sin(rad) + 156; const w = 212;
    return <Move key={key} x={x} y={y}><path d={`M0,-156L${-w / 2},0M0,-156L${w / 2},0`} stroke={tone('slate')} strokeWidth="1.6" /><path d={`M${-w / 2},0h${w}q-10,20 -36,20h${-(w - 72)}q-26,0 -36,-20z`} fill={soft('slate', 30)} stroke={tone('slate')} strokeWidth="2" />
      {Array.from({ length: boxes }, (_, i) => <g key={`x${i}`}><rect x={-((boxes * 42) / 2) + i * 42 + 2} y={-40} width={38} height={38} rx="7" fill={tone('purple')} /><T x={-((boxes * 42) / 2) + i * 42 + 21} y={-20} size={17} bold color="surface" className="mid">x</T></g>)}
      {Array.from({ length: units }, (_, i) => { const row = Math.min(units, 8); const col = i % 8; const base = boxes ? -52 : -12; return <circle key={`u${i}`} cx={-((row - 1) * 21) / 2 + col * 21} cy={base - Math.floor(i / 8) * 21} r="9" fill={tone('warn')} />; })}</Move>; };
  return <>
    <Stage h={262} label={`Terazi: ${a} kutu ve ${b} bilye karşısında ${c} kutu ve ${d} bilye`}>
      <path d="M280,66V244M236,250h88" stroke={tone('slate')} strokeWidth="7" strokeLinecap="round" /><Move x={280} y={66} rotate={deg}><line x1={-arm} x2={arm} y1="0" y2="0" stroke={tone(ok ? 'green' : 'red')} strokeWidth="8" strokeLinecap="round" /></Move><circle cx={280} cy={66} r="9" fill={tone(ok ? 'green' : 'red')} />
      {pan(-1, a, b, 'l')}{pan(1, c, d, 'r')}<T x={280} y={34} size={17} bold color={ok ? 'green' : 'red'}>{ok ? 'dengede' : 'denge bozuldu'}</T>
    </Stage>
    <Tools><Act main disabled={!(a && c)} onClick={() => set({ a: a - 1, c: c - 1 })}>İki taraftan 1 kutu al</Act><Act main disabled={!(b && d)} onClick={() => set({ b: b - 1, d: d - 1 })}>İki taraftan 1 bilye al</Act><Act main disabled={!(ok && a > 1 && !b && !c)} onClick={() => set({ a: 1, d: d / a })}>Eşit paylaştır</Act></Tools>
    <Tools><Act disabled={!b} onClick={() => set({ b: b - 1 })}>Soldan 1 al</Act><Act disabled={!d} onClick={() => set({ d: d - 1 })}>Sağdan 1 al</Act></Tools>
    <Live color={ok ? 'green' : 'red'}>{ok ? `$${side(a, b)} = ${side(c, d)}$${a === 1 && !b && !c ? `: bir kutuda ${d} bilye var.` : ''}` : `$${side(a, b)} \\ne ${side(c, d)}$. Öbür taraftan da aynısını al.`}</Live>
  </>;
}

/** x şeridi, x/p ve x/q parçaları; ortak parçalara bölünce hepsi sayılır. */
function Parca({ s, set }) {
  const { p, q, k, grid } = s; const L = lcm(p, q); const W = 480; const x0 = 40; const u = W / L; const P = L / p; const Q = L / q; const total = k * (P + Q);
  const cuts = (n, y, x = x0) => Array.from({ length: n - 1 }, (_, i) => `M${x + (i + 1) * u},${y}v44`).join('');
  return <>
    <Stage h={262} label={`x bölü ${p} artı x bölü ${q}`}>
      <T x={280} y={24} size={17} bold color="purple">x = ?{grid ? ` · ${L} parça` : ''}</T><rect x={x0} y={36} width={W} height={44} rx="5" fill={soft('purple', 26)} stroke={tone('purple')} strokeWidth="2.2" />{grid === 1 && <path d={cuts(L, 36)} stroke={tone('purple')} strokeWidth="1.2" />}
      <Tile x={x0} y={138} w={P * u} h={44} color="blue" /><Tile x={x0 + P * u} y={138} w={Q * u} h={44} color="red" />{grid === 1 && <path d={cuts(P + Q, 138)} stroke="var(--ink)" strokeWidth="1" opacity=".6" />}
      <T x={x0 + (P * u) / 2} y={124} size={16} bold color="blue">x/{p}{grid ? ` = ${P}` : ''}</T><T x={x0 + P * u + (Q * u) / 2} y={124} size={16} bold color="red">x/{q}{grid ? ` = ${Q}` : ''}</T>
      <Span from={x0} to={x0 + (P + Q) * u} y={192} below label={`toplam ${total}`} size={16} />{grid === 1 && <T x={280} y={254} size={14} bold color="green">{P + Q} parça = {total}, bir parça = {k}</T>}
    </Stage>
    <Tools><Stepper label="Mavi payda" color="blue" value={p} min={2} max={6} onChange={(n) => set({ p: n })} /><Stepper label="Kırmızı payda" color="red" value={q} min={2} max={6} onChange={(n) => set({ q: n })} /></Tools>
    <Tools><Stepper label="Bir parça" color="green" value={k} min={1} max={6} onChange={(n) => set({ k: n })} /><Act main onClick={() => set({ grid: grid ? 0 : 1 })}>{grid ? 'Çizgileri kaldır' : 'Parçalara böl'}</Act></Tools>
    <Live color={grid ? 'green' : 'navy'}>{grid ? `$\\dfrac{x}{${p}} + \\dfrac{x}{${q}} = ${total}$. $x = ${L} \\cdot ${k} = ${L * k}$.` : `$\\dfrac{x}{${p}} + \\dfrac{x}{${q}} = ${total}$. $x$’i bulmak için ortak parça gerekiyor.`}</Live>
  </>;
}

const TEA = 15; const SIMIT = 10;
/** İki fiş: ortak ürünler silinince toplamların farkı tek ürüne kalır. */
function Fis({ s, set }) {
  const { a, b, c, d, cut } = s; const T1 = a * TEA + b * SIMIT; const T2 = c * TEA + d * SIMIT; const x = Math.min(a, c); const y = Math.min(b, d); const dx = a - c; const dy = b - d; const single = cut && (!dx !== !dy);
  const tea = (px, py, off, key) => <g key={key} transform={`translate(${px},${py})`} opacity={off ? 0.22 : 1}><path d="M-13,-9h26v11a10,10 0 0 1 -10,10h-6a10,10 0 0 1 -10,-10z" fill={tone('blue')} /><path d="M13,-6h4a5,5 0 0 1 0,11h-5" fill="none" stroke={tone('blue')} strokeWidth="2.6" />{off && <path d="M-16,13L18,-13" stroke={tone('ink')} strokeWidth="2.4" />}</g>;
  const bun = (px, py, off, key) => <g key={key} transform={`translate(${px},${py})`} opacity={off ? 0.22 : 1}><circle r="11" fill="none" stroke={tone('warn')} strokeWidth="6.5" />{off && <path d="M-16,13L16,-13" stroke={tone('ink')} strokeWidth="2.4" />}</g>;
  const slip = (x0, teas, buns, total, name) => <g><rect x={x0} y={14} width={248} height={178} rx="12" fill="var(--surface)" stroke={tone('slate')} strokeWidth="2" /><T x={x0 + 18} y={42} size={14} anchor="start" bold color="slate">{name}</T>
    {Array.from({ length: teas }, (_, i) => tea(x0 + 36 + i * 48, 74, cut && i < x, `t${i}`))}{Array.from({ length: buns }, (_, i) => bun(x0 + 34 + i * 48, 116, cut && i < y, `s${i}`))}
    <Line from={[x0 + 14, 146]} to={[x0 + 234, 146]} color="slate" width={1.4} dashed /><T x={x0 + 230} y={176} size={18} bold anchor="end">{total} ₺</T></g>;
  const left = [dx ? `${Math.abs(dx)} çay` : '', dy ? `${Math.abs(dy)} simit` : ''].filter(Boolean);
  return <>
    <Stage h={236} label="İki sipariş fişi">
      {slip(20, a, b, T1, '1. masa')}{slip(292, c, d, T2, '2. masa')}
      <T x={280} y={226} size={16} bold color={single ? 'green' : 'ink'}>{!cut ? 'ortak ürünleri silmedik' : !left.length ? 'hiçbir şey kalmadı' : dx * dy < 0 ? `kalan: ${left.join(' / ')} karşılıklı` : `kalan: ${left.join(' + ')} = ${Math.abs(T1 - T2)} ₺`}</T>
    </Stage>
    <Tools><Stepper label="1. masa çay" color="blue" value={a} min={0} max={4} onChange={(v) => set({ a: v, cut: 0 })} /><Stepper label="simit" color="warn" value={b} min={0} max={4} onChange={(v) => set({ b: v, cut: 0 })} /></Tools>
    <Tools><Stepper label="2. masa çay" color="blue" value={c} min={0} max={4} onChange={(v) => set({ c: v, cut: 0 })} /><Stepper label="simit" color="warn" value={d} min={0} max={4} onChange={(v) => set({ d: v, cut: 0 })} /><Act main onClick={() => set({ cut: cut ? 0 : 1 })}>{cut ? 'Geri getir' : 'Ortakları sil'}</Act></Tools>
    <Live color={single ? 'green' : 'navy'}>{!cut ? `$${coef2(a, 'x')} + ${coef2(b, 'y')} = ${T1}$ ve $${coef2(c, 'x')} + ${coef2(d, 'y')} = ${T2}$.` : single ? `Tek tür kaldı: ${left[0]} $${Math.abs(T1 - T2)}$ lira${Math.abs(T1 - T2) === (dx ? TEA : SIMIT) ? '' : `, tanesi **${dx ? TEA : SIMIT}** lira`}.` : !left.length ? 'İki sipariş aynı: ikinci fiş yeni bilgi vermiyor.' : 'İki tür birden kaldı. Önce bir ürünün sayısını iki masada eşitle.'}</Live>
  </>;
}
const coef2 = (n, letter) => (n === 0 ? `0${letter}` : coef(n, letter));

/** y = ax + b ve y = cx + d: kesişim, denklemin çözümüdür. */
function Cizgiler({ s, set }) {
  const { a, b, c, d } = s; const same = a === c && b === d; const none = a === c && !same; const x = same || none ? null : (d - b) / (a - c); const y = x === null ? null : a * x + b; const seen = x !== null && Math.abs(x) <= 6 && Math.abs(y) <= 8;
  const items = [{ type: 'fn', f: (t) => a * t + b, color: 'blue', width: same ? 7 : 3.2, opacity: same ? 0.45 : 1 }, { type: 'fn', f: (t) => c * t + d, color: 'red', width: 3 }, ...(seen ? [{ type: 'segment', from: [x, 0], to: [x, y], color: 'green', dashed: true }, { type: 'point', x, y, color: 'green', r: 7 }, { type: 'point', x, y: 0, color: 'green', r: 5 }] : [])];
  return <>
    <Plot x={[-6, 6]} y={[-6, 8]} height={330} items={items} yTickStep={2} xTickStep={2} ariaLabel="Denklemin iki tarafının grafikleri" />
    <Tools><Range label="Mavi eğim" color="blue" value={a} min={-3} max={3} onChange={(v) => set({ a: v })} /><Range label="Mavi sabit" color="blue" value={b} min={-5} max={5} onChange={(v) => set({ b: v })} /></Tools>
    <Tools><Range label="Kırmızı eğim" color="red" value={c} min={-3} max={3} onChange={(v) => set({ c: v })} /><Range label="Kırmızı sabit" color="red" value={d} min={-5} max={5} onChange={(v) => set({ d: v })} /></Tools>
    <Live color={same ? 'purple' : none ? 'red' : 'green'}>{`$${side(a, b)} = ${side(c, d)}$: ${same ? 'iki taraf aynı çizgi. Her $x$ çözüm.' : none ? 'çizgiler paralel. Çözüm yok.' : `tek çözüm $x = ${tex(rat(d - b, a - c))}$${seen ? '.' : ' (çizimin dışında).'}`}`}</Live>
  </>;
}

export default { terazi: Terazi, parca: Parca, fis: Fis, cizgiler: Cizgiler };
