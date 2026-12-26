import { Act, Line, Live, Move, Pills, Stage, Stepper, Switch, T, Tile, Tools, soft, tone } from '../kit.jsx';
import { range } from '../make.js';
import { C, MIX, choose, flat, lineCount, spots } from '../topics/kombinasyon.js';
import { fact, perm, perms } from '../topics/sayma-permutasyon.js';

const WHO = [['A', 'blue'], ['B', 'red'], ['C', 'green'], ['D', 'purple'], ['E', 'warn'], ['F', 'cyan'], ['G', 'magenta']];

/** Her çizgi bir tokalaşma; k. kişiye kadar olanlar kalkıp herkesle tokalaştı. */
function Masa({ s, set }) {
  const { n, k, uc } = s; const P = range(0, n - 1).map((i) => { const a = (2 * Math.PI * i) / n - Math.PI / 2; return [280 + 126 * Math.cos(a), 154 + 126 * Math.sin(a)]; });
  const fresh = range(0, k - 1).map((i) => n - 1 - i); const total = fresh.reduce((a, b) => a + b, 0); const all = k === n - 1;
  const pairs = choose(n, 2); const near = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) * 33) / d, p[1] + ((q[1] - p[1]) * 33) / d]; };
  return <>
    <Stage h={362} label={`${n} kişi, ${total} tokalaşma`}>
      {pairs.map(([i, j]) => <Line key={`${i}${j}`} from={P[i]} to={P[j]} color={i < k ? WHO[i][1] : 'line'} width={i < k ? 4 : 1.6} />)}
      {uc === 1 && pairs.filter(([i]) => i < k).flatMap(([i, j]) => [[i, j], [j, i]]).map(([i, j]) => { const [x, y] = near(P[i], P[j]); return <circle key={`${i}-${j}`} cx={x} cy={y} r="7" fill={tone(WHO[i][1])} stroke="var(--surface)" strokeWidth="2" />; })}
      {P.map(([x, y], i) => <Move key={WHO[i][0]} x={x} y={y}><circle r="23" fill={tone(WHO[i][1])} stroke="var(--surface)" strokeWidth="3" /><T x={0} y={0} dy=".35em" size={16} bold color="surface">{WHO[i][0]}</T></Move>)}
      <Tile x={8} y={308} w={544} h={50} color={all ? 'green' : 'navy'} strong label={!k ? 'henüz tokalaşma yok' : uc ? `${2 * total} el : 2 = ${total} tokalaşma` : `${fresh.join(' + ')}${k > 1 ? ` = ${total}` : ''} tokalaşma`} size={18} rx={12} />
    </Stage>
    <Tools><Stepper label="kişi $n$" value={n} min={2} max={7} onChange={(v) => set({ n: v, k: Math.min(k, v - 1) })} color="blue" /><Stepper label="tokalaşan" value={k} min={0} max={n - 1} onChange={(v) => set({ k: v })} color="green" /><Switch label="elleri göster" checked={uc === 1} onChange={(v) => set({ uc: v ? 1 : 0 })} /></Tools>
    <Live color={all ? 'green' : 'navy'}>{!k ? 'Kişiler sırayla kalkacak; “tokalaşan” sayısını artır.' : all ? `${n} kişi, her biri ${n - 1} el; her tokalaşmada 2 el: $\\dfrac{${n} \\cdot ${n - 1}}{2} = ${total}$.` : `${WHO[k - 1][0]} için ${fresh.at(-1)} yeni tokalaşma${k > 1 ? '; öncekilerle zaten tokalaşmıştı' : ''}.`}</Live>
  </>;
}

/** Her kutu bir ekip; içinde aynı ekibin r! sırası. */
function Fazla({ s, set }) {
  const { n, r, sira } = s; const list = choose(n, r); const f = fact(r); const cols = list.length === 6 ? 3 : Math.min(5, list.length); const rows = Math.ceil(list.length / cols); const W = Math.min(150, 544 / cols); const x0 = 280 - (cols * W) / 2; const inner = f > 2 ? 2 : 1;
  return <>
    <Stage h={318} label={sira ? `${n} kişiden sırayla ${r} kişi: ${perm(n, r)} seçim, ${list.length} kutuda` : `${n} kişiden ${r} kişilik ${list.length} ekip`}>
      {list.map((team, b) => { const x = x0 + (b % cols) * W; const y = (rows === 1 ? 66 : 6) + Math.floor(b / cols) * 124; return <g key={team.join()}>
        <rect x={x + 3} y={y} width={W - 6} height="116" rx="12" fill={soft(sira ? 'slate' : 'green', 11)} stroke={tone(sira ? 'slate' : 'green')} strokeWidth="2" />
        {perms(team).map((p, i) => <Move key={p.join()} x={sira ? x + (W * (0.5 + (i % inner))) / inner + (inner > 1 ? (i % 2 ? -4 : 4) : 0) : x + W / 2} y={y + 58 + (sira ? (Math.floor(i / inner) - (Math.ceil(f / inner) - 1) / 2) * 34 : 0)} opacity={sira || !i ? 1 : 0} ms={700}>
          <text textAnchor="middle" dy=".35em" className="mx-t bold" style={{ fontSize: `calc(${sira && f > 2 ? 13 : 17}px * var(--u))` }}>{p.map((c) => <tspan key={c} fill={tone(WHO[c][1])}>{WHO[c][0]}</tspan>)}</text></Move>)}</g>; })}
      <Tile x={8} y={262} w={544} h={50} color={sira ? 'navy' : 'green'} strong label={sira ? `${r > 1 ? `${range(0, r - 1).map((i) => n - i).join(' · ')} = ` : ''}${perm(n, r)} sıralı seçim` : `${perm(n, r)} : ${f} = ${list.length} ekip`} size={18} rx={12} />
    </Stage>
    <Tools><Act main onClick={() => set({ sira: sira ? 0 : 1 })}>{sira ? 'Sırayı unut' : 'Sıraları göster'}</Act><Stepper label="kişi $n$" value={n} min={3} max={5} onChange={(v) => set({ n: v, r: Math.min(r, v) })} color="blue" /><Stepper label="seçilen $r$" value={r} min={1} max={3} onChange={(v) => set({ r: v })} color="navy" /></Tools>
    <Live color={sira ? 'navy' : 'green'}>{sira ? `Her kutuda aynı ${r} kişinin $${r}! = ${f}$ sırası var.` : `$C(${n}, ${r}) = \\dfrac{P(${n}, ${r})}{${r}!} = \\dfrac{${perm(n, r)}}{${f}} = ${list.length}$.`}</Live>
  </>;
}

/** Gidenler üstte, kalanlar altta; çubuklar C(6, r). */
function Giden({ s, set }) {
  const { sec, top } = s; const r = sec.length; const bars = range(0, 6).map((i) => C(6, i)); const paint = (i) => (i === r ? (r === 3 ? 'green' : 'blue') : i === 6 - r ? 'warn' : 'slate');
  return <>
    <Stage h={top ? 390 : 342} label={`6 kişiden ${r} giden, ${6 - r} kalan: ${bars[r]} farklı liste`}>
      {[['giden', 'blue', 6, r], ['kalan', 'warn', 78, 6 - r]].map(([name, color, y, m]) => <g key={name}><rect x="8" y={y} width="544" height="64" rx="14" fill={soft(color, 14)} stroke={tone(color)} strokeWidth="2" /><T x={22} y={y + 32} dy=".35em" size={14} bold color={color} anchor="start">{`${name} ${m}`}</T></g>)}
      {WHO.slice(0, 6).map(([name, color], i) => { const go = sec.includes(i); return <Move key={name} x={164 + i * 70} y={go ? 38 : 110} ms={600}><g className="mx-tap" role="button" aria-label={`${name}: ${go ? 'giden' : 'kalan'}`} onClick={() => set({ sec: go ? sec.filter((x) => x !== i) : [...sec, i].sort() })}><circle r="24" fill={tone(color)} /><T x={0} y={0} dy=".35em" size={16} bold color="surface">{name}</T></g></Move>; })}
      {bars.map((v, i) => { const h = v * 5.2 + 4; const on = i === r || i === 6 - r; return <g key={i} className="mx-tap" onClick={() => set({ sec: range(0, i - 1) })}><rect x={10 + i * 78} y="150" width="72" height="186" fill="transparent" /><rect x={18 + i * 78} y={308 - h} width="56" height={h} rx="6" fill={on ? tone(paint(i)) : soft('slate', 30)} stroke={tone(paint(i))} strokeWidth="1.6" />
        <T x={46 + i * 78} y={300 - h} size={15} bold color={paint(i)}>{v}</T><T x={46 + i * 78} y={334} size={14} bold={on} color={paint(i)}>{i}</T></g>; })}
      {top === 1 && <Tile x={8} y={344} w={544} h={42} color="navy" strong label={`${bars.join(' + ')} = 64 = 2⁶`} size={15} rx={11} />}
    </Stage>
    <Tools><Switch label="çubukları topla" checked={top === 1} onChange={(v) => set({ top: v ? 1 : 0 })} /></Tools>
    <Live color={r === 3 ? 'green' : 'blue'}>{r === 3 ? '3 giden, 3 kalan: $C(6, 3) = 20$. En uzun çubuk ortada.' : `${r} giden = ${6 - r} kalan: $C(6, ${r}) = C(6, ${6 - r}) = ${bars[r]}$.`}</Live>
  </>;
}

const MIXSAY = (on) => {
  const [a, b] = [on[0], on.at(-1)]; const run = b - a === on.length - 1;
  if (!run) return 'Seçilen sütunlar';
  if (a === b) return a ? `Tam ${a} kırmızı` : 'Hiç kırmızı yok';
  if (b === 3) return a ? `En az ${a} kırmızı` : 'Bütün ekipler';
  return a ? 'Seçilen sütunlar' : `En çok ${b} kırmızı`;
};
/** 35 ekip, kırmızı sayısına göre dört sütun; dokunulan sütunlar toplanır. */
function Karma({ s, set }) {
  const on = [...s.on].sort(); const count = MIX.map((c) => c.length); const sum = on.reduce((t, k) => t + count[k], 0); const off = range(0, 3).filter((k) => !on.includes(k)); const short = on.length === 3 && off.length === 1;
  const plan = ['1 · 4', '3 · 6', '3 · 4', '1 · 1'];
  return <>
    <Stage h={400} label={on.length ? `${MIXSAY(on)}: ${sum} ekip` : '35 ekip, hiçbiri seçili değil'}>
      {range(0, 6).map((i) => <circle key={i} cx={172 + i * 34 + (i > 3 ? 14 : 0)} cy="22" r="14" fill={tone(i > 3 ? 'red' : 'blue')} />)}
      {MIX.map((teams, k) => { const lit = on.includes(k); const x = 8 + k * 137; const wide = teams.length > 6 ? 2 : 1; return <g key={k} className="mx-tap" role="button" aria-label={`${k} kırmızı`} onClick={() => set({ on: lit ? on.filter((q) => q !== k) : [...on, k].sort() })}>
        <rect x={x} y="48" width="131" height="286" rx="14" fill={soft(lit ? 'green' : 'slate', lit ? 20 : 6)} stroke={tone(lit ? 'green' : 'slate')} strokeWidth={lit ? 3.2 : 1.8} />
        <T x={x + 65.5} y={76} size={14} bold color={lit ? 'green' : 'slate'}>{k ? `${k} kırmızı` : 'hiç yok'}</T>
        {teams.map((t, i) => <g key={t.join()} transform={`translate(${x + 65.5 + (wide > 1 ? (i % 2 ? 29 : -29) : 0)},${98 + Math.floor(i / wide) * 21})`} opacity={lit || !on.length ? 1 : 0.35}>{t.map((p, j) => <circle key={p} cx={(j - 1) * 15} r="6.4" fill={tone(p > 3 ? 'red' : 'blue')} />)}</g>)}
        <T x={x + 65.5} y={322} size={15} bold color={lit ? 'green' : 'slate'}>{`${plan[k]} = ${count[k]}`}</T></g>; })}
      <Tile x={8} y={344} w={544} h={50} color={on.length ? 'green' : 'slate'} strong={on.length > 0} label={!on.length ? 'sütunlara dokun' : short ? `35 − ${count[off[0]]} = ${sum} ekip` : on.length > 1 ? `${on.map((k) => count[k]).join(' + ')} = ${sum} ekip` : `${sum} ekip`} size={18} rx={12} />
    </Stage>
    <Live color={on.length ? 'green' : 'blue'}>{!on.length ? '7 kişiden 3 kişilik 35 ekibin hepsi burada. Hangi sütunlar koşula uyuyor?' : on.length === 1 ? `${MIXSAY(on)}: $C(3, ${on[0]}) \\cdot C(4, ${3 - on[0]}) = ${sum}$.` : `${MIXSAY(on)}: $${on.map((k) => count[k]).join(' + ')} = ${sum}$.${short ? ` Kısa yol: $35 - ${count[off[0]]}$.` : ''}`}</Live>
  </>;
}

/** Üç nokta seçilir: üçgen ya da ezilmiş parça. “Doğrular” görünümünde bütün farklı doğrular çizilir. */
function Nokta({ s, set }) {
  const { d, y, mod, sec } = s; const P = spots(d, y); const n = d + y; const pts = sec.map((i) => P[i]); const three = sec.length === 3; const dead = three && flat(pts); const lines = mod === 'dogru';
  const far = ([a, b]) => { const k = 30 / Math.hypot(b[0] - a[0], b[1] - a[1]); return [[a[0] - (b[0] - a[0]) * k, a[1] - (b[1] - a[1]) * k], [b[0] + (b[0] - a[0]) * k, b[1] + (b[1] - a[1]) * k]]; };
  const tap = (i) => { if (!lines) set({ sec: sec.includes(i) ? sec.filter((q) => q !== i) : three ? [i] : [...sec, i] }); }; const xs = pts.map((p) => p[0]);
  return <>
    <Stage h={328} label={lines ? `${lineCount(n, d)} farklı doğru` : three ? (dead ? 'Üç nokta aynı doğruda, üçgen yok' : 'Üç noktayla bir üçgen') : `${sec.length} nokta seçili`}>
      <Line from={[14, 232]} to={[546, 232]} color={lines ? 'red' : 'navy'} width={lines ? 6 : 2.4} />
      {lines && choose(n, 2).filter(([, j]) => j >= d).map(([i, j]) => { const [a, b] = far([P[i], P[j]]); return <Line key={`${i}-${j}`} from={a} to={b} color={i >= d ? 'warn' : 'blue'} width={2.6} />; })}
      {!lines && sec.length === 2 && <Line from={pts[0]} to={pts[1]} color="green" width={5} />}
      {!lines && three && (dead ? <Line from={[Math.min(...xs), 232]} to={[Math.max(...xs), 232]} color="bad" width={9} /> : <polygon points={pts.map((p) => p.join()).join(' ')} fill={soft('green', 34)} stroke={tone('green')} strokeWidth="4" strokeLinejoin="round" />)}
      {P.map(([x, yy], i) => <g key={i} className={lines ? undefined : 'mx-tap'} role={lines ? undefined : 'button'} aria-label={`${i < d ? 'doğru üzerinde' : 'dışarıda'} ${i < d ? i + 1 : i - d + 1}. nokta`} onClick={() => tap(i)}><circle cx={x} cy={yy} r="28" fill="transparent" />{!lines && sec.includes(i) && <circle cx={x} cy={yy} r="21" fill="none" stroke={tone(dead ? 'bad' : 'green')} strokeWidth="4" />}<circle cx={x} cy={yy} r="14" fill={tone(i < d ? 'navy' : 'warn')} stroke="var(--surface)" strokeWidth="2.5" /></g>)}
      <Tile x={8} y={272} w={544} h={50} color={lines ? 'blue' : 'green'} strong label={lines ? `${C(n, 2)} − ${C(d, 2)} + 1 = ${lineCount(n, d)} doğru` : `${C(n, 3)} − ${C(d, 3)} = ${C(n, 3) - C(d, 3)} üçgen`} size={18} rx={12} />
    </Stage>
    <Pills label="Say" value={mod} onChange={(v) => set({ mod: v, sec: [] })} options={[['ucgen', 'üçgenler'], ['dogru', 'doğrular']]} />
    <Tools><Stepper label="doğru üzerinde" value={d} min={3} max={5} onChange={(v) => set({ d: v, sec: [] })} color="navy" /><Stepper label="dışarıda" value={y} min={1} max={3} onChange={(v) => set({ y: v, sec: [] })} color="warn" /></Tools>
    <Live color={dead ? 'bad' : lines ? 'blue' : 'green'}>{lines ? `Kırmızı doğrudaki ${d} noktanın ${C(d, 2)} ikilisi hep aynı doğruyu verir: ${C(d, 2)} yerine 1 say.` : dead ? `Üçü aynı doğruda, üçgen olmadı. Böyle $C(${d}, 3) = ${C(d, 3)}$ üçlü var.` : three ? `Üçgen oldu. ${n} noktadan $C(${n}, 3) = ${C(n, 3)}$ üçlü seçilir.` : 'Üç noktaya dokun: üçgen oluyor mu?'}</Live>
  </>;
}

export default { masa: Masa, fazla: Fazla, giden: Giden, karma: Karma, nokta: Nokta };
