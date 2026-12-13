import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { clamp, fmt, q, sup, waveColor } from '../labkit.jsx';

const MODES = [{ value: 'rutherford', label: 'Atom modelleri' }, { value: 'bohr', label: 'Bohr ve tayf' }, { value: 'uyarilma', label: 'Uyarılma yolları' }, { value: 'parcacik', label: 'Kuarklar' }, { value: 'evren', label: 'Büyük Patlama' }];
const ATOMS = { H: ['Hidrojen', [0, 10.2, 12.09, 12.75, 13.06], 13.6], Hg: ['Cıva', [0, 4.9, 6.7, 8.8], 10.4] };
const SERIES = { 1: ['Lyman', 'morötesi'], 2: ['Balmer', 'görünür'], 3: ['Paschen', 'kızılötesi'] };
const En = (n) => -13.6 / (n * n);
const lamOf = (dE) => 1240 / dE; // nm
const colorOfNm = (nm) => (nm >= 380 && nm <= 750 ? waveColor(nm) : nm < 380 ? 'var(--chart-purple)' : 'var(--bad)');

/** Coulomb itmesinde α parçacığının yolu (sayısal). */
function path(b, model) {
  let x = -10; let y = b; let vx = 1; let vy = 0;
  const k = 1.2; const R = 3; const pts = [[x, y]]; const dt = 0.01;
  for (let i = 0; i < 4000 && Math.abs(x) <= 11 && Math.abs(y) <= 7; i += 1) {
    const r = Math.hypot(x, y);
    let f;
    if (model === 'rutherford') f = k / Math.max(r, 0.05) ** 2; else f = r < R ? (0.02 * k * r) / R ** 3 : 0;
    vx += (f * x / r) * dt; vy += (f * y / r) * dt;
    x += vx * dt; y += vy * dt;
    if (i % 8 === 0) pts.push([x, y]);
  }
  pts.push([x, y]);
  return { pts, angle: (Math.atan2(vy, vx) * 180) / Math.PI };
}

function Scatter({ s, set }) {
  const items = [];
  if (s.model === 'thomson') items.push({ type: 'circle', cx: 0, cy: 0, r: 3, color: 'warn', fill: 'warn', fillOpacity: 0.15 }, ...[[1, 1], [-1.5, 0.5], [0.5, -1.6], [-0.6, -0.8], [1.7, -0.4], [-0.3, 1.9]].map(([x, y]) => ({ type: 'point', x, y, color: 'blue', r: 4 })));
  else items.push({ type: 'point', x: 0, y: 0, color: 'warn', r: 6, label: 'çekirdek (+)' }, { type: 'circle', cx: 0, cy: 0, r: 3, color: 'line', dashed: true, width: 1.2 });
  if (s.beam) for (let b = -3; b <= 3.01; b += 0.375) { if (Math.abs(b - s.b) > 0.01) items.push({ type: 'poly', points: path(b, s.model).pts, color: 'line', width: 1.2 }); }
  const main = path(s.b, s.model);
  items.push({ type: 'poly', points: main.pts, color: 'red', width: 2.6 });
  items.push({ type: 'point', x: -10, y: s.b, color: 'red', r: 7, label: 'α', onDrag: (_, y) => set({ b: clamp(Math.round(y * 20) / 20, -4, 4) }), aria: 'α parçacığının çarpma parametresi' });
  return { items, angle: Math.abs(main.angle) };
}

function Levels({ atom, reached, mode, incoming, extra }) {
  const [, lv, ion] = ATOMS[atom];
  const items = [];
  lv.forEach((E, i) => items.push({ type: 'segment', from: [1, E], to: [9, E], color: i <= reached ? 'navy' : 'line', width: 2 }, { type: 'text', x: 9.1, y: E, text: `n=${i + 1}: ${fmt(E, 2)} eV`, color: 'ink' }));
  items.push({ type: 'segment', from: [1, ion], to: [9, ion], color: 'bad', width: 1.5, dashed: true }, { type: 'text', x: 9.1, y: ion, text: `iyonlaşma ${fmt(ion, 1)} eV`, color: 'bad' });
  if (incoming != null) items.push({ type: 'arrow', from: [1.6, 0], to: [1.6, Math.min(incoming, ion + 0.6)], color: mode === 'foton' ? 'warn' : 'blue', width: 3 }, { type: 'text', x: 1.8, y: Math.min(incoming, ion + 0.6) / 2, text: `${fmt(incoming, 2)} eV`, color: mode === 'foton' ? 'warn' : 'blue' });
  const lines = [];
  for (let a = reached; a >= 1; a -= 1) for (let c = a - 1; c >= 0; c -= 1) lines.push([a, c]);
  lines.forEach(([a, c], k) => {
    const x = 3 + (k * 5.6) / Math.max(1, lines.length);
    const dE = lv[a] - lv[c]; const nm = lamOf(dE);
    items.push({ type: 'arrow', from: [x, lv[a]], to: [x, lv[c]], color: colorOfNm(nm), width: 2.2, head: 7 });
  });
  return { items: [...items, ...(extra ?? [])], lines };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  let visual; let side;
  if (s.mode === 'rutherford') {
    const r = Scatter({ s, set });
    visual = <Plot x={[-10.5, 10.5]} y={[-6.5, 6.5]} equal axes={false} items={r.items} ariaLabel="Altın yaprak deneyinde α parçacıklarının yolu" />;
    side = <>
      <Panel title="Model">
        <Choice options={[{ value: 'thomson', label: 'Thomson (üzümlü kek)' }, { value: 'rutherford', label: 'Rutherford (çekirdekli)' }]} value={s.model} onChange={(model) => set({ model })} />
        <Slider label="Çarpma uzaklığı b" value={s.b} min={-4} max={4} step={0.05} onChange={(b) => set({ b })} />
        <Toggle label="Bütün demeti göster" checked={s.beam} onChange={(beam) => set({ beam })} />
      </Panel>
      <Readouts title="Sapma" items={[['Kırmızı α parçacığı', `${fmt(r.angle, 1)}°`, 'ok'], ['Gözlenen (altın yaprak)', 'Çoğu düz geçer, çok azı büyük açıyla, hatta geri saçılır']]} />
      {s.model === 'thomson' ? <Note>Thomson modelinde artı yük atoma yayılmıştır; α parçacıkları hep çok küçük açılarla sapar. Geri saçılmayı açıklayamaz.</Note> : <Note>Artı yük ve kütle çok küçük bir çekirdekte toplanınca, çekirdeğe çok yaklaşan birkaç α büyük açıyla saçılır.</Note>}
      <Steps title="Modellerin gelişimi" lines={['Dalton: bölünemez küre. Thomson: elektronlar artı yüklü kekin içinde (elektronu buldu).', 'Rutherford: atomun çoğu boşluk; artı yük ve kütle küçük çekirdekte, elektronlar çevresinde. Kararlılığı ve çizgi tayfını açıklayamadı.', 'Bohr: elektronlar belirli enerji düzeylerinde ışıma yapmadan döner; düzeyler arası geçişte foton salınır ya da soğurulur.', 'Modern (bulut) model: elektronun yeri olasılıkla verilir.']} />
    </>;
  } else if (s.mode === 'bohr') {
    const ni = Math.max(s.ni, s.nf + 1);
    const dE = En(ni) - En(s.nf); const nm = lamOf(dE);
    const orbits = [];
    for (let n = 1; n <= 5; n += 1) orbits.push({ type: 'circle', cx: 0, cy: 0, r: 0.22 * n * n, color: n === ni || n === s.nf ? 'navy' : 'line', width: n === ni || n === s.nf ? 2 : 1 }, { type: 'text', x: 0.22 * n * n * 0.71, y: 0.22 * n * n * 0.71, text: `${n}`, color: 'ink' });
    orbits.push({ type: 'point', x: 0, y: 0, color: 'warn', r: 5 }, { type: 'arrow', from: [0.22 * ni * ni, 0], to: [0.22 * s.nf * s.nf + 0.1, 0], color: 'black', width: 2 }, { type: 'point', x: 0.22 * ni * ni, y: 0, color: 'blue', r: 5 });
    orbits.push({ type: 'arrow', from: [0.22 * ((ni + s.nf) / 2) ** 2, 0.4], to: [0.22 * ((ni + s.nf) / 2) ** 2 + 1.2, 2.2], color: colorOfNm(nm), width: 3 }, { type: 'text', x: 0.22 * ((ni + s.nf) / 2) ** 2 + 1.3, y: 2.3, text: `foton ${fmt(nm, 0)} nm`, color: 'ink' });
    const lv = [];
    for (let n = 1; n <= 6; n += 1) lv.push({ type: 'segment', from: [0, En(n)], to: [6, En(n)], color: n === ni || n === s.nf ? 'navy' : 'line', width: 2 }, { type: 'text', x: 6.1, y: En(n), text: `n=${n}  ${fmt(En(n), 2)} eV`, color: 'ink' });
    lv.push({ type: 'arrow', from: [3, En(ni)], to: [3, En(s.nf)], color: colorOfNm(nm), width: 3 });
    const strip = [];
    for (let x = 380; x < 750; x += 4) strip.push({ type: 'rect', x, y: 0, w: 4.2, h: 1, color: 'black', opacity: 1 });
    const seriesLines = [];
    for (let a = s.nf + 1; a <= s.nf + 6; a += 1) seriesLines.push([a, lamOf(En(a) - En(s.nf))]);
    seriesLines.forEach(([a, l]) => { if (l >= 380 && l <= 750) strip.push({ type: 'rect', x: l - 2, y: 0, w: 4, h: 1, color: waveColor(l), opacity: 1 }, { type: 'text', x: l, y: 1, text: `${a}→${s.nf}`, anchor: 'middle', dy: -4, color: 'ink' }); });
    visual = <div className="kit-stack">
      <div className="kit-pair">
        <div><Plot x={[-6, 6]} y={[-6, 6]} equal axes={false} items={orbits} ariaLabel="Bohr yörüngeleri" /></div>
        <div><Plot x={[0, 10]} y={[-14.5, 0.8]} width={360} height={380} xTickStep={20} items={lv} yLabel="E (eV)" ariaLabel="Hidrojen enerji düzeyleri" /></div>
      </div>
      <Plot x={[370, 760]} y={[0, 1.4]} height={110} yTickStep={10} items={strip} xLabel="görünür bölgede salma çizgileri (nm)" ariaLabel="Seçili serinin görünür çizgileri" />
    </div>;
    side = <>
      <Panel title="Geçiş">
        <Slider label="Başlangıç düzeyi" value={ni} min={s.nf + 1} max={6} step={1} onChange={(v) => set({ ni: v })} />
        <Choice options={[1, 2, 3].map((n) => ({ value: n, label: `n=${n} (${SERIES[n][0]})` }))} value={s.nf} onChange={(nf) => set({ nf, ni: Math.max(ni, nf + 1) })} />
      </Panel>
      <Readouts title="Salınan foton" items={[['Enerji', `E_foton = E${ni} − E${s.nf} = ${fmt(dE, 2)} eV`, 'ok'], ['Dalga boyu', `λ = 1240/E = ${fmt(nm, 0)} nm`], ['Seri', `${SERIES[s.nf][0]} (${SERIES[s.nf][1]})`], ['Yörünge yarıçapı', `r ∝ n²: r${ni}/r${s.nf} = ${fmt((ni / s.nf) ** 2, 2)}`]]} />
      <Steps title="Bohr kuralları" lines={['Elektron yalnız izinli yörüngelerde bulunur; buralarda ışıma yapmaz. Eₙ = −13,6/n² eV, rₙ = n²·r₁.', 'Üst düzeyden alta inerken farka eşit enerjili tek foton salar: hf = E_üst − E_alt.', 'Son düzey n=1 Lyman (morötesi), n=2 Balmer (görünür), n=3 Paschen (kızılötesi).', 'Kesikli düzeyler çizgi tayfını açıklar: her element kendi çizgilerini verir.']} />
    </>;
  } else if (s.mode === 'uyarilma') {
    const [, lv, ion] = ATOMS[s.atom];
    let reached = 0; let note; let rest = 0;
    if (s.by === 'foton') {
      const hit = lv.findIndex((E, i) => i > 0 && Math.abs(E - s.E) < 0.02);
      if (s.E >= ion) { reached = lv.length - 1; note = `Atom iyonlaşır; kopan elektronun kinetik enerjisi ${fmt(s.E - ion, 2)} eV.`; rest = s.E - ion; }
      else if (hit > 0) { reached = hit; note = `Foton tamamen soğuruldu; atom n=${hit + 1} düzeyine çıktı.`; }
      else note = 'Foton enerjisi hiçbir düzey farkına eşit değil: soğurulmaz, atomdan etkilenmeden geçer.';
    } else {
      lv.forEach((E, i) => { if (E <= s.E + 1e-9) reached = i; });
      rest = s.E - lv[reached];
      note = s.E >= ion ? `Atom iyonlaşabilir; elektron ${fmt(s.E - ion, 2)} eV ile ayrılır.` : reached ? `Elektron enerjisinin ${fmt(lv[reached], 2)} eV\'ini verip en çok n=${reached + 1} düzeyine çıkarabilir; kendisi ${fmt(rest, 2)} eV ile yoluna devam eder.` : 'Enerji ilk uyarılma için yetmez: esnek çarpışma, atom uyarılmaz.';
    }
    const L = Levels({ atom: s.atom, reached: s.E >= ion && s.by === 'foton' ? 0 : reached, mode: s.by, incoming: s.E });
    visual = <Plot x={[0, 14]} y={[-0.5, ion + 1.2]} height={400} xTickStep={20} items={L.items} yLabel="E (eV)" ariaLabel="Enerji düzeyleri ve geçişler" />;
    side = <>
      <Panel title="Uyarma">
        <Choice options={Object.entries(ATOMS).map(([value, [label]]) => ({ value, label }))} value={s.atom} onChange={(atom) => set({ atom })} />
        <Choice options={[{ value: 'foton', label: 'Foton' }, { value: 'elektron', label: 'Elektron çarpması' }]} value={s.by} onChange={(by) => set({ by })} />
        <Slider label="Gelen enerji" value={s.E} min={0} max={s.atom === 'H' ? 15 : 12} step={0.01} unit="eV" onChange={(E) => set({ E })} />
      </Panel>
      <Readouts title="Sonuç" items={[['Durum', note, 'ok'], ['Geri dönüşte foton çeşidi', `${L.lines.length} (n=${reached + 1} düzeyinden aşağı bütün geçişler)`], ['Fotonlar (eV)', L.lines.map(([a, c]) => fmt(lv[a] - lv[c], 2)).join(' · ') || '—']]} />
      <Steps title="Kural" lines={['Foton ile uyarma: foton enerjisi bir düzey farkına tam eşitse soğurulur; değilse hiç soğurulmaz (iyonlaşma enerjisini aşanlar hariç).', 'Elektron ile uyarma: elektron enerjisinin bir kısmını verebilir; yeten en üst düzeye kadar uyarır, artanı kendisinde kalır.', 'Isı ile uyarma: atomlar çarpışarak uyarılır (yıldızlar, alevde renk).', 'n. düzeye uyarılan atom en çok n(n − 1)/2 farklı foton yayabilir.']} />
    </>;
  } else if (s.mode === 'parcacik') {
    const Q = { u: 2 / 3, d: -1 / 3, 'ū': -2 / 3, 'd̄': 1 / 3 };
    const qs = s.quarks; const charge = qs.reduce((a, k) => a + Q[k], 0);
    const anti = qs.filter((k) => k.length > 1).length;
    const key = [...qs].sort().join('');
    const name = qs.length === 3 && anti === 0 ? ({ duu: 'proton (p⁺)', ddu: 'nötron (n⁰)', uuu: 'Δ⁺⁺ baryonu', ddd: 'Δ⁻ baryonu' }[key] ?? 'baryon') : qs.length === 2 && anti === 1 ? ({ 'd̄u': 'π⁺ mezonu', 'dū': 'π⁻ mezonu', 'uū': 'π⁰ mezonu', 'dd̄': 'π⁰ mezonu' }[key] ?? 'mezon') : qs.length === 3 && anti === 3 ? 'karşıt baryon (ör. ūūd̄ = karşıt proton)' : 'Doğada serbest bulunmaz (renk yükü nötr değil)';
    const items = qs.map((k, i) => { const a = (2 * Math.PI * i) / qs.length + Math.PI / 2; const x = 1.4 * Math.cos(a); const y = 1.4 * Math.sin(a); return [{ type: 'circle', cx: x, cy: y, r: 0.7, color: k.startsWith('u') ? 'red' : 'blue', fill: k.startsWith('u') ? 'red' : 'blue', fillOpacity: k.length > 1 ? 0.08 : 0.25 }, { type: 'text', x, y, text: k, anchor: 'middle', dy: 5, color: 'ink' }]; }).flat();
    items.push({ type: 'circle', cx: 0, cy: 0, r: 2.6, color: 'line', dashed: true, width: 1.2 });
    visual = <Plot x={[-3.5, 3.5]} y={[-3.2, 3.2]} equal axes={false} items={items} ariaLabel="Kuark modeli" />;
    side = <>
      <Panel title="Kuarkları seç">
        <div className="kit-row">{['u', 'd', 'ū', 'd̄'].map((k) => <button key={k} type="button" className="btn btn-sm" disabled={qs.length >= 3} onClick={() => set({ quarks: [...qs, k] })}>+ {k} ({fmt(Q[k], 2)})</button>)}
          <button type="button" className="btn btn-sm" onClick={() => set({ quarks: [] })}>Temizle</button></div>
      </Panel>
      <Readouts title="Parçacık" items={[['Kuarklar', qs.join(' ') || '—'], ['Toplam yük', `${fmt(charge, 2)} e`, 'ok'], ['Ad', qs.length ? name : '—']]} />
      <Steps title="Atomaltı parçacıklar" lines={['Temel parçacıklar: kuarklar (u, d, s, c, b, t), leptonlar (elektron, müon, tau ve nötrinolar) ve kuvvet taşıyıcılar (foton, gluon, W/Z, ayrıca Higgs).', 'Hadronlar kuarklardan oluşur: baryon = 3 kuark (p = uud, n = udd), mezon = kuark + karşıt kuark.', 'u yükü +2/3 e, d yükü −1/3 e. Karşıt parçacığın yükü ters işaretlidir.', 'Dört temel kuvvet: kütle çekim, elektromanyetik, zayıf (β bozunması), güçlü (kuarkları ve çekirdeği bağlar).']} />
    </>;
  } else {
    const EPOCHS = [[-43, 'Planck dönemi', 'Bilinen fizik geçersiz'], [-36, 'Şişme', 'Evren çok hızlı genişler'], [-12, 'Kuark–gluon plazması', 'Kuarklar serbest'], [-6, 'Hadronlar', 'Kuarklar proton ve nötronları oluşturur'], [2.3, 'Çekirdek sentezi (≈ 3 dk)', 'H ve He çekirdekleri: kütlece ≈ %75 H, %25 He'], [13.1, 'Atomlar (≈ 380 000 yıl)', 'Elektronlar çekirdeğe bağlanır; evren saydamlaşır → kozmik mikrodalga arka plan ışıması'], [15.5, 'İlk yıldızlar ve galaksiler', 'Ağır elementler yıldızlarda üretilir'], [17.6, 'Bugün (13,8 milyar yıl)', 'Galaksiler uzaklaşıyor; CMB sıcaklığı 2,7 K']];
    const cur = EPOCHS.reduce((a, e) => (s.lgt >= e[0] ? e : a), EPOCHS[0]);
    const items = EPOCHS.map(([x, label], i) => [{ type: 'segment', from: [x, 0], to: [x, 0.6 + (i % 2) * 0.5], color: cur[0] === x ? 'warn' : 'line', width: 2 }, { type: 'text', x, y: 0.6 + (i % 2) * 0.5, text: label, anchor: 'middle', dy: -4, color: cur[0] === x ? 'warn' : 'ink' }]).flat();
    items.push({ type: 'hline', y: 0, color: 'ink', dashed: false, width: 2 }, { type: 'point', x: s.lgt, y: 0, color: 'warn', r: 8, onDrag: (x) => set({ lgt: clamp(Math.round(x * 2) / 2, -43, 17.6) }), aria: 'Zaman' });
    const T = 1.5e10 / Math.sqrt(10 ** Math.min(s.lgt, 13)) * (s.lgt > 13 ? 10 ** (-(s.lgt - 13) * (2 / 3)) : 1);
    visual = <Plot x={[-45, 19]} y={[-0.4, 1.5]} height={260} xTickStep={5} yTickStep={10} items={items} xLabel="log₁₀(t / s)" ariaLabel="Büyük Patlama zaman çizelgesi" />;
    side = <>
      <Panel title="Zaman"><Slider label="log₁₀ t (s)" value={s.lgt} min={-43} max={17.6} step={0.5} onChange={(lgt) => set({ lgt })} /></Panel>
      <Readouts title={cur[1]} items={[['Ne oluyor?', cur[2], 'ok'], ['Yaklaşık sıcaklık', `≈ ${T > 1e4 ? `10${sup(Math.round(Math.log10(T)))}` : fmt(Math.max(2.7, T), 0)} K`]]} />
      <Steps title="Büyük Patlama kanıtları" lines={['Galaksilerin kırmızıya kayması: uzak galaksi daha hızlı uzaklaşır (Hubble yasası) → evren genişliyor.', 'Kozmik mikrodalga arka plan ışıması: her yönden gelen 2,7 K\'lik ışıma, sıcak ve yoğun başlangıcın kalıntısı.', 'Hafif elementlerin bolluğu: gözlenen H/He oranı çekirdek sentezi hesabıyla uyumlu.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid visual={visual} side={side} /></div>;
}

const initial = { mode: 'rutherford', model: 'rutherford', b: 0.6, beam: true, ni: 3, nf: 2, atom: 'H', by: 'elektron', E: 12.9, quarks: ['u', 'u', 'd'], lgt: 13.1 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'rutherford' }, { mode: 'parcacik' }],
  intro: 'α parçacıklarını Thomson ve Rutherford atomlarına gönder, saçılma açısını karşılaştır. Bohr düzeyleri arasında geçiş seçip salınan fotonu ve tayf çizgisini gör; atomu foton ya da elektronla uyar. Kuarklardan proton ve nötron kur, Büyük Patlama zaman çizelgesinde dolaş.',
  lesson: [
    { id: 'rutherford', t: 0, title: 'Altın yaprak deneyi', context: 'Rutherford, ince altın yaprağa α parçacıkları gönderdi ve bazılarının geri sektiğini gördü.',
      say: 'Thomson modelinde artı yük atoma yayılmıştır; α parçacıkları neredeyse hiç sapmamalıydı. Gözlem farklıydı: çoğu düz geçti ama birkaçı büyük açıyla saçıldı.\nBu ancak artı yükün ve kütlenin çok küçük bir çekirdekte toplanmasıyla açıklanır.',
      setup: { mode: 'rutherford', model: 'thomson', b: 0.6, beam: true }, look: 'Thomson: bütün yollar neredeyse düz. Modeli Rutherford\'a çevir.',
      ask: { q: 'Deneyde α parçacıklarının çoğunun sapmadan geçmesi neyi gösterir?', choices: ['Atomun çoğu boşluktur', 'Elektronlar ağırdır', 'Çekirdek eksi yüklüdür'], answer: 0, why: 'Parçacıklar çoğu zaman hiçbir şeye çarpmadan geçti.' },
      rule: 'Çoğu düz geçer → atom çoğunlukla boşluk; az sayıda büyük sapma → küçük, yoğun, artı çekirdek.' },
    { id: 'bohr', t: 0, title: 'Bohr düzeyleri ve tayf', say: 'Bohr\'a göre elektron yalnız belirli enerjili yörüngelerde bulunabilir: Eₙ = −13,6/n² eV. Üst düzeyden alta inerken fark kadar enerjili foton salar: λ = 1240/ΔE (nm, eV).',
      setup: { mode: 'bohr', ni: 3, nf: 2 }, look: '3 → 2 geçişi: 1,89 eV, 656 nm kırmızı çizgi (Balmer).',
      ask: { q: 'Lyman serisindeki fotonlar hangi bölgededir?', choices: ['Görünür', 'Morötesi', 'Kızılötesi'], answer: 1, why: 'n=1\'e inişlerde fark en az 10,2 eV: λ ≤ 122 nm.' },
      rule: 'hf = E_üst − E_alt; son düzey 1 UV, 2 görünür, 3 IR.' },
    { id: 'foton-uyarma', t: 0, title: 'Fotonla uyarma: ya hep ya hiç', say: 'Bir foton atoma enerjisinin bir kısmını veremez. Enerjisi bir düzey farkına tam eşitse soğurulur, değilse atom fotonu görmez. İyonlaşma enerjisinden büyük foton atomu iyonlaştırır.',
      setup: { mode: 'uyarilma', atom: 'Hg', by: 'foton', E: 6.7 }, look: 'Cıva: 6,7 eV\'lik foton soğuruldu. 6,0 eV dene: geçip gidiyor.',
      ask: { q: 'Cıva atomuna 5 eV\'lik foton gönderiliyor (düzeyler 4,9; 6,7; 8,8 eV). Ne olur?', choices: ['n=2\'ye uyarılır, 0,1 eV artar', 'Soğurulmaz', 'İyonlaşır'], answer: 1, why: 'Foton enerjisi hiçbir farka tam eşit değil.' },
      rule: 'Foton: tam eşitlik ya da iyonlaşma.' },
    { id: 'elektron-uyarma', t: 0, title: 'Elektronla uyarma', say: 'Çarpışan elektron enerjisinin bir kısmını verebilir. Enerjisinin yettiği en üst düzeye kadar uyarabilir; artan enerjiyle yoluna devam eder. Uyarılan atom aşağı inerken farklı yollarla birden çok çeşit foton yayabilir.',
      setup: { mode: 'uyarilma', atom: 'H', by: 'elektron', E: 12.9 }, look: '12,9 eV\'lik elektron H atomunu en çok n=4\'e çıkarır: 6 çeşit foton.',
      ask: { q: 'Cıva atomuna 9 eV\'lik elektron çarpıyor. Atom en çok kaç farklı foton yayabilir?', choices: ['3', '6', '10'], answer: 1, why: '9 eV ile en çok 8,8 eV düzeyine (n=4) çıkar: 4·3/2 = 6.' },
      rule: 'Elektron: yeten en üst düzey; n(n − 1)/2 foton çeşidi.' },
    { id: 'kuark', t: 1, title: 'Proton ve nötron kuarklardan oluşur', say: 'Proton ve nötron temel parçacık değildir; üçer kuarktan oluşur. u kuarkının yükü +2/3 e, d kuarkınınki −1/3 e. Proton uud, nötron udd.',
      setup: { mode: 'parcacik', quarks: ['u', 'd', 'd'] }, look: 'udd: toplam yük 0 → nötron.',
      ask: { q: 'Bir kuark ile bir karşıt kuarktan oluşan parçacıklara ne denir?', choices: ['Baryon', 'Mezon', 'Lepton'], answer: 1, why: 'Mezon = q + q̄; baryon = 3 kuark; leptonlar kuarktan oluşmaz.' },
      rule: 'p = uud (+1), n = udd (0); baryon 3q, mezon qq̄.' },
    { id: 'evren', t: 1, title: 'Büyük Patlama', say: 'Evren yaklaşık 13,8 milyar yıl önce çok sıcak ve yoğun bir hâlden genişlemeye başladı. İlk dakikalarda H ve He çekirdekleri, 380 000 yıl sonra atomlar oluştu; o anda serbest kalan ışık bugün 2,7 K\'lik mikrodalga ışıması olarak her yönden gelir.',
      setup: { mode: 'evren', lgt: 13.1 }, look: 'Turuncu noktayı sürükle: dönemler ve sıcaklık.',
      ask: { q: 'Hangisi Büyük Patlama\'nın kanıtlarından biri değildir?', choices: ['Kozmik mikrodalga arka plan ışıması', 'Galaksilerin kırmızıya kayması', 'Gezegenlerin eliptik yörüngeleri'], answer: 2, why: 'Kepler yasaları kütle çekimiyle ilgilidir; evrenin kökeniyle ilgili bir kanıt değildir.' },
      rule: 'Kanıtlar: kırmızıya kayma, CMB, H/He bolluğu.' },
  ],
  questions: [
    q({ id: 'rutherford', t: 0, title: 'Rutherford deneyi', topic: 'Atom Modelleri, Bohr Atom Teorisi ve Atomun Uyarılma Yolları',
      stem: 'Rutherford\'un α saçılması deneyinde;\nI. α parçacıklarının çoğunun sapmadan geçmesi,\nII. çok azının büyük açılarla saçılması\ngözlemlerinden hangi sonuçlar çıkarılır?',
      choices: { A: 'Atom bölünemez bir küredir.', B: 'Elektronlar belirli enerji düzeylerindedir.', C: 'Atomun büyük kısmı boşluktur; artı yük ve kütle küçük bir çekirdekte toplanmıştır.', D: 'Artı yük atoma düzgün dağılmıştır.', E: 'Nötronlar çekirdektedir.' }, answer: 'C',
      setup: { mode: 'rutherford', model: 'rutherford', b: 0.3, beam: true }, build: 'Atom modelleri: Rutherford, demeti göster.', look: 'Çoğu düz, merkeze yakın olanlar büyük açıyla.',
      explanation: 'I → atomun çoğu boşluk. II → artı yük ve kütle küçük, yoğun bir çekirdekte. Enerji düzeyleri Bohr\'un, nötron Chadwick\'in bulgusudur.', rule: 'Rutherford = çekirdek.' }),
    q({ id: 'balmer', t: 0, title: 'Salınan foton', topic: 'Atom Modelleri, Bohr Atom Teorisi ve Atomun Uyarılma Yolları',
      stem: 'Hidrojen atomunun enerji düzeyleri Eₙ = −13,6/n² eV ile verilir. n = 3 düzeyindeki elektron n = 2 düzeyine iniyor.\nSalınan fotonun enerjisi kaç eV\'tur? (Yaklaşık)',
      choices: { A: '0,66', B: '1,89', C: '3,40', D: '10,2', E: '12,09' }, answer: 'B',
      setup: { mode: 'bohr', ni: 3, nf: 2 }, build: 'Bohr: 3 → 2.', look: 'E_foton = 1,89 eV.',
      explanation: 'E₃ = −1,51 eV, E₂ = −3,40 eV. Fark 1,89 eV (λ ≈ 656 nm, kırmızı).', rule: 'hf = E_üst − E_alt.' }),
    q({ id: 'elektron', t: 0, title: 'Elektronla uyarma', topic: 'Atom Modelleri, Bohr Atom Teorisi ve Atomun Uyarılma Yolları',
      stem: 'Cıva atomunun uyarılma enerjileri 4,9 eV, 6,7 eV ve 8,8 eV; iyonlaşma enerjisi 10,4 eV\'tur. Temel hâldeki cıva atomuna 7 eV kinetik enerjili elektron çarpıyor.\nBuna göre;\nI. Atom 6,7 eV\'lik düzeye uyarılabilir.\nII. Çarpışmadan sonra elektronun enerjisi 0,3 eV olabilir.\nIII. Atom en fazla 3 farklı foton yayabilir.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız III', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'uyarilma', atom: 'Hg', by: 'elektron', E: 7 }, build: 'Uyarılma: cıva, elektron, 7 eV.', look: 'n=3\'e kadar; 3 foton çeşidi.',
      explanation: '7 eV ile en üst 6,7 eV düzeyi (n=3) uyarılabilir (I). Elektron 7 − 6,7 = 0,3 eV ile ayrılabilir (II). n=3\'ten 3·2/2 = 3 çeşit foton (III).', rule: 'n(n − 1)/2.' }),
    q({ id: 'foton', t: 0, title: 'Fotonla uyarma', topic: 'Atom Modelleri, Bohr Atom Teorisi ve Atomun Uyarılma Yolları',
      stem: 'Temel hâldeki hidrojen atomlarına enerjileri 10,2 eV, 11 eV ve 14 eV olan fotonlar gönderiliyor. (Uyarılma enerjileri 10,2; 12,09; 12,75 … eV, iyonlaşma 13,6 eV)\nHangi fotonlar atom tarafından soğurulur?',
      choices: { A: 'Yalnız 10,2 eV', B: 'Yalnız 14 eV', C: '10,2 eV ve 11 eV', D: '10,2 eV ve 14 eV', E: 'Hepsi' }, answer: 'D',
      setup: { mode: 'uyarilma', atom: 'H', by: 'foton', E: 11 }, build: 'Uyarılma: H, foton; 10,2 / 11 / 14 eV dene.', look: '11 eV geçip gidiyor.',
      explanation: '10,2 eV n=2 farkına tam eşit → soğurulur. 11 eV hiçbir farka eşit değil → soğurulmaz. 14 eV > 13,6 → iyonlaştırır, soğurulur (elektron 0,4 eV ile ayrılır).', rule: 'Foton: tam eşit ya da ≥ iyonlaşma.' }),
    q({ id: 'kuark', t: 1, title: 'Kuark yükleri', topic: 'Büyük Patlama Teorisi ve Atomaltı Parçacıklar',
      stem: 'u kuarkının yükü +2/3 e, d kuarkının yükü −1/3 e\'dir.\nİki d ve bir u kuarkından oluşan parçacık hangisidir?',
      choices: { A: 'Proton', B: 'Nötron', C: 'Elektron', D: 'Pozitron', E: 'π⁺ mezonu' }, answer: 'B',
      setup: { mode: 'parcacik', quarks: ['u', 'd', 'd'] }, build: 'Kuarklar: u, d, d.', look: 'Yük 0.',
      explanation: '2/3 − 1/3 − 1/3 = 0 → nötron (udd).', rule: 'p = uud, n = udd.' }),
    q({ id: 'kanit', t: 1, title: 'Büyük Patlama kanıtı', topic: 'Büyük Patlama Teorisi ve Atomaltı Parçacıklar',
      stem: 'Büyük Patlama teorisiyle ilgili;\nI. Uzak galaksilerden gelen ışığın kırmızıya kayması,\nII. Evrenin her yönünden gelen kozmik mikrodalga arka plan ışıması,\nIII. Evrendeki hidrojen ve helyum bolluğu\ngözlemlerinden hangileri teoriyi destekler?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'evren', lgt: 17.6 }, build: 'Büyük Patlama: bugüne git.', look: 'Kanıtlar listesi.',
      explanation: 'Üçü de teorinin öngörüleriyle uyumlu temel kanıtlardır.', rule: 'Kırmızıya kayma, CMB, H/He.' }),
  ],
  tips: [
    { title: 'Atom modelleri', see: '"α saçılması", "üzümlü kek"', look: 'Atom modelleri.', rule: 'Thomson: yayılmış artı yük; Rutherford: çekirdek; Bohr: düzeyler.' },
    { title: 'Foton salma', see: '"n = 3\'ten n = 2\'ye"', look: 'Bohr ve tayf.', rule: 'hf = ΔE; λ(nm) = 1240/ΔE(eV).' },
    { title: 'Uyarma', see: '"foton gönderiliyor" / "elektron çarpıyor"', look: 'Uyarılma yolları.', rule: 'Foton: tam eşit; elektron: parça parça verebilir.', trap: 'Fotonun bir kısmı soğurulmaz.' },
    { title: 'Kuarklar', see: '"u ve d kuarkı"', look: 'Kuarklar.', rule: 'u +2/3, d −1/3.' },
  ],
};
