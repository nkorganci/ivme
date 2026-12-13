import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps, Toggle } from '../../kit/controls.jsx';
import base from '../../units/fizik/atislar.jsx';
import { Bars, G, PlayBar, fmt, q, useClock } from '../labkit.jsx';

const PARTS = [{ value: 'hava', label: 'Serbest düşme ve hava direnci' }, { value: 'atis', label: 'Atış laboratuvarı' }];
const BODIES = { top: ['Demir bilye', 1, 0.004], kagit: ['Buruşuk kâğıt', 0.01, 0.002], yaprak: ['Düz kâğıt', 0.01, 0.02], parasut: ['Paraşütçü (açık)', 80, 30], insan: ['Paraşütçü (kapalı)', 80, 0.25] };
const H = 100;

/** m·dv/dt = mg − k·v² ; aşağı yön +. Yere çarpınca durur. */
function fall(m, k, tMax = 20) {
  const out = []; let v = 0; let y = 0; const dt = 0.01;
  for (let t = 0; t <= tMax + 1e-9; t += dt) {
    out.push([t, y, v]);
    if (y >= H) { v = 0; continue; }
    const a = G - (k / m) * v * v;
    v += a * dt; y = Math.min(H, y + v * dt);
  }
  return out;
}
const at = (arr, t) => arr[Math.min(arr.length - 1, Math.round(t / 0.01))];

function AirLab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const [, m1, k1] = BODIES[s.b1]; const [, m2, k2] = BODIES[s.b2];
  const K = s.vacuum ? 0 : 1;
  const A = fall(m1, k1 * K); const B = fall(m2, k2 * K);
  const landed = Math.max(A.findIndex((r) => r[1] >= H), B.findIndex((r) => r[1] >= H));
  const T = landed > 0 ? Math.min(20, landed * 0.01 + 0.5) : 20;
  const clock = useClock(T, [s.b1, s.b2, s.vacuum], 1, false);
  const [t] = clock;
  const a = at(A, t); const b = at(B, t);
  const vt1 = k1 * K ? Math.sqrt((m1 * G) / k1) : Infinity; const vt2 = k2 * K ? Math.sqrt((m2 * G) / k2) : Infinity;
  const drag1 = k1 * K * a[2] * a[2];
  const tower = [{ type: 'rect', x: -3, y: -H - 4, w: 10, h: 4, color: 'line', opacity: 0.5 },
    { type: 'point', x: 0, y: -a[1], color: 'blue', r: 9, label: BODIES[s.b1][0] }, { type: 'point', x: 4, y: -b[1], color: 'red', r: 9, label: BODIES[s.b2][0] }];
  for (let y = 0; y <= H; y += 20) tower.push({ type: 'text', x: -2.6, y: -y, text: `${y} m`, anchor: 'end', color: 'ink' });
  const vmax = Math.min(60, Math.max(...A.map((r) => r[2]), ...B.map((r) => r[2])) * 1.15 + 1);
  const graph = [{ type: 'poly', points: A.filter((r) => r[0] <= T).map((r) => [r[0], r[2]]), color: 'blue', width: 2.4 }, { type: 'poly', points: B.filter((r) => r[0] <= T).map((r) => [r[0], r[2]]), color: 'red', width: 2.4 },
    { type: 'vline', x: t, color: 'navy', dashed: false }];
  if (Number.isFinite(vt1) && vt1 < vmax) graph.push({ type: 'hline', y: vt1, color: 'blue' }, { type: 'text', x: T * 0.98, y: vt1, text: `v_limit = ${fmt(vt1, 1)}`, anchor: 'end', dy: -4, color: 'blue' });
  if (Number.isFinite(vt2) && vt2 < vmax) graph.push({ type: 'hline', y: vt2, color: 'red' }, { type: 'text', x: T * 0.98, y: vt2, text: `v_limit = ${fmt(vt2, 1)}`, anchor: 'end', dy: 14, color: 'red' });
  const opts = Object.entries(BODIES).map(([value, [label]]) => ({ value, label }));
  const visual = <div className="kit-pair">
    <div><Plot x={[-8, 10]} y={[-H - 5, 6]} width={300} height={440} axes={false} items={tower} ariaLabel="Düşen iki cisim" /></div>
    <div><Plot x={[0, T]} y={[0, vmax]} width={420} height={300} items={graph} xLabel="t (s)" yLabel="v (m/s)" ariaLabel="Hız–zaman grafiği" /></div>
  </div>;
  const side = <>
    <Panel title="Cisimler">
      <Choice label="Mavi" options={opts} value={s.b1} onChange={(b1) => set({ b1 })} />
      <Choice label="Kırmızı" options={opts} value={s.b2} onChange={(b2) => set({ b2 })} />
      <Toggle label="Havayı boşalt (vakum)" checked={s.vacuum} onChange={(vacuum) => set({ vacuum })} />
    </Panel>
    <Bars title="Mavi cisme etki eden kuvvetler" items={[['Ağırlık mg', m1 * G, 'navy'], ['Hava direnci kv²', drag1, 'warn']]} unit="N" max={Math.max(m1 * G, 0.01) * 1.1} digits={2} />
    <Readouts title={`t = ${fmt(t, 2)} s`} items={[['Mavi', `y = ${fmt(a[1], 1)} m · v = ${fmt(a[2], 2)} m/s · a = ${fmt(a[1] >= H ? 0 : G - (k1 * K / m1) * a[2] * a[2], 2)} m/s²`], ['Kırmızı', `y = ${fmt(b[1], 1)} m · v = ${fmt(b[2], 2)} m/s`], ['Limit hız', s.vacuum ? 'yok (vakumda hız sürekli artar)' : `mg = kv² → v = √(mg/k): ${fmt(vt1, 1)} ve ${fmt(vt2, 1)} m/s`, 'ok']]} />
    {s.vacuum && <Note>Vakumda bütün cisimler aynı ivmeyle (g) düşer; kâğıt ile bilye aynı anda yere ulaşır.</Note>}
    <Steps title="Kural" lines={['Serbest düşmede (hava yok) a = g; v = gt, h = ½gt². Kütleye bağlı değil.', 'Hava direnci hızla artar (≈ kv²); k kesit alanı ve şekle bağlıdır.', 'Direnç ağırlığa eşit olunca net kuvvet sıfır, hız sabit: limit hız v = √(mg/k).', 'Paraşüt açılınca k büyür, limit hız küçülür. v–t grafiği önce g eğimiyle başlar, sonra yataylaşır.']} />
  </>;
  return <LabGrid top={<PlayBar clock={clock} T={T} label="▶ Bırak" />} visual={visual} side={side} />;
}

function Lab({ value: s, onChange }) {
  return <div className="kit-lab">
    <Choice options={PARTS} value={s.part} onChange={(part) => onChange({ ...s, part })} />
    {s.part === 'hava' ? <AirLab value={s} onChange={onChange} /> : <base.Lab value={s} onChange={onChange} />}
  </div>;
}

const initial = { ...base.initial, part: 'hava', b1: 'top', b2: 'yaprak', vacuum: false };
const atis = (o) => ({ part: 'atis', second: false, ...o });

export default {
  Lab,
  initial,
  focus: [{ part: 'hava' }, atis({ mode: 'polar', v0: 20, angle: 90, h0: 25, equal: false }), atis({ mode: 'polar', v0: 20, angle: 0, h0: 45 }), atis({ mode: 'polar', v0: 50, angle: 53, h0: 0 })],
  intro: 'Önce farklı cisimleri havada ve vakumda bırakıp hava direncinin hızı nasıl sınırladığını gör. Sonra atış laboratuvarında düşey, yatay ve eğik atışları kur; yörüngeyi, hız bileşenlerini, tepe ve menzili canlı oku.',
  lesson: [
    { id: 'vakum', t: 0, title: 'Vakumda her şey aynı düşer', context: 'Apollo 15\'te astronot Ay\'da çekiç ile tüyü bıraktı: ikisi aynı anda yere değdi.',
      say: 'Hava yoksa cisme yalnız ağırlık etki eder: a = mg/m = g. Kütle sadeleşir, bütün cisimler aynı ivmeyle düşer.',
      setup: { part: 'hava', b1: 'top', b2: 'yaprak', vacuum: true }, look: '▶ Bırak: iki eğri üst üste, eğim g = 10.',
      ask: { q: 'Vakumda 1 kg ve 10 kg\'lık iki bilye aynı yükseklikten bırakılıyor. Hangisi önce düşer?', choices: ['1 kg', '10 kg', 'Aynı anda'], answer: 2, why: 'İvme ikisinde de g.' },
      rule: 'Serbest düşme: a = g, h = ½gt², v = gt.' },
    { id: 'hava', t: 0, title: 'Hava direnci ve limit hız', say: 'Havada direnç kuvveti hızla birlikte büyür. Bir hızda ağırlığa eşit olur; net kuvvet sıfır, ivme sıfır: cisim sabit limit hızla düşer. Düz kâğıdın limit hızı küçük, bilyeninki büyüktür.',
      setup: { part: 'hava', b1: 'top', b2: 'yaprak', vacuum: false }, look: 'Kırmızı eğri hızla yataylaşıyor (limit hız ≈ 2,2 m/s).',
      ask: { q: 'Limit hıza ulaşan paraşütçüye etki eden net kuvvet nedir?', choices: ['mg', 'Sıfır', 'Hava direnci'], answer: 1, why: 'Sabit hız → ivme sıfır → net kuvvet sıfır.' },
      rule: 'Limit hızda mg = kv².' },
    { id: 'parasut', t: 0, title: 'Paraşüt', say: 'Paraşüt açılınca kesit alanı ve k büyür, limit hız küçülür. Paraşütçü bir süre yavaşlar (direnç ağırlıktan büyük), sonra yeni, küçük limit hızla iner.',
      setup: { part: 'hava', b1: 'insan', b2: 'parasut', vacuum: false }, look: 'Kapalı: ≈ 57 m/s; açık: ≈ 5 m/s.',
      ask: { q: 'Limit hızı artırmak için hangisi yapılmalıdır?', choices: ['Kesit alanını büyütmek', 'Kütleyi artırmak', 'Daha yüksekten bırakmak'], answer: 1, why: 'v = √(mg/k): m ↑ → v ↑.' },
      rule: 'v_limit ∝ √(m/k).' },
    { id: 'dusey', t: 1, title: 'Düşey atış', say: 'Yukarı atılan cisim her saniye g kadar yavaşlar, tepede durur, sonra serbest düşer. Çıkış süresi v₀/g, en büyük yükseklik v₀²/2g; aynı seviyeye aynı hızla döner.',
      setup: atis({ mode: 'polar', v0: 20, angle: 90, h0: 25, equal: false }), look: '20 m/s: tepeye 2 s, 20 m daha yükselir.',
      ask: { q: 'Yukarı 30 m/s ile atılan cismin tepeye çıkış süresi kaç s?', choices: ['2', '3', '6'], answer: 1, why: 'v₀/g = 3 s.' },
      rule: 't_çıkış = v₀/g; h_max = v₀²/2g.' },
    { id: 'yatay', t: 2, title: 'Yatay atış', say: 'Yatay atılan cismin yatay hızı değişmez; düşeyde serbest düşme yapar. Uçuş süresi yalnız yükseklikten gelir: h = ½gt². Menzil = v₀·t.',
      setup: atis({ mode: 'polar', v0: 20, angle: 0, h0: 45 }), look: '45 m: 3 s; menzil 60 m.',
      ask: { q: 'Aynı yükseklikten daha hızlı yatay atılan cismin uçuş süresi nasıl değişir?', choices: ['Artar', 'Azalır', 'Değişmez'], answer: 2, why: 'Süreyi düşey hareket belirler.' },
      rule: 'Süre yükseklikten; menzil v₀·t.' },
    { id: 'egik', t: 3, title: 'Eğik atış', say: 'Hızı bileşenlerine ayır: vx = v₀cos θ sabit, vy = v₀sin θ − gt. Tepede vy = 0 ama hız vx\'tir. Yerden atışta 45° en uzağa gönderir; 37° ve 53° aynı menzili verir.',
      setup: atis({ mode: 'polar', v0: 50, angle: 53, h0: 0 }), look: 'vx = 30, vy₀ = 40: uçuş 8 s, menzil 240 m.',
      ask: { q: 'Eğik atışta tepe noktasında cismin hızı nedir?', choices: ['Sıfır', 'v₀cos θ', 'v₀sin θ'], answer: 1, why: 'Tepede yalnız yatay bileşen kalır.' },
      rule: 'Tepede v = vx.' },
  ],
  questions: [
    q({ id: 'limit', t: 0, exam: 'AYT', title: 'Limit hız', topic: 'Serbest Düşme ve Hava Direnç Kuvveti',
      stem: 'Hava direnci kuvveti F = k·v² bağıntısıyla verilen ortamda, kütlesi 2 kg olan cisim için k = 0,2 kg/m\'dir.\nCismin limit hızı kaç m/s\'dir? (g = 10 m/s²)',
      choices: { A: '5', B: '10', C: '15', D: '20', E: '100' }, answer: 'B',
      setup: { part: 'hava', b1: 'top', b2: 'kagit', vacuum: false }, build: 'Serbest düşme ve hava direnci: limit hız satırı.', look: 'mg = kv².',
      explanation: '20 = 0,2·v² → v² = 100 → v = 10 m/s.', rule: 'v = √(mg/k).' }),
    q({ id: 'hava-yargi', t: 0, exam: 'AYT', title: 'Hava direnci', topic: 'Serbest Düşme ve Hava Direnç Kuvveti',
      stem: 'Aynı büyüklük ve şekildeki K ve L kürelerinden K\'nin kütlesi L\'ninkinden büyüktür. Küreler havada aynı yükseklikten serbest bırakılıyor.\nBuna göre;\nI. K\'nin limit hızı L\'ninkinden büyüktür.\nII. Bırakıldıkları anda ivmeleri eşittir.\nIII. Limit hızdayken K\'ye etki eden hava direnci L\'ninkinden büyüktür.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'I ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { part: 'hava', b1: 'top', b2: 'kagit', vacuum: false }, build: 'Hava: iki cismi karşılaştır.', look: 'Başta ikisinin eğimi de g.',
      explanation: 'Aynı şekil → aynı k. v_l = √(mg/k): K büyük (I). Bırakıldığında v = 0, direnç yok, a = g (II). Limit hızda direnç = ağırlık: K\'ninki büyük (III).', rule: 'Limitte kv² = mg.' }),
    ...base.questions.map((x) => ({ ...x, t: { yatay: 2, egik: 3, karsilastir: 3, dusey: 1 }[x.id] ?? 3, setup: atis(x.setup) })),
  ],
  tips: [
    { title: 'Hava direnci', see: '"limit hız", "hava direnci ihmal edilmiyor"', look: 'Hava direnci bölümü.', rule: 'mg = kv² → sabit hız.', trap: 'Limit hızda ivmeyi g sanmak.' },
    ...base.tips,
  ],
};
