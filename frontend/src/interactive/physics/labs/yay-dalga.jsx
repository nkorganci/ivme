import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, q, sample, useClock } from '../labkit.jsx';

const SPRINGS = { ince: ['İnce yay', 0.01], orta: ['Orta yay', 0.04], kalin: ['Kalın yay', 0.16] };
const MODES = [{ value: 'periyodik', label: 'Periyodik dalga' }, { value: 'atma', label: 'Atma ve yansıma' }, { value: 'gecis', label: 'Ortam değişimi' }, { value: 'girisim', label: 'Girişim' }];
const bump = (u) => (Math.abs(u) < 1 ? 0.5 * (1 + Math.cos(Math.PI * u)) : 0);
const rope = (f, color = 'blue', width = 3, dashed = false) => ({ type: 'poly', points: sample(f, 0, 10, 400), color, width, dashed });

function Periodic({ s, set, clock }) {
  const [t] = clock;
  const v = s.lam * s.f;
  const y = (x) => s.A * Math.sin(2 * Math.PI * (x / s.lam - s.f * t));
  const items = [rope(y), { type: 'hline', y: 0, color: 'line' }];
  const px = s.px;
  items.push({ type: 'point', x: px, y: y(px), color: 'red', r: 8, onDrag: (x) => set({ px: clamp(Math.round(x * 4) / 4, 0, 10) }), aria: 'İzlenen nokta' });
  items.push({ type: 'segment', from: [px, -s.A], to: [px, s.A], color: 'red', dashed: true });
  // dalga boyu göstergesi: bir tepeden ötekine
  const crest = ((s.f * t + 0.25) % 1) * s.lam;
  if (crest + s.lam <= 10) items.push({ type: 'segment', from: [crest, s.A + 0.4], to: [crest + s.lam, s.A + 0.4], color: 'green', width: 2 }, { type: 'text', x: crest + s.lam / 2, y: s.A + 0.4, text: `λ = ${fmt(s.lam)} m`, anchor: 'middle', dy: -6, color: 'green' });
  const T = 1 / s.f;
  const yt = [{ type: 'fn', f: (tt) => s.A * Math.sin(2 * Math.PI * (px / s.lam - s.f * tt)), color: 'red', domain: [0, 4] }, { type: 'vline', x: t % 4, color: 'navy' }];
  return { items, side: <>
    <Panel title="Kaynak">
      <Slider label="Frekans f" value={s.f} min={0.25} max={3} step={0.25} unit="Hz" onChange={(f) => set({ f })} />
      <Slider label="Dalga boyu λ" value={s.lam} min={1} max={6} step={0.5} unit="m" onChange={(lam) => set({ lam })} />
      <Slider label="Genlik A" value={s.A} min={0.5} max={2} step={0.25} unit="m" onChange={(A) => set({ A })} />
    </Panel>
    <Readouts title="Hesap" items={[['Periyot', `T = 1/f = ${fmt(T, 3)} s`], ['Hız', `v = λ·f = ${fmt(s.lam)}·${fmt(s.f)} = ${fmt(v, 2)} m/s`, 'ok'], ['Kırmızı nokta', 'yalnız yukarı–aşağı titreşir; ilerleyen enerjidir.']]} />
    <Steps title="Kural" lines={['Dalga enerji taşır, madde taşımaz: yaydaki her nokta yerinde titreşir.', 'Enine dalgada titreşim yayılma doğrultusuna dik; boyuna dalgada paralel (ses).', 'v = λ·f = λ/T. Frekans kaynağa, hız ortama bağlıdır.', 'Genlik enerjiyi belirler; hızı değiştirmez.']} />
  </>, extra: <Plot x={[0, 4]} y={[-2.3, 2.3]} height={150} items={yt} xLabel="t (s)" yLabel="y" ariaLabel="Kırmızı noktanın y–t grafiği" /> };
}

function Pulse({ s, set, clock }) {
  const [t] = clock;
  const v = Math.sqrt(s.F / SPRINGS[s.spring][1]) / 10; // gösterim: m/s (ölçekli)
  const w = 0.8;
  const x0 = 1;
  const center = x0 + v * t;
  const sign = s.end === 'sabit' ? -1 : 1;
  const inc = (x) => s.A * bump((x - center) / w);
  const ref = (x) => sign * s.A * bump(((20 - x) - center) / w); // ayna görüntüsü (uç 10 m)
  const y = (x) => inc(x) + ref(x);
  const items = [rope(y), { type: 'hline', y: 0, color: 'line' }];
  if (s.parts) items.push(rope(inc, 'green', 1.8, true), rope(ref, 'red', 1.8, true));
  items.push(s.end === 'sabit' ? { type: 'rect', x: 10, y: -2.5, w: 0.3, h: 5, color: 'black', opacity: 0.8 } : { type: 'segment', from: [10, -2.5], to: [10, 2.5], color: 'black', width: 2, dashed: true });
  if (s.end === 'serbest') items.push({ type: 'circle', cx: 10, cy: y(10), r: 0.18, color: 'black', fill: 'black', fillOpacity: 0.8 });
  return { items, side: <>
    <Panel title="Yay ve uç">
      <Choice label="Yay" options={Object.entries(SPRINGS).map(([value, [label]]) => ({ value, label }))} value={s.spring} onChange={(spring) => set({ spring })} />
      <Slider label="Gerilme kuvveti F" value={s.F} min={1} max={64} step={1} unit="N" onChange={(F) => set({ F })} />
      <Slider label="Atma genliği" value={s.A} min={-2} max={2} step={0.5} unit="m" onChange={(A) => set({ A })} />
      <Choice label="Uç" options={[{ value: 'sabit', label: 'Sabit uç' }, { value: 'serbest', label: 'Serbest uç' }]} value={s.end} onChange={(end) => set({ end })} />
      <Toggle label="Gelen ve yansıyanı ayrı göster" checked={s.parts} onChange={(parts) => set({ parts })} />
    </Panel>
    <Readouts title="Hesap" items={[['Hız', `v = √(F/μ) ∝ √(${fmt(s.F)}/${fmt(SPRINGS[s.spring][1])}) → ${fmt(v, 2)} birim/s`, 'ok'], ['Gidiş–dönüş süresi', `2·9 / v = ${fmt(18 / v, 2)} s`], ['Yansıma', s.end === 'sabit' ? 'Sabit uçta atma ters döner (tepe → çukur).' : 'Serbest uçta atma aynı yönde döner.']]} />
    <Steps title="Kural" lines={['Yaydaki atmanın hızı yalnız ortama bağlıdır: gerilme artarsa artar, yay kalınlaşırsa (μ büyürse) azalır. v = √(F/μ).', 'Genlik ve genişlik hızı değiştirmez.', 'Sabit uçtan yansıyan atma ters döner; serbest uçtan düz döner. Hız, genişlik değişmez.']} />
  </>, extra: null, T: 18 / v + 0.5 };
}

function Junction({ s, set, clock }) {
  const [t] = clock;
  const v1 = Math.sqrt(s.F / SPRINGS[s.s1][1]) / 10; const v2 = Math.sqrt(s.F / SPRINGS[s.s2][1]) / 10;
  const w = 0.7; const x0 = 1; const J = 5;
  const th = (J - x0) / v1;
  const At = (2 * v2) / (v1 + v2) * s.A; const Ar = (v2 - v1) / (v1 + v2) * s.A;
  const inc = (x) => (x <= J ? s.A * bump((x - (x0 + v1 * t)) / w) : 0);
  const ref = (x) => (x <= J && t > th - w / v1 ? Ar * bump(((2 * J - x) - (x0 + v1 * t)) / w) : 0);
  const tr = (x) => (x > J && t > th - w / v1 ? At * bump((x - (J + v2 * (t - th))) / (w * v2 / v1)) : 0);
  const y = (x) => inc(x) + ref(x) + tr(x);
  const items = [
    { type: 'poly', points: sample(y, 0, J, 200), color: 'blue', width: 2 + 4 * SPRINGS[s.s1][1] * 10 },
    { type: 'poly', points: sample(y, J, 10, 200), color: 'red', width: 2 + 4 * SPRINGS[s.s2][1] * 10 },
    { type: 'segment', from: [J, -2.4], to: [J, 2.4], color: 'line', dashed: true }, { type: 'hline', y: 0, color: 'line' },
    { type: 'text', x: 2.5, y: -2.2, text: SPRINGS[s.s1][0], anchor: 'middle', color: 'blue' }, { type: 'text', x: 7.5, y: -2.2, text: SPRINGS[s.s2][0], anchor: 'middle', color: 'red' },
  ];
  return { items, T: Math.max(th + (10 - J) / v2, th + J / v1) + 0.5, side: <>
    <Panel title="İki yay">
      <Choice label="Soldaki yay (gelen)" options={Object.entries(SPRINGS).map(([value, [label]]) => ({ value, label }))} value={s.s1} onChange={(s1) => set({ s1 })} />
      <Choice label="Sağdaki yay" options={Object.entries(SPRINGS).map(([value, [label]]) => ({ value, label }))} value={s.s2} onChange={(s2) => set({ s2 })} />
      <Slider label="Gerilme F" value={s.F} min={1} max={64} step={1} unit="N" onChange={(F) => set({ F })} />
    </Panel>
    <Readouts title="Ekleme noktasında" items={[
      ['Hızlar', `v₁ = ${fmt(v1, 2)}, v₂ = ${fmt(v2, 2)} birim/s`],
      ['İletilen', `genlik ${fmt(At, 2)} (her zaman aynı yönde), genişlik ${fmt(v2 / v1, 2)} katı`, 'ok'],
      ['Yansıyan', Math.abs(Ar) < 1e-9 ? 'yansıma yok (aynı yay)' : `genlik ${fmt(Ar, 2)} — ${Ar < 0 ? 'ters döner (ağır ortama geçiş)' : 'düz döner (hafif ortama geçiş)'}`, 'warn'],
    ]} />
    <Steps title="Kural" lines={['Frekans değişmez; hız ve dalga boyu (atma genişliği) ortama göre değişir.', 'İnceden kalına: iletilen düz ve yavaş/dar; yansıyan ters (sabit uca benzer).', 'Kalından inceye: iletilen düz ve hızlı/geniş; yansıyan düz (serbest uca benzer).', 'İletilen atma hiçbir zaman ters dönmez.']} />
  </>, extra: null };
}

function Interference({ s, set, clock }) {
  const [t] = clock;
  const v = 1.5; const w = 0.9;
  const p1 = (x) => s.A1 * bump((x - (1 + v * t)) / w);
  const p2 = (x) => s.A2 * bump((x - (9 - v * t)) / w);
  const y = (x) => p1(x) + p2(x);
  const items = [rope(p1, 'green', 1.8, true), rope(p2, 'red', 1.8, true), rope(y, 'blue', 3), { type: 'hline', y: 0, color: 'line' }];
  const peak = y(5);
  return { items, T: 8 / v, side: <>
    <Panel title="İki atma">
      <Slider label="Soldan gelen genlik" value={s.A1} min={-3} max={3} step={0.5} unit="cm" onChange={(A1) => set({ A1 })} />
      <Slider label="Sağdan gelen genlik" value={s.A2} min={-3} max={3} step={0.5} unit="cm" onChange={(A2) => set({ A2 })} />
    </Panel>
    <Readouts title="Karşılaştıklarında" items={[['Bileşke (ortada)', `y = y₁ + y₂ = ${fmt(s.A1)} + ${fmt(s.A2)} = ${fmt(s.A1 + s.A2)} cm`, 'ok'], ['Tür', s.A1 * s.A2 > 0 ? 'Yapıcı girişim (aynı yönde)' : s.A1 * s.A2 < 0 ? 'Yıkıcı girişim (zıt yönde)' : '—'], ['Şu an ortada', `${fmt(peak, 2)} cm`]]} />
    <Steps title="Kural" lines={['Atmalar karşılaşınca yer değiştirmeler toplanır (üst üste binme).', 'Karşılaştıktan sonra her atma hiç etkilenmemiş gibi yoluna devam eder.', 'Aynı yönlü atmalar yapıcı, zıt yönlüler yıkıcı girişim yapar; eşit ve zıtsa an olarak düz çizgi oluşur.']} />
  </>, extra: null };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  // T her görünümde hesaplanır; saat görünümden önce kurulmalıdır.
  const v = Math.sqrt(s.F / SPRINGS[s.spring][1]) / 10;
  const v1 = Math.sqrt(s.F / SPRINGS[s.s1][1]) / 10; const v2 = Math.sqrt(s.F / SPRINGS[s.s2][1]) / 10;
  const T = s.mode === 'periyodik' ? 8 : s.mode === 'atma' ? 18 / v + 0.5 : s.mode === 'gecis' ? Math.max(4 / v1 + 5 / v2, 4 / v1 + 5 / v1) + 0.5 : 8 / 1.5;
  const clock = useClock(T, [s.mode, s.spring, s.F, s.end, s.s1, s.s2, s.A1, s.A2], 1, s.mode === 'periyodik');
  const View = { periyodik: Periodic, atma: Pulse, gecis: Junction, girisim: Interference }[s.mode];
  const view = View({ s, set, clock });
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} />
    <LabGrid top={<PlayBar clock={clock} T={T} label="▶ Başlat" />} visual={<>
      <Plot x={[0, 10.4]} y={s.mode === 'girisim' ? [-Math.max(2.6, Math.abs(s.A1) + Math.abs(s.A2) + 0.4), Math.max(2.8, Math.abs(s.A1) + Math.abs(s.A2) + 0.4)] : [-2.6, 2.8]} height={260} items={view.items} axes={false} ariaLabel="Yay üzerindeki dalga" />
      {view.extra}
    </>} side={view.side} /></div>;
}

const initial = { mode: 'periyodik', f: 0.5, lam: 4, A: 1, px: 3, spring: 'orta', F: 16, end: 'sabit', parts: false, s1: 'ince', s2: 'kalin', A1: 1.5, A2: 1 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'periyodik' }, { mode: 'atma' }, { mode: 'gecis' }],
  intro: 'Periyodik dalgada noktaların yerinde titreştiğini gör; atmayı sabit ve serbest uçtan yansıt; ince–kalın yay ekleminde iletilen ve yansıyan atmaları karşılaştır; iki atmayı karşılaştırıp üst üste binmeyi izle.',
  lesson: [
    { id: 'kavram', t: 0, title: 'Dalga neyi taşır?', context: 'Stadyumda "meksika dalgası" turu atar, ama kimse yerinden ayrılmaz.',
      say: 'Dalga, bir titreşimin ortamda yayılmasıdır. Taşınan madde değil enerjidir: yaydaki her nokta yerinde aşağı yukarı titreşir.\nKırmızı noktayı izle: dalga sağa giderken nokta yalnız düşey hareket eder.',
      setup: { mode: 'periyodik', f: 0.5, lam: 4, A: 1, px: 3 }, look: '▶ Başlat: kırmızı nokta kesikli çizgi boyunca gidip geliyor; alttaki y–t grafiği onun hareketi.',
      ask: { q: 'Yay boyunca ilerleyen enine dalgada yay parçacıkları nasıl hareket eder?', choices: ['Dalgayla birlikte ilerler', 'Yayılma doğrultusuna dik titreşir', 'Yayılma doğrultusunda titreşir'], answer: 1, why: 'Enine dalgada titreşim yayılma doğrultusuna diktir; parçacıklar ilerlemez.' },
      rule: 'Dalga enerji taşır, madde taşımaz. Enine: titreşim ⟂ yayılma; boyuna: titreşim ∥ yayılma.' },
    { id: 'vlf', t: 0, title: 'v = λ·f', say: 'Bir periyotta (T) dalga bir dalga boyu (λ) ilerler: v = λ/T = λ·f.\nFrekans kaynağın titreşimine, hız ortama bağlıdır. Aynı yayda frekansı artırırsan dalga boyu kısalır, hız aynı kalır.',
      setup: { mode: 'periyodik', f: 0.5, lam: 4, A: 1 }, look: 'f = 0,5 Hz, λ = 4 m → v = 2 m/s. Frekansı 1 Hz yap; aynı hız için λ 2 m olmalı.',
      ask: { q: 'Aynı ortamda frekans iki katına çıkarılırsa dalga boyu?', choices: ['İki katına çıkar', 'Yarıya iner', 'Değişmez'], answer: 1, why: 'Hız ortama bağlı, sabit: v = λf → f iki kat, λ yarı.' },
      rule: 'v = λ·f. Hız ortama, frekans kaynağa bağlı.' },
    { id: 'hiz', t: 1, title: 'Atmanın hızı neye bağlı?', context: 'Gergin ip üzerinde atma hızlı, gevşek ipte yavaş gider.',
      say: 'Yaydaki atmanın hızı yalnız yayın gerilmesine ve birim uzunluğunun kütlesine bağlıdır: v = √(F/μ). Genlik ya da atmanın nasıl oluşturulduğu hızı değiştirmez.',
      setup: { mode: 'atma', spring: 'orta', F: 16, end: 'sabit', A: 1.5, parts: false }, look: 'F\'yi 16\'dan 64 N\'a çıkar: gidiş–dönüş süresi yarıya iner (hız 2 kat).',
      ask: { q: 'Gerilme kuvveti 4 katına çıkarılırsa atmanın hızı?', choices: ['4 katına çıkar', '2 katına çıkar', 'Değişmez'], answer: 1, why: 'v ∝ √F: √4 = 2.' },
      rule: 'v = √(F/μ): gerilme ↑ hız ↑; kalın yay (μ ↑) hız ↓.' },
    { id: 'yansima', t: 1, title: 'Sabit ve serbest uçta yansıma', say: 'Sabit uçta duvar yayı tutar ve ters kuvvet uygular: atma ters döner (tepe çukur olur). Serbest uçta (halka) uç serbestçe hareket eder: atma aynı yönde döner.\nHer iki durumda hız ve genişlik değişmez.',
      setup: { mode: 'atma', spring: 'orta', F: 16, end: 'sabit', A: 1.5, parts: true }, look: 'Yeşil gelen, kırmızı yansıyan. Ucu serbest yap ve yeniden başlat.',
      ask: { q: 'Serbest uçtan yansıyan bir tepe atması nasıl döner?', choices: ['Tepe olarak', 'Çukur olarak', 'Yok olur'], answer: 0, why: 'Serbest uçta atma ters dönmez.' },
      rule: 'Sabit uç → ters; serbest uç → düz.' },
    { id: 'gecis', t: 2, title: 'Farklı yaya geçiş', say: 'Atma ince yaydan kalın yaya geçerken bir kısmı iletilir, bir kısmı yansır.\nİletilen atma her zaman aynı yönde kalır. İnce → kalın geçişte yansıyan ters döner (sabit uca benzer); kalın → ince geçişte yansıyan düz döner (serbest uca benzer).\nKalın yayda hız küçük olduğu için atma daralır.',
      setup: { mode: 'gecis', s1: 'ince', s2: 'kalin', F: 16 }, look: '▶ Başlat: kalın yaya geçen atma daha küçük ve dar; yansıyan ters.',
      ask: { q: 'Atma kalın yaydan ince yaya geçerse yansıyan atma?', choices: ['Ters döner', 'Düz döner', 'Oluşmaz'], answer: 1, why: 'Hafif (hızlı) ortama geçişte yansıyan ters dönmez.' },
      rule: 'İletilen hep düz; yansıyan: ağır ortama geçişte ters, hafif ortama geçişte düz.' },
    { id: 'girisim', t: 2, title: 'Atmalar karşılaşınca', say: 'İki atma karşılaştığında yaydaki yer değiştirmeler toplanır. Karşılaşmadan sonra her biri hiçbir şey olmamış gibi yoluna devam eder.',
      setup: { mode: 'girisim', A1: 1.5, A2: -1 }, look: '▶ Başlat: ortada bileşke 1,5 − 1 = 0,5 cm. Genlikleri eşit ve zıt yap: an olarak yay düz görünür.',
      ask: { q: '+3 cm ve −1 cm genlikli atmalar tam üst üste geldiğinde bileşke?', choices: ['+4 cm', '+2 cm', '−2 cm'], answer: 1, why: '+3 + (−1) = +2 cm.' },
      rule: 'Üst üste binme: y = y₁ + y₂; sonrasında atmalar değişmeden devam eder.' },
  ],
  questions: [
    q({ id: 'v', t: 0, exam: 'TYT', title: 'Dalga hızı', topic: 'Dalgalarda temel kavramlar',
      stem: 'Bir yayda oluşturulan periyodik dalganın dalga boyu 40 cm, frekansı 5 Hz\'dir.\nDalganın yayılma hızı kaç m/s\'dir?',
      choices: { A: '0,2', B: '2', C: '8', D: '20', E: '200' }, answer: 'B',
      setup: { mode: 'periyodik', f: 0.5, lam: 4, A: 1 }, build: 'Periyodik dalga: aynı oranı ölçekli dene (λ = 4 m, f = 0,5 Hz → 2 m/s).', look: 'v = λf.',
      explanation: 'v = λ·f = 0,4 m · 5 Hz = 2 m/s.', rule: 'Birimi metreye çevir: 40 cm = 0,4 m.' }),
    q({ id: 'gerilme', t: 1, exam: 'TYT', title: 'Gerilme ve hız', topic: 'Yay dalgalarının hızı',
      stem: 'Bir yayda atmanın hızını artırmak için;\nI. yayı daha çok germek,\nII. atmanın genliğini artırmak,\nIII. aynı gerilmede daha kalın bir yay kullanmak\nişlemlerinden hangileri yapılmalıdır?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'II ve III' }, answer: 'A',
      setup: { mode: 'atma', spring: 'orta', F: 16, end: 'sabit', A: 1 }, build: 'Atma: F, genlik ve yay cinsini değiştir.', look: 'Hız satırı yalnız F ve yay cinsiyle değişiyor.',
      explanation: 'v = √(F/μ): gerilme artınca hız artar (I). Genlik hızı etkilemez (II). Kalın yayda μ büyük, hız azalır (III).', rule: 'Hız yalnız ortama bağlı.' }),
    q({ id: 'yansima', t: 1, exam: 'TYT', title: 'Sabit uçtan yansıma', topic: 'Yay dalgalarının yansıması',
      stem: 'Ucu duvara bağlı bir yayda duvara doğru giden tepe biçimli bir atma için;\nI. yansıyan atma çukur biçimindedir,\nII. yansıyan atmanın hızı gelen atmanınkine eşittir,\nIII. yansıyan atmanın genişliği gelen atmanınkine eşittir.',
      ask: 'yargılarından hangileri doğrudur? (Enerji kaybı önemsiz)', choices: { A: 'Yalnız I', B: 'I ve II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'atma', spring: 'orta', F: 16, end: 'sabit', A: 1.5, parts: true }, build: 'Atma: sabit uç, ayrı göster açık.', look: 'Yansıyan atma ters; aynı hız ve genişlikte.',
      explanation: 'Sabit uç atmayı ters çevirir. Ortam değişmediği için hız ve genişlik aynı kalır.', rule: 'Ortam aynı → hız ve genişlik aynı.' }),
    q({ id: 'gecis', t: 2, exam: 'TYT', title: 'İnce yaydan kalın yaya', topic: 'Farklı ortama geçiş',
      stem: 'İnce bir yay ile kalın bir yay uç uca eklenmiştir. İnce yayda oluşturulan tepe biçimli atma ekleme noktasına ulaşıyor.\nİletilen ve yansıyan atmalar için hangisi doğrudur?',
      choices: { A: 'İletilen çukur, yansıyan tepe', B: 'İletilen tepe, yansıyan çukur', C: 'İkisi de tepe', D: 'İkisi de çukur', E: 'Yansıma olmaz' }, answer: 'B',
      setup: { mode: 'gecis', s1: 'ince', s2: 'kalin', F: 16 }, build: 'Ortam değişimi: sol ince, sağ kalın.', look: 'Kalın yaydaki atma tepe, geri dönen çukur.',
      explanation: 'İletilen atma her zaman aynı yönde (tepe). Ağır ortama geçişte yansıyan ters döner (çukur).', rule: 'İletilen düz; ağır ortama geçişte yansıyan ters.' }),
    q({ id: 'girisim', t: 2, exam: 'TYT', title: 'Atmaların girişimi', topic: 'Girişim',
      stem: 'Bir yayın iki ucundan genlikleri +3 cm ve −1 cm olan özdeş genişlikte iki atma birbirine doğru gönderiliyor.\nAtmalar tam üst üste geldiği anda bileşke atmanın genliği kaç cm\'dir?',
      choices: { A: '−4', B: '−2', C: '+2', D: '+3', E: '+4' }, answer: 'C',
      setup: { mode: 'girisim', A1: 3, A2: -1 }, build: 'Girişim: soldan +3 cm, sağdan −1 cm.', look: 'Ortada genlikler toplanıyor.',
      explanation: 'Üst üste binmede genlikler cebirsel toplanır: 3 + (−1) = +2 cm.', rule: 'y = y₁ + y₂.' }),
  ],
  tips: [
    { title: 'Temel bağıntı', see: '"frekans", "dalga boyu", "hız"', look: 'Periyodik dalga modu.', rule: 'v = λf; f kaynağa, v ortama bağlı.' },
    { title: 'Atma hızı', see: '"gerilme", "kalın yay"', look: 'Atma modunda F ve yay.', rule: 'v = √(F/μ).', trap: 'Genlik ve genişlik hızı değiştirmez.' },
    { title: 'Yansıma', see: '"sabit uç", "serbest uç"', look: 'Uç seçimi.', rule: 'Sabit → ters, serbest → düz.' },
    { title: 'Ortam değişimi', see: '"ince yaydan kalına"', look: 'Ortam değişimi modu.', rule: 'İletilen düz; yansıyan ağır ortama geçişte ters.' },
    { title: 'Girişim', see: '"karşılaştıkları anda"', look: 'Girişim modu.', rule: 'Genlikler toplanır; sonra atmalar değişmeden devam eder.' },
  ],
};
