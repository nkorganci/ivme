import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { PlayBar, clamp, fmt, q, sample, useClock } from '../labkit.jsx';

const MODES = [{ value: 'yarilanma', label: 'Yarı ömür' }, { value: 'bozunma', label: 'Bozunma zinciri' }, { value: 'isinlar', label: 'α, β, γ ışınları' }, { value: 'cekirdek', label: 'Fisyon ve füzyon' }];
const PRESETS = { U238: ['Uranyum-238', 92, 238], Th232: ['Toryum-232', 90, 232], Ra226: ['Radyum-226', 88, 226], C14: ['Karbon-14', 6, 14], Co60: ['Kobalt-60', 27, 60] };
const SYMBOLS = { 6: 'C', 7: 'N', 26: 'Fe', 27: 'Co', 28: 'Ni', 80: 'Hg', 81: 'Tl', 82: 'Pb', 83: 'Bi', 84: 'Po', 85: 'At', 86: 'Rn', 87: 'Fr', 88: 'Ra', 89: 'Ac', 90: 'Th', 91: 'Pa', 92: 'U', 93: 'Np', 94: 'Pu', 5: 'B', 4: 'Be', 3: 'Li', 2: 'He', 1: 'H', 25: 'Mn', 29: 'Cu' };
const DECAY = { a: ['α', -2, -4], bm: ['β⁻', 1, 0], bp: ['β⁺', -1, 0], g: ['γ', 0, 0] };
const N0 = 400;

/** Tohumlu sözde rastgele sayı (aynı örneklem her açılışta aynı). */
function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
const lifetimes = (seed) => { const r = rng(seed * 7919 + 17); return Array.from({ length: N0 }, () => -Math.log(1 - r()) / Math.LN2); }; // yarı ömür biriminde
/** Nükleon başına bağlanma enerjisi (MeV), yarı deneysel kütle formülü; kararlı Z yaklaşık alınır. */
const bindingPerNucleon = (A) => {
  const Z = A / (2 + 0.0154 * A ** (2 / 3));
  const B = 15.8 * A - 18.3 * A ** (2 / 3) - (0.714 * Z * (Z - 1)) / A ** (1 / 3) - (23.2 * (A - 2 * Z) ** 2) / A;
  return B / A;
};

function HalfLife({ s, set, t }) {
  const life = lifetimes(s.seed);
  const tau = t / s.T; // yarı ömür sayısı
  const left = life.filter((l) => l > tau).length;
  const items = life.map((l, i) => ({ type: 'point', x: i % 20, y: Math.floor(i / 20), r: i === s.watch ? 6 : 3.6, color: l > tau ? (i === s.watch ? 'red' : 'blue') : 'line' }));
  const graph = [{ type: 'poly', points: sample((x) => N0 * 0.5 ** (x / s.T), 0, 5 * s.T, 200), color: 'warn', width: 2, dashed: true },
    { type: 'poly', points: sample((x) => life.filter((l) => l > x / s.T).length, 0, Math.max(0.01, t), 120), color: 'blue', width: 2.4 },
    ...[1, 2, 3, 4].map((n) => ({ type: 'vline', x: n * s.T, color: 'line' })), { type: 'point', x: t, y: left, color: 'blue', r: 5 }];
  return { items, graph, left, tau, life };
}

function Chain({ s }) {
  let Z = PRESETS[s.parent][1]; let A = PRESETS[s.parent][2];
  const path = [[A - Z, Z]];
  let na = 0; let nb = 0; let nbp = 0;
  s.chain.forEach((k) => { const [, dz, da] = DECAY[k]; Z += dz; A += da; path.push([A - Z, Z]); if (k === 'a') na += 1; if (k === 'bm') nb += 1; if (k === 'bp') nbp += 1; });
  return { Z, A, path, na, nb, nbp };
}

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const Tend = 5 * s.T;
  const clock = useClock(Tend, [s.mode, s.T, s.seed], Tend / 10, false);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'yarilanma') {
    const h = HalfLife({ s, set, t });
    top = <PlayBar clock={clock} T={Tend} unit="gün" label="▶ Zamanı akıt" />;
    const watched = h.life[s.watch] * s.T;
    visual = <div className="kit-stack">
      <Plot x={[-1, 20]} y={[-1, 20]} equal axes={false} grid={false} items={h.items} ariaLabel="400 çekirdekli örneklem" />
      <Plot x={[0, Tend]} y={[0, N0 * 1.05]} height={200} items={h.graph} xLabel="t (gün)" yLabel="N" ariaLabel="Bozunmamış çekirdek sayısı" />
    </div>;
    side = <>
      <Panel title="Örneklem">
        <Slider label="Yarı ömür T½" value={s.T} min={1} max={10} step={1} unit="gün" onChange={(T) => set({ T })} />
        <div className="kit-row"><button type="button" className="btn btn-sm" onClick={() => set({ seed: s.seed + 1 })}>🎲 Yeni örneklem</button></div>
      </Panel>
      <Readouts title="Sayım" items={[['Geçen yarı ömür', `t/T½ = ${fmt(h.tau, 2)}`], ['Kalan (sayılan)', `${h.left} / ${N0}`, 'ok'], ['Kalan (beklenen)', `N₀·(½)^(t/T½) = ${fmt(N0 * 0.5 ** h.tau, 0)}`], ['Kırmızı çekirdek', h.life[s.watch] > h.tau ? 'henüz bozunmadı' : `${fmt(watched, 1)}. günde bozundu`]]} />
      <Note>Her yeni örneklemde kırmızı çekirdek başka bir anda bozunur: tek çekirdeğin ne zaman bozunacağı bilinemez. Çok sayıda çekirdeğin yarısı ise her seferinde ≈ T½ sürede bozunur.</Note>
      <Steps title="Kural" lines={['Yarı ömür: çekirdeklerin yarısının bozunduğu süre; sıcaklık, basınç ve kimyasal bağa bağlı değildir.', 'N = N₀·(½)^(t/T½); kütle ve aktivite de aynı oranda azalır.', 'n yarı ömür sonra kalan 1/2ⁿ, bozunan 1 − 1/2ⁿ.', 'Bozunma istatistiksel bir olaydır: tek çekirdek için yalnız olasılık söylenebilir.']} />
    </>;
  } else if (s.mode === 'bozunma') {
    const c = Chain({ s });
    const items = [];
    for (let i = 1; i < c.path.length; i += 1) items.push({ type: 'arrow', from: c.path[i - 1], to: c.path[i], color: s.chain[i - 1] === 'a' ? 'red' : s.chain[i - 1] === 'g' ? 'green' : 'blue', width: 2.4, head: 8 });
    c.path.forEach(([n, z], i) => items.push({ type: 'point', x: n, y: z, color: i === c.path.length - 1 ? 'warn' : 'navy', r: i === c.path.length - 1 ? 7 : 4 }));
    const [n0, z0] = c.path[0];
    const span = Math.max(6, ...c.path.map(([n, z]) => Math.max(Math.abs(n - n0), Math.abs(z - z0)))) + 2;
    items.push({ type: 'poly', points: sample((z) => z + 0.006 * z * z, 1, 100, 200).map(([z, n]) => [n, z]), color: 'line', width: 6, dashed: false });
    const name = (Z, A) => `${SYMBOLS[Z] ?? `Z=${Z}`}-${A}`;
    visual = <Plot x={[n0 - span, n0 + span * 0.4]} y={[z0 - span, z0 + span * 0.4]} equal items={items} xLabel="nötron sayısı N" yLabel="Z" ariaLabel="N–Z düzleminde bozunma yolu" />;
    side = <>
      <Panel title="Ana çekirdek">
        <Choice options={Object.entries(PRESETS).map(([value, [label]]) => ({ value, label }))} value={s.parent} onChange={(parent) => set({ parent, chain: [] })} />
      </Panel>
      <Panel title="Bozunma ekle">
        <div className="kit-row">{Object.entries(DECAY).map(([k, [label]]) => <button key={k} type="button" className="btn btn-sm" disabled={s.chain.length >= 16} onClick={() => set({ chain: [...s.chain, k] })}>+ {label}</button>)}
          <button type="button" className="btn btn-sm" onClick={() => set({ chain: s.chain.slice(0, -1) })} disabled={!s.chain.length}>↶ Geri</button>
          <button type="button" className="btn btn-sm" onClick={() => set({ chain: [] })}>Temizle</button></div>
      </Panel>
      <Readouts title="Sonuç" items={[['Başlangıç', `${name(PRESETS[s.parent][1], PRESETS[s.parent][2])} (Z = ${PRESETS[s.parent][1]}, A = ${PRESETS[s.parent][2]})`], ['Şimdi', `${name(c.Z, c.A)} (Z = ${c.Z}, A = ${c.A})`, 'ok'], ['Sayılar', `${c.na} α, ${c.nb} β⁻, ${c.nbp} β⁺`], ['Hesap', `ΔA = −4·${c.na}; ΔZ = −2·${c.na} + ${c.nb} − ${c.nbp}`]]} />
      <Steps title="Kural" lines={['α bozunması: ⁴₂He çıkar → Z 2, A 4 azalır.', 'β⁻: nötron → proton + elektron (+ karşıt nötrino) → Z 1 artar, A değişmez.', 'β⁺: proton → nötron + pozitron (+ nötrino) → Z 1 azalır, A değişmez.', 'γ: uyarılmış çekirdek enerji yayar → Z ve A değişmez.', 'Zincir sorusu: önce α sayısını ΔA/4 ile bul, sonra Z\'yi β ile dengele.']} />
    </>;
  } else if (s.mode === 'isinlar') {
    const items = [{ type: 'rect', x: -9, y: -0.6, w: 1.2, h: 1.2, color: 'warn', opacity: 0.7 }, { type: 'text', x: -8.4, y: -1, text: 'kaynak', anchor: 'middle', dy: 10, color: 'ink' }];
    const field = s.field;
    if (field === 'E') items.push({ type: 'rect', x: -6, y: 3, w: 8, h: 0.3, color: 'red', opacity: 0.6 }, { type: 'rect', x: -6, y: -3.3, w: 8, h: 0.3, color: 'blue', opacity: 0.6 }, { type: 'text', x: -2, y: 3.3, text: '+ levha', anchor: 'middle', dy: -4, color: 'red' }, { type: 'text', x: -2, y: -3.3, text: '− levha', anchor: 'middle', dy: 14, color: 'blue' });
    if (field === 'B') for (let x = -5.5; x <= 1.6; x += 1.4) for (let y = -2.6; y <= 2.7; y += 1.3) items.push({ type: 'text', x, y, text: '×', anchor: 'middle', dy: 5, color: 'line' });
    // α (+2, ağır): az sapar; β⁻ (−1, hafif): çok sapar, ters yöne; γ: sapmaz.
    const beam = (bend, color, label, stopX) => {
      const pts = sample((x) => (field === 'yok' ? 0 : bend * Math.max(0, Math.min(x + 6, 8)) ** 2 / 16 + (x > 2 ? bend * (x - 2) : 0)), -7.8, stopX, 120).map(([x, y]) => [x, clamp(y, -3.6, 3.6)]);
      items.push({ type: 'poly', points: pts, color, width: 2.6 }, { type: 'text', x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], text: label, dx: 4, color });
    };
    const absorber = { yok: 9, kagit: 4.5, al: 6.5, kursun: 8.5 }[s.absorber];
    const stop = (kind) => (s.absorber === 'yok' ? 9 : kind === 'a' ? (s.absorber !== 'yok' ? absorber : 9) : kind === 'b' ? (s.absorber === 'al' || s.absorber === 'kursun' ? absorber : 9) : (s.absorber === 'kursun' ? absorber + 0.4 : 9));
    beam(field === 'B' ? 0.35 : -0.35, 'red', 'α', stop('a'));
    beam(field === 'B' ? -1.4 : 1.4, 'blue', 'β⁻', stop('b'));
    beam(0, 'green', s.absorber === 'kursun' ? 'γ (zayıflar)' : 'γ', stop('g'));
    if (s.absorber !== 'yok') items.push({ type: 'rect', x: absorber, y: -4, w: s.absorber === 'kagit' ? 0.12 : s.absorber === 'al' ? 0.3 : 0.6, h: 8, color: 'black', opacity: 0.6 }, { type: 'text', x: absorber, y: 4, text: { kagit: 'kâğıt', al: 'alüminyum', kursun: 'kurşun' }[s.absorber], anchor: 'middle', dy: -4, color: 'ink' });
    visual = <Plot x={[-9.5, 10.5]} y={[-4.5, 4.6]} equal axes={false} items={items} ariaLabel="α, β, γ ışınlarının alanda sapması ve soğurulması" />;
    side = <>
      <Panel title="Deney">
        <Choice options={[{ value: 'yok', label: 'Alan yok' }, { value: 'E', label: 'Elektrik alan' }, { value: 'B', label: 'Manyetik alan (sayfadan içe)' }]} value={s.field} onChange={(f) => set({ field: f })} />
        <Choice options={[{ value: 'yok', label: 'Engel yok' }, { value: 'kagit', label: 'Kâğıt' }, { value: 'al', label: 'Alüminyum' }, { value: 'kursun', label: 'Kurşun' }]} value={s.absorber} onChange={(absorber) => set({ absorber })} />
      </Panel>
      <Readouts title="Karşılaştırma" items={[['α', '⁴₂He çekirdeği, +2e; en az giricilik (kâğıt durdurur), en çok iyonlaştırıcı'], ['β⁻', 'elektron, −e; alüminyum levha durdurur, alanda çok sapar (hafif)'], ['γ', 'foton, yüksüz; alanda sapmaz, kalın kurşun/beton zayıflatır', 'ok']]} />
      <Steps title="Kural" lines={['Giricilik: γ > β > α. İyonlaştırma: α > β > γ.', 'Elektrik alanda α eksi levhaya, β⁻ artı levhaya sapar; γ sapmaz.', 'Manyetik alanda α ile β⁻ zıt yönlere sapar; β\'nın kütlesi küçük olduğundan sapması daha fazladır.']} />
    </>;
  } else {
    const B = (A) => clamp(bindingPerNucleon(A), 0, 9);
    const items = [{ type: 'poly', points: sample(B, 2, 240, 240), color: 'navy', width: 2.6 }, { type: 'point', x: 56, y: B(56), color: 'warn', r: 6, label: 'Fe-56 (en kararlı)' },
      { type: 'point', x: s.A, y: B(s.A), color: 'red', r: 8, onDrag: (x) => set({ A: clamp(Math.round(x), 2, 240) }), aria: 'Kütle numarası' }];
    if (s.A > 100) items.push({ type: 'arrow', from: [s.A, B(s.A)], to: [s.A / 2, B(s.A / 2)], color: 'ok', width: 2.4 }, { type: 'text', x: s.A * 0.75, y: (B(s.A) + B(s.A / 2)) / 2 + 0.4, text: 'fisyon', anchor: 'middle', color: 'ok' });
    if (s.A < 40) items.push({ type: 'arrow', from: [s.A, B(s.A)], to: [2 * s.A, B(2 * s.A)], color: 'ok', width: 2.4 }, { type: 'text', x: s.A * 1.5, y: B(2 * s.A) + 0.4, text: 'füzyon', anchor: 'middle', color: 'ok' });
    visual = <Plot x={[0, 245]} y={[0, 9.5]} height={340} items={items} xLabel="kütle numarası A" yLabel="bağlanma enerjisi / nükleon (MeV)" ariaLabel="Nükleon başına bağlanma enerjisi" />;
    side = <>
      <Panel title="Çekirdek"><Slider label="Kütle numarası A" value={s.A} min={2} max={240} step={1} onChange={(A) => set({ A })} /></Panel>
      <Readouts title="Okuma" items={[['B/A', `≈ ${fmt(B(s.A), 2)} MeV`], ['Enerji kazancı', s.A > 100 ? 'Ağır çekirdek bölünürse (fisyon) ürünler daha sıkı bağlı: enerji açığa çıkar.' : s.A < 40 ? 'Hafif çekirdekler birleşirse (füzyon) ürün daha sıkı bağlı: enerji açığa çıkar.' : 'Fe–Ni çevresi: en kararlı bölge, ne bölünme ne birleşme enerji vermez.', 'ok']]} />
      <Steps title="Kural" lines={['Nükleon başına bağlanma enerjisi büyük olan çekirdek daha kararlıdır; en büyüğü Fe-56 çevresindedir.', 'Fisyon: U-235 gibi ağır çekirdek nötron soğurup iki orta çekirdeğe bölünür, nötron ve enerji salar → zincirleme tepkime (nükleer santral).', 'Füzyon: hafif çekirdekler (H izotopları) birleşip He oluşturur → Güneş\'in enerjisi. Çok yüksek sıcaklık ister.', 'Açığa çıkan enerji kütle farkından gelir: E = Δm·c².']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'yarilanma', T: 5, seed: 1, watch: 210, parent: 'U238', chain: ['a', 'bm', 'bm'], field: 'E', absorber: 'yok', A: 235 };

export default {
  Lab,
  initial,
  focus: [{}],
  intro: '400 çekirdekli bir örneklemi zamanda ilerlet; tek çekirdeğin rastgeleliğini ve örneklemin düzenli yarılanmasını karşılaştır. Bir çekirdeğe α ve β bozunmaları ekleyerek zinciri izle; ışınları alanda saptır ve engellerle durdur; bağlanma enerjisi eğrisinde fisyon ile füzyonu bul.',
  lesson: [
    { id: 'tek-coklu', t: 0, title: 'Tek çekirdek ve örneklem', context: 'Radyoaktif karbonla yaş tayini binlerce yıllık örneklerde güvenilir sonuç verir.',
      say: 'Bir çekirdeğin ne zaman bozunacağını kimse söyleyemez; yalnızca bir yarı ömür içinde bozunma olasılığı ½\'dir. Çok sayıda çekirdek olunca bu olasılık düzenli bir yasaya dönüşür: her yarı ömürde kalanların yarısı bozunur.',
      setup: { mode: 'yarilanma', T: 5, seed: 1 }, look: '▶ ile akıt: mavi eğri turuncu kesikli eğriyi izliyor. Yeni örneklemde kırmızı çekirdek başka anda bozunur.',
      ask: { q: 'Tek bir radyoaktif çekirdek bir yarı ömür sonra kesin olarak ne yapar?', choices: ['Bozunur', 'Yarısı bozunur', 'Bozunup bozunmayacağı kesin değildir'], answer: 2, why: 'Tek çekirdek için yalnız olasılık (½) söylenebilir.' },
      rule: 'Yarı ömür istatistiksel bir niceliktir.' },
    { id: 'yarilanma', t: 0, title: 'Yarılanma hesabı', say: 'N = N₀·(½)^(t/T½). Kütle ve aktivite de aynı oranda azalır. 3 yarı ömür sonra 1/8 kalır, 7/8 bozunmuştur.',
      setup: { mode: 'yarilanma', T: 5, seed: 1 }, look: '15. günde (3 yarı ömür) kalan ≈ 50.',
      ask: { q: 'Yarı ömrü 5 gün olan 80 g\'lık örneğin 15 gün sonra kaç gramı bozunmamış kalır?', choices: ['10', '20', '70'], answer: 0, why: '15/5 = 3 yarı ömür: 80/8 = 10 g.' },
      rule: 'n yarı ömür → kalan N₀/2ⁿ.' },
    { id: 'zincir', t: 0, title: 'α ve β bozunması', say: 'α bozunmasında çekirdek bir helyum çekirdeği atar: Z − 2, A − 4. β⁻ bozunmasında bir nötron protona dönüşür: Z + 1, A sabit. γ ışıması çekirdeğin cinsini değiştirmez.',
      setup: { mode: 'bozunma', parent: 'U238', chain: ['a', 'bm', 'bm'] }, look: 'U-238 → α → Th-234 → β⁻ → Pa-234 → β⁻ → U-234.',
      ask: { q: 'U-238 Pb-206\'ya dönüşürken kaç α bozunması yapar? (Z: 92 → 82)', choices: ['6', '8', '10'], answer: 1, why: 'ΔA = 32 = 4·8 → 8 α. (Z: 92 − 16 = 76; 82\'ye çıkmak için 6 β⁻.)' },
      rule: 'α sayısı = ΔA/4; β⁻ sayısı = 2·(α sayısı) − (Z₀ − Z).' },
    { id: 'isinlar', t: 0, title: 'Işınların davranışı', say: 'α ağır ve +2 yüklü, β⁻ hafif ve −1 yüklü, γ yüksüz fotondur. Alanda α ile β zıt yönlere sapar, γ sapmaz. Giricilik γ > β > α; iyonlaştırma tersine.',
      setup: { mode: 'isinlar', field: 'E', absorber: 'kagit' }, look: 'Kâğıt α\'yı durdurdu; β ve γ geçti.',
      ask: { q: 'Manyetik alanda sapmayan ışın hangisidir?', choices: ['α', 'β⁻', 'γ'], answer: 2, why: 'Yüksüz parçacığa manyetik kuvvet etki etmez.' },
      rule: 'γ yüksüz → sapmaz, en girici.' },
    { id: 'fisyon', t: 0, title: 'Fisyon ve füzyon', say: 'Çekirdekler, nükleon başına bağlanma enerjisi arttığında enerji verir. Bu eğrinin tepesi demir çevresindedir: ağır çekirdekler bölünerek (fisyon), hafifler birleşerek (füzyon) tepeye yaklaşır ve enerji açığa çıkar.',
      setup: { mode: 'cekirdek', A: 235 }, look: 'A = 235\'ten yarıya bölününce B/A artıyor.',
      ask: { q: 'Güneş\'in enerji kaynağı hangisidir?', choices: ['Fisyon', 'Füzyon', 'α bozunması'], answer: 1, why: 'Güneş\'te hidrojen çekirdekleri birleşerek helyum oluşturur.' },
      rule: 'Ağır → fisyon, hafif → füzyon; ikisinde de E = Δm·c².' },
  ],
  questions: [
    q({ id: 'yari-omur', t: 0, exam: 'AYT', title: 'Kalan kütle', topic: 'Radyoaktivite',
      stem: 'Yarı ömrü 6 gün olan radyoaktif bir maddenin 18 gün sonunda 15 g\'ı bozunmadan kalıyor.\nMaddenin başlangıçtaki kütlesi kaç g\'dır?',
      choices: { A: '45', B: '60', C: '90', D: '120', E: '240' }, answer: 'D',
      setup: { mode: 'yarilanma', T: 6, seed: 1 }, build: 'Yarı ömür: T½ = 6 gün.', look: '18. günde kalan ≈ N₀/8.',
      explanation: '18/6 = 3 yarı ömür → kalan N₀/8 = 15 → N₀ = 120 g.', rule: 'm = m₀/2ⁿ.' }),
    q({ id: 'zincir', t: 0, exam: 'AYT', title: 'Bozunma zinciri', topic: 'Radyoaktivite',
      stem: '²³²₉₀Th çekirdeği bir dizi α ve β⁻ bozunmasıyla ²⁰⁸₈₂Pb çekirdeğine dönüşüyor.\nBu süreçte kaç α ve kaç β⁻ bozunması olur?',
      choices: { A: '6 α, 4 β⁻', B: '4 α, 6 β⁻', C: '6 α, 2 β⁻', D: '8 α, 4 β⁻', E: '6 α, 6 β⁻' }, answer: 'A',
      setup: { mode: 'bozunma', parent: 'Th232', chain: ['a', 'a', 'a', 'a', 'a', 'a', 'bm', 'bm', 'bm', 'bm'] }, build: 'Bozunma zinciri: Th-232, 6 α ve 4 β⁻.', look: 'Sonuç Pb-208.',
      explanation: 'ΔA = 24 → 6 α (Z: 90 − 12 = 78). 82\'ye ulaşmak için 4 β⁻.', rule: 'Önce A, sonra Z.' }),
    q({ id: 'alan', t: 0, exam: 'AYT', title: 'Alanda sapma', topic: 'Radyoaktivite',
      stem: 'Radyoaktif bir kaynaktan çıkan α, β⁻ ve γ ışınları düzgün elektrik alana dik giriyor.\nBuna göre;\nI. γ ışınları sapmaz.\nII. α ve β⁻ ışınları zıt yönlere sapar.\nIII. α ışınları artı yüklü levhaya doğru sapar.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız III', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'isinlar', field: 'E', absorber: 'yok' }, build: 'Işınlar: elektrik alan.', look: 'α eksi levhaya, β artıya.',
      explanation: 'γ yüksüz (I). Zıt yüklü oldukları için zıt yönlere saparlar (II). α artı yüklüdür, eksi levhaya sapar (III yanlış).', rule: 'Zıt yükler çeker.' }),
    q({ id: 'giricilik', t: 0, exam: 'AYT', title: 'Giricilik', topic: 'Radyoaktivite',
      stem: 'α, β ve γ ışınlarının madde içine giricilikleri büyükten küçüğe nasıl sıralanır?',
      choices: { A: 'α > β > γ', B: 'γ > β > α', C: 'β > γ > α', D: 'γ > α > β', E: 'Hepsi eşit' }, answer: 'B',
      setup: { mode: 'isinlar', field: 'yok', absorber: 'al' }, build: 'Işınlar: engel alüminyum.', look: 'Yalnız γ geçiyor.',
      explanation: 'α kâğıtta, β alüminyumda durur; γ kurşunda bile ancak zayıflar.', rule: 'Giricilik γ > β > α.' }),
    q({ id: 'fisyon', t: 0, exam: 'AYT', title: 'Fisyon ve füzyon', topic: 'Radyoaktivite',
      stem: 'Çekirdek tepkimeleriyle ilgili;\nI. Fisyonda ağır bir çekirdek daha hafif çekirdeklere bölünür.\nII. Füzyonda hafif çekirdekler birleşir.\nIII. Her iki tepkimede de ürünlerin toplam kütlesi tepkimeye girenlerinkinden küçüktür.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'cekirdek', A: 235 }, build: 'Fisyon ve füzyon: A = 235 ve A = 4.', look: 'İki yön de eğrinin tepesine gidiyor.',
      explanation: 'I ve II tanımdır. Açığa çıkan enerji kütle eksikliğinden gelir (III).', rule: 'E = Δm·c².' }),
  ],
  tips: [
    { title: 'Yarı ömür', see: '"yarı ömrü … gün", "kaç g kalır"', look: 'Yarı ömür modu.', rule: 'N = N₀/2ⁿ.', trap: '"Bozunan" ile "kalan"ı karıştırmak.' },
    { title: 'Zincir', see: '"α ve β bozunmasıyla dönüşüyor"', look: 'Bozunma zinciri.', rule: 'α = ΔA/4; sonra Z ile β.' },
    { title: 'Işınlar', see: '"alanda sapma", "giricilik"', look: 'α, β, γ ışınları.', rule: 'γ sapmaz; giricilik γ > β > α.' },
  ],
};
