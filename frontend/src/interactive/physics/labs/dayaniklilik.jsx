import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { fmt, q } from '../labkit.jsx';

const SHAPES = {
  kup: { name: 'Küp', area: (a) => 6 * a * a, vol: (a) => a ** 3, cross: (a) => a * a, rule: 'A = 6a², V = a³, A/V = 6/a' },
  silindir: { name: 'Silindir (h = 2r)', area: (r) => 2 * Math.PI * r * r + 2 * Math.PI * r * 2 * r, vol: (r) => Math.PI * r * r * 2 * r, cross: (r) => Math.PI * r * r, rule: 'A = 6πr², V = 2πr³, A/V = 3/r' },
  kure: { name: 'Küre', area: (r) => 4 * Math.PI * r * r, vol: (r) => (4 / 3) * Math.PI * r ** 3, cross: (r) => Math.PI * r * r, rule: 'A = 4πr², V = 4πr³/3, A/V = 3/r' },
};

function shapeItems(kind, x, size, color, label) {
  if (kind === 'kup') return [{ type: 'rect', x, y: 0, w: size, h: size, color, opacity: 0.3, stroke: color },
    { type: 'poly', points: [[x, size], [x + size * 0.35, size * 1.3], [x + size * 1.35, size * 1.3], [x + size, size]], closed: true, color, fill: color, fillOpacity: 0.15 },
    { type: 'poly', points: [[x + size, 0], [x + size * 1.35, size * 0.3], [x + size * 1.35, size * 1.3], [x + size, size]], closed: true, color, fill: color, fillOpacity: 0.22 },
    { type: 'text', x: x + size / 2, y: 0, text: label, anchor: 'middle', dy: 16, color: 'ink' }];
  if (kind === 'kure') return [{ type: 'circle', cx: x + size / 2, cy: size / 2, r: size / 2, color, fill: color, fillOpacity: 0.25 },
    { type: 'text', x: x + size / 2, y: 0, text: label, anchor: 'middle', dy: 16, color: 'ink' }];
  return [{ type: 'rect', x, y: 0, w: size, h: size * 2, color, opacity: 0.28, stroke: color }, { type: 'text', x: x + size / 2, y: 0, text: label, anchor: 'middle', dy: 16, color: 'ink' }];
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const sh = SHAPES[s.shape];
  const a1 = s.a; const a2 = s.a * s.k;
  const A1 = sh.area(a1); const V1 = sh.vol(a1); const A2 = sh.area(a2); const V2 = sh.vol(a2);
  const strength = (a) => sh.cross(a) / sh.vol(a); // dayanıklılık ∝ kesit alanı / hacim (ağırlık)
  const scale = 2.2 / Math.max(a2, a1);
  const items = [...shapeItems(s.shape, 0.3, a1 * scale, 'blue', `a = ${fmt(a1)}`), ...shapeItems(s.shape, 0.3 + a1 * scale * 1.6 + 0.5, a2 * scale, 'red', `${fmt(s.k)} kat: ${fmt(a2)}`)];
  const graph = [
    { type: 'fn', f: (k) => k * k, color: 'green', domain: [0.25, 4] },
    { type: 'fn', f: (k) => k ** 3, color: 'red', domain: [0.25, 4] },
    { type: 'fn', f: (k) => 1 / k, color: 'blue', width: 3, domain: [0.25, 4] },
    { type: 'vline', x: s.k, color: 'navy' },
    { type: 'point', x: s.k, y: s.k * s.k, color: 'green' }, { type: 'point', x: s.k, y: s.k ** 3, color: 'red' }, { type: 'point', x: s.k, y: 1 / s.k, color: 'blue' },
  ];
  return <LabGrid visual={<>
    <Plot x={[0, 7]} y={[-0.5, 4]} equal axes={false} grid={false} items={items} ariaLabel="Orijinal ve büyütülmüş cisim" />
    <Plot x={[0, 4]} y={[0, 16]} height={230} items={graph} xLabel="ölçek k" yLabel="kat" ariaLabel="Ölçeğe göre alan, hacim ve dayanıklılık" />
    <div className="kit-legend"><span><i style={{ background: 'var(--pen-green)' }} />alan ∝ k²</span><span><i style={{ background: 'var(--pen-red)' }} />hacim (ağırlık) ∝ k³</span><span><i style={{ background: 'var(--pen-blue)' }} />dayanıklılık ∝ 1/k</span></div>
  </>} side={<>
    <Panel title="Cisim">
      <Choice options={Object.entries(SHAPES).map(([value, v]) => ({ value, label: v.name }))} value={s.shape} onChange={(shape) => set({ shape })} />
      <Slider label="Boyut (kenar ya da yarıçap)" value={s.a} min={1} max={5} step={1} unit="cm" onChange={(a) => set({ a })} />
      <Slider label="Büyütme oranı k" value={s.k} min={0.5} max={4} step={0.5} onChange={(k) => set({ k })} />
    </Panel>
    <Readouts title="Karşılaştırma" items={[
      ['Formüller', sh.rule],
      ['Yüzey alanı', `${fmt(A1, 2)} → ${fmt(A2, 2)} cm² (${fmt(A2 / A1, 3)} kat = k²)`],
      ['Hacim', `${fmt(V1, 2)} → ${fmt(V2, 2)} cm³ (${fmt(V2 / V1, 3)} kat = k³)`],
      ['Alan / hacim', `${fmt(A1 / V1, 3)} → ${fmt(A2 / V2, 3)} (1/k katı)`, 'ok'],
      ['Dayanıklılık', `kesit alanı / hacim: ${fmt(strength(a2) / strength(a1), 3)} katına iner`, 'warn'],
    ]} />
    <Steps title="Kural" lines={['Bütün boyutlar k katına çıkınca alanlar k², hacim (ve ağırlık) k³ katına çıkar.', 'Dayanıklılık ∝ kesit alanı / ağırlık ∝ k²/k³ = 1/k: büyüdükçe dayanıklılık azalır.', 'Küçük canlılar (karınca) kendi ağırlığının katlarını taşıyabilir; büyük canlıların kemikleri orantısız kalın olmalıdır.', 'Aynı şeklin küçük parçalarının toplam yüzeyi büyüktür: kesme şeker toz şekerden yavaş erir.']} />
    <Note>Dayanıklılık burada aynı malzeme ve aynı şekil için karşılaştırma ölçüsüdür; mutlak bir değer değildir.</Note>
  </>} />;
}

export default {
  Lab,
  initial: { shape: 'kup', a: 2, k: 2 },
  focus: [{}],
  intro: 'Cismin şeklini seç, k ile büyüt ya da küçült: yüzey alanı k², hacim k³ katına çıkar; kesit alanı / hacim oranıyla dayanıklılık 1/k katına düşer.',
  lesson: [
    { id: 'olcek', title: 'Büyütünce ne kadar büyür?', context: 'Bir karınca kendi ağırlığının 50 katını taşıyabilir; karınca fil büyüklüğünde olsaydı ayakta bile duramazdı.',
      say: 'Bir küpün kenarını 2 katına çıkar: her yüzün alanı 4 katına, hacmi 8 katına çıkar. Genel kural: bütün boyutlar k katına çıkarsa alanlar k², hacim k³ katına çıkar.\nGrafikte yeşil (k²) ve kırmızı (k³) eğrileri k > 1\'de birbirinden hızla ayrılır.',
      setup: { shape: 'kup', a: 2, k: 2 }, look: 'Alan 24 → 96 cm² (4 kat), hacim 8 → 64 cm³ (8 kat).',
      ask: { q: 'Kenar 3 katına çıkarsa alan / hacim oranı?', choices: ['3 katına çıkar', '1/3\'üne iner', 'Değişmez'], answer: 1, why: 'Alan 9, hacim 27 katına çıkar: oran 9/27 = 1/3 katına iner (A/V = 6/a).' },
      rule: 'Alan ∝ k², hacim ∝ k³, A/V ∝ 1/k.' },
    { id: 'dayanim', title: 'Dayanıklılık neden azalır?', say: 'Bir yapının taşıyabileceği yük kesit alanıyla, kendi ağırlığı hacmiyle orantılıdır. Dayanıklılık = kesit alanı / hacim ∝ k²/k³ = 1/k.\nBu yüzden aynı malzemeden yapılmış büyük bir model, küçük modelden daha kolay kendi ağırlığıyla çöker.',
      setup: { shape: 'silindir', a: 1, k: 4 }, look: 'k = 4: dayanıklılık dörtte bire iniyor.',
      ask: { q: 'Bütün boyutları yarıya indirilen (k = 1/2) bir köprü modelinin dayanıklılığı?', choices: ['Yarıya iner', 'İki katına çıkar', 'Değişmez'], answer: 1, why: 'Dayanıklılık ∝ 1/k = 1/(1/2) = 2 kat.' },
      rule: 'Dayanıklılık ∝ 1/k: küçülen cisim daha dayanıklıdır.' },
    { id: 'yasam', title: 'Günlük örnekler', say: 'Fillerin bacakları vücutlarına göre kalın, karıncalarınki incedir.\nUfalanmış maddelerin toplam yüzeyi büyüktür: toz şeker, kesme şekerden hızlı çözünür; küçük odun parçaları büyük kütükten hızlı yanar.\nKüçük canlılar ısıyı daha hızlı kaybeder (A/V büyük).',
      setup: { shape: 'kure', a: 2, k: 0.5 },
      ask: { q: 'Aynı kütlede kesme şeker toz hâline getirilirse ne artar?', choices: ['Toplam hacim', 'Toplam yüzey alanı', 'Kütle'], answer: 1, why: 'Parçalar küçüldükçe A/V büyür; aynı toplam hacimde toplam yüzey artar.' },
      rule: 'Küçük parça → büyük A/V → hızlı ısı alışverişi, çözünme ve tepkime.' },
  ],
  questions: [
    q({ id: 'kup', exam: 'TYT', title: 'Kenar iki katına çıkınca', topic: 'Dayanıklılık',
      stem: 'Ayrıtı a olan küp biçimli bir cismin ayrıtı 2a yapılıyor.\nCismin yüzey alanı, hacmi ve dayanıklılığı nasıl değişir?',
      choices: { A: '2 katı, 4 katı, yarısı', B: '4 katı, 8 katı, yarısı', C: '4 katı, 8 katı, 2 katı', D: '2 katı, 8 katı, dörtte biri', E: '4 katı, 6 katı, yarısı' }, answer: 'B',
      setup: { shape: 'kup', a: 2, k: 2 }, build: 'Küp, k = 2.', look: 'Alan 4, hacim 8 kat; dayanıklılık 0,5 kat.',
      explanation: 'Alan ∝ a² → 4 kat; hacim ∝ a³ → 8 kat; dayanıklılık ∝ alan/hacim ∝ 1/a → yarısı.', rule: 'k² · k³ · 1/k.' }),
    q({ id: 'oran', exam: 'TYT', title: 'Kesit / hacim oranı', topic: 'Dayanıklılık',
      stem: 'Aynı maddeden yapılmış, yarıçapları r ve 3r olan K ve L kürelerinin dayanıklılıkları oranı D_K / D_L kaçtır?',
      choices: { A: '1/9', B: '1/3', C: '1', D: '3', E: '9' }, answer: 'D',
      setup: { shape: 'kure', a: 1, k: 3 }, build: 'Küre, boyut 1 cm, k = 3.', look: 'Dayanıklılık 1/3 katına iniyor: küçük küre 3 kat dayanıklı.',
      explanation: 'D ∝ kesit/hacim ∝ r²/r³ = 1/r. D_K/D_L = 3r/r = 3.', rule: 'Dayanıklılık boyutla ters orantılı.' }),
    q({ id: 'yorum', exam: 'TYT', title: 'Canlılarda ölçek', topic: 'Dayanıklılık',
      stem: 'Aşağıdakilerden hangisi dayanıklılığın boyutla ilişkisiyle açıklanamaz?',
      choices: { A: 'Fillerin bacaklarının gövdelerine göre kalın olması', B: 'Karıncaların kendi ağırlıklarının katlarını taşıyabilmesi', C: 'Büyük binaların temellerinin geniş yapılması', D: 'Küçük canlıların yüksekten düşünce zarar görmemesi', E: 'Demirin sudan ağır olması' }, answer: 'E',
      setup: { shape: 'silindir', a: 1, k: 3 }, build: 'Silindir, k = 3.', look: 'Büyüdükçe ağırlık k³, taşıyan kesit k² ile artar.',
      explanation: 'A–D seçenekleri kesit alanı/ağırlık oranının boyutla azalmasıyla açıklanır. Demirin sudan ağır olması özkütle farkıdır.', rule: 'Dayanıklılık = aynı madde, farklı boyut karşılaştırması.' }),
  ],
  tips: [
    { title: 'Ölçekleme', see: '"boyutları k katına çıkarılırsa"', look: 'k kaydırıcısı ve üç eğri.', rule: 'Alan k², hacim k³, dayanıklılık 1/k.' },
    { title: 'Yüzey / hacim', see: '"toz", "ufalanmış", "küçük canlı"', look: 'Alan/hacim satırı.', rule: 'Küçük parça → büyük A/V.', trap: 'Toplam kütle aynı kalsa da toplam yüzey artar.' },
  ],
};
