import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { fmt, q, sample } from '../labkit.jsx';

// Yüzey gerilimi γ (N/m), özkütle ρ (kg/m³), cam ile temas açısı θ (°)
const LIQ = { su: ['Su', 0.072, 1000, 0, 'blue'], sabunlu: ['Sabunlu su', 0.03, 1000, 0, 'var(--chart-cyan)'], alkol: ['Alkol', 0.022, 790, 0, 'var(--chart-purple)'], civa: ['Cıva', 0.48, 13600, 140, 'var(--chart-slate)'] };
const SURF = { cam: ['Temiz cam'], yagli: ['Yağlı cam / mum'], lotus: ['Nilüfer yaprağı'] };

function jurin(liq, rmm, tempFactor) {
  const [, gamma, rho, theta] = LIQ[liq];
  const r = rmm / 1000;
  return ((2 * gamma * tempFactor * Math.cos((theta * Math.PI) / 180)) / (rho * 10 * r)) * 1000; // mm
}

function Tubes({ s }) {
  const radii = [s.r, s.r * 2, s.r * 4];
  const col = LIQ[s.liq][4];
  const level = 0;
  const items = [{ type: 'rect', x: -6, y: -6, w: 12, h: 6, color: col, opacity: 0.25 }, { type: 'poly', points: [[-6, 2], [-6, -6], [6, -6], [6, 2]], color: 'black', width: 2.5 }];
  const tf = 1 - (s.temp - 20) * 0.0025;
  radii.forEach((r, i) => {
    const x = -3.5 + i * 3.5; const w = r * 0.9;
    const h = jurin(s.liq, r, tf) / 10; // cm
    const top = level + Math.max(-5, Math.min(12, h));
    const concave = LIQ[s.liq][3] < 90;
    const men = sample((u) => (concave ? 1 : -1) * 0.35 * w * (u * u), -1, 1, 20).map(([u, d]) => [x + u * w / 2, top + d]);
    items.push({ type: 'poly', points: [[x - w / 2, -6], [x - w / 2, top], ...men, [x + w / 2, top], [x + w / 2, -6]], closed: true, color: col, fill: col, fillOpacity: 0.45, stroke: false });
    items.push({ type: 'segment', from: [x - w / 2 - 0.08, -4], to: [x - w / 2 - 0.08, 13], color: 'ink', width: 2 }, { type: 'segment', from: [x + w / 2 + 0.08, -4], to: [x + w / 2 + 0.08, 13], color: 'ink', width: 2 });
    items.push({ type: 'text', x, y: 13, text: `r = ${fmt(r, 2)} mm`, anchor: 'middle', dy: -6, color: 'ink' });
    items.push({ type: 'text', x: x + w / 2 + 0.2, y: top, text: `${h >= 0 ? '+' : ''}${fmt(h * 10, 1)} mm`, color: h >= 0 ? 'green' : 'red' });
  });
  items.push({ type: 'hline', y: level, color: 'red', dashed: true, width: 1 });
  return items;
}

const CONTACT = { su: { cam: 20, yagli: 105, lotus: 150 }, civa: { cam: 140, yagli: 145, lotus: 155 } };
function Drop({ s }) {
  const theta = CONTACT[s.dliq][s.surf];
  const th = (theta * Math.PI) / 180;
  // Küresel başlık: merkez (0, −R·cosθ); temas noktaları (±R·sinθ, 0); hacim sabit tutulur.
  const V = 3;
  let R = Math.cbrt((3 * V) / (Math.PI * (2 + Math.cos(th)) * (1 - Math.cos(th)) ** 2));
  R = Math.min(R, 4.6 / Math.max(0.2, Math.sin(Math.min(th, Math.PI / 2))));
  const pts = sample((p) => p, -th, th, 90).map(([p]) => [R * Math.sin(p), -R * Math.cos(th) + R * Math.cos(p)]);
  const col = LIQ[s.dliq][4];
  const a = R * Math.sin(th);
  const items = [{ type: 'rect', x: -5, y: -0.6, w: 10, h: 0.6, color: 'var(--chart-olive)', opacity: 0.3 }, { type: 'poly', points: pts, closed: true, color: col, fill: col, fillOpacity: 0.4 },
    { type: 'angle', at: [a, 0], from: [a - 1, 0], to: [a - Math.cos(th), Math.sin(th)], label: `θ ≈ ${theta}°`, color: 'red', r: 30 }];
  return { items, theta };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const [name, gamma, rho, theta] = LIQ[s.liq];
  const tf = 1 - (s.temp - 20) * 0.0025;
  const h = jurin(s.liq, s.r, tf);
  const mode = <Choice options={[{ value: 'boru', label: 'Kılcal borular' }, { value: 'damla', label: 'Damla ve yüzey' }]} value={s.mode} onChange={(m) => set({ mode: m })} />;
  if (s.mode === 'damla') {
    const d = Drop({ s });
    const wets = d.theta < 90;
    return <LabGrid top={mode} visual={<Plot x={[-5, 5]} y={[-0.8, 4]} equal axes={false} items={d.items} ariaLabel="Yüzey üzerindeki damla" />} side={<>
      <Panel title="Damla">
        <Choice label="Sıvı" options={['su', 'civa'].map((k) => ({ value: k, label: LIQ[k][0] }))} value={s.dliq} onChange={(dliq) => set({ dliq })} />
        <Choice label="Yüzey" options={Object.entries(SURF).map(([value, [label]]) => ({ value, label }))} value={s.surf} onChange={(surf) => set({ surf })} />
      </Panel>
      <Readouts title="Gözlem" items={[
        ['Temas açısı', `θ ≈ ${fmt(d.theta, 0)}°`],
        ['Baskın kuvvet', wets ? 'Adezyon > kohezyon: sıvı yüzeyi ıslatır, yayılır.' : 'Kohezyon > adezyon: sıvı ıslatmaz, damla toplanır.', wets ? 'ok' : 'warn'],
        ['Kılcal boruda', wets ? 'Yükselir, menisküs çukur (iç bükey).' : 'Alçalır, menisküs tümsek (dış bükey).'],
      ]} />
      <Steps title="Kural" lines={['Kohezyon: aynı cins moleküller arası çekim. Adezyon: farklı cins moleküller arası çekim.', 'Adezyon > kohezyon → ıslatma, θ < 90°. Kohezyon > adezyon → ıslatmama, θ > 90°.', 'Yüzey gerilimi kohezyondan doğar: sıvı yüzeyi gerilmiş zar gibi davranır (su üstünde duran iğne, sinekler).', 'Sabun ve sıcaklık artışı yüzey gerilimini azaltır.']} />
    </>} />;
  }
  return <LabGrid top={mode} visual={<>
    <Plot x={[-6, 6]} y={[-6.4, 14]} equal axes={false} items={Tubes({ s })} ariaLabel="Farklı yarıçaplı kılcal borular" />
    <div className="kit-legend"><span>Üç boru: r, 2r ve 4r. Kırmızı kesikli çizgi kaptaki sıvı düzeyi.</span></div>
  </>} side={<>
    <Panel title="Kılcal borular">
      <Choice label="Sıvı" options={Object.entries(LIQ).map(([value, [label]]) => ({ value, label }))} value={s.liq} onChange={(liq) => set({ liq })} />
      <Slider label="En ince borunun yarıçapı r" value={s.r} min={0.25} max={2} step={0.25} unit="mm" onChange={(r) => set({ r })} />
      <Slider label="Sıcaklık" value={s.temp} min={0} max={90} step={5} unit="°C" onChange={(temp) => set({ temp })} />
    </Panel>
    <Readouts title={`${name}, r = ${fmt(s.r, 2)} mm`} items={[
      ['Menisküs', theta < 90 ? 'Çukur (sıvı cama tutunur)' : 'Tümsek (sıvı kendi içinde toplanır)'],
      ['Yükseklik', `h = 2γcosθ/(ρgr) ≈ ${fmt(h, 1)} mm`, h >= 0 ? 'ok' : 'bad'],
      ['2r ve 4r borularda', `${fmt(h / 2, 1)} mm ve ${fmt(h / 4, 1)} mm`],
      ['Yüzey gerilimi', `γ ≈ ${fmt(gamma * tf * 1000, 0)} mN/m`],
    ]} />
    <Steps title="Kural" lines={['Kılcallık: ince borularda sıvının kaptaki düzeyden farklı yüksekliğe çıkması ya da inmesi.', 'Islatan sıvı (su–cam) yükselir; ıslatmayan sıvı (cıva–cam) alçalır.', 'Boru inceldikçe yükselme ya da alçalma artar: h ∝ 1/r.', 'Örnekler: bitkilerde suyun taşınması, kandil fitili, kurutma kâğıdı, duvarda nem.']} />
    <Note>h = 2γcosθ/(ρgr) ayrıntısı müfredatta zorunlu değildir; sınavda h ile r arasındaki ters orantı ve yön (yükselme/alçalma) sorulur.</Note>
  </>} />;
}

export default {
  Lab,
  initial: { mode: 'boru', liq: 'su', r: 0.5, temp: 20, dliq: 'su', surf: 'cam' },
  focus: [{}],
  intro: 'Kılcal borular: sıvıyı ve boru yarıçapını değiştir, yükselme–alçalmayı ve menisküs şeklini gör. Damla: yüzeyi değiştir, adezyon ve kohezyonun yarışını temas açısında izle.',
  lesson: [
    { id: 'kuvvetler', title: 'Kohezyon ve adezyon', context: 'Cama düşen su damlası yayılır, yağlı tavadaki su damlası top gibi toplanır.',
      say: 'Sıvı molekülleri birbirini çeker (kohezyon); ayrıca dokundukları yüzeyin moleküllerini de çeker (adezyon). Hangisi baskınsa sıvının davranışını o belirler.',
      setup: { mode: 'damla', dliq: 'su', surf: 'cam' }, look: 'Su temiz camda yayılıyor (θ küçük). Yüzeyi nilüfer yaprağı yap: damla toplanıyor.',
      ask: { q: 'Cıva cam üzerinde neden küre gibi toplanır?', choices: ['Adezyon > kohezyon', 'Kohezyon > adezyon', 'Cıva ağır olduğu için'], answer: 1, why: 'Cıva atomları birbirini camdan çok daha güçlü çeker; cıva camı ıslatmaz.' },
      rule: 'Adezyon > kohezyon → ıslatır; kohezyon > adezyon → ıslatmaz.' },
    { id: 'kilcal', title: 'İnce boruda yükselme', say: 'Islatan sıvı boru duvarına tutunur ve yüzeyi yukarı çeker; menisküs çukurlaşır ve sıvı kaptaki düzeyin üzerine çıkar.\nBoru ne kadar inceyse, çevreye düşen sıvı ağırlığı o kadar azdır; sıvı daha yükseğe çıkar.',
      setup: { mode: 'boru', liq: 'su', r: 0.5, temp: 20 }, look: 'r borusunda ≈ 29 mm, 2r\'de ≈ 14 mm, 4r\'de ≈ 7 mm.',
      ask: { q: 'Yarıçap yarıya inerse yükselme?', choices: ['Yarıya iner', 'İki katına çıkar', 'Değişmez'], answer: 1, why: 'h ∝ 1/r.' },
      rule: 'Islatan sıvı yükselir, h ∝ 1/r.' },
    { id: 'civa', title: 'Cıvada alçalma', say: 'Cıva camı ıslatmaz: menisküs tümsektir ve borudaki cıva kaptaki düzeyin altında kalır. İnce boruda alçalma daha fazladır.',
      setup: { mode: 'boru', liq: 'civa', r: 0.5, temp: 20 }, look: 'Üç boruda da düzey kırmızı çizginin altında; en ince boruda en çok.',
      ask: { q: 'Sabun eklenen suyun ince borudaki yükselmesi nasıl değişir?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 1, why: 'Sabun yüzey gerilimini düşürür; yükselme yüzey gerilimiyle orantılıdır.' },
      rule: 'Islatmayan sıvı alçalır. Yüzey gerilimi azalırsa (sabun, sıcaklık) kılcal etki azalır.' },
  ],
  questions: [
    q({ id: 'boru', exam: 'TYT', title: 'Kılcal borularda düzey', topic: 'Kılcallık',
      stem: 'Su dolu bir kaba yarıçapları r, 2r ve 3r olan cam borular daldırılıyor. Borulardaki su yükseklikleri h₁, h₂, h₃\'tür.\nBu yükseklikler arasındaki ilişki nedir?',
      choices: { A: 'h₁ = h₂ = h₃', B: 'h₁ > h₂ > h₃', C: 'h₃ > h₂ > h₁', D: 'h₁ = h₂ > h₃', E: 'h₂ > h₁ > h₃' }, answer: 'B',
      setup: { mode: 'boru', liq: 'su', r: 0.5 }, build: 'Kılcal borular: su, r = 0,5 mm.', look: 'İnce boruda su en yüksek.',
      explanation: 'Su camı ıslatır, yükselir; yükselme yarıçapla ters orantılı: h₁ > h₂ > h₃.', rule: 'h ∝ 1/r.' }),
    q({ id: 'civa', exam: 'TYT', title: 'Cıva ve cam', topic: 'Adezyon ve kohezyon',
      stem: 'Cıva dolu bir kaba ince bir cam boru daldırılıyor.\nI. Borudaki cıva düzeyi kaptakinden aşağıdadır.\nII. Cıva yüzeyi borunun içinde tümsektir.\nIII. Cıva için kohezyon kuvvetleri adezyon kuvvetlerinden büyüktür.',
      ask: 'yargılarından hangileri doğrudur?', choices: { A: 'Yalnız I', B: 'Yalnız III', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'boru', liq: 'civa', r: 0.5 }, build: 'Kılcal borular: cıva.', look: 'Düzey aşağıda, menisküs tümsek.',
      explanation: 'Cıvada kohezyon > adezyon (III); bu yüzden camı ıslatmaz, menisküs tümsektir (II) ve düzey aşağıdadır (I).', rule: 'Islatmayan sıvı: tümsek menisküs, alçalma.' }),
    q({ id: 'yuzey', exam: 'TYT', title: 'Yüzey gerilimi', topic: 'Yüzey gerilimi',
      stem: 'Aşağıdakilerden hangisi yüzey geriliminin bir sonucu değildir?',
      choices: { A: 'Su sineklerinin su üstünde yürüyebilmesi', B: 'Jilet ya da iğnenin dikkatlice bırakılınca suyun üstünde kalması', C: 'Musluktan damlayan suyun küresel damlalar oluşturması', D: 'Sabun köpüğünün ince zar oluşturması', E: 'Tahta bloğun suda yüzmesi' }, answer: 'E',
      setup: { mode: 'damla', dliq: 'su', surf: 'lotus' }, build: 'Damla: su, nilüfer yaprağı.', look: 'Kohezyon damlayı küreye yakın tutuyor.',
      explanation: 'A–D yüzeydeki moleküllerin kohezyonla gerilmiş zar gibi davranmasından kaynaklanır. Tahta bloğun yüzmesi kaldırma kuvvetiyle (özkütle farkı) açıklanır.', rule: 'Yüzey gerilimi: küçük cisimler ve damla biçimi; yüzme: kaldırma kuvveti.' }),
  ],
  tips: [
    { title: 'Islatma', see: '"yayılır", "toplanır", "ıslatır"', look: 'Damla modunda temas açısı.', rule: 'Adezyon > kohezyon → ıslatır (θ < 90°).' },
    { title: 'Kılcallık', see: '"ince boru", "farklı yarıçaplı"', look: 'Üç borudaki düzeyler.', rule: 'Islatan yükselir, ıslatmayan alçalır; h ∝ 1/r.', trap: 'Cıvada da ince boruda fark en büyüktür, ama aşağı doğru.' },
    { title: 'Yüzey gerilimini azaltan', see: '"sabun", "deterjan", "ısıtılırsa"', look: 'Sabunlu su ve sıcaklık kaydırıcısı.', rule: 'Sabun ve sıcaklık yüzey gerilimini düşürür.' },
  ],
};
