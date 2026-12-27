import { Act, Arrow, Dot, Line, Live, Pills, Range, Stage, Stepper, Switch, T, Tile, Tools, polar, say, scaleOf, soft, tone, trace, wedge as slice } from '../kit.jsx';
import { equals, range, tex } from '../make.js';
import { REGION, piSay, piTex, region, rest } from '../topics/trigonometri-acilar.js';

const TAU = 2 * Math.PI;
const one = (v) => Number(v.toFixed(1)) || 0;
const num = (v, d = 1) => tex(Number(v.toFixed(d)) || 0);
/** Merkezden r uzakta, x ekseninden saatin tersine t radyan dönülmüş nokta. */
const at = (r, t, [cx, cy]) => [cx + r * Math.cos(t), cy - r * Math.sin(t)];
const arc = (r, a, b, c) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / 0.06)); return `M${range(0, n).map((i) => at(r, a + ((b - a) * i) / n, c).map((v) => v.toFixed(1)).join(',')).join('L')}`; };
const wedge = (r, a, b, c) => `${arc(r, a, b, c)}L${c.join(',')}Z`;

const K = 27; const C0 = [122, 112];
/** Yarıçap boyunda ipler çembere sarılır; altta aynı ölçekle düzeltilmiş hâli. */
function Ip({ s, set, go }) {
  const { t, r } = s; const parts = range(0, Math.max(0, Math.ceil(t - 1e-9) - 1)).map((i) => [i, Math.min(i + 1, t)]); const col = (i) => (i % 2 ? 'warn' : 'red'); const R = r * K; const deg = (t * 180) / Math.PI;
  const name = Math.abs(t - TAU) < 1e-6 ? '2π ≈ 6,28' : Math.abs(t - Math.PI) < 1e-6 ? 'π ≈ 3,14' : say(Number(t.toFixed(2)));
  return <>
    <Stage h={300} label={`Yarıçapı ${say(one(r))} olan çemberde ${say(Number(t.toFixed(2)))} radyanlık yay`}>
      <circle cx={C0[0]} cy={C0[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" /><path d={wedge(R, 0, t, C0)} fill={soft('blue', 16)} />
      <Line from={C0} to={at(R, 0, C0)} color="blue" width={4} /><Line from={C0} to={at(R, t, C0)} color="blue" width={4} />
      {parts.map(([a, b]) => <path key={a} d={arc(R, a, b, C0)} fill="none" stroke={tone(col(a))} strokeWidth="8" />)}<Dot x={C0[0]} y={C0[1]} r={5} color="ink" />
      <T x={410} y={42} size={16} bold color="blue">{`yarıçap = ${say(one(r))}`}</T><T x={410} y={84} size={16} bold color="red">{`yay = ${say(Number((r * t).toFixed(2)))}`}</T>
      <Tile x={272} y={112} w={276} h={52} color="navy" strong rx={12} size={16} label={`${name} radyan`} /><T x={410} y={198} size={14} color="slate">{`yaklaşık ${say(Math.round(deg))}°`}</T>
      <Line from={[24, 256]} to={[24 + TAU * R, 256]} color="line" width={3} />
      {parts.map(([a, b]) => <Line key={a} from={[24 + a * R, 256]} to={[24 + b * R, 256]} color={col(a)} width={8} />)}
      {range(0, 6).map((i) => <g key={i}><Line from={[24 + i * R, 245]} to={[24 + i * R, 267]} color="ink" width={1.6} />{(R > 40 || i % 2 === 0) && <T x={24 + i * R} y={291} size={12.5}>{i}</T>}</g>)}
    </Stage>
    <Range label="sarılan ip (yarıçap cinsinden)" value={Math.min(6.2, Number(t.toFixed(1)))} min={0.1} max={6.2} step={0.1} onChange={(v) => set({ t: v })} format={() => name} color="red" />
    <Tools><Stepper label="yarıçap" value={Math.round(r)} min={1} max={3} onChange={(v) => go({ ...s, r: v }, 500)} color="blue" /><Act onClick={() => go({ ...s, t: Math.PI }, 900)}>Yarım tur</Act><Act onClick={() => go({ ...s, t: TAU }, 1200)}>Tam tur</Act></Tools>
    <Live color="red">{`$\\theta = \\dfrac{\\text{yay}}{\\text{yarıçap}} = \\dfrac{${num(r * t, 2)}}{${num(r)}} ${Number.isInteger(Number((t * 10).toFixed(6))) ? '=' : '\\approx'} ${num(t, 2)}$ radyan.`}</Live>
  </>;
}

const DX = scaleOf(0, 360, 34, 526);
/** Aynı kol, iki cetvel: üstte derece, altta radyan. */
function Cevir({ s, set, go }) {
  const { n } = s; const deg = n * 15; const t = (deg * Math.PI) / 180; const C = [280, 98]; const N = Math.round(n); const live = Math.abs(n - N) < 1e-6;
  return <>
    <Stage h={314} label={`Açı ${say(N * 15)} derece, ${piSay(N, 12)} radyan`}>
      <circle cx={C[0]} cy={C[1]} r="88" fill="none" stroke={tone('line')} strokeWidth="3" />{t > 0 && <path d={wedge(88, 0, t, C)} fill={soft('blue', 20)} />}
      {range(0, 23).map((i) => <Line key={i} from={at(i % 6 ? 82 : 76, (i * Math.PI) / 12, C)} to={at(88, (i * Math.PI) / 12, C)} color={i % 6 ? 'line' : 'slate'} width={2} />)}
      <Line from={C} to={at(88, 0, C)} color="slate" width={2.4} /><Line from={C} to={at(88, t, C)} color="navy" width={5} /><Dot x={C[0]} y={C[1]} r={6} color="navy" />
      <Tile x={12} y={66} w={150} h={60} color="blue" strong rx={14} size={20} label={`${say(Math.round(deg))}°`} /><Tile x={398} y={66} w={150} h={60} color="red" strong rx={14} size={20} label={live ? piSay(N, 12) : '…'} />
      <Line from={[DX(0), 250]} to={[DX(360), 250]} color="line" width={8} /><Line from={[DX(0), 250]} to={[DX(deg), 250]} color="navy" width={8} />
      {range(0, 24).map((i) => <Line key={i} from={[DX(i * 15), i % 6 ? 243 : 238]} to={[DX(i * 15), i % 6 ? 257 : 262]} color="ink" width={1.4} />)}
      {range(0, 4).map((i) => <g key={i}><T x={DX(i * 90)} y={226} size={13} bold color="blue">{`${i * 90}°`}</T><T x={DX(i * 90)} y={290} size={13} bold color="red">{piSay(i, 2)}</T></g>)}
      <Dot x={DX(deg)} y={250} r={9} color="navy" />
    </Stage>
    <Range label="kol" value={N} min={0} max={24} onChange={(v) => set({ n: v })} format={(v) => `${say(v * 15)}°`} color="navy" />
    <Tools>{[[3, '45°'], [4, '60°'], [6, '90°'], [12, '180°'], [18, '270°']].map(([v, name]) => <Act key={v} onClick={() => go({ ...s, n: v }, 700)}>{name}</Act>)}</Tools>
    <Live color="navy">{N === 0 ? 'Kol başlangıçta: 0° ve 0 radyan.' : `$${N * 15}^\\circ$, yarım turun $\\dfrac{${N * 15}}{180}$ katı: $${piTex(N, 12)}$ radyan.`}</Live>
  </>;
}

/** Yönlü dönüş: sarmal kaç tur atıldığını, renk yönü gösterir. */
function Tur({ s, go }) {
  const { a } = s; const A = Math.round(a / 15) * 15; const t = (a * Math.PI) / 180; const C = [176, 146]; const R = 118; const v = rest(A); const b = region(A); const color = a < 0 ? 'red' : 'green'; const k = Math.floor(A / 360);
  const steps = Math.max(2, Math.ceil(Math.abs(a) / 6)); const rad = (i) => 34 + (Math.abs(a) * i) / steps / 11; const spiral = range(0, steps).map((i) => at(rad(i), (t * i) / steps, C)); const [p, q] = [spiral.at(-2), spiral.at(-1)];
  const move = (x) => go({ ...s, a: Math.max(-720, Math.min(720, x)) }, Math.min(1400, 300 + Math.abs(x - a) * 3));
  return <>
    <Stage h={292} label={`${say(A)} derece dönüş; esas ölçü ${v} derece`}>
      {b > 0 && <path d={wedge(R, ((b - 1) * Math.PI) / 2, (b * Math.PI) / 2, C)} fill={soft('blue', 16)} />}<circle cx={C[0]} cy={C[1]} r={R} fill="none" stroke={tone('line')} strokeWidth="3" />
      <Line from={[C[0] - R - 12, C[1]]} to={[C[0] + R + 12, C[1]]} color="slate" width={1.6} /><Line from={[C[0], C[1] - R - 12]} to={[C[0], C[1] + R + 12]} color="slate" width={1.6} />
      {['I', 'II', 'III', 'IV'].map((name, i) => { const [x, y] = at(R + 24, Math.PI / 4 + (i * Math.PI) / 2, C); return <T key={name} x={x} y={y} dy=".35em" size={15} bold={i + 1 === b} color={i + 1 === b ? 'blue' : 'slate'}>{name}</T>; })}
      {Math.abs(a) > 1 && <><path d={`M${spiral.map((z) => z.map((w) => w.toFixed(1)).join(',')).join('L')}`} fill="none" stroke={tone(color)} strokeWidth="4" /><Arrow from={p} to={q} color={color} width={4} head={11} /></>}
      <Line from={C} to={at(R, t, C)} color="navy" width={5} /><Dot x={at(R, t, C)[0]} y={at(R, t, C)[1]} r={9} color="navy" /><Dot x={C[0]} y={C[1]} r={6} color="navy" />
      <T x={446} y={40} size={13} color="slate">dönüş</T><Tile x={356} y={52} w={180} h={50} color={color} strong rx={12} size={19} label={`${say(A)}°`} />
      <T x={446} y={146} size={13} color="slate">esas ölçü</T><Tile x={356} y={158} w={180} h={50} color="navy" strong rx={12} size={19} label={`${v}°`} />
      <T x={446} y={248} size={15} bold color="blue">{b ? REGION[b] : 'eksen üstünde'}</T>
    </Stage>
    <Tools><Act onClick={() => move(A - 360)} disabled={A - 360 < -720}>−360°</Act><Act onClick={() => move(A - 15)} disabled={A <= -720}>−15°</Act><Act onClick={() => move(A + 15)} disabled={A >= 720}>+15°</Act><Act onClick={() => move(A + 45)} disabled={A + 45 > 720}>+45°</Act><Act onClick={() => move(A + 360)} disabled={A + 360 > 720}>+360°</Act></Tools>
    <Live color={color}>{k === 0 ? `$${A}^\\circ$ zaten 0° ile 360° arasında: esas ölçü kendisi.` : `$${A} ${k > 0 ? '-' : '+'} ${Math.abs(k)} \\cdot 360 = ${v}$. Esas ölçü **${v}°**.`}</Live>
  </>;
}

/** Her satır bir tam tur; dolan satırlar atılır, kalan esas ölçüdür. */
function Satir({ s, set }) {
  const { n, d } = s; const per = 2 * d; const k = Math.floor(n / per); const m = n - k * per; const rows = n < 0 ? -k : k + (m ? 1 : 0); const W = 452 / per;
  const cell = (i) => (n < 0 ? (i < m ? 'ok' : 'bad') : i >= k * per ? 'ok' : 'blue'); const count = n < 0 ? rows * per : n;
  return <>
    <Stage h={Math.max(rows, 3) * 42 + 10} label={`${say(n)} kare, satır başına ${per} kare; kalan ${m}`}>
      {range(0, count - 1).map((i) => <Tile key={i} x={8 + (i % per) * W} y={8 + Math.floor(i / per) * 42} w={W - 5} h={34} color={cell(i)} strong={cell(i) === 'ok'} dashed={cell(i) === 'bad'} rx={6} />)}
      {range(0, rows - 1).map((r) => { const last = n >= 0 && r === k; return <T key={r} x={512} y={25 + r * 42} dy=".35em" size={14} bold color={last ? 'ok' : n < 0 ? 'bad' : 'blue'}>{last ? 'kalan' : n < 0 ? '+1 tur' : '1 tur'}</T>; })}
    </Stage>
    <Pills label="payda" value={d} onChange={(v) => set({ d: v })} options={[3, 4, 6]} />
    <Tools><Stepper label="pay" value={n} min={-23} max={35} onChange={(v) => set({ n: v })} color="navy" /></Tools>
    <Live color="ok">{`$${piTex(n, d)}$: ${n < 0 ? `$${n} + ${-k} \\cdot ${per} = ${m}$` : `$${n} = ${k} \\cdot ${per} + ${m}$`}. Esas ölçü $${piTex(m, d)}$.`}</Live>
  </>;
}

const U = 41;
/** Merkezden rho uzaktaki ipin düzeltilme anı: u = 0 yay, u = 1 düz çizgi. Orta noktası yerinde kalır. */
const rope = (rho, t, u, [cx, cy]) => range(0, 28).map((i) => { const z = (i / 28 - 0.5) * rho * t; const w = 1 - u; if (w < 0.01 || rho < 0.01) return [cx + z * U, cy + rho * U]; const R = rho / w; return [cx + R * Math.sin(z / R) * U, cy + (rho - R + R * Math.cos(z / R)) * U]; });
const line = (P) => `M${P.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')}`;
/** Dilimin ipleri düzelir: taban yay, yükseklik yarıçap olan üçgen. */
function Dilim({ s, go }) {
  const { r, t, u } = s; const C = [280, 18]; const rhos = range(1, 8).map((i) => (r * i) / 8); const all = range(0, 24).map((i) => rope((r * i) / 24, t, u, C)); const edge = [...all.map((P) => P[0]), ...all.at(-1), ...[...all].reverse().map((P) => P.at(-1))]; const S = r * t; const A = (r * S) / 2;
  return <>
    <Stage h={226} label={`Yarıçap ${say(one(r))}, açı ${say(one(t))} radyan; yay ${say(one(S))}, alan ${say(Number(A.toFixed(2)))}`}>
      <path d={`${line(edge)}Z`} fill={soft('warn', 22)} stroke={tone('blue')} strokeWidth="3" strokeLinejoin="round" />
      {rhos.slice(0, -1).map((v) => <path key={v / r} d={line(rope(v, t, u, C))} fill="none" stroke={tone('warn')} strokeWidth="2.4" />)}
      <path d={line(rope(r, t, u, C))} fill="none" stroke={tone('red')} strokeWidth="7" strokeLinecap="round" />
      <Line from={C} to={[C[0], C[1] + r * U]} color="blue" dashed width={2.4} /><T x={C[0]} y={C[1] + r * U + 34} size={15} bold color="red">{`yay = ${say(one(S))}`}</T>
    </Stage>
    <Tools><Stepper label="yarıçap $r$" value={Math.round(r)} min={1} max={4} onChange={(v) => go({ ...s, r: v }, 500)} color="blue" /><Stepper label="açı $\theta$" value={Math.round(t * 2) / 2} min={0.5} max={3} step={0.5} onChange={(v) => go({ ...s, t: v }, 500)} color="green" /><Switch label="ipleri düzelt" checked={u > 0.5} onChange={(v) => go({ ...s, u: v ? 1 : 0 }, 1300)} /></Tools>
    <Live color="warn">{`Yay $${num(r)} \\cdot ${num(t)} = ${num(S)}$. Alan $\\dfrac{1}{2} \\cdot ${num(S)} \\cdot ${num(r)} = ${num(A, 2)}$.`}</Live>
  </>;
}

const CHANGE = {
  topla: { head: '35° 48′ 50″ + 24° 25′ 30″', rows: [[59, 73, 80], [59, 74, 20], [60, 14, 20]], hop: [null, [2, 1, '60″ = 1′'], [1, 0, '60′ = 1°']], note: ['Her sütunu kendi içinde topla. Dakika da saniye de 60’ı **aştı**.', '80 saniyenin 60’ı 1 dakika etti: saniyede 20 kaldı, dakika 74 oldu.', '74 dakikanın 60’ı 1 derece etti. Sonuç **60° 14′ 20″**.'] },
  cikar: { head: '90° − 23° 45′ 20″', minus: [23, 45, 20], rows: [[90, 0, 0], [89, 60, 0], [89, 59, 60], [66, 14, 40]], hop: [null, [0, 1, '1° = 60′'], [1, 2, '1′ = 60″'], null], note: ['0 dakikadan 45, 0 saniyeden 20 çıkmaz. Soldan **bozdurmak** gerek.', '1 derece bozduruldu: 90° = 89° 60′.', '1 dakika bozduruldu: 90° = 89° 59′ 60″. Artık her sütun yeter.', 'Sütun sütun çıkar: **66° 14′ 40″**.'] },
  cevir: { head: '7384″ kaç derece, kaç dakika, kaç saniye?', rows: [[0, 0, 7384], [0, 123, 4], [2, 3, 4]], hop: [null, [2, 1, '60″ = 1′'], [1, 0, '60′ = 1°']], note: ['Elde yalnız saniye var. 60’ar 60’ar dakikaya çevir.', '$7384 = 60 \\cdot 123 + 4$: 123 dakika, artan 4 saniye.', '$123 = 60 \\cdot 2 + 3$: 2 derece, artan 3 dakika. Sonuç **2° 3′ 4″**.'] },
};
/** Derece, dakika, saniye: 60 dolunca sola geçer, yetmeyince soldan bozdurulur. */
function Bozdur({ s, set }) {
  const { is, adim } = s; const { head, rows, hop, minus, note } = CHANGE[is]; const k = Math.min(adim, rows.length - 1); const row = rows[k]; const end = k === rows.length - 1; const X = (i) => 14 + i * 191; const M = (i) => X(i) + 75; const go = hop[k];
  return <>
    <Stage h={268} label={`${head}; adım ${k + 1}: ${row[0]} derece ${row[1]} dakika ${row[2]} saniye`}>
      <T x={280} y={26} size={15} bold color="navy">{head}</T>
      {['derece', 'dakika', 'saniye'].map((name, i) => { const v = row[i]; const over = i > 0 && v >= 60 && !minus; const sign = '°′″'[i]; return <g key={name}>
        <T x={M(i)} y={60} size={13} color="slate">{name}</T><Tile x={X(i)} y={72} w={150} h={58} color={end ? 'ok' : over ? 'bad' : 'navy'} strong rx={13} size={22} label={`${say(v)}${sign}`} />
        {minus && <Tile x={X(i) + 18} y={198} w={114} h={44} color={end ? 'slate' : v >= minus[i] ? 'ok' : 'bad'} dashed={!end && v < minus[i]} opacity={end ? 0.45 : 1} rx={11} size={17} label={`− ${minus[i]}${sign}`} />}
        {!minus && i > 0 && (v <= 120 ? <><Tile x={X(i)} y={196} w={150} h={16} color="line" rx={5} /><Tile x={X(i)} y={196} w={(150 * Math.min(v, 60)) / 60} h={16} color={over ? 'bad' : 'ok'} strong rx={5} />{v > 60 && <Tile x={X(i)} y={218} w={(150 * (v - 60)) / 60} h={16} color="bad" strong rx={5} />}<T x={M(i)} y={258} size={12} color="slate">sınır 60</T></>
          : <><T x={M(i)} y={212} size={14} bold color="bad">{`${Math.floor(v / 60)} tane 60`}</T><T x={M(i)} y={244} size={14} bold color="slate">{`${v % 60} artar`}</T></>)}
      </g>; })}
      {go && <><Line from={[M(go[0]), 136]} to={[M(go[0]), 160]} color="warn" width={3} /><Line from={[M(go[0]), 160]} to={[M(go[1]), 160]} color="warn" width={3} /><Arrow from={[M(go[1]), 160]} to={[M(go[1]), 137]} color="warn" width={3} head={9} /><T x={(M(go[0]) + M(go[1])) / 2} y={184} size={14} bold halo color="warn">{go[2]}</T></>}
    </Stage>
    <Pills label="işlem" value={is} onChange={(v) => set({ is: v, adim: 0 })} options={[['topla', 'topla'], ['cikar', 'çıkar'], ['cevir', 'saniyeyi çevir']]} />
    <Tools><Stepper label="adım" value={k + 1} min={1} max={rows.length} onChange={(v) => set({ adim: v - 1 })} color="warn" /></Tools>
    <Live color={end ? 'ok' : 'warn'}>{note[k]}</Live>
  </>;
}

/** İki kol farklı hızla döner; aradaki açı dakikada 5,5° değişir. */
function Saat({ s, set, go }) {
  const { h, m } = s; const C = [158, 150]; const R = 132; const H = h % 12; const hour = 30 * H + m / 2; const min = 6 * m; const raw = Math.abs(hour - min); const gap = raw > 180 ? 360 - raw : raw; const turn = ((hour - min + 540) % 360) - 180; const M = one(m); const meet = gap < 0.05; const arm = (len, deg) => polar(len, 90 - deg, C);
  return <>
    <Stage h={300} label={`Saat ${h}.${String(Math.floor(m + 1e-6)).padStart(2, '0')}; akrep ile yelkovan arasındaki açı ${say(one(gap))} derece`}>
      <circle cx={C[0]} cy={C[1]} r={R} fill={soft('navy', 5)} stroke={tone('navy')} strokeWidth="3" />{!meet && <path d={slice(74, 90 - hour, 90 - hour + turn, C)} fill={soft('warn', 45)} />}
      {range(0, 59).map((i) => <Line key={i} from={arm(R - (i % 5 ? 5 : 10), i * 6)} to={arm(R - 1, i * 6)} color={i % 5 ? 'line' : 'slate'} width={i % 5 ? 1.4 : 2.4} />)}
      {range(1, 12).map((i) => { const [x, y] = arm(R - 25, i * 30); return <T key={i} x={x} y={y} dy=".35em" size={13} bold color="slate">{i}</T>; })}
      <Line from={C} to={arm(R - 14, min)} color="red" width={5} /><Line from={C} to={arm(72, hour)} color="blue" width={9} /><Dot x={C[0]} y={C[1]} r={7} color="ink" />
      {[['akrep', hour, 'blue'], ['yelkovan', min, 'red'], ['aradaki açı', gap, 'warn']].map(([name, v, color], i) => <g key={name}><T x={454} y={30 + i * 94} size={14} bold color={color}>{name}</T><Tile x={362} y={42 + i * 94} w={184} h={48} color={color} strong rx={12} size={18} label={`${say(one(v))}°`} /></g>)}
    </Stage>
    <Range label="dakika" value={M} min={0} max={60} onChange={(v) => set({ m: v })} format={(v) => say(v)} color="red" />
    <Tools><Stepper label="saat" value={h} min={1} max={12} onChange={(v) => set({ h: v })} color="blue" /><Act onClick={() => go({ ...s, m: (60 * H) / 11 }, 1100)}>Üst üste gelsinler</Act></Tools>
    <Live color="warn">{meet ? `Üst üste. Yelkovan ${30 * H}° geriden geldi, her dakika 5,5° kapattı: $\\dfrac{${30 * H}}{5{,}5} ${equals((60 * H) / 11, 1)}$ dakika.` : `Akrep dakikada 0,5°, yelkovan 6° döner. $|30 \\cdot ${H} - 5{,}5 \\cdot ${num(m)}| ${Math.abs(m - Math.round(m)) < 1e-6 ? '=' : '\\approx'} ${num(raw)}$${raw > 180 ? `, küçük açı $360 - ${num(raw)} = ${num(gap)}$` : ''} derece.`}</Live>
  </>;
}

/** Çark: kenarında dişler olan çember. */
const gear = (c, r, teeth, turn) => { const step = 360 / teeth; const h = Math.min(7, r * 0.16); return `${trace(range(0, teeth - 1).flatMap((i) => [[0, r - h], [0.22, r + h * 0.5], [0.5, r + h * 0.5], [0.72, r - h]].map(([u, x]) => polar(x, turn + (i + u) * step, c))))}Z`; };
const TIE = { dis: ['dişler değiyor', -1], kayis: ['kayışla bağlı', 1], mil: ['aynı mile takılı', 1] };
/** İki çark: değen kenarlar aynı yolu alır; aynı mildekiler aynı açıyı döner. */
function Disli({ s, set, go }) {
  const { bag, p, q, n } = s; const [, sign] = TIE[bag]; const mil = bag === 'mil'; const U = 94 / Math.max(p, q); const [P, Q] = [Math.round(p), Math.round(q)]; const N = Math.round(n); const a = n * 60; const b = mil ? a : (sign * a * p) / q; const between = mil ? 0 : (p + q) * U + (bag === 'kayis' ? 70 : 0); const x0 = mil ? 280 : 280 - (between + (q - p) * U) / 2; const A = [x0, 104]; const B = [x0 + between, 104];
  const wheel = (c, r, k, turn, color) => <g key={color}><path d={gear(c, r * U, Math.round(k * 5), turn)} fill={soft(color, 26)} stroke={tone(color)} strokeWidth="2.4" strokeLinejoin="round" /><Line from={c} to={polar(r * U - 12, turn, c)} color={color} width={4} /><circle cx={polar(r * U - 12, turn, c)[0]} cy={polar(r * U - 12, turn, c)[1]} r="7" fill={tone(color)} /><circle cx={c[0]} cy={c[1]} r="6" fill={tone('ink')} /></g>;
  const two = [[A, p, P, a, 'blue'], [B, q, Q, mil ? b : b + 180, 'red']]; const phi = Math.acos(((p - q) * U) / Math.max(1, between)) / (Math.PI / 180); const full = Math.max(p, q); const way = mil ? [p / full, q / full] : [1, 1]; const lap = mil ? way.map((w) => 6 * w) : [6, (6 * q) / p];
  const turnB = mil ? piTex(N, 3) : piTex(sign * N * P, 3 * Q);
  return <>
    <Stage h={296} label={`A çarkı ${piSay(N, 3)}, B çarkı ${mil ? piSay(N, 3) : piSay(sign * N * P, 3 * Q)} radyan döndü`}>
      {bag === 'kayis' && [phi, -phi].map((w) => <Line key={w} from={polar(p * U + 4, w, A)} to={polar(q * U + 4, w, B)} color="ink" width={4} />)}
      {(mil && q > p ? [...two].reverse() : two).map((v) => wheel(...v))}
      {!mil && <><T x={A[0]} y={226} size={14} bold color="blue">{`A ${N ? '↺' : ''}`}</T><T x={B[0]} y={226} size={14} bold color="red">{`B ${N ? (sign < 0 ? '↻' : '↺') : ''}`}</T></>}
      {['A', 'B'].map((name, i) => { const y = 252 + i * 28; const L = (440 * n * way[i]) / 12; const color = i ? 'red' : 'blue'; const gapX = (440 * lap[i]) / 12; return <g key={name}><T x={36} y={y} dy=".35em" size={14} bold color={color}>{name}</T><Line from={[64, y]} to={[504, y]} color="line" width={10} />{L > 1 && <Line from={[64, y]} to={[64 + L, y]} color={color} width={10} />}{range(1, 40).map((j) => j * gapX).filter((x) => x <= L + 0.5).map((x) => <Line key={x} from={[64 + x, y - 11]} to={[64 + x, y + 11]} color="ink" width={3} />)}</g>; })}
    </Stage>
    <Pills label="bağ" value={bag} onChange={(v) => set({ bag: v })} options={Object.entries(TIE).map(([k, [name]]) => [k, name])} />
    <Range label="A’nın dönüşü" value={N} min={0} max={12} onChange={(v) => set({ n: v })} format={(v) => `$${piTex(v, 3)}$`} color="blue" />
    <Tools><Stepper label="A’nın yarıçapı" value={P} min={2} max={6} onChange={(v) => go({ ...s, p: v }, 500)} color="blue" /><Stepper label="B’nin yarıçapı" value={Q} min={2} max={6} onChange={(v) => go({ ...s, q: v }, 500)} color="red" /></Tools>
    <Live color="navy">{N === 0 ? 'Alttaki şeritler kenarların aldığı yol; her siyah çizgi bir tam tur.' : mil ? `Aynı mil, aynı **açı**: ikisi de $${turnB}$ döndü. Yarıçapı büyük olanın kenarı daha çok yol aldı.` : `Kenarlar aynı **yolu** aldı: $${P} \\cdot ${piTex(N, 3)} = ${Q} \\cdot ${piTex(N * P, 3 * Q)}$. B’nin dönüşü $${turnB}$${sign < 0 ? '; değen çarklar **ters** döner.' : '; kayışta yön **aynı**.'}`}</Live>
  </>;
}

export default { ip: Ip, cevir: Cevir, tur: Tur, satir: Satir, dilim: Dilim, bozdur: Bozdur, saat: Saat, disli: Disli };
