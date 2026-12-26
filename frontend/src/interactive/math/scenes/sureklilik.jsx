import Plot from '../../kit/Plot.jsx';
import { Act, Live, Pills, Range, Stage, Stepper, Switch, T, Tools, say, soft, tone } from '../kit.jsx';
import { tex } from '../make.js';
import { PLUGS, RAILS, bank, wades } from '../topics/sureklilik.js';

const one = (v) => Number(v.toFixed(1)) || 0;
const SOL = (end) => (x) => end + 0.5 * Math.sin((x - 2) * 1.1);
const SAG = (end) => (x) => end + 0.7 * Math.sin((x - 2) * 0.9);
/** Kalem soldan sağa çizer; x = 2’de geldiği yer, nokta ve devam ettiği yer aynı değilse kalkar. */
function Kalem({ s, set, go }) {
  const { sol, sag, nok, dolu, t } = s; const meet = sol === sag; const same = dolu && meet && nok === sol; const px = -1.6 + 7.2 * t; const [L, R] = [SOL(sol), SAG(sag)]; const past = px > 2; const up = past && !same; const done = t > 0.98;
  const why = !meet ? `Limit yok: soldan ${say(sol)}, sağdan ${say(sag)}.` : !dolu ? `Limit ${say(sol)}, ama $f(2)$ tanımsız: delik var.` : same ? `Soldan ${say(sol)}, $f(2) = ${nok}$, sağdan ${say(sag)}: üçü aynı. $f$, $x = 2$’de **sürekli**.` : `Limit ${say(sol)}, $f(2) = ${nok}$: eşit değil, nokta yolun dışında.`;
  return <>
    <Plot x={[-1.6, 5.6]} y={[-1, 7]} height={310} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`Soldan ${sol} yüksekliğine geliniyor, sağda ${sag} yüksekliğinden devam ediliyor; f(2) ${dolu ? nok : 'tanımsız'}`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'fn', f: L, domain: [-1.6, 2], color: 'blue', width: 2, opacity: 0.45, dashed: true }, { type: 'fn', f: R, domain: [2, 5.6], color: 'red', width: 2, opacity: 0.45, dashed: true },
      { type: 'fn', f: L, domain: [-1.6, Math.min(px, 2)], color: 'blue', width: 5.5 }, ...(past ? [{ type: 'fn', f: R, domain: [2, px], color: 'red', width: 5.5 }] : []),
      ...(up && !meet ? [{ type: 'segment', from: [2, sol], to: [2, sag], color: 'bad', dashed: true, width: 4 }] : []), ...(up && meet && dolu ? [{ type: 'segment', from: [2, sol], to: [2, nok], color: 'bad', dashed: true, width: 4 }] : []),
      ...[[sol, 'blue'], [sag, 'red']].filter(([v]) => !dolu || v !== nok).map(([y, color]) => ({ type: 'point', x: 2, y, color, r: 7, hollow: true })), ...(dolu ? [{ type: 'point', x: 2, y: nok, color: tone('purple'), r: 8 }] : []),
      { type: 'text', x: px, y: (past ? R : L)(px), text: '✏️', dx: -2, dy: -4 },
    ]} />
    <Stage h={92} label={`f(2) ${dolu ? nok : 'yok'}, limit ${meet ? sol : 'yok'}, ${same ? 'eşit' : 'eşit değil'}`}>
      {[['f(2) var mı?', dolu ? say(nok) : 'yok', dolu], ['limit var mı?', meet ? say(sol) : 'yok', meet], ['eşit mi?', dolu && meet ? (same ? 'evet' : 'hayır') : '–', same]].map(([name, v, fine], i) => <g key={name}><rect x={4 + 186 * i} y={4} width={180} height={84} rx={12} fill={soft(fine ? 'ok' : 'bad', 14)} stroke={tone(fine ? 'ok' : 'bad')} strokeWidth="2" /><T x={94 + 186 * i} y={32} size={13} color={fine ? 'ok' : 'bad'}>{name}</T><T x={94 + 186 * i} y={72} size={19} bold color={fine ? 'ok' : 'bad'}>{v}</T></g>)}
    </Stage>
    <Tools><Act main onClick={() => go({ ...s, t: done ? 0 : 1 }, 1800)}>{done ? 'Kalemi başa al' : 'Çizdir'}</Act><Switch label="$f(2)$ tanımlı" checked={dolu} onChange={(x) => set({ dolu: x })} /></Tools>
    <Tools><Stepper label="soldan" value={sol} min={0} max={6} onChange={(x) => set({ sol: x })} color="blue" /><Stepper label="sağdan" value={sag} min={0} max={6} onChange={(x) => set({ sag: x })} color="red" />{dolu && <Stepper label="$f(2)$" value={nok} min={0} max={6} onChange={(x) => set({ nok: x })} color="purple" />}</Tools>
    <Live color={same ? 'ok' : 'bad'}>{why}</Live>
  </>;
}

/** Delikli eğri ve f(2) = k tıkacı. */
function Tipa({ s, set, go }) {
  const { e, k } = s; const { f, L, name } = PLUGS[e]; const K = Math.round(k); const shut = Math.abs(k - L) < 1e-6; const gap = Math.abs(L - K);
  return <>
    <Plot x={[-2, 5]} y={[-3, 8]} height={330} xTickStep={1} yTickStep={1} xLabel="x" yLabel="y" ariaLabel={`x = 2’de ${say(L)} yüksekliğinde delik; tıpa ${say(K)} yüksekliğinde`} items={[
      { type: 'vline', x: 2, color: 'line', width: 2 }, { type: 'fn', f, color: shut ? 'green' : 'blue', width: 4.4 },
      ...(shut ? [] : [{ type: 'segment', from: [2, k], to: [2, L], color: 'bad', dashed: true, width: 3.4 }, { type: 'text', x: 2, y: (k + L) / 2, text: `${say(gap)} birim`, color: 'bad', dx: 12, dy: 5 }]),
      { type: 'point', x: 2, y: L, color: shut ? 'green' : 'blue', r: 9, hollow: true }, { type: 'point', x: 2, y: k, color: tone('purple'), r: 8, snap: 1, aria: 'Tıpa', onDrag: (_, y) => set({ k: Math.min(7, Math.max(-2, Math.round(y))) }) },
    ]} />
    <Pills label={'$x \\neq 2$ iken'} value={e} onChange={(x) => set({ e: x })} options={PLUGS.map((x, i) => [i, `$${x.name}$`])} />
    <Tools><Stepper label="$f(2) = k$" value={K} min={-2} max={7} onChange={(x) => go({ ...s, k: x }, 350)} color="purple" /></Tools>
    <Live color={shut ? 'green' : 'bad'}>{shut ? `$k = ${K}$, limitle aynı: delik kapandı, eğri kesintisiz.` : `$${name}$, 2’ye yaklaşırken ${say(L)} oluyor; tıpa ${say(K)} yüksekliğinde.`}</Live>
  </>;
}

/** Üç parçalı fonksiyon: ortadaki doğru iki ek yerine de oturmalı. */
function Ekle({ s, go }) {
  const { a, b } = s; const [A, B] = [Math.round(a), Math.round(b)]; const end = 3 * a + b; const E = 3 * A + B; const inn = (y) => y >= -4 && y <= 12; const [one1, two] = [Math.abs(b - 4) < 1e-6, Math.abs(end - 1) < 1e-6]; const gapText = (x, u, v) => ({ type: 'text', x, y: (Math.max(-4, Math.min(12, u)) + v) / 2, text: `${say(Math.abs(Math.round(u) - v))}`, color: 'bad', dx: x ? 10 : -10, dy: 5, anchor: x ? 'start' : 'end' });
  return <>
    <Plot x={[-2.6, 5.4]} y={[-4, 12]} height={340} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`x = 0 ekinde 4 ile ${say(B)}, x = 3 ekinde ${say(E)} ile 1 karşılaşıyor`} items={[
      { type: 'vline', x: 3, color: 'line', width: 2 }, { type: 'fn', f: (x) => 4 - x * x, domain: [-2.6, 0], color: 'blue', width: 4 }, { type: 'fn', f: (x) => a * x + b, domain: [0, 3], color: 'green', width: 4 }, { type: 'fn', f: (x) => (x - 2) ** 2, domain: [3, 5.4], color: 'red', width: 4 },
      ...(one1 ? [] : [{ type: 'segment', from: [0, 4], to: [0, b], color: 'bad', width: 6 }, gapText(0, b, 4)]), ...(two ? [] : [{ type: 'segment', from: [3, 1], to: [3, end], color: 'bad', width: 6 }, gapText(3, end, 1)]),
      { type: 'point', x: 0, y: 4, color: one1 ? 'green' : 'blue', r: 7, hollow: !one1 }, { type: 'point', x: 3, y: 1, color: two ? 'green' : 'red', r: 7, hollow: !two }, ...(one1 ? [] : [{ type: 'point', x: 0, y: b, color: 'green', r: 7 }]), ...(two || !inn(end) ? [] : [{ type: 'point', x: 3, y: end, color: 'green', r: 7 }]),
    ]} />
    <Tools><Stepper label="$a$" value={A} min={-3} max={2} onChange={(x) => go({ ...s, a: x }, 450)} color="green" /><Stepper label="$b$" value={B} min={0} max={6} onChange={(x) => go({ ...s, b: x }, 450)} color="green" /></Tools>
    <Live color={B === 4 && E === 1 ? 'green' : 'bad'}>{`$x = 0$: mavi 4, yeşil $b = ${B}$${B === 4 ? ', kapalı' : ''}. $x = 3$: yeşil $3a + b = ${E}$, kırmızı 1${E === 1 ? ', kapalı' : ''}.${B === 4 && E === 1 ? ' Fonksiyon her yerde **sürekli**.' : ''}`}</Live>
  </>;
}

/** a’dan önce mavi ray, a’dan sonra kırmızı ray; aradaki dikey uzaklık sıçramadır. */
function Makas({ s, set }) {
  const { a } = s; const [f, g] = RAILS; const [u, v] = [f(a), g(a)]; const jump = Math.abs(u - v); const ok = jump < 1e-9;
  return <>
    <Plot x={[-3, 5]} y={[-4, 12]} height={340} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`a = ${say(a)}: mavi ray ${say(u)}, kırmızı ray ${say(v)}; sıçrama ${say(jump)}`} items={[
      { type: 'fn', f, color: 'blue', width: 2, dashed: true, opacity: 0.5 }, { type: 'fn', f: g, color: 'red', width: 2, dashed: true, opacity: 0.5 }, { type: 'vline', x: a, color: 'line', width: 2 },
      { type: 'fn', f, domain: [-3, a], color: 'blue', width: 5.5 }, { type: 'fn', f: g, domain: [a, 5], color: 'red', width: 5.5 },
      ...(ok ? [{ type: 'point', x: a, y: u, color: 'green', r: 10 }] : [{ type: 'segment', from: [a, u], to: [a, v], color: 'bad', width: 6 }, { type: 'text', x: a, y: (u + v) / 2, text: say(jump), color: 'bad', dx: 12, dy: 5 }, { type: 'point', x: a, y: u, color: 'blue', r: 7 }, { type: 'point', x: a, y: v, color: 'red', r: 7, hollow: true }]),
    ]} />
    <Range label="ek yeri $a$" value={a} min={-2} max={4} step={0.5} onChange={(x) => set({ a: x })} color={ok ? 'green' : 'warn'} />
    <Live color={ok ? 'green' : 'bad'}>{`$a = ${tex(a)}$: mavi $a^2 - 2 = ${tex(u)}$, kırmızı $2a + 1 = ${tex(v)}$. ${ok ? 'Kesiştiler: sıçrama **yok**.' : `Sıçrama ${say(jump)} birim.`}`}</Live>
  </>;
}

/** A’dan B’ye sürekli eğri ve y = x nehri: karşı kıyıya geçen eğri nehri en az bir kez keser. */
function Nehir({ s, set, go }) {
  const { v, w } = s; const V = Math.round(v); const f = bank(s); const hit = wades(s); const over = v > 3; const B = over ? 'üst' : v < 3 ? 'alt' : 'tam üstünde';
  return <>
    <Plot x={[-1.6, 3.6]} y={[-4, 8]} height={340} xTickStep={1} yTickStep={2} xLabel="x" yLabel="y" ariaLabel={`A noktası (−1, 0) nehrin üstünde, B noktası (3, ${say(one(v))}); eğri nehri ${hit.length} kez kesiyor`} items={[
      { type: 'fn', f: (x) => x, color: 'blue', width: 13, opacity: 0.32 }, { type: 'fn', f: (x) => x, color: 'blue', width: 1.6 }, { type: 'text', x: 3.5, y: 3.5, text: 'y = x', color: 'blue', anchor: 'end', dy: v > 2.4 ? 26 : -16 },
      { type: 'fn', f, domain: [-1, 3], color: 'green', width: 4.6 }, ...hit.map((x) => ({ type: 'point', x, y: x, color: 'bad', r: 8 })),
      { type: 'point', x: -1, y: 0, color: 'navy', r: 7, label: 'A', dx: -6, dy: -13, anchor: 'end' }, { type: 'point', x: 3, y: v, color: 'navy', r: 7, label: 'B', dx: 10, dy: -8 },
    ]} />
    <Range label="$f(3)$: $B$’nin yüksekliği" value={v} min={-2} max={6} onChange={(x) => set({ v: x })} format={(x) => say(one(x))} color="navy" />
    <Range label="dalga" value={w} min={-3} max={3} step={0.5} onChange={(x) => set({ w: x })} format={(x) => say(one(x))} color="green" />
    <Tools><Act onClick={() => go({ ...s, v: V > 3 ? 1 : 5 }, 900)}>{V > 3 ? 'B’yi karşıya geçir' : 'B’yi geri getir'}</Act></Tools>
    <Live color={hit.length ? 'bad' : 'green'}>{over ? `$A$ üst kıyıda, $B$ de üst kıyıda. ${hit.length ? `Dalga yüzünden nehri ${hit.length} kez kesti; kesmek zorunda değildi.` : 'Nehre hiç değmedi: her $x$ için $f(x) > x$.'}` : B === 'alt' ? `$A$ üst kıyıda, $B$ alt kıyıda: nehri ${hit.length} kez kesti. En az bir kez kesmek **zorunda**.` : '$B$ nehrin tam üstünde: $f(3) = 3$.'}</Live>
  </>;
}

export default { kalem: Kalem, tipa: Tipa, ekle: Ekle, makas: Makas, nehir: Nehir };
