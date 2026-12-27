import { Handle, Line, Live, Pills, Stage, Stepper, Switch, T, Tile, Tools, say, soft, tone } from '../kit.jsx';
import { about, range, rat, tex } from '../make.js';
import { chain, group, leaves } from '../topics/kosullu-olasilik.js';

const flat = (r) => (r.d === 1 ? `${r.n}` : `${r.n}/${r.d}`);
const cut = (n, d) => { const r = rat(n, d); return r.d === d ? '' : ` = ${flat(r)}`; };

/** Yüz; gözlüklüyse yeşil. */
const Face = ({ x, y, on }) => <g>
  <circle cx={x} cy={y} r="22" fill={soft(on ? 'green' : 'slate', on ? 45 : 14)} stroke={tone(on ? 'green' : 'slate')} strokeWidth="2.2" />
  {on ? <g fill="none" stroke={tone('ink')} strokeWidth="2.6"><circle cx={x - 8.5} cy={y - 3} r="6.8" /><circle cx={x + 8.5} cy={y - 3} r="6.8" /><path d={`M${x - 1.8},${y - 3}h3.6`} /></g> : <g fill={tone('ink')}><circle cx={x - 7} cy={y - 4} r="2.4" /><circle cx={x + 7} cy={y - 4} r="2.4" /></g>}
  <path d={`M${x - 7},${y + 9}q7,6 14,0`} fill="none" stroke={tone('ink')} strokeWidth="2.2" strokeLinecap="round" />
</g>;

/** 12 kişi A, 8 kişi B şubesinde; bilgi gelince uymayanlar soluyor. */
function Evren({ s, set }) {
  const { gA, gB, bilgi } = s; const [top, all] = group(s); const old = (gA + gB) / 20; const now = top / all; const cw = 106; const X = (i) => 12 + Math.floor(i / 4) * cw + (i >= 12 ? 12 : 0) + cw / 2; const Y = (i) => 66 + (i % 4) * 53; const live = { A: bilgi !== 'B', B: bilgi !== 'A' };
  return <>
    <Stage h={328} label={`${all} kişilik evrende ${top} gözlüklü`}>
      {[['A', 8, 322, 12], ['B', 338, 214, 8]].map(([name, x, w, count]) => <g key={name} className="mx-tap" opacity={live[name] ? 1 : 0.16} style={{ transition: 'opacity .45s' }} onClick={() => set({ bilgi: bilgi === name ? 'yok' : name })}>
        <rect x={x} y="4" width={w} height="256" rx="14" fill={soft(name === 'A' ? 'blue' : 'red', 7)} stroke={tone(name === 'A' ? 'blue' : 'red')} strokeWidth={bilgi === name ? 4 : 1.8} strokeDasharray={live[name] ? undefined : '6 6'} />
        <T x={x + w / 2} y={28} size={15} bold color={name === 'A' ? 'blue' : 'red'}>{`${name} şubesi: ${count} kişi`}</T>
        {range(name === 'A' ? 0 : 12, name === 'A' ? 11 : 19).map((i) => <Face key={i} x={X(i)} y={Y(i)} on={name === 'A' ? i < gA : i - 12 < gB} />)}</g>)}
      <Tile x={8} y={270} w={544} h={52} color="green" strong label={`${top} gözlüklü : ${all} kişi${top ? cut(top, all) : ' = 0'}`} size={18} rx={12} />
    </Stage>
    <Pills label="Bilgi" value={bilgi} onChange={(v) => set({ bilgi: v })} options={[['yok', 'yok'], ['A', 'A şubesinde'], ['B', 'B şubesinde']]} />
    <Tools><Stepper label="A’da gözlüklü" value={gA} min={0} max={12} onChange={(v) => set({ gA: v })} color="blue" /><Stepper label="B’de gözlüklü" value={gB} min={0} max={8} onChange={(v) => set({ gB: v })} color="red" /></Tools>
    <Live color="green">{bilgi === 'yok' ? `Bilgi yok: evren 20 kişi, olasılık $${tex(rat(top, 20))}$.` : `Evren ${all} kişiye indi. Bilgisiz ${say(old, 2)} olan oran ${about(now)}: ${Math.abs(now - old) < 1e-9 ? 'değişmedi' : now > old ? '**arttı**' : '**azaldı**'}.`}</Live>
  </>;
}

/** 100 kişi: kırmızı hasta, mavi sağlam ama testi pozitif, gri sağlam ve negatif. */
function Test({ s, set }) {
  const { h, f, bak } = s; const poz = bak === 'poz'; const bot = poz ? h + f : h; const W = 544; const red = poz ? h / (h + f) : 1; const narrow = W * red < 150; const wide = W * (1 - red) >= 150;
  return <>
    <Stage h={300} label={poz ? `Testi pozitif ${h + f} kişinin ${h} tanesi hasta` : `${h} hastanın hepsinin testi pozitif`}>
      {range(0, 99).map((i) => { const kind = i < h ? 'red' : i < h + f ? 'blue' : 'slate'; const live = kind === 'red' || (poz && kind === 'blue'); const [x, y] = [22 + (i % 20) * 27.2, 20 + Math.floor(i / 20) * 28]; return <g key={i} opacity={live ? 1 : 0.2} style={{ transition: 'opacity .45s' }}><circle cx={x} cy={y} r="11" fill={kind === 'slate' ? soft('slate', 40) : tone(kind)} />{kind !== 'slate' && <path d={`M${x - 5},${y}h10M${x},${y - 5}v10`} stroke="var(--surface)" strokeWidth="2.6" strokeLinecap="round" />}</g>; })}
      <T x={280} y={174} size={14} bold color="slate">{poz ? `evren: testi pozitif ${h + f} kişi` : `evren: ${h} hasta`}</T>
      <rect x="8" y="184" width={W * red} height="42" rx="8" fill={tone('red')} />{poz && f > 0 && <rect x={8 + W * red} y="184" width={W * (1 - red)} height="42" rx="8" fill={tone('blue')} />}
      {!narrow && <T x={8 + (W * red) / 2} y={205} dy=".35em" size={15} bold color="surface">{poz ? `hasta: ${h}` : `testi pozitif: ${h}`}</T>}{poz && wide && <T x={8 + W * red + (W * (1 - red)) / 2} y={205} dy=".35em" size={15} bold color="surface">{`sağlam: ${f}`}</T>}
      <Tile x={8} y={240} w={544} h={54} color="navy" strong label={poz ? `hasta | pozitif: ${h} : ${bot}${rat(h, bot).d === bot ? '' : ` = ${flat(rat(h, bot))}`}` : `pozitif | hasta: ${h} : ${h} = 1`} size={18} rx={12} />
    </Stage>
    <Pills label="Evren" value={bak} onChange={(v) => set({ bak: v })} options={[['hasta', 'hastalar'], ['poz', 'testi pozitif olanlar']]} />
    <Tools><Stepper label="hasta" value={h} min={1} max={20} onChange={(v) => set({ h: v })} color="red" /><Stepper label="yanlış alarm" value={f} min={0} max={40} onChange={(v) => set({ f: v })} color="blue" /></Tools>
    <Live color="navy">{poz ? `$P(\\text{hasta} \\mid \\text{pozitif}) = \\dfrac{${h}}{${h} + ${f}}$: yaklaşık %${Math.round((100 * h) / (h + f))}. Ters yönü hep %100.` : `$P(\\text{pozitif} \\mid \\text{hasta}) = \\dfrac{${h}}{${h}} = 1$. Evrende sağlam kimse yok.`}</Live>
  </>;
}

/** Her satırda yeşil: kısa çöpün tam o çekişte çıkması. Hepsi aynı genişlikte. */
function Kura({ s, set }) {
  const { n, k } = s; const X0 = 92; const W = 460; const rh = 246 / n; const cell = W / n; const list = chain(n, k); const before = list.slice(0, -1);
  return <>
    <Stage h={318} label={`${n} çöpte ${k}. çekenin kısa çöpü çekme olasılığı 1/${n}`}>
      {range(1, n).map((i) => { const y = 6 + (i - 1) * rh; const me = i === k; const bar = rh - 8; const left = n - i; return <g key={i} className="mx-tap" role="button" aria-label={`${i}. çeken`} opacity={me ? 1 : i < k ? 0.75 : 0.42} onClick={() => set({ k: i })}>
        <rect x="0" y={y - 3} width="560" height={rh - 2} fill="transparent" /><T x={84} y={y + bar / 2} dy=".35em" size={14} anchor="end" bold={me} color={me ? 'green' : 'slate'}>{`${i}. kişi`}</T>
        {i > 1 && <rect x={X0} y={y} width={cell * (i - 1)} height={bar} rx="7" fill="none" stroke={tone('line')} strokeWidth="1.6" strokeDasharray="5 5" />}
        <rect x={X0 + cell * (i - 1)} y={y} width={cell} height={bar} rx="7" fill={me ? tone('green') : soft('green', 40)} stroke={tone('green')} strokeWidth="1.8" /><T x={X0 + cell * (i - 0.5)} y={y + bar / 2} dy=".35em" size={15} bold color={me ? 'surface' : 'green'}>{`1/${n}`}</T>
        {left > 0 && <><rect x={X0 + cell * i} y={y} width={cell * left} height={bar} rx="7" fill={soft('slate', 26)} />{cell * left > 130 && <T x={X0 + cell * i + (cell * left) / 2} y={y + bar / 2} dy=".35em" size={13} color="slate">{`uzun: ${left}/${n}`}</T>}</>}</g>; })}
      <Tile x={8} y={260} w={544} h={52} color="green" strong label={`${list.map(([p, q]) => (q === 1 ? '1' : `${p}/${q}`)).join(' · ')}${k > 1 ? ` = 1/${n}` : ''}`} size={n > 5 && k > 5 ? 15 : 17} rx={12} />
    </Stage>
    <Tools><Stepper label="çöp sayısı" value={n} min={3} max={6} onChange={(v) => set({ n: v, k: Math.min(k, v) })} color="navy" /><Stepper label="kaçıncı kişi" value={k} min={1} max={n} onChange={(v) => set({ k: v })} color="green" /></Tools>
    <Live color="green">{k === 1 ? `${n} çöpten biri kısa: $\\dfrac{1}{${n}}$.` : `Sıranın ona gelmesi: $${before.map(([p, q]) => `\\dfrac{${p}}{${q}}`).join(' \\cdot ')}${before.length > 1 ? ` = ${tex(rat(n - k + 1, n))}` : ''}$. ${n - k + 1 === 1 ? 'Geriye kısa çöp kaldı.' : `Kalan ${n - k + 1} çöpten biri kısa.`}`}</Live>
  </>;
}

/** Birim kare: genişlik P(B), yükseklikler P(A | B) ve P(A | B′). */
function Kare({ s, set }) {
  const { b, q, r } = s; const X0 = 16; const Y1 = 284; const L = 270; const u = L / 10; const flatLine = q === r; const at = X0 + b * u; const clampTo = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v))); const total = b * q + (10 - b) * r;
  const rows = [['green', 'P(A | B)', q / 10], ['blue', 'P(A | B′)', r / 10], ['navy', 'P(A)', total / 100]];
  return <>
    <Stage h={318} label={`P(B) ${say(b / 10)}, P(A | B) ${say(q / 10)}, P(A | B′) ${say(r / 10)}`}>
      <rect x={X0} y={Y1 - L} width={L} height={L} fill={soft('slate', 8)} stroke={tone('ink')} strokeWidth="2" />
      <rect x={X0} y={Y1 - q * u} width={b * u} height={q * u} fill={soft('green', 55)} /><rect x={at} y={Y1 - r * u} width={L - b * u} height={r * u} fill={soft('blue', 38)} />
      <Line from={[at, Y1 - L]} to={[at, Y1]} color="ink" width={2} />
      <path d={`M${X0},${Y1 - q * u}H${at}V${Y1 - r * u}H${X0 + L}`} fill="none" stroke={tone(flatLine ? 'green' : 'red')} strokeWidth="4.5" strokeLinejoin="round" />
      {q > 1 && <T x={X0 + (b * u) / 2} y={Y1 - (q * u) / 2} dy=".35em" size={14} bold color="green" halo>{say((b * q) / 100)}</T>}
      <T x={X0 + (b * u) / 2} y={Y1 + 25} size={15} bold color="green">B</T><T x={at + (L - b * u) / 2} y={Y1 + 25} size={15} bold color="blue">B′</T>
      <Handle x={X0 + (b * u) / 2} y={Y1 - q * u} label="B içinde A’nın payı" now={q / 10} min={0} max={1} color="green" onMove={([, y]) => set({ q: clampTo((Y1 - y) / u, 0, 10) })} onStep={(d) => set({ q: clampTo(q + d, 0, 10) })} />
      <Handle x={at + (L - b * u) / 2} y={Y1 - r * u} label="B dışında A’nın payı" now={r / 10} min={0} max={1} color="blue" onMove={([, y]) => set({ r: clampTo((Y1 - y) / u, 0, 10) })} onStep={(d) => set({ r: clampTo(r + d, 0, 10) })} />
      <Handle x={at} y={Y1} label="B’nin olasılığı" now={b / 10} min={0.2} max={0.8} color="ink" onMove={([x]) => set({ b: clampTo((x - X0) / u, 2, 8) })} onStep={(d) => set({ b: clampTo(b + d, 2, 8) })} />
      {rows.map(([color, name, v], i) => <Tile key={name} x={312} y={14 + i * 62} w={240} h={52} color={color} label={`${name} = ${say(v, 2)}`} size={16} rx={12} />)}
      <Tile x={312} y={204} w={240} h={80} color={flatLine ? 'green' : 'red'} strong label={flatLine ? 'bağımsız' : 'bağımlı'} size={21} rx={14} />
    </Stage>
    <Tools><Stepper label="$B$’nin genişliği" value={b / 10} min={0.2} max={0.8} step={0.1} onChange={(v) => set({ b: Math.round(v * 10) })} color="navy" /><Stepper label="$B$ içinde $A$" value={q / 10} min={0} max={1} step={0.1} onChange={(v) => set({ q: Math.round(v * 10) })} color="green" /><Stepper label="$B$ dışında $A$" value={r / 10} min={0} max={1} step={0.1} onChange={(v) => set({ r: Math.round(v * 10) })} color="blue" /></Tools>
    <Live color={flatLine ? 'green' : 'red'}>{flatLine ? `Çizgi düz: $P(A \\cap B) = ${tex(b / 10)} \\cdot ${tex(q / 10)} = ${tex((b * q) / 100)}$, yani $P(B) \\cdot P(A)$.` : `Çizgi kırık: $P(A \\cap B) = ${tex((b * q) / 100)}$, ama $P(B) \\cdot P(A) = ${tex((b * total) / 1000)}$.`}</Live>
  </>;
}

/** Torba seçimi, sonra top: dal kalınlığı olasılık kadar. */
function Agac({ s, set }) {
  const { a, c, geri } = s; const [ak, am, bk, bm] = leaves(s); const val = (x) => x.n / x.d; const red = rat(2 * a + c, 8); const Y = [40, 104, 176, 240]; const ends = [[ak, 'red', rat(a, 2), 0], [am, 'blue', rat(2 - a, 2), 0], [bk, 'red', rat(c, 4), 1], [bm, 'blue', rat(4 - c, 4), 1]]; const node = [[196, 72], [196, 208]]; const root = [22, 140];
  const bag = (i, k, n) => { const [x, y] = node[i]; const w = n * 22 + 14; return <g><rect x={x - 48} y={y - 22} width="96" height="44" rx="13" fill={soft('slate', 14)} stroke={tone('ink')} strokeWidth="2" />{range(0, n - 1).map((j) => <circle key={j} cx={x - w / 2 + 18 + j * 22} cy={y} r="9.5" fill={tone(j < k ? 'red' : 'blue')} />)}<T x={x} y={y + (i ? 43 : -31)} size={14} bold>{i ? 'B torbası' : 'A torbası'}</T></g>; };
  return <>
    <Stage h={344} label={geri ? `Kırmızı geldiği bilinirken A torbası olasılığı ${red.n ? flat(rat(2 * a, 2 * a + c)) : 'yok'}` : `Kırmızı gelme olasılığı ${flat(red)}`}>
      {node.map(([x, y], i) => <g key={i}><Line from={root} to={[x - 48, y]} color="ink" width={7} /><T x={92} y={i ? 208 : 84} size={15} bold halo>1/2</T></g>)}
      {ends.map(([p, color, q, i], j) => { const [x, y] = node[i]; const dead = geri === 1 && color === 'blue'; const zero = p.n === 0; return <g key={j} opacity={dead ? 0.14 : 1} style={{ transition: 'opacity .45s' }}>
        <Line from={[x + 48, y]} to={[372, Y[j]]} color={color} width={zero ? 1.6 : 3 + 9 * val(q)} dashed={zero} /><T x={306} y={(y + Y[j]) / 2 + (j % 2 ? 24 : -9)} size={14} bold color={color} halo>{flat(q)}</T>
        <circle cx="384" cy={Y[j]} r="13" fill={zero ? 'var(--surface)' : tone(color)} stroke={tone(color)} strokeWidth="2.4" /><Tile x={406} y={Y[j] - 23} w={146} h={46} color={color} strong={color === 'red' && !zero} label={zero ? '0' : flat(p)} size={18} rx={11} /></g>; })}
      {bag(0, a, 2)}{bag(1, c, 4)}<circle cx={root[0]} cy={root[1]} r="9" fill={tone('ink')} />
      <Tile x={8} y={284} w={544} h={54} color={geri ? 'navy' : 'red'} strong label={geri ? (red.n ? `kırmızı biliniyor, A’dan: ${flat(ak)} : ${flat(red)} = ${flat(rat(2 * a, 2 * a + c))}` : 'kırmızı top yok') : `kırmızı: ${flat(ak)} + ${flat(bk)} = ${flat(red)}`} size={17} rx={12} />
    </Stage>
    <Tools><Stepper label="A’da kırmızı" value={a} min={0} max={2} onChange={(v) => set({ a: v })} color="red" /><Stepper label="B’de kırmızı" value={c} min={0} max={4} onChange={(v) => set({ c: v })} color="red" /><Switch label="Kırmızı geldi" checked={geri === 1} onChange={(v) => set({ geri: v ? 1 : 0 })} /></Tools>
    <Live color={geri ? 'navy' : 'red'}>{geri ? (red.n ? `Mavi uçlar silindi, evren $${tex(red)}$ oldu. A’nın payı $${tex(ak)} : ${tex(red)} = ${tex(rat(2 * a, 2 * a + c))}$.` : 'Kırmızı top olmadığı için bu bilgi gelemez.') : `Dal boyunca çarp: $\\dfrac{1}{2} \\cdot ${tex(rat(a, 2))}$ ve $\\dfrac{1}{2} \\cdot ${tex(rat(c, 4))}$. Kırmızı uçları topla: $${tex(red)}$.`}</Live>
  </>;
}

export default { evren: Evren, test: Test, kura: Kura, kare: Kare, agac: Agac };
