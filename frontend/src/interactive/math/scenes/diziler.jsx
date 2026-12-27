import { Dot, Hop, Line, Live, Pills, Range, Span, Stage, Stepper, Switch, T, Tile, Tools, say, scaleOf, soft, tone, trace } from '../kit.jsx';
import { ek, range, tex } from '../make.js';
import { BOUNCE, FIB, LEAPS, POINTS, RATE, RULES, SPOTS, regions, squares, steady, term, terms, web } from '../topics/diziler.js';
import { power } from '../topics/ustel-fonksiyon.js';
import { Value } from './ustel-fonksiyon.jsx';

const SUB = (k) => `a${String(k).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c])}`;
const A = (k) => `a_${k > 9 ? `{${k}}` : k}`;
const par = (v) => (v < 0 ? `(${tex(v)})` : tex(v));

const at = ([x, y]) => [146 + 122 * x, 148 - 122 * y];
/** Çemberdeki noktaların bütün kirişleri daireyi parçalara ayırır; parçalar gerçekten sayılır. */
function Daire({ s, set }) {
  const { n } = s; const parts = regions(n); const { L, X } = web(n); const guess = 2 ** (n - 1); const same = guess === parts.length;
  return <>
    <Stage h={296} label={`${n} nokta: ${L.length} kiriş, ${X.length} kesişim, ${parts.length} parça; tahmin ${guess}`}>
      {parts.map(({ P, odd }, i) => <path key={i} d={`${trace(P.map(at))}Z`} fill={soft(odd ? 'green' : 'olive', odd ? 34 : 12)} />)}
      {L.map(([a, b, last], i) => <Line key={i} from={at(a)} to={at(b)} color="blue" width={last ? 3.4 : 1.8} />)}
      <circle cx={146} cy={148} r={122} fill="none" stroke={tone('navy')} strokeWidth="2.5" />
      {X.map((p, i) => <circle key={i} cx={at(p)[0]} cy={at(p)[1]} r={4} fill={tone('red')} />)}
      {SPOTS.slice(0, n).map((d, i) => <Dot key={d} x={146 + 122 * Math.cos((d * Math.PI) / 180)} y={148 - 122 * Math.sin((d * Math.PI) / 180)} r={8} color={i === n - 1 ? 'blue' : 'navy'} />)}
      {[['kiriş', L.length, 'blue', false], ['kesişim', X.length, 'red', false], ['parça', parts.length, 'green', true], ['tahmin', guess, same ? 'warn' : 'bad', !same]].map(([name, v, color, strong], i) => <g key={name}><T x={312} y={38 + 70 * i} dy=".35em" size={14} bold anchor="start" color={color}>{name}</T><Tile x={430} y={14 + 70 * i} w={110} h={48} rx={12} color={color} strong={strong} size={19} label={v} /></g>)}
    </Stage>
    <Range label="nokta sayısı $n$" value={n} min={1} max={7} onChange={(x) => set({ n: x })} color="blue" />
    <Live color={same ? 'green' : 'bad'}>{`$1 + ${L.length} + ${X.length} = ${parts.length}$: bütün daire, her kiriş ve her kesişim birer parça. Tahmin $2^{${n - 1}} = ${guess}$ ${same ? 'tuttu.' : '**tutmadı**.'}`}</Live>
  </>;
}

const CX = (k) => 26 + 65 * (k - 1);
const U = 6;
const Y0 = 194;
/** Aritmetik dizi sütunları: p. terimin üstüne her adımda bir d eklenir. */
function Merdiven({ s, set }) {
  const { a, d, p, q } = s; const v = (k) => a + (k - 1) * d; const Y = (x) => Y0 - U * x; const base = v(p); const steps = q - p; const up = d > 0; const far = q >= 4;
  return <>
    <Stage h={344} label={`Aritmetik dizi: ilk terim ${a}, fark ${say(d)}; ${p}. terimden ${q}. terime ${steps} adım, ${say(base)} ile ${say(v(q))}`}>
      <Line from={[14, Y0]} to={[546, Y0]} color="slate" width={2} />
      {range(1, 8).map((k) => { const on = k >= p && k <= q; const x = CX(k); const solid = on && up ? base : v(k); return <g key={k}>
        <rect x={x} y={Math.min(Y0, Y(solid))} width={52} height={Math.max(2, Math.abs(U * solid))} rx={3} fill={on ? soft('blue', 55) : soft('slate', 16)} stroke={tone(on ? 'blue' : 'line')} strokeWidth="1.6" />
        {on && d !== 0 && range(1, k - p).map((j) => <rect key={j} x={x} y={Math.min(Y(base + (j - 1) * d), Y(base + j * d))} width={52} height={U * Math.abs(d)} fill={soft(up ? 'green' : 'red', up ? 42 : 14)} stroke={tone(up ? 'green' : 'red')} strokeWidth="1.6" strokeDasharray={up ? undefined : '4 3'} />)}
        <T x={x + 26} y={304} size={12} color="slate">{SUB(k)}</T><T x={x + 26} y={332} size={on ? 15 : 13} bold={on} color={k === q ? (up ? 'green' : d < 0 ? 'red' : 'blue') : on ? 'blue' : 'slate'}>{say(v(k))}</T></g>; })}
      <Line from={[CX(p), Y(base)]} to={[CX(q) + 52, Y(base)]} color="navy" width={2} dashed />
      <T x={up ? (far ? CX(q) + 52 : 14) : (CX(p) + CX(q) + 52) / 2} y={Math.min(Y0, Y(up ? v(far ? q : 3) : base)) - 9} size={15} bold halo anchor={!up ? 'middle' : far ? 'end' : 'start'} color={up ? 'green' : d < 0 ? 'red' : 'slate'}>{`${steps} adım: ${steps} · ${d < 0 ? `(${say(d)})` : d}`}</T>
    </Stage>
    <Range label="ilk terim $a_1$" value={a} min={1} max={6} onChange={(x) => set({ a: x })} color="blue" /><Range label="ortak fark $d$" value={d} min={-2} max={3} onChange={(x) => set({ d: x })} color={d < 0 ? 'red' : 'green'} />
    <Tools><Stepper label="$p$" value={p} min={1} max={q - 1} onChange={(x) => set({ p: x })} /><Stepper label="$q$" value={q} min={p + 1} max={8} onChange={(x) => set({ q: x })} /></Tools>
    <Live color={d < 0 ? 'red' : 'green'}>{`$${A(q)} = ${A(p)} + (${q} - ${p})d = ${base} + ${steps} \\cdot ${par(d)} = ${v(q)}$. ${p}. terimden ${q}. terime **${steps} adım**.`}</Live>
  </>;
}

/** Artan sütunlar ve ters kopyası: her sütun a₁ + aₙ boyunda. */
function Cift({ s, set, go }) {
  const { a, d, n, k, ust } = s; const v = (i) => a + (i - 1) * d; const m = n + 1 - k; const full = v(1) + v(n); const S = (n * full) / 2; const w = 62; const x0 = (560 - w * n) / 2; const X = (i) => x0 + w * (i - 1); const Y = (h) => 252 - 6.5 * h; const mid = (i) => X(i) + w / 2 - 2; const alone = k === m; const [ya, yb] = [Y(v(k)) - 6, Y(v(m)) - 6]; const yc = Math.min(ya, yb) - 60; const seat = ust > 0.98;
  return <>
    <Stage h={318} label={`${n} sütun, ilki ${v(1)}, sonuncusu ${v(n)}; ${seat ? `ters kopyayla her sütun ${full}, toplam ${S}` : `${k}. ile ${m}. sütunun toplamı ${alone ? v(k) : v(k) + v(m)}`}`}>
      <Line from={[x0 - 14, 252]} to={[x0 + w * n + 10, 252]} color="slate" width={2} />
      {range(1, n).map((i) => { const on = i === k || i === m; return <g key={i}><rect x={X(i)} y={Y(v(i))} width={w - 4} height={6.5 * v(i)} rx={3} fill={soft('blue', on ? 70 : 28)} stroke={tone('blue')} strokeWidth={on ? 2.6 : 1.6} /><T x={mid(i)} y={278} size={12} color="slate">{SUB(i)}</T><T x={mid(i)} y={306} size={on ? 16 : 13} bold={on} color={on ? 'blue' : 'slate'}>{v(i)}</T></g>; })}
      {ust > 0.02 && range(1, n).map((i) => <rect key={i} x={X(i)} y={Y(v(i)) - 6.5 * v(n + 1 - i) - 46 * (1 - ust)} width={w - 4} height={6.5 * v(n + 1 - i)} rx={3} fill={soft('warn', i === k || i === m ? 60 : 26)} stroke={tone('warn')} strokeWidth="1.6" opacity={ust} />)}
      {seat ? <><Line from={[x0, Y(full)]} to={[x0 + w * n - 4, Y(full)]} color="green" width={4} /><T x={280} y={Y(full) - 12} size={16} bold halo color="green">{`her sütun ${full}`}</T></>
        : ust < 0.02 && (alone ? <T x={mid(k)} y={ya - 6} size={15} bold halo color="blue">tek kaldı</T> : <><path d={`M${mid(k)},${ya}Q${(mid(k) + mid(m)) / 2},${yc} ${mid(m)},${yb}`} fill="none" stroke={tone('green')} strokeWidth="2.6" strokeLinecap="round" /><T x={(mid(k) + mid(m)) / 2} y={(ya + yb) / 4 + yc / 2 - 9} size={16} bold halo color="green">{`${v(k)} + ${v(m)} = ${v(k) + v(m)}`}</T></>)}
    </Stage>
    <Tools><Switch label="ters kopyayı koy" checked={ust > 0.5} onChange={(x) => go({ ...s, ust: x ? 1 : 0 }, 900)} /><Stepper label="sütun" value={n} min={3} max={8} onChange={(x) => set({ n: x, k: Math.min(k, Math.ceil(x / 2)) })} /><Stepper label="$a_1$" value={a} min={1} max={5} onChange={(x) => set({ a: x })} /><Stepper label="$d$" value={d} min={0} max={3} onChange={(x) => set({ d: x })} /></Tools>
    <Range label="baştan kaçıncı?" value={k} min={1} max={Math.ceil(n / 2)} onChange={(x) => set({ k: x })} color="blue" />
    <Live color="green">{seat ? `Dikdörtgen $${n} \\cdot ${full} = ${n * full}$. Mavi, bunun yarısı: $S_${n} = ${S}$.` : alone ? `Ortadaki tek kaldı: $a_${k} = ${v(k)}$. Bu, ortalama: $S_${n} = ${n} \\cdot ${v(k)} = ${S}$.` : `$a_${k} + a_${m} = ${v(k)} + ${v(m)} = ${full}$. ${k === 1 ? 'İlk ile son.' : `$a_1 + a_${n}$ ile aynı.`}`}</Live>
  </>;
}

const KX = (k) => 5 + 79 * (k - 1);
/** Geometrik dizi: üstte boylar, altta terimler ve p'den q'ya çarpışlar. */
function Katla({ s, set }) {
  const { a, r, p, q } = s; const R = RATE[r]; const L = range(1, 7).map((k) => term(a, r, k)); const size = (x) => Math.abs(x.n / x.d); const top = Math.max(...L.map(size)); const neg = R.n < 0; const [y0, h] = neg ? [72, 60] : [132, 118]; const steps = q - p; const [vp, vq] = [L[p - 1], L[q - 1]]; const pw = power(R, steps);
  return <>
    <Stage h={284} label={`Geometrik dizi: ilk terim ${a}, ortak çarpan ${say(R)}; ${p}. terim ${say(vp)}, ${q}. terim ${say(vq)}, arada ${steps} çarpış`}>
      <Line from={[5, y0]} to={[555, y0]} color="slate" width={2} />
      {L.map((x, i) => { const k = i + 1; const on = k >= p && k <= q; const H = Math.max(2, (h * size(x)) / top); const color = k === p ? 'blue' : k === q ? 'green' : on ? 'purple' : 'slate'; return <g key={k}><rect x={KX(k) + 12} y={x.n < 0 ? y0 : y0 - H} width={50} height={H} rx={3} fill={soft(color, on ? 45 : 20)} stroke={tone(color)} strokeWidth="1.6" /><Tile x={KX(k)} y={208} w={74} h={42} color={color} strong={k === p || k === q} size={14} label={say(x)} /><T x={KX(k) + 37} y={274} size={12} color="slate">{SUB(k)}</T></g>; })}
      {range(p, q - 1).map((k) => <Hop key={k} from={KX(k) + 37} to={KX(k + 1) + 37} y={202} up={20} color="purple" size={13} label={`×${neg ? `(${say(R)})` : say(R)}`} />)}
    </Stage>
    <Pills label="$r$" value={r} onChange={(x) => set({ r: x })} options={RATE.map((x, i) => [i, `$${tex(x)}$`])} /><Pills label="$a_1$" value={a} onChange={(x) => set({ a: x })} options={[1, 2, 3].map((x) => [x, `$${x}$`])} />
    <Tools><Stepper label="$p$" value={p} min={1} max={q - 1} onChange={(x) => set({ p: x })} /><Stepper label="$q$" value={q} min={p + 1} max={7} onChange={(x) => set({ q: x })} /></Tools>
    <Live color="purple">{`${steps} çarpış: $\\dfrac{a_${q}}{a_${p}} = r^${steps} = ${tex(pw)}$. $a_${q} = ${tex(vp)} \\cdot ${pw.n < 0 ? `\\left(${tex(pw)}\\right)` : tex(pw)} = ${tex(vq)}$.`}</Live>
  </>;
}

const JX = (j) => 78 + 68 * j;
/** S ve rS satırları: bir kaydırınca ortadakiler alt alta gelir, çıkarınca uçlar kalır. */
function Kaydir({ s, set, go }) {
  const { r, n, kay, sil } = s; const top = range(1, n).map((j) => r ** j); const low = range(0, n - 1).map((j) => r ** j); const S = low.reduce((x, y) => x + y, 0); const done = kay === 1 && sil; const Row = ({ y, list, x, end, color }) => list.map((v, j) => { const keep = j === end; const gone = done && !keep; return <g key={j}><Tile x={x(j)} y={y} w={62} h={46} color={gone ? 'slate' : color} strong={done && keep} opacity={gone ? 0.35 : 1} size={16} label={v} />{gone && <Line from={[x(j) + 8, y + 38]} to={[x(j) + 54, y + 8]} color="bad" width={3} />}</g>; });
  return <>
    <Stage h={226} label={`Üst satır ${r}S: ${top.join(', ')}; alt satır S: ${low.join(', ')}${done ? `; kalan ${r ** n} ve 1` : ''}`}>
      <T x={12} y={45} dy=".35em" size={18} bold anchor="start" color="purple">{`${r}S`}</T><T x={12} y={117} dy=".35em" size={18} bold anchor="start" color="blue">S</T>
      <Row y={22} list={top} x={(j) => JX(j + kay)} end={n - 1} color="purple" /><Row y={94} list={low} x={(j) => JX(j)} end={0} color="blue" />
      <T x={280} y={196} size={18} bold color={done ? 'green' : 'slate'}>{done ? `${r}S − S = ${r ** n} − 1` : kay === 1 ? 'aynı sayılar alt alta' : 'aynı sayılar çapraz duruyor'}</T>
    </Stage>
    <Pills label="$r$" value={r} onChange={(x) => set({ r: x })} options={[2, 3, 4].map((x) => [x, `$${x}$`])} />
    <Tools><Stepper label="terim sayısı $n$" value={n} min={3} max={6} onChange={(x) => set({ n: x })} /><Switch label="üst satırı kaydır" checked={kay > 0.5} onChange={(x) => go({ ...s, kay: x ? 1 : 0, sil: false }, 800)} /><Switch label="aynıları sil" checked={sil} onChange={(x) => (kay === 1 ? set({ sil: x }) : go({ ...s, kay: 1, sil: x }, 800))} /></Tools>
    <Live color={done ? 'green' : 'purple'}>{done ? `$${r}S - S = ${r ** n} - 1$${r > 2 ? `, $${r - 1}S = ${r ** n - 1}$` : ''}, $S = ${S}$.` : `$S = ${low.join(' + ')}$. Her terimi ${r} ile çarpınca bir sonraki terim çıkıyor.`}</Live>
  </>;
}

/** Terimler w uzunluğunda dört satıra dizilir; hep aynı sayının geldiği sütun yeşildir. */
function Satir({ s, set }) {
  const { k, w } = s; const t = terms(k, 4 * w); const same = steady(k, w); const all = same.length === w; const cw = Math.min(70, 532 / w); const x0 = (560 - cw * w) / 2; const rest = 100 % w; const v = terms(k, 100)[99];
  return <>
    <Stage h={246} label={`Terimler ${w} uzunluğunda satırlarda; ${same.length} sütunda hep aynı sayı var`}>
      {range(0, w - 1).map((c) => <T key={c} x={x0 + cw * (c + 0.5)} y={22} size={12} bold={same.includes(c)} color={same.includes(c) ? 'green' : 'slate'}>{`${c + 1}.`}</T>)}
      {t.map((x, i) => { const c = i % w; const on = same.includes(c); return <Tile key={i} x={x0 + cw * c + 2} y={34 + 52 * Math.floor(i / w)} w={cw - 4} h={46} color={on ? 'green' : 'slate'} strong={on} size={15} label={say(x)} />; })}
    </Stage>
    <Pills label="kural" value={k} onChange={(x) => set({ k: x })} options={RULES.map((x, i) => [i, x.name])} />
    <Range label="satır uzunluğu" value={w} min={2} max={8} onChange={(x) => set({ w: x })} color="green" />
    <Live color={all ? 'green' : 'warn'}>{all ? `Dizi ${w} terimde bir başa dönüyor. $100 = ${Math.floor(100 / w)} \\cdot ${w}${rest ? ` + ${rest}` : ''}$: $a_{100}$, ${rest || w}. sütunda: **${say(v)}**.` : same.length ? `${same.length} sütun yeşil, ${w - same.length} sütun değil.` : k === 2 ? `Hiçbir sütun yeşil değil. Bu dizi hep artıyor; hangi satırı seçersen seç tekrar etmez.` : `Hiçbir sütun yeşil değil. Satırı değiştir.`}</Live>
  </>;
}

/** Dizinin grafiği: yalnız 1, 2, 3, … sıralarında birer nokta; kesikli eğri dizinin parçası değildir. */
function Nokta({ s, set }) {
  const { k } = s; const R = POINTS[k]; const n = Math.min(s.n, R.N); const [lo, hi] = R.y; const w = 500 / R.N; const X = (v) => 30 + w * (v - 0.5); const Y = (v) => 20 + ((hi - v) * 228) / (hi - lo); const v = R.f(n); const hole = !Number.isFinite(v); const zero = Y(0);
  const color = (y) => (k === 0 ? (y < 0 ? 'red' : y ? 'blue' : 'slate') : k === 3 ? 'blue' : (k === 1 ? y === 2 : Number.isInteger(y)) ? 'green' : 'slate');
  const curve = ([a, b]) => trace(range(0, 80).map((i) => a + ((b - a) * i) / 80).filter((u) => R.f(u) >= lo && R.f(u) <= hi).map((u) => [X(u), Y(R.f(u))]));
  const live = [
    () => `$a_${n} = ${v}$: ${v < 0 ? 'nokta eksenin **altında**, terim negatif' : v ? 'nokta eksenin üstünde, terim pozitif' : 'nokta tam eksende; 0 ne pozitif ne negatif'}. Negatif olanlar yalnız 3., 4. ve 5. terim.`,
    () => `$a_${n} = ${v}$.${v === 2 ? ' Bu, **en küçük** terim.' : ''} Kesikli eğrinin tepesi 2,5’te; orada sıra yok, iki komşusu var.`,
    () => `$${A(n)} = 1 + \\dfrac{12}{${n + 1}}${Number.isInteger(v) ? ` = ${v}` : ''}$: 12 sayısı ${ek(n + 1, 'e')} ${Number.isInteger(v) ? '**tam bölünüyor**' : 'bölünmüyor, terim tam sayı değil'}.`,
    () => (hole ? '$n = 4$ için payda 0: 4. sıra **boş**. Tek bir boş sıra, ifadeyi dizi olmaktan çıkarır.' : `$a_${n} = \\dfrac{6}{${n - 4}} = ${tex(v)}$. Bu sıra dolu; bütün sıralar dolu mu, ona bak.`),
  ][k]();
  return <>
    <Stage h={300} label={`${R.N} sıralık dizi grafiği; ${n}. sırada ${hole ? 'değer yok' : say(v, 2)}`}>
      {(k === 3 ? [[0.6, 3.95], [4.05, R.N + 0.4]] : [[0.6, R.N + 0.4]]).map((p) => <path key={p[0]} d={curve(p)} fill="none" stroke={tone('line')} strokeWidth="2" strokeDasharray="5 5" />)}
      <Line from={[14, zero]} to={[546, zero]} color="slate" width={2} />
      {hole ? <Line from={[X(n), 26]} to={[X(n), 244]} color="red" width={3} dashed /> : <Line from={[X(n), zero]} to={[X(n), Y(v)]} color={color(v)} width={5} />}
      {range(1, R.N).map((m) => { const y = R.f(m); return <g key={m}>{Number.isFinite(y) ? <Dot x={X(m)} y={Y(y)} r={m === n ? 11 : 8} color={color(y)} /> : <Dot x={X(m)} y={zero} r={9} color="red" hollow />}
        <T x={X(m)} y={284} size={m === n ? 17 : 13} bold={m === n} color={Number.isFinite(y) ? (m === n ? 'navy' : 'slate') : 'red'}>{m}</T></g>; })}
      <T x={hole ? X(n) - 30 : X(n)} y={hole ? 62 : v < 0 ? zero - 13 : Y(v) - 19} size={18} bold halo color={hole ? 'red' : color(v)}>{hole ? 'yok' : say(v, 2)}</T>
    </Stage>
    <Pills label="$a_n$" value={k} onChange={(x) => set({ k: x, n: Math.min(n, POINTS[x].N) })} options={POINTS.map((p, i) => [i, p.name])} />
    <Range label="sıra numarası $n$" value={n} min={1} max={R.N} onChange={(x) => set({ n: x })} color="blue" />
    <Live color={hole || (k === 0 && v < 0) ? 'red' : k === 0 || k === 3 ? 'blue' : 'green'}>{live}</Live>
  </>;
}

/** Eklemeler (ya da çarpanlar) her adımda değişir: kolon terimin boyu, yay o adımda yapılan iş. */
function Atla({ s, set }) {
  const { k, a, n } = s; const R = LEAPS[k]; const t = range(1, 6).reduce((l, m) => [...l, R.next(l.at(-1), m)], [a]); const top = t.at(-1); const end = t[n - 1]; const H = (v) => (116 * v) / top;
  return <>
    <Stage h={284} label={`İlk terim ${a}; ${n}. terim ${end}, arada ${n - 1} adım: ${range(1, n - 1).map(R.hop).join(', ')}`}>
      <Line from={[5, 132]} to={[555, 132]} color="slate" width={2} />
      {t.map((v, i) => { const on = i < n; const mark = i === 0 ? 'blue' : i === n - 1 ? 'green' : 'slate'; return <g key={i} opacity={on ? 1 : 0.28}>
        <rect x={KX(i + 1) + 12} y={132 - H(v)} width={50} height={H(v)} rx={3} fill={soft(R.times ? 'purple' : 'green', 34)} stroke={tone(R.times ? 'purple' : 'green')} strokeWidth="1.6" />
        <rect x={KX(i + 1) + 12} y={132 - H(a)} width={50} height={H(a)} rx={3} fill={soft('blue', 48)} stroke={tone('blue')} strokeWidth="1.6" />
        <Tile x={KX(i + 1)} y={208} w={74} h={42} color={mark} strong={mark !== 'slate'} size={15} label={v} /><T x={KX(i + 1) + 37} y={274} size={12} color="slate">{SUB(i + 1)}</T></g>; })}
      {range(1, 6).map((m) => <g key={m} opacity={m < n ? 1 : 0.24}><Hop from={KX(m) + 37} to={KX(m + 1) + 37} y={202} up={20} color={R.times ? 'purple' : 'green'} size={13} label={R.hop(m)} /></g>)}
    </Stage>
    <Pills label="kural" value={k} onChange={(x) => set({ k: x })} options={LEAPS.map((x, i) => [i, x.name])} />
    <Tools><Stepper label="$a_1$" value={a} min={1} max={5} onChange={(x) => set({ a: x })} /><Stepper label="$n$" value={n} min={2} max={7} onChange={(x) => set({ n: x })} /></Tools>
    <Live color={R.times ? 'purple' : 'green'}>{R.times ? `$a_${n} = ${a}${range(1, n - 1).map((m) => ` \\cdot \\dfrac{${m + 1}}{${m}}`).join('')} = ${a} \\cdot ${n} = ${end}$.${n > 2 ? ' Aradaki sayılar üstte ve altta: sadeleşti.' : ''}` : `$a_${n} = ${a} + ${n > 2 ? `(${range(1, n - 1).map((m) => R.hop(m).slice(1)).join(' + ')})` : R.hop(1).slice(1)} = ${end}$. ${n}. terime **${n - 1} ekleme** var.`}</Live>
  </>;
}

/** Terimler uç uca dizili parçalar; toplamda komşu uçlar birbirini siler. */
function Parca({ s, set }) {
  const { m, n } = s; const X = m ? scaleOf(1, 3, 40, 520) : scaleOf(0, 1, 40, 520); const at = (i) => X(m ? Math.sqrt(i) : 1 / i); const name = (i) => (m ? `√${i}` : i === 1 ? '1' : `1/${i}`); const end = n + 1; const root = Math.sqrt(end);
  const pair = (j) => [[m ? '+' : '−', j, true], [m ? '−' : '+', j, true]]; const row = [[m ? '−' : '', 1], ...(n > 3 ? [...pair(2), null, ...pair(n)] : range(2, n).flatMap(pair)), [m ? '+' : '−', end]]; const x0 = 280 - 37 * row.length;
  return <>
    <Stage h={256} label={`İlk ${n} terim uç uca; toplam ${name(m ? end : 1)} eksi ${name(m ? 1 : end)}`}>
      {!m && <rect x={40} y={56} width={at(end) - 40} height={50} rx={3} fill={soft('slate', 10)} stroke={tone('line')} strokeWidth="1.5" strokeDasharray="5 4" />}
      {range(1, n).map((i) => { const [a, b] = [at(i), at(i + 1)].sort((u, v) => u - v); return <Tile key={i} x={a} y={56} w={b - a} h={50} rx={2} color={i % 2 ? 'blue' : 'purple'} size={13} label={b - a > 40 ? SUB(i) : ''} />; })}
      {range(1, end).filter((i) => i === 1 || i === end || (Math.abs(at(i) - at(i + 1)) >= 40 && Math.abs(at(i) - at(end)) >= 44)).map((i) => <g key={i}><Line from={[at(i), 106]} to={[at(i), 116]} color="ink" width={2} /><T x={at(i)} y={136} size={14} bold={i === 1 || i === end} color={i === 1 || i === end ? 'green' : 'slate'}>{name(i)}</T></g>)}
      <Span from={Math.min(at(1), at(end))} to={Math.max(at(1), at(end))} y={44} label="toplam" color="green" />
      {row.map((c, i) => (c ? <g key={i}><Tile x={x0 + 74 * i + 3} y={178} w={68} h={46} color={c[2] ? 'slate' : 'green'} strong={!c[2]} opacity={c[2] ? 0.55 : 1} size={16} label={`${c[0]}${name(c[1])}`} />{c[2] && <Line from={[x0 + 74 * i + 12, 216]} to={[x0 + 74 * i + 62, 186]} color="bad" width={3} />}</g> : <T key={i} x={x0 + 74 * i + 37} y={206} size={20} color="slate">…</T>))}
    </Stage>
    <Pills label="terim" value={m} onChange={(x) => set({ m: x })} options={[[0, '$\\dfrac{1}{n(n + 1)}$'], [1, '$\\dfrac{1}{\\sqrt{n} + \\sqrt{n + 1}}$']]} />
    <Range label="terim sayısı" value={n} min={1} max={8} onChange={(x) => set({ n: x })} color="green" />
    <Live color="green">{m ? `$a_${n} = \\sqrt{${end}} - \\sqrt{${n}}$. İlk ${n} terimin toplamı $\\sqrt{${end}} - \\sqrt{1} ${Number.isInteger(root) ? '=' : '\\approx'} ${tex(root - 1, 2)}$: yalnız uçlar kaldı.` : `$a_${n} = \\dfrac{1}{${n}} - \\dfrac{1}{${end}}$. İlk ${n} terimin toplamı $1 - \\dfrac{1}{${end}} = \\dfrac{${n}}{${end}}$: yalnız uçlar kaldı.`}</Live>
  </>;
}

/** (−1)ⁿ(3n − 2): ikişerli gruplar hep aynı toplamı verir. */
function Ikili({ s, set }) {
  const { n } = s; const v = (i) => (i % 2 ? -1 : 1) * (3 * i - 2); const g = Math.floor(n / 2); const lone = n % 2 === 1; const X = (i) => 11 + 45 * (i - 1);
  return <>
    <Stage h={176} label={`${n} terim: ${g} ikili${lone ? ' ve tek kalan bir terim' : ''}; toplam ${say(3 * g + (lone ? v(n) : 0))}`}>
      {range(1, 12).map((i) => { const last = lone && i === n; return <g key={i} opacity={i <= n ? 1 : 0.22}><T x={X(i) + 20.5} y={28} size={12} color="slate">{SUB(i)}</T><Tile x={X(i)} y={40} w={41} h={48} color={last ? 'red' : Math.ceil(i / 2) % 2 ? 'blue' : 'purple'} strong={last} size={14} label={say(v(i))} /></g>; })}
      {range(1, g).map((j) => <Span key={j} from={X(2 * j - 1) + 3} to={X(2 * j) + 38} y={98} label="3" color={j % 2 ? 'blue' : 'purple'} size={17} below />)}
      {lone && <T x={X(n) + 20.5} y={122} size={14} bold color="red">tek</T>}
    </Stage>
    <Range label="terim sayısı" value={n} min={2} max={12} onChange={(x) => set({ n: x })} color="blue" />
    <Live color={lone ? 'red' : 'blue'}>{`${g} ikili, her biri 3: $${g} \\cdot 3 = ${3 * g}$.${lone ? ` Sonda tek kalan $${A(n)} = ${v(n)}$: toplam $${3 * g} - ${-v(n)} = ${3 * g + v(n)}$.` : ' Tek kalan yok; toplam bu.'}`}</Live>
  </>;
}

/** 3, 5, 7, …: S_q ile S_p arasında kalan terimler ve ortadaki. */
function Dilim({ s, set }) {
  const { p, q } = s; const v = (i) => 2 * i + 1; const sum = (m) => m * (m + 2); const X = (i) => 9 + 54.4 * (i - 1); const c = q - p; const mid = (p + 1 + q) / 2; const list = c < 5 ? range(p + 1, q).map(A).join(' + ') : `${A(p + 1)} + ${A(p + 2)} + \\dots + ${A(q)}`; const gap = sum(q) - sum(p);
  return <>
    <Stage h={200} label={`İlk ${q} terimin toplamı ${sum(q)}, ilk ${p} terimin toplamı ${sum(p)}; kalan ${c} terimin toplamı ${gap}`}>
      <Span from={X(1)} to={X(q) + 50} y={44} label={`S${SUB(q).slice(1)} = ${sum(q)}`} color="navy" size={16} />
      {range(1, 10).map((i) => { const on = i > p && i <= q; return <g key={i} opacity={i <= q ? 1 : 0.25}><T x={X(i) + 25} y={66} size={12} color="slate">{SUB(i)}</T><Tile x={X(i)} y={76} w={50} h={48} color={on ? 'green' : 'slate'} strong={on && i === mid} size={17} label={v(i)} /></g>; })}
      {p > 0 && <Span from={X(1)} to={X(p) + 50} y={134} label={`S${SUB(p).slice(1)} = ${sum(p)}`} color="slate" size={16} below />}
      <Span from={X(p + 1)} to={X(q) + 50} y={134} label={`${gap}`} color="green" size={18} below />
    </Stage>
    <Tools><Stepper label="$q$" value={q} min={p + 1} max={10} onChange={(x) => set({ q: x })} color="navy" /><Stepper label="$p$" value={p} min={0} max={q - 1} onChange={(x) => set({ p: x })} /></Tools>
    <Live color="green">{c === 1 ? `$S_{${q}}${p ? ` - S_${p}` : ''} = ${A(q)} = ${gap}$: iki toplam arasındaki tek fark **son terim**.` : `$S_{${q}}${p ? ` - S_${p}` : ''} = ${list} = ${gap}$. ${c} terim; ${Number.isInteger(mid) ? `ortadakinin ${c} katı: $${c} \\cdot ${v(mid)}$` : `ortalaması, ortadaki ikisinin tam arası: $${c} \\cdot ${v(mid)}$`}.`}</Live>
  </>;
}

/** Yarım çember: yarıçap aritmetik orta, birleşme noktasındaki dikme geometrik orta. */
function Yarim({ s, set }) {
  const { x, z } = s; const U = 28; const y0 = 274; const r = (U * (x + z)) / 2; const left = 280 - r; const px = left + U * x; const g = Math.sqrt(x * z); const m = (x + z) / 2; const same = x === z; const whole = Number.isInteger(g);
  return <>
    <Stage h={312} label={`Uçlar ${x} ve ${z}; aritmetik orta ${say(m)}, geometrik orta ${say(g, 2)}`}>
      <path d={`M${left},${y0}A${r},${r} 0 0 1 ${left + 2 * r},${y0}Z`} fill={soft('navy', 6)} stroke={tone('navy')} strokeWidth="2.4" />
      <Line from={[280, y0]} to={[280, y0 - r]} color="warn" width={same ? 9 : 5} /><Line from={[px, y0]} to={[px, y0 - U * g]} color="green" width={5} />
      <Line from={[left, y0]} to={[px, y0]} color="blue" width={8} /><Line from={[px, y0]} to={[left + 2 * r, y0]} color="purple" width={8} /><Dot x={px} y={y0} r={7} color="navy" />
      <T x={(left + px) / 2} y={304} size={17} bold color="blue">{x}</T><T x={(px + left + 2 * r) / 2} y={304} size={17} bold color="purple">{z}</T>
      <T x={6} y={18} size={13} anchor="start" bold color="green">geometrik</T><T x={6} y={60} size={20} anchor="start" bold color="green">{say(g, 2)}</T>
      <T x={554} y={18} size={13} anchor="end" bold color="warn">aritmetik</T><T x={554} y={60} size={20} anchor="end" bold color="warn">{say(m)}</T>
    </Stage>
    <Range label="ilk terim" value={x} min={1} max={9} onChange={(v) => set({ x: v })} color="blue" /><Range label="üçüncü terim" value={z} min={1} max={9} onChange={(v) => set({ z: v })} color="purple" />
    <Live color={same ? 'green' : 'warn'}>{same ? `İkisi de ${x}. İki orta ancak uçlar **aynıyken** birleşir: hem aritmetik hem geometrik üçlü sabittir.` : `Ortadaki aritmetikte $\\dfrac{${x} + ${z}}{2} = ${tex(m)}$, geometrikte $\\sqrt{${x} \\cdot ${z}} ${whole ? '=' : '\\approx'} ${tex(g, 2)}$. Yeşil dikme, turuncu yarıçaptan kısa.`}</Live>
  </>;
}

/** Top her çarpmada aynı katla alçalır; ara yükseklikler hem çıkış hem iniştir. */
function Top({ s, set }) {
  const { r, n } = s; const [p, q, H] = BOUNCE[r]; const h = (i) => (H * p ** i) / q ** i; const Y = (v) => 256 - (216 * v) / H; const G = (i) => 40 + 100 * (i - 1); const mids = range(1, n - 1).map(h); const way = H + 2 * mids.reduce((a, b) => a + b, 0); const R = `\\dfrac{${p}}{${q}}`;
  return <>
    <Stage h={296} label={`${H} cm’den bırakılan top; ${n}. çarpmadan sonra ${h(n)} cm yükselir, o ana kadar ${way} cm yol alır`}>
      <Line from={[10, 256]} to={[550, 256]} color="slate" width={3} />
      <Line from={[G(1), Y(H)]} to={[G(1), 256]} color="blue" width={5} /><T x={G(1) - 14} y={28} size={17} bold anchor="start" color="blue">{H}</T>
      {range(1, n).map((i) => { const [a, c, b] = [G(i), G(i) + 50, G(i + 1)]; const y = Y(h(i)); const on = i < n; return <g key={i} opacity={on ? 1 : 0.75}>
        <path d={`M${a},256Q${(a + c) / 2},${y} ${c},${y}`} fill="none" stroke={tone(on ? 'green' : 'slate')} strokeWidth={on ? 5 : 3} strokeDasharray={on ? undefined : '6 6'} strokeLinecap="round" />
        <path d={`M${c},${y}Q${(c + b) / 2},${y} ${b},256`} fill="none" stroke={tone(on ? 'blue' : 'slate')} strokeWidth={on ? 5 : 3} strokeDasharray={on ? undefined : '6 6'} strokeLinecap="round" />
        <T x={c} y={y - 12} size={16} bold halo color={on ? 'green' : 'slate'}>{h(i)}</T></g>; })}
      {range(1, n).map((i) => <T key={i} x={G(i)} y={284} size={14} bold={i === n} color={i === n ? 'red' : 'slate'}>{`${i}.`}</T>)}<Dot x={G(n)} y={246} r={10} color="red" />
    </Stage>
    <Pills label="kat" value={r} onChange={(x) => set({ r: x })} options={BOUNCE.map(([a, b], i) => [i, `$\\dfrac{${a}}{${b}}$`])} />
    <Range label="yere çarpma sayısı" value={n} min={1} max={5} onChange={(x) => set({ n: x })} color="red" />
    <Live color="green">{`${n}. çarpmadan sonra $${H} \\cdot ${n > 1 ? `\\left(${R}\\right)^${n}` : R} = ${h(n)}$ cm yükselir. O çarpmaya kadar yol: $${H}${n > 1 ? ` + 2 \\cdot ${n > 2 ? `(${mids.join(' + ')})` : mids[0]} = ${way}` : ''}$ cm.`}</Live>
  </>;
}

/** Kare sayılar L şeritleriyle, iki ardışık üçgen sayı yan yana kareyi kurarak büyür. */
function Kare({ s, set }) {
  const { m, n } = s; const C = 29; const tri = (k) => (k * (k + 1)) / 2; const box = m ? [[`${n}. üçgen`, tri(n), 'warn'], [n > 1 ? `${n - 1}. üçgen` : 'öncesi yok', tri(n - 1), 'blue'], ['birlikte', n * n, 'green']] : [[`ilk ${n} terim`, n * n, 'navy'], [n > 1 ? `ilk ${n - 1} terim` : 'öncesi yok', (n - 1) ** 2, 'blue'], ['son şerit', 2 * n - 1, 'green']];
  return <>
    <Stage h={264} label={m ? `${n}. ve ${n - 1}. üçgen sayı birleşip ${n} kenarlı kare oluyor: ${n * n}` : `${n} kenarlı kare; son L şeridinde ${2 * n - 1} kare var`}>
      {range(0, n - 1).flatMap((i) => range(0, n - 1).map((j) => { const k = Math.max(i, j) + 1; const color = m ? (i > j ? 'blue' : 'warn') : k === n ? 'green' : k % 2 ? 'blue' : 'purple'; return <rect key={`${i}-${j}`} x={36 + C * j} y={16 + C * i} width={C - 3} height={C - 3} rx={5} fill={soft(color, m ? 46 : k === n ? 78 : 30)} stroke={tone(color)} strokeWidth="1.4" />; }))}
      {box.map(([name, v, color], i) => <Value key={name} x={440} w={150} y={22 + 84 * i} name={name} value={v} color={color} />)}
    </Stage>
    <Pills label="bak" value={m} onChange={(x) => set({ m: x })} options={[[0, 'L şeritleri'], [1, 'iki üçgen']]} />
    <Range label="kenar $n$" value={n} min={1} max={8} onChange={(x) => set({ n: x })} color="green" />
    <Live color="green">{m ? `Turuncu $${n > 2 ? `1 + 2 + \\dots + ${n}` : range(1, n).join(' + ')} = ${tri(n)}$, mavi ${tri(n - 1)}. Ardışık iki üçgen birleşince $${n}^2 = ${n * n}$.` : `$S_${n} = ${n > 3 ? `1 + 3 + \\dots + ${2 * n - 1}` : range(1, n).map((k) => 2 * k - 1).join(' + ')} = ${n}^2 = ${n * n}$. ${n > 1 ? `Bir önceki kare $S_${n - 1} = ${(n - 1) ** 2}$; aradaki yeşil şerit $a_${n} = ${2 * n - 1}$.` : 'İlk terim tek kare.'}`}</Live>
  </>;
}

/** Kenarları 1, 1, 2, 3, 5, … olan kareler: yeni kare hep şeklin uzun kenarına oturur. */
function Spiral({ s, set }) {
  const { n } = s; const { L, box: [x0, y0, x1, y1] } = squares(n); const k = Math.min(330 / (x1 - x0), 262 / (y1 - y0)); const X = (v) => 10 + (330 - k * (x1 - x0)) / 2 + k * (v - x0); const Y = (v) => 14 + (262 - k * (y1 - y0)) / 2 + k * (y1 - v);
  const arc = ({ x, y, s: w, d }) => { const [a, b] = { R: [[x, y], [x + w, y + w]], T: [[x + w, y], [x, y + w]], L: [[x + w, y + w], [x, y]], B: [[x, y + w], [x + w, y]] }[d]; return `M${X(a[0])},${Y(a[1])}A${k * w},${k * w} 0 0 0 ${X(b[0])},${Y(b[1])}`; };
  const color = (i) => (i === n ? 'green' : i === n - 1 ? 'blue' : i === n - 2 ? 'purple' : 'slate');
  return <>
    <Stage h={290} label={`Kenarları ${FIB.slice(0, n).join(', ')} olan kareler ve spiral`}>
      {L.map((q, i) => <g key={i}><rect x={X(q.x)} y={Y(q.y + q.s)} width={k * q.s} height={k * q.s} fill={soft(color(i + 1), i + 1 > n - 3 ? 34 : 12)} stroke={tone(color(i + 1))} strokeWidth="1.8" />{k * q.s >= 34 && <T x={X(q.x + q.s / 2)} y={Y(q.y + q.s / 2)} dy=".35em" size={18} bold color={color(i + 1)}>{q.s}</T>}</g>)}
      {L.map((q, i) => <path key={i} d={arc(q)} fill="none" stroke={tone('warn')} strokeWidth="3.4" strokeLinecap="round" />)}
      {FIB.map((v, i) => <Tile key={i} x={366 + 64 * (i % 3)} y={18 + 58 * Math.floor(i / 3)} w={56} h={48} color={color(i + 1)} strong={i + 1 === n} opacity={i < n ? 1 : 0.2} size={18} label={i < n ? v : ''} />)}
      <T x={458} y={232} size={21} bold color="green">{n > 2 ? `${FIB[n - 3]} + ${FIB[n - 2]} = ${FIB[n - 1]}` : '1, 1'}</T>
    </Stage>
    <Range label="kare sayısı $n$" value={n} min={1} max={9} onChange={(x) => set({ n: x })} color="green" />
    <Live color="green">{n > 2 ? `$F_${n} = F_${n - 1} + F_${n - 2} = ${FIB[n - 2]} + ${FIB[n - 3]} = ${FIB[n - 1]}$. Yeni karenin kenarı, son iki karenin yan yana boyu.` : 'İlk iki kare eş: kenarları 1. Kural üçüncü kareden sonra işlemeye başlar.'}</Live>
  </>;
}

const GON = { 4: ['kare', 70, 150], 5: ['beşgen', 98, 168], 6: ['altıgen', 84, 146] };
/** Yan yana çokgenler: baştaki çöpten sonra her şekil aynı sayıda çöp ekler. */
function Kibrit({ s, set }) {
  const { k, n } = s; const [name, a, b] = GON[k]; const X = (i) => 20 + 86 * i; const g = k - 1; const N = 1 + n * g;
  const path = (i) => { const [l, m, r] = [X(i - 1), X(i - 1) + 43, X(i)]; const up = k === 4 ? [[l, a], [r, a]] : [[l, a], [m, a - 38], [r, a]]; const low = k === 6 ? [[r, b], [m, b + 38], [l, b]] : [[r, b], [l, b]]; return [...up, ...low]; };
  const Stick = ({ from: [x1, y1], to: [x2, y2], color }) => { const w = Math.hypot(x2 - x1, y2 - y1); const [u, v] = [((x2 - x1) * 7) / w, ((y2 - y1) * 7) / w]; return <><Line from={[x1 + u, y1 + v]} to={[x2 - u, y2 - v]} color={color} width={7} /><circle cx={x2 - u} cy={y2 - v} r={5.5} fill={tone('red')} /></>; };
  return <>
    <Stage h={212} label={`${n} ${name} için ${N} çöp`}>
      <Stick from={[X(0), b]} to={[X(0), a]} color="navy" />
      {range(1, n).map((i) => { const P = path(i); const color = i === n ? 'green' : 'blue'; return <g key={i}>{P.slice(1).map((q, j) => <Stick key={j} from={P[j]} to={q} color={color} />)}<T x={X(i) - 43} y={(a + b) / 2} dy=".35em" size={18} bold color={color}>{`+${g}`}</T></g>; })}
    </Stage>
    <Pills label="şekil" value={k} onChange={(x) => set({ k: x })} options={Object.entries(GON).map(([v, [t]]) => [Number(v), t])} />
    <Range label="şekil sayısı $n$" value={n} min={1} max={6} onChange={(x) => set({ n: x })} color="green" />
    <Live color="green">{`Baştaki lacivert çöp 1; sonra her ${name} ${g} çöp ekliyor: $1 + ${n} \\cdot ${g} = ${N}$.`}</Live>
  </>;
}

export default { daire: Daire, merdiven: Merdiven, cift: Cift, katla: Katla, kaydir: Kaydir, satir: Satir, nokta: Nokta, atla: Atla, parca: Parca, ikili: Ikili, dilim: Dilim, yarim: Yarim, top: Top, kare: Kare, spiral: Spiral, kibrit: Kibrit };
