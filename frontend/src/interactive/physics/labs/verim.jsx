import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, fmt, q } from '../labkit.jsx';

// Sistem: [ad, giriş türü, yararlı çıktı, tipik verim %, kayıp türü]
const SYSTEMS = {
  kettle: ['Elektrikli su ısıtıcı', 'elektrik', 'suyun ısınması', 90, 'çevreye ısı'],
  ocak: ['Doğal gaz ocağı', 'kimyasal (gaz)', 'tencerenin ısınması', 45, 'havaya ısı'],
  akkor: ['Akkor ampul', 'elektrik', 'ışık', 5, 'ısı'],
  led: ['LED ampul', 'elektrik', 'ışık', 40, 'ısı'],
  motor: ['Benzinli araba motoru', 'kimyasal (yakıt)', 'hareket', 25, 'ısı, ses, sürtünme'],
  elektrikli: ['Elektrik motoru', 'elektrik', 'hareket', 85, 'ısı, sürtünme'],
  gunes: ['Güneş paneli', 'ışık', 'elektrik', 20, 'ısı, yansıma'],
  hes: ['Hidroelektrik santral', 'suyun potansiyel enerjisi', 'elektrik', 90, 'sürtünme, ısı'],
};
const SOURCES = [
  ['Güneş', true, 'Sınırsız, temiz; gece ve bulutlu havada üretim düşer, depolama gerekir.'],
  ['Rüzgâr', true, 'Temiz; rüzgârın sürekliliğine bağlı, gürültü ve kuş göçü etkisi.'],
  ['Hidroelektrik', true, 'Yüksek verim; baraj ekosistemi ve tarım alanlarını etkiler.'],
  ['Jeotermal', true, 'Sürekli; yalnız belirli bölgelerde, bazı gazlar salınabilir.'],
  ['Biyokütle', true, 'Atık değerlendirilir; yakılınca CO₂ salar.'],
  ['Dalga / gelgit', true, 'Öngörülebilir; kurulumu pahalı, kıyıya bağlı.'],
  ['Kömür', false, 'Ucuz ve yaygın; en çok CO₂ ve kükürt salan kaynak, hava kirliliği.'],
  ['Petrol', false, 'Taşınabilir yakıt; sınırlı rezerv, sera gazı.'],
  ['Doğal gaz', false, 'Fosil yakıtlar içinde daha temiz; yine de CO₂ salar, sınırlı.'],
  ['Nükleer (fisyon)', false, 'Sera gazı salmaz, çok yoğun enerji; radyoaktif atık ve güvenlik riski. Uranyum sınırlı.'],
];

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const mode = <Choice options={[{ value: 'akis', label: 'Enerji akışı ve verim' }, { value: 'karsilastir', label: 'İki sistemi karşılaştır' }, { value: 'kaynak', label: 'Enerji kaynakları' }]} value={s.mode} onChange={(m) => set({ mode: m })} />;
  if (s.mode === 'kaynak') {
    const [name, renew, note] = SOURCES[s.src];
    const items = [];
    SOURCES.forEach(([n, r], i) => {
      const list = SOURCES.filter(([, rr]) => rr === r); const j = list.findIndex(([nn]) => nn === n);
      const x = r ? 0.3 : 5.3; const y = 6 - j * 1;
      items.push({ type: 'rect', x, y: y - 0.35, w: 4.4, h: 0.7, color: i === s.src ? 'warn' : r ? 'ok' : 'bad', opacity: i === s.src ? 0.55 : 0.18, stroke: 'line', rx: 6 });
      items.push({ type: 'text', x: x + 2.2, y, text: n, anchor: 'middle', dy: 4, color: 'ink' });
    });
    items.push({ type: 'text', x: 2.5, y: 7, text: 'YENİLENEBİLİR', anchor: 'middle', color: 'green' }, { type: 'text', x: 7.5, y: 7, text: 'YENİLENEMEZ', anchor: 'middle', color: 'red' });
    return <LabGrid top={mode} visual={<Plot x={[0, 10]} y={[0, 7.5]} equal axes={false} grid={false} items={items} ariaLabel="Enerji kaynakları sınıflandırması" />} side={<>
      <Panel title="Kaynak seç"><select value={s.src} onChange={(e) => set({ src: Number(e.target.value) })} aria-label="Enerji kaynağı">{SOURCES.map(([n], i) => <option key={n} value={i}>{n}</option>)}</select></Panel>
      <Readouts title={name} items={[['Tür', renew ? 'Yenilenebilir: doğada kendini yeniler, tükenmez.' : 'Yenilenemez: oluşumu milyonlarca yıl sürer, tükenir.', renew ? 'ok' : 'bad'], ['Artı / eksi', note]]} />
      <Steps title="Kural" lines={['Yenilenebilir: güneş, rüzgâr, hidroelektrik, jeotermal, biyokütle, dalga–gelgit.', 'Yenilenemez: fosil yakıtlar (kömür, petrol, doğal gaz) ve nükleer yakıt.', 'Seçimde maliyet, süreklilik, çevresel etki ve coğrafya birlikte düşünülür.', 'Enerji yok olmaz; kullanılabilir biçimden kullanılamaz biçime (çoğunlukla ısıya) dönüşür.']} />
    </>} />;
  }
  if (s.mode === 'karsilastir') {
    const [n1, , , e1d] = SYSTEMS[s.a]; const [n2, , , e2d] = SYSTEMS[s.b];
    const e1 = s.e1 ?? e1d; const e2 = s.e2 ?? e2d;
    const in1 = s.need / (e1 / 100); const in2 = s.need / (e2 / 100);
    const c1 = (in1 / 3.6e6) * s.p1; const c2 = (in2 / 3.6e6) * s.p2;
    return <LabGrid top={mode} visual={<>
      <Bars title={`Aynı yararlı iş: ${fmt(s.need / 1000)} kJ`} unit="kJ" items={[[`${n1}: giriş`, in1 / 1000, 'navy'], [`${n1}: kayıp`, (in1 - s.need) / 1000, 'red'], [`${n2}: giriş`, in2 / 1000, 'navy'], [`${n2}: kayıp`, (in2 - s.need) / 1000, 'red']]} />
      <Bars title="Maliyet" unit="TL" digits={2} items={[[n1, c1, 'warn'], [n2, c2, 'warn']]} />
    </>} side={<>
      <Panel title="İki sistem">
        <Choice label="1. sistem" options={Object.entries(SYSTEMS).map(([value, [label]]) => ({ value, label }))} value={s.a} onChange={(a) => set({ a, e1: undefined })} />
        <Slider label="1. sistemin verimi" value={e1} min={1} max={99} step={1} unit="%" onChange={(v) => set({ e1: v })} />
        <Slider label="1. sistemde 1 kWh girişin fiyatı" value={s.p1} min={0.5} max={6} step={0.5} unit="TL" onChange={(p1) => set({ p1 })} />
        <Choice label="2. sistem" options={Object.entries(SYSTEMS).map(([value, [label]]) => ({ value, label }))} value={s.b} onChange={(b) => set({ b, e2: undefined })} />
        <Slider label="2. sistemin verimi" value={e2} min={1} max={99} step={1} unit="%" onChange={(v) => set({ e2: v })} />
        <Slider label="2. sistemde 1 kWh girişin fiyatı" value={s.p2} min={0.5} max={6} step={0.5} unit="TL" onChange={(p2) => set({ p2 })} />
        <Slider label="Gereken yararlı enerji" value={s.need} min={100000} max={2000000} step={100000} unit="J" onChange={(need) => set({ need })} />
      </Panel>
      <Readouts title="Hesap" items={[
        [n1, `giriş = yararlı / verim = ${fmt(s.need / 1000)} / ${fmt(e1 / 100, 2)} = ${fmt(in1 / 1000, 1)} kJ → ${fmt(c1, 2)} TL`],
        [n2, `giriş = ${fmt(s.need / 1000)} / ${fmt(e2 / 100, 2)} = ${fmt(in2 / 1000, 1)} kJ → ${fmt(c2, 2)} TL`],
        ['Daha az enerji harcayan', in1 < in2 ? n1 : in2 < in1 ? n2 : 'eşit', 'ok'],
        ['Daha ucuz olan', c1 < c2 ? n1 : c2 < c1 ? n2 : 'eşit', 'warn'],
      ]} />
      <Note>Verimli sistem her zaman en ucuz değildir: birim enerji fiyatı da hesaba girer.</Note>
    </>} />;
  }
  const [name, input, useful, eff0, loss] = SYSTEMS[s.sys];
  const eff = s.eff ?? eff0;
  const Ein = s.P * s.t;
  const Eu = Ein * (eff / 100);
  const W = 10; const hIn = 3; const hU = hIn * (eff / 100);
  const items = [
    { type: 'poly', points: [[0, 0], [3, 0], [3, hIn], [0, hIn]], closed: true, color: 'navy', fill: 'navy', fillOpacity: 0.35 },
    { type: 'poly', points: [[3, hIn - hU], [W, hIn - hU], [W, hIn], [3, hIn]], closed: true, color: 'green', fill: 'green', fillOpacity: 0.35 },
    { type: 'poly', points: [[3, 0], [3, hIn - hU], [5, hIn - hU - 0.3], [6.5, -1.5], [6.5 - (hIn - hU), -1.5], [4.2, -0.2]], closed: true, color: 'red', fill: 'red', fillOpacity: 0.3 },
    { type: 'text', x: 1.5, y: hIn / 2, text: `giriş ${fmt(Ein / 1000, 1)} kJ`, anchor: 'middle', color: 'ink' },
    { type: 'text', x: 1.5, y: hIn / 2, text: input, anchor: 'middle', dy: 16, color: 'ink', small: true },
    { type: 'text', x: 8, y: hIn - hU / 2, text: `yararlı ${fmt(Eu / 1000, 1)} kJ (${useful})`, anchor: 'middle', dy: hU < 0.4 ? -14 : 4, color: 'green' },
    { type: 'text', x: 6.5, y: -1.5, text: `kayıp ${fmt((Ein - Eu) / 1000, 1)} kJ (${loss})`, anchor: 'end', dy: 18, color: 'red' },
  ];
  return <LabGrid top={mode} visual={<>
    <Plot x={[-0.3, 10.3]} y={[-2.4, 3.6]} equal axes={false} grid={false} items={items} ariaLabel="Enerji akış şeması" />
    <div className="kit-legend"><span>Şeritlerin kalınlığı enerji miktarıyla orantılıdır: giriş = yararlı + kayıp.</span></div>
  </>} side={<>
    <Panel title="Sistem">
      <Choice options={Object.entries(SYSTEMS).map(([value, [label]]) => ({ value, label }))} value={s.sys} onChange={(sys) => set({ sys, eff: undefined })} />
      <Slider label="Verim" value={eff} min={1} max={99} step={1} unit="%" onChange={(v) => set({ eff: v })} />
      <Slider label="Giriş gücü P" value={s.P} min={20} max={3000} step={20} unit="W" onChange={(P) => set({ P })} />
      <Slider label="Süre t" value={s.t} min={10} max={600} step={10} unit="s" onChange={(t) => set({ t })} />
    </Panel>
    <Readouts title={name} items={[
      ['Harcanan enerji', `E = P·t = ${fmt(s.P)}·${fmt(s.t)} = ${fmt(Ein, 0)} J`],
      ['Yararlı enerji', `verim × giriş = ${fmt(eff / 100, 2)}·${fmt(Ein, 0)} = ${fmt(Eu, 0)} J`, 'ok'],
      ['Kayıp', `${fmt(Ein - Eu, 0)} J (${loss})`, 'bad'],
      ['Yararlı güç', `${fmt(s.P * eff / 100, 1)} W`],
    ]} />
    <Steps title="Kural" lines={['Verim = yararlı enerji / harcanan enerji = yararlı güç / harcanan güç (× 100).', 'Enerji korunur: harcanan = yararlı + kayıp. Kayıp çoğunlukla ısıdır.', 'Hiçbir makinede verim %100 olamaz (sürtünme, ısı).', 'Aynı ışığı veren LED, akkor ampulden çok daha az elektrik harcar.']} />
  </>} />;
}

export default {
  Lab,
  initial: { mode: 'akis', sys: 'akkor', P: 100, t: 60, a: 'kettle', b: 'ocak', p1: 3, p2: 1.5, need: 500000, src: 0 },
  focus: [{}],
  intro: 'Bir sistem seç: harcanan enerjinin ne kadarının yararlı işe, ne kadarının kayba gittiğini akış şemasında gör. Aynı işi iki sistemle yapıp enerjiyi ve maliyeti karşılaştır. Enerji kaynaklarını sınıflandır.',
  lesson: [
    { id: 'verim', title: 'Enerji kaybolmaz, ama hepsi işe yaramaz', context: 'Yanan bir akkor ampule dokunursan elini yakar: elektriğin çoğu ışığa değil ısıya gitmiştir.',
      say: 'Bir sisteme verilen enerjinin bir kısmı istenen işe (yararlı), kalanı istenmeyen biçimlere (kayıp, çoğunlukla ısı) dönüşür. Verim = yararlı / harcanan.\nAkış şemasında şerit kalınlığı enerji miktarıdır: giriş şeridi yararlı ve kayıp şeritlerine ayrılır.',
      setup: { mode: 'akis', sys: 'akkor', P: 100, t: 60 }, look: '100 W akkor ampul 60 s\'de 6000 J harcar; yalnız 300 J ışık olur.',
      ask: { q: 'Aynı ışık için LED (%40) ile akkor (%5) karşılaştırılırsa LED kaç kat daha az elektrik harcar?', choices: ['2', '8', '40'], answer: 1, why: 'Giriş = yararlı / verim: 1/0,05 = 20 ve 1/0,40 = 2,5 → 20/2,5 = 8 kat.' },
      rule: 'Verim = E_yararlı / E_harcanan; harcanan = yararlı + kayıp.' },
    { id: 'guc', title: 'Güç ve süre', say: 'Harcanan enerji E = P·t. Güç (W) birim zamandaki enerjidir. Yararlı güç = verim × harcanan güç.\nSoru kalıbı: "2000 W, %80 verimli ısıtıcı 1 kg suyu kaç saniyede … ısıtır?" → yararlı güç 1600 W ile Q = m·c·ΔT\'yi böl.',
      setup: { mode: 'akis', sys: 'kettle', eff: 80, P: 2000, t: 210 }, look: '2000 W, %80: 210 s\'de 336 kJ yararlı enerji (1 kg suyu 80 °C ısıtır).',
      ask: { q: 'Verim %80, giriş gücü 2000 W ise yararlı güç kaç W?', choices: ['400', '1600', '2500'], answer: 1, why: '0,8·2000 = 1600 W.' },
      rule: 'P_yararlı = verim · P_harcanan; E = P·t.' },
    { id: 'kaynak', title: 'Yenilenebilir ve yenilenemez kaynaklar', say: 'Yenilenebilir kaynaklar doğada sürekli yenilenir (güneş, rüzgâr, su, jeotermal, biyokütle, dalga). Fosil yakıtlar ve nükleer yakıt tükenir.\nHer kaynağın artısı ve eksisi vardır: maliyet, süreklilik, çevreye etki, coğrafi uygunluk.',
      setup: { mode: 'kaynak', src: 9 }, look: 'Nükleer: sera gazı salmaz ama yenilenemez; atık sorunu var.',
      ask: { q: 'Aşağıdakilerden hangisi yenilenebilir bir kaynaktır?', choices: ['Doğal gaz', 'Jeotermal', 'Uranyum'], answer: 1, why: 'Jeotermal, yer altı ısısının sürekli yenilenmesine dayanır.' },
      rule: 'Fosil ve nükleer yakıtlar yenilenemez; güneş kökenli ve doğal döngülü kaynaklar yenilenebilir.' },
  ],
  questions: [
    q({ id: 'ampul', exam: 'TYT', title: 'Ampulün verimi', topic: 'Verim',
      stem: 'Gücü 60 W olan bir ampul 10 dakikada 3600 J ışık enerjisi yaymaktadır.\nAmpulün verimi yüzde kaçtır?',
      choices: { A: '5', B: '10', C: '20', D: '40', E: '60' }, answer: 'B',
      setup: { mode: 'akis', sys: 'akkor', eff: 10, P: 60, t: 600 }, build: 'Akış: akkor ampul, P = 60 W, t = 600 s, verim %10.', look: 'Harcanan 36 000 J; %10 verimde yararlı 3600 J.',
      explanation: 'Harcanan E = P·t = 60·600 = 36 000 J. Verim = 3600/36 000 = 0,1 → %10.', rule: 'Önce harcananı E = P·t ile bul.' }),
    q({ id: 'isitici', exam: 'TYT', title: 'Su ısıtıcı', topic: 'Verim',
      stem: 'Verimi %80 olan 2000 W\'lık bir ısıtıcı, 1000 g suyun sıcaklığını 20 °C\'den 60 °C\'ye kaç saniyede çıkarır? (c_su = 4 J/g·°C alınız)',
      choices: { A: '50', B: '80', C: '100', D: '120', E: '160' }, answer: 'C',
      setup: { mode: 'akis', sys: 'kettle', eff: 80, P: 2000, t: 100 }, build: 'Akış: su ısıtıcı, verim %80, P = 2000 W, t = 100 s.', look: 'Yararlı enerji 160 000 J.',
      explanation: 'Q = m·c·ΔT = 1000·4·40 = 160 000 J. Yararlı güç 0,8·2000 = 1600 W. t = 160 000/1600 = 100 s.', rule: 'Yararlı güçle böl.' }),
    q({ id: 'kaynak', exam: 'TYT', title: 'Kaynak sınıflandırma', topic: 'Enerji kaynakları',
      stem: 'Rüzgâr, kömür, jeotermal, doğal gaz ve biyokütle enerji kaynaklarından kaç tanesi yenilenebilir?',
      choices: { A: '1', B: '2', C: '3', D: '4', E: '5' }, answer: 'C',
      setup: { mode: 'kaynak', src: 1 }, build: 'Kaynaklar modu.', look: 'Rüzgâr, jeotermal, biyokütle yeşil sütunda.',
      explanation: 'Yenilenebilir: rüzgâr, jeotermal, biyokütle (3). Kömür ve doğal gaz fosil yakıttır.', rule: 'Fosil ve nükleer yenilenemez.' }),
  ],
  tips: [
    { title: 'Verim hesabı', see: '"verimi %…", "yararlı enerji"', look: 'Akış şeması.', rule: 'Verim = yararlı/harcanan; E = P·t.', trap: 'Isıtıcı sorusunda Q = mcΔT yararlı enerjidir; harcanan değil.' },
    { title: 'Karşılaştırma', see: '"hangisi daha az enerji harcar", "maliyet"', look: 'İki sistem modu.', rule: 'Giriş = yararlı / verim; maliyet = giriş × birim fiyat.' },
    { title: 'Kaynaklar', see: '"yenilenebilir", "sera gazı"', look: 'Kaynaklar modu.', rule: 'Güneş, rüzgâr, su, jeotermal, biyokütle, dalga yenilenebilir.' },
  ],
};
