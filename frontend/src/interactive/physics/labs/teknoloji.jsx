import Plot from '../../kit/Plot.jsx';
import { Choice, LabGrid, Note, Panel, Readouts, Slider, Steps } from '../../kit/controls.jsx';
import { Bars, PlayBar, clamp, fmt, q, rad, rgbCss, sample, sci, useClock, waveColor } from '../labkit.jsx';

const MODES = [{ value: 'cihaz', label: 'Görüntüleme' }, { value: 'lcd', label: 'LCD piksel' }, { value: 'diyot', label: 'Diyot ve LED' }, { value: 'super', label: 'Süper iletken' }, { value: 'nano', label: 'Nano ölçek' }, { value: 'laser', label: 'LASER' }];
const DEVICES = {
  rontgen: ['Röntgen', 'gecis', 'X ışını', 'Evet', 'X ışınları vücudu geçer; kemik daha çok soğurur, filmde gölge bırakır.'],
  bt: ['Bilgisayarlı tomografi', 'gecis', 'X ışını (dönen kaynak)', 'Evet', 'Pek çok açıdan çekilen X ışını görüntüleri bilgisayarla birleştirilip kesit elde edilir.'],
  ultrason: ['Ultrason', 'yansima', 'Yüksek frekanslı ses (> 20 kHz)', 'Hayır', 'Ses dokular arası sınırlardan yansır; yankı süresinden derinlik hesaplanır. Gebelikte güvenli.'],
  mr: ['Manyetik rezonans (MR)', 'rezonans', 'Güçlü manyetik alan + radyo dalgası', 'Hayır', 'Hidrojen çekirdekleri manyetik alanda radyo dalgasıyla rezonansa girer; geri verdikleri sinyal görüntülenir. Süper iletken mıknatıs kullanır.'],
  pet: ['PET / sintigrafi', 'salma', 'Gama ışını (vücuttaki izleyiciden)', 'Evet', 'Vücuda verilen radyoaktif izleyici gama yayar; dışarıdaki dedektörler kaynağın yerini bulur. Organın çalışmasını gösterir.'],
  termal: ['Termal kamera', 'salma', 'Kızılötesi', 'Hayır', 'Her cisim sıcaklığına göre kızılötesi ışır; kamera bu ışımayı renklere çevirir.'],
};
const MATERIALS = { Hg: ['Cıva', 4.2], Nb: ['Niyobyum', 9.2], YBCO: ['YBCO seramiği', 92] };

function Device({ s, t }) {
  const [, kind] = DEVICES[s.device];
  const items = [{ type: 'circle', cx: 0, cy: 0, r: 2.6, color: 'warn', fill: 'warn', fillOpacity: 0.12 }, { type: 'circle', cx: 0.6, cy: 0.4, r: 0.8, color: 'navy', fill: 'navy', fillOpacity: 0.3 }, { type: 'text', x: 0, y: -2.6, text: 'vücut', anchor: 'middle', dy: 16, color: 'ink' }];
  const ph = t % 1;
  if (kind === 'gecis') {
    items.push({ type: 'rect', x: -6.5, y: -0.6, w: 0.8, h: 1.2, color: 'navy', opacity: 0.7 }, { type: 'rect', x: 5.5, y: -3, w: 0.4, h: 6, color: 'black', opacity: 0.5 }, { type: 'text', x: 5.7, y: 3, text: 'dedektör', anchor: 'middle', dy: -4, color: 'ink' });
    for (let k = -2; k <= 2; k += 1) { const y = k * 0.8; const blocked = Math.abs(y - 0.4) < 0.8; const xEnd = blocked ? 0.6 : 5.5; items.push({ type: 'segment', from: [-5.7, 0], to: [xEnd, y * (xEnd + 5.7) / 11.2], color: 'chart', width: 1.4 }); }
    items.push({ type: 'rect', x: 5.5, y: 0.1, w: 0.4, h: 0.6, color: 'ink', opacity: 0.9 }, { type: 'text', x: 6.1, y: 0.4, text: 'gölge', color: 'ink' });
  } else if (kind === 'yansima') {
    items.push({ type: 'rect', x: -0.4, y: 2.7, w: 0.8, h: 0.5, color: 'navy', opacity: 0.8 }, { type: 'text', x: 0.6, y: 3, text: 'prob', color: 'ink' });
    const r = 3 * tri(ph);
    items.push({ type: 'arrow', from: [0, 2.7], to: [0.2, 2.7 - Math.min(r, 2.3)], color: ph < 0.5 ? 'blue' : 'red', width: 2.6 }, { type: 'text', x: 1.5, y: 1.5, text: ph < 0.5 ? 'ses gidiyor' : 'yankı dönüyor', color: ph < 0.5 ? 'blue' : 'red' });
  } else if (kind === 'rezonans') {
    items.push({ type: 'rect', x: -4, y: 3, w: 8, h: 0.6, color: 'navy', opacity: 0.5 }, { type: 'rect', x: -4, y: -3.6, w: 8, h: 0.6, color: 'navy', opacity: 0.5 }, { type: 'text', x: 0, y: 3.6, text: 'süper iletken mıknatıs (B)', anchor: 'middle', dy: -4, color: 'ink' });
    for (let k = -2; k <= 2; k += 1) items.push({ type: 'arrow', from: [k * 0.9, -1.2], to: [k * 0.9, -1.2 + 2.4 * (0.6 + 0.4 * Math.cos(2 * Math.PI * (ph + k * 0.1)))], color: 'red', width: 1.8, head: 6 });
    items.push({ type: 'poly', points: sample((x) => 0.4 * Math.sin(2 * Math.PI * (x - 3 * ph)), 3, 6.5, 80).map(([x, y]) => [x, y]), color: 'green', width: 2 }, { type: 'text', x: 4.5, y: 0.8, text: 'radyo dalgası', anchor: 'middle', color: 'green' });
  } else {
    for (let k = 0; k < 8; k += 1) { const a = (2 * Math.PI * k) / 8 + ph; items.push({ type: 'arrow', from: [0.6 + 0.9 * Math.cos(a), 0.4 + 0.9 * Math.sin(a)], to: [0.6 + (1.3 + 2.2 * ph) * Math.cos(a), 0.4 + (1.3 + 2.2 * ph) * Math.sin(a)], color: 'warn', width: 1.8, head: 6 }); }
    items.push({ type: 'circle', cx: 0, cy: 0, r: 4.6, color: 'black', width: 3, dashed: true }, { type: 'text', x: 0, y: 4.6, text: 'dedektör halkası', anchor: 'middle', dy: -6, color: 'ink' });
  }
  return items.map((it) => (it.color === 'chart' ? { ...it, color: 'var(--chart-purple)' } : it));
}
const tri = (u) => (u < 0.5 ? 2 * u : 2 - 2 * u);

function Lab({ value: s, onChange }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const clock = useClock(4, [s.mode], 1, true);
  const [t] = clock;
  let visual; let side; let top = null;
  if (s.mode === 'cihaz') {
    const [name, kind, wave, ion, how] = DEVICES[s.device];
    top = <PlayBar clock={clock} T={4} label="▶ Çalıştır" />;
    visual = <Plot x={[-7, 7.5]} y={[-4.5, 4.5]} equal axes={false} items={Device({ s, t })} ariaLabel={`${name} çalışma ilkesi`} />;
    side = <>
      <Panel title="Cihaz"><Choice options={Object.entries(DEVICES).map(([value, [label]]) => ({ value, label }))} value={s.device} onChange={(device) => set({ device })} /></Panel>
      <Readouts title={name} items={[['Kullandığı', wave], ['İlke', { gecis: 'geçen ışını ölçme', yansima: 'yansıyan dalgayı (yankı) ölçme', rezonans: 'rezonans sinyalini ölçme', salma: 'vücudun yaydığı ışımayı ölçme' }[kind], 'ok'], ['İyonlaştırıcı mı?', ion], ['Nasıl?', how]]} />
      <Steps title="Seçim mantığı" lines={['Kemik ve kırık: X ışını (röntgen); kesit gerekiyorsa BT.', 'Yumuşak doku, beyin, eklem: MR (iyonlaştırıcı değil).', 'Gebelik, kalp, karın: ultrason (ses dalgası, güvenli).', 'Organın çalışması (metabolizma): PET / sintigrafi.', 'Isı farkı: termal kamera (kızılötesi).']} />
    </>;
  } else if (s.mode === 'lcd') {
    const sub = [['R', s.vr, 650], ['G', s.vg, 540], ['B', s.vb, 460]];
    const I = sub.map(([, v]) => Math.sin(rad(90 * (1 - v))) ** 2);
    const items = [];
    const layers = [[-6, 'arka ışık'], [-4, 'polarizör ↕'], [-1, 'sıvı kristal'], [2, 'polarizör ↔'], [4, 'renk filtresi']];
    layers.forEach(([x, label]) => items.push({ type: 'rect', x, y: -3, w: 0.6, h: 6, color: x === -6 ? 'warn' : 'line', opacity: x === -6 ? 0.5 : 0.6 }, { type: 'text', x: x + 0.3, y: 3, text: label, anchor: 'middle', dy: -6, color: 'ink' }));
    sub.forEach(([name, v, nm], i) => {
      const y = 1.8 - i * 1.8;
      const twist = 90 * (1 - v);
      for (let k = 0; k <= 4; k += 1) { const a = rad((twist * k) / 4); const x = -1 + 0.15 + k * 0.6; items.push({ type: 'segment', from: [x - 0.25 * Math.sin(a), y - 0.6 * Math.cos(a)], to: [x + 0.25 * Math.sin(a), y + 0.6 * Math.cos(a)], color: 'navy', width: 3 }); }
      items.push({ type: 'rect', x: 4, y: y - 0.7, w: 0.6, h: 1.4, color: waveColor(nm), opacity: 0.9 }, { type: 'arrow', from: [4.8, y], to: [6.6, y], color: waveColor(nm), width: 1 + 5 * I[i] }, { type: 'text', x: 6.7, y, text: `${name}: %${fmt(I[i] * 100, 0)}`, color: 'ink' });
    });
    const mix = rgbCss([I[0], I[1], I[2]]);
    visual = <div className="kit-stack"><Plot x={[-6.5, 8.5]} y={[-3.5, 3.6]} equal axes={false} items={items} ariaLabel="LCD pikselinin katmanları" />
      <div className="kit-row"><span className="ph-swatch" style={{ background: mix }}>Pikselin rengi</span></div></div>;
    side = <>
      <Panel title="Alt piksel gerilimleri">
        <Slider label="Kırmızı" value={s.vr} min={0} max={1} step={0.05} onChange={(vr) => set({ vr })} />
        <Slider label="Yeşil" value={s.vg} min={0} max={1} step={0.05} onChange={(vg) => set({ vg })} />
        <Slider label="Mavi" value={s.vb} min={0} max={1} step={0.05} onChange={(vb) => set({ vb })} />
      </Panel>
      <Steps title="Nasıl çalışır?" lines={['Arka ışık birinci polarizörde kutuplanır. Gerilim yokken sıvı kristal molekülleri sarmal dizilip ışığı 90° döndürür → ışık dik ikinci polarizörden geçer (parlak).', 'Gerilim uygulanınca moleküller alana göre dizilir, döndürme azalır → ışık ikinci polarizörde tutulur (karanlık).', 'Her piksel kırmızı, yeşil, mavi alt piksellerden oluşur; renkler toplanarak karışır.', 'Plazma ekranda her hücredeki gaz elektrikle iyonlaşıp morötesi yayar; bu ışık fosforu uyararak renk verir (kendi ışığını üretir).']} />
    </>;
  } else if (s.mode === 'diyot') {
    const V = s.Vd; const vOn = s.Eg * 0.85;
    const Iled = (v) => clamp(0.02 * (Math.exp((v - vOn) / 0.12) - Math.exp(-vOn / 0.12)), -0.02, 5);
    const width = clamp(1.2 - V * 0.6, 0.2, 3);
    const items = [{ type: 'rect', x: -6, y: -2, w: 6 - width / 2, h: 4, color: 'red', opacity: 0.12 }, { type: 'rect', x: width / 2, y: -2, w: 6 - width / 2, h: 4, color: 'blue', opacity: 0.12 }, { type: 'rect', x: -width / 2, y: -2, w: width, h: 4, color: 'line', opacity: 0.25 },
      { type: 'text', x: -3, y: 2, text: 'p tipi (boşluklar +)', anchor: 'middle', dy: -6, color: 'red' }, { type: 'text', x: 3, y: 2, text: 'n tipi (elektronlar −)', anchor: 'middle', dy: -6, color: 'blue' }, { type: 'text', x: 0, y: -2, text: 'tükenim bölgesi', anchor: 'middle', dy: 16, color: 'ink' }];
    const flow = V > vOn * 0.8 ? (t % 1) : 0;
    for (let k = 0; k < 12; k += 1) { const y = -1.6 + (k % 4) * 1.05; const base = 1 + Math.floor(k / 4) * 1.6; items.push({ type: 'point', x: -(width / 2 + base) + flow * 2.5, y, color: 'red', r: 4, hollow: true }, { type: 'point', x: width / 2 + base - flow * 2.5, y: y + 0.4, color: 'blue', r: 3.5 }); }
    const nm = 1240 / s.Eg;
    if (V > vOn * 0.8) items.push({ type: 'arrow', from: [0, 0], to: [0.8, 3.2], color: nm >= 380 && nm <= 750 ? waveColor(nm) : 'bad', width: 3 }, { type: 'text', x: 0.9, y: 3.2, text: `ışık ${fmt(nm, 0)} nm`, color: 'ink' });
    top = <PlayBar clock={clock} T={4} label="▶ Akımı izle" />;
    visual = <div className="kit-stack">
      <Plot x={[-6.5, 6.5]} y={[-2.6, 3.8]} equal axes={false} items={items} ariaLabel="p-n eklemi" />
      <Plot x={[-3, 3.5]} y={[-0.5, 3]} height={220} items={[{ type: 'poly', points: sample(Iled, -3, 3.5, 300), color: 'red', width: 2.4 }, { type: 'point', x: V, y: Iled(V), color: 'navy', r: 6 }, { type: 'text', x: -2.8, y: 0.3, text: 'ters yön: akım ≈ 0', color: 'ink' }]} xLabel="V (V)" yLabel="I (bağıl)" ariaLabel="LED akım–gerilim grafiği" />
    </div>;
    side = <>
      <Panel title="Eklem">
        <Slider label="Uygulanan gerilim (p artı ise +)" value={V} min={-3} max={3.5} step={0.1} unit="V" onChange={(Vd) => set({ Vd })} />
        <Slider label="Yasak enerji aralığı E_g" value={s.Eg} min={1.4} max={3.2} step={0.05} unit="eV" onChange={(Eg) => set({ Eg })} />
      </Panel>
      <Readouts title="Durum" items={[['Bağlantı', V > 0 ? 'İleri yön: tükenim bölgesi daralır' : 'Ters yön: tükenim bölgesi genişler, akım geçmez'], ['LED rengi', `λ = 1240/E_g = ${fmt(nm, 0)} nm`, 'ok'], ['Işık', V > vOn * 0.8 ? 'Elektron–boşluk birleşmesiyle foton salınıyor' : 'Işık yok']]} />
      <Steps title="Kural" lines={['Saf silikon zayıf iletir; katkılama ile n tipi (fazla elektron) ve p tipi (fazla boşluk) yarı iletken elde edilir.', 'Diyot akımı tek yönde geçirir: p ucu artıya bağlıyken (ileri yön) iletir; ters yönde iletmez → doğrultmaç.', 'LED\'de birleşen elektron ve boşluk E_g kadar enerjili foton salar: büyük E_g → mavi, küçük E_g → kırmızı/kızılötesi.', 'Transistör yükseltme ve anahtarlama yapar; güneş pili ışıkla akım üretir (fotovoltaik).']} />
    </>;
  } else if (s.mode === 'super') {
    const Tc = MATERIALS[s.mat][1]; const sup = s.T < Tc;
    const R = (T) => (T < Tc ? 0 : 0.3 + 0.007 * T);
    const lev = sup ? 1.2 : 0;
    const items = [{ type: 'rect', x: -3, y: -0.5, w: 6, h: 0.8, color: sup ? 'blue' : 'line', opacity: 0.6 }, { type: 'text', x: 0, y: -0.5, text: `${MATERIALS[s.mat][0]} (${fmt(s.T)} K)`, anchor: 'middle', dy: 16, color: 'ink' },
      { type: 'rect', x: -0.8, y: 0.3 + lev, w: 1.6, h: 0.9, color: 'red', opacity: 0.7 }, { type: 'text', x: 0, y: 1.2 + lev, text: 'mıknatıs', anchor: 'middle', dy: -4, color: 'red' }];
    for (let k = -3; k <= 3; k += 1) {
      if (k === 0) continue;
      const pts = sup ? sample((u) => u, 0, 1, 30).map(([u]) => [k * 0.25 + k * 0.6 * Math.sin(Math.PI * u * 0.5), 0.75 + lev - u * (0.4 + 0.5 * Math.abs(k) / 3)]) : [[k * 0.25, 0.3 + lev], [k * 0.35, -1.8]];
      items.push({ type: 'poly', points: pts, color: 'line', width: 1.2, dashed: true });
    }
    visual = <div className="kit-stack">
      <Plot x={[-4, 4]} y={[-2, 3.2]} equal axes={false} items={items} ariaLabel="Meissner etkisi" />
      <Plot x={[0, 120]} y={[0, 1.3]} height={200} items={[{ type: 'poly', points: [...sample((T) => R(T), 0, Tc - 0.01, 20), [Tc, 0], ...sample((T) => R(T), Tc + 0.01, 120, 80)], color: 'navy', width: 2.4 }, { type: 'vline', x: Tc, color: 'red' }, { type: 'point', x: s.T, y: R(s.T), color: 'red', r: 6 }, { type: 'text', x: Tc, y: 1.2, text: `T_c = ${Tc} K`, dx: 4, color: 'red' }]} xLabel="T (K)" yLabel="R (bağıl)" ariaLabel="Direnç–sıcaklık grafiği" />
    </div>;
    side = <>
      <Panel title="Malzeme">
        <Choice options={Object.entries(MATERIALS).map(([value, [label, tc]]) => ({ value, label: `${label} (${tc} K)` }))} value={s.mat} onChange={(mat) => set({ mat })} />
        <Slider label="Sıcaklık" value={s.T} min={1} max={120} step={1} unit="K" onChange={(T) => set({ T })} />
      </Panel>
      <Readouts title="Durum" items={[['Direnç', sup ? 'sıfır — akım kayıpsız dolaşır' : 'normal (sıfırdan büyük)', sup ? 'ok' : undefined], ['Manyetik alan', sup ? 'içeri giremez (Meissner): mıknatıs havada durur' : 'malzemenin içinden geçer']]} />
      <Steps title="Kural" lines={['Kritik sıcaklığın (T_c) altında bazı malzemelerin direnci tam sıfır olur: ısı kaybı olmadan akım taşınır.', 'Süper iletken manyetik alanı dışarı iter (Meissner etkisi); mıknatıs üstünde asılı kalır.', 'Kullanım: MR mıknatısları, maglev trenleri, parçacık hızlandırıcılar, kayıpsız enerji iletimi. Zorluk: çok düşük sıcaklık (sıvı helyum/azot).']} />
    </>;
  } else if (s.mode === 'nano') {
    const a = 10 ** s.lga; // m
    const n = Math.round(0.01 / a); const ratio = 6 / a;
    const div = clamp(Math.round(2 ** clamp((-2 - s.lga) / 1.2, 0, 4)), 1, 16);
    const items = [];
    for (let i = 0; i <= div; i += 1) { const x = (i / div) * 4; items.push({ type: 'segment', from: [x, 0], to: [x, 4], color: 'navy', width: 1 }, { type: 'segment', from: [0, x], to: [4, x], color: 'navy', width: 1 }); }
    items.push({ type: 'rect', x: 0, y: 0, w: 4, h: 4, color: 'warn', opacity: 0.15 }, { type: 'text', x: 2, y: 4, text: '1 cm küp, kenarı a olan küplere bölündü', anchor: 'middle', dy: -6, color: 'ink' });
    visual = <div className="kit-stack">
      <Plot x={[-0.5, 4.5]} y={[-0.5, 4.8]} equal axes={false} items={items} ariaLabel="Bölünen küp" />
      <Plot x={[-9, -2]} y={[2, 10]} height={200} items={[{ type: 'poly', points: [[-9, Math.log10(6e9)], [-2, Math.log10(600)]], color: 'navy', width: 2.4 }, { type: 'point', x: s.lga, y: Math.log10(ratio), color: 'red', r: 6 }, { type: 'rect', x: -9, y: 2, w: 2, h: 8, color: 'ok', opacity: 0.08 }, { type: 'text', x: -8, y: 9.5, text: 'nano (1–100 nm)', anchor: 'middle', color: 'ok' }]} xLabel="log₁₀ a (m)" yLabel="log₁₀ (A/V)" ariaLabel="Yüzey/hacim oranı" />
    </div>;
    side = <>
      <Panel title="Parçacık boyutu"><Slider label="log₁₀ a (m)" value={s.lga} min={-9} max={-2} step={0.5} onChange={(lga) => set({ lga })} /></Panel>
      <Readouts title="Ölçek" items={[['Kenar', `a = ${sci(a)} m`], ['Parça sayısı', `(1 cm / a)³ = ${sci(n ** 3)}`], ['Toplam yüzey', `${sci(6e-4 * n)} m² (1 cm küpün ${sci(n)} katı)`], ['Yüzey/hacim', `6/a = ${sci(ratio)} m⁻¹`, 'ok']]} />
      <Steps title="Kural" lines={['Nanoteknoloji 1–100 nm ölçeğinde (1 nm = 10⁻⁹ m) madde tasarlar.', 'Boyut küçüldükçe yüzey/hacim oranı büyür: tepkime hızı, katalizör etkinliği, emicilik artar.', 'Bu ölçekte renk, erime noktası, iletkenlik gibi özellikler değişebilir (nano altın kırmızımsı görünür).', 'Örnekler: lotus etkili kir tutmayan yüzeyler, karbon nanotüp, güneş kremi (TiO₂, ZnO), ilaç taşıyıcılar.']} />
      {s.lga <= -7 && <Note>Nano ölçek: parçacık birkaç yüz atom genişliğinde.</Note>}
    </>;
  } else {
    const pump = s.pump; const N1 = 1 - pump * 0.75; const N2 = pump * 0.72; const N3 = pump * 0.03;
    const inv = N2 > N1;
    const gain = inv ? 1 + 2 * (N2 - N1) : 0.6;
    const passes = Math.floor(t * 2);
    const photons = inv ? Math.min(40, Math.round(gain ** passes * 2)) : Math.max(0, 3 - passes);
    const items = [{ type: 'rect', x: -5, y: -1.5, w: 0.3, h: 3, color: 'black', opacity: 0.9 }, { type: 'rect', x: 4.7, y: -1.5, w: 0.3, h: 3, color: 'black', opacity: 0.5 }, { type: 'text', x: -4.85, y: -1.5, text: 'tam ayna', anchor: 'middle', dy: 14, color: 'ink' }, { type: 'text', x: 4.85, y: -1.5, text: 'yarı geçirgen', anchor: 'middle', dy: 14, color: 'ink' }, { type: 'rect', x: -4.5, y: -1.2, w: 9, h: 2.4, color: 'red', opacity: 0.06 }];
    for (let k = 0; k < photons; k += 1) { const x = -4.4 + ((k * 2.3 + t * 9) % 8.8); const y = -1 + ((k * 0.37) % 2); items.push({ type: 'arrow', from: [x, y], to: [x + 0.5, y], color: 'red', width: 1.8, head: 5 }); }
    if (inv && photons > 6) items.push({ type: 'rect', x: 5, y: -0.1, w: 3, h: 0.2, color: 'red', opacity: 0.9 }, { type: 'text', x: 6.5, y: 0.2, text: 'LASER ışını', anchor: 'middle', dy: -6, color: 'red' });
    top = <PlayBar clock={clock} T={4} label="▶ Pompala" />;
    visual = <div className="kit-stack">
      <Plot x={[-5.5, 8.5]} y={[-2.2, 1.8]} equal axes={false} items={items} ariaLabel="LASER kovuğu" />
    </div>;
    side = <>
      <Panel title="Pompalama"><Slider label="Pompalama gücü" value={pump} min={0} max={1} step={0.05} onChange={(p) => set({ pump: p })} /></Panel>
      <Bars title="Düzey nüfusları" items={[['E₃ (kısa ömürlü)', N3 * 100, 'line'], ['E₂ (yarı kararlı)', N2 * 100, inv ? 'ok' : 'navy'], ['E₁ (temel)', N1 * 100, 'navy']]} unit="%" max={100} digits={0} />
      <Readouts title="Durum" items={[['Nüfus terslenmesi', inv ? 'Var: E₂\'de E₁\'den çok atom' : 'Yok: soğurma baskın', inv ? 'ok' : undefined], ['Kovuktaki foton', `${photons}`]]} />
      <Steps title="Kural" lines={['Uyarılmış salma: E₂\'deki atoma uygun foton çarparsa atom aynı frekans, faz ve yönde ikinci bir foton salar.', 'Güçlendirme için nüfus terslenmesi gerekir: yarı kararlı düzeyde temel düzeyden çok atom (pompalama ile).', 'Aynalar fotonları ileri geri gönderip çığ etkisi yaratır; yarı geçirgen aynadan ışın çıkar.', 'LASER ışığı tek renkli, eş fazlı (koherent) ve az dağılan (paralel) ışıktır. Kullanım: göz ameliyatı, barkod okuyucu, fiber iletişim, kesme–kaynak.']} />
    </>;
  }
  return <div className="kit-lab"><Choice options={MODES} value={s.mode} onChange={(mode) => set({ mode })} /><LabGrid top={top} visual={visual} side={side} /></div>;
}

const initial = { mode: 'cihaz', device: 'rontgen', vr: 0, vg: 0.4, vb: 1, Vd: 2.2, Eg: 2.3, mat: 'YBCO', T: 77, lga: -8, pump: 0.8 };

export default {
  Lab,
  initial,
  focus: [{ mode: 'cihaz' }, { mode: 'diyot' }, { mode: 'super' }, { mode: 'nano' }, { mode: 'laser' }],
  intro: 'Her teknolojinin arkasındaki fiziksel ilkeyi dene: görüntüleme cihazlarının hangi dalgayı nasıl kullandığını, LCD pikselinin rengini, p-n ekleminde akımı ve LED rengini, süper iletkende direncin kayboluşunu, nano ölçekte yüzey/hacim oranını ve LASER\'de nüfus terslenmesini.',
  lesson: [
    { id: 'cihaz', t: 0, title: 'Görüntüleme cihazları', context: 'Doktor kırık için röntgen, bebek için ultrason, beyin için MR ister.',
      say: 'Görüntüleme cihazları dört yolla bilgi toplar: ışını vücuttan geçirip ölçer (röntgen, BT), yansıyan dalgayı ölçer (ultrason), rezonans sinyalini ölçer (MR) ya da vücuttan çıkan ışımayı ölçer (PET, termal kamera). İyonlaştırıcı olanlar (X, gama) dikkatli kullanılır.',
      setup: { mode: 'cihaz', device: 'ultrason' }, look: 'Ultrason: ses gidiyor, yankı dönüyor. Cihazları tek tek seç.',
      ask: { q: 'Gebelik takibinde neden ultrason tercih edilir?', choices: ['Çözünürlüğü en yüksektir', 'İyonlaştırıcı ışıma kullanmaz', 'Kemikleri iyi gösterir'], answer: 1, why: 'Ultrason ses dalgasıdır; iyonlaştırıcı değildir.' },
      rule: 'Röntgen/BT: X; MR: B + radyo; ultrason: ses; PET: gama.' },
    { id: 'lcd', t: 0, title: 'LCD ve plazma', say: 'LCD kendi ışığını üretmez: arka ışığı iki polarizör arasındaki sıvı kristal ile kısar. Gerilim yokken kristal ışığı döndürür ve piksel parlar; gerilimle döndürme azalır, piksel kararır. Plazma ekranda ise her hücre kendi ışığını üretir.',
      setup: { mode: 'lcd', vr: 0, vg: 0.4, vb: 1 }, look: 'Mavi alt piksele tam gerilim: mavi kapalı; renk kırmızı + biraz yeşil.',
      ask: { q: 'Bir LCD alt pikseline gerilim uygulanınca ne olur?', choices: ['Daha parlak olur', 'Kararır', 'Rengi değişir'], answer: 1, why: 'Kristal düzleşir, ışığı döndürmez; ikinci polarizör ışığı keser.' },
      rule: 'LCD: polarizör + sıvı kristal; plazma: gaz deşarjı + fosfor.' },
    { id: 'diyot', t: 1, title: 'p-n eklemi', say: 'n tipi yarı iletkende fazla elektron, p tipinde fazla boşluk vardır. Eklemde tükenim bölgesi oluşur. İleri yönde (p artıda) bölge daralır ve akım geçer; ters yönde genişler ve akım geçmez.',
      setup: { mode: 'diyot', Vd: -2, Eg: 2.3 }, look: 'Ters yönde tükenim bölgesi geniş; gerilimi +2,5 V\'a getir.',
      ask: { q: 'Diyotun en önemli özelliği hangisidir?', choices: ['Akımı yükseltir', 'Akımı tek yönde geçirir', 'Direnci sıfırdır'], answer: 1, why: 'Diyot doğrultmaçtır.' },
      rule: 'İleri yön iletir, ters yön iletmez.' },
    { id: 'led', t: 1, title: 'LED rengi', say: 'LED\'de birleşen elektron ve boşluk yasak enerji aralığı (E_g) kadar enerjili foton salar: λ = 1240/E_g. Malzemeyi değiştirerek rengi seçeriz.',
      setup: { mode: 'diyot', Vd: 3, Eg: 2.7 }, look: 'E_g = 2,7 eV → 459 nm mavi.',
      ask: { q: 'Kırmızı LED\'in yasak enerji aralığı mavi LED\'inkine göre nasıldır?', choices: ['Büyük', 'Küçük', 'Eşit'], answer: 1, why: 'Kırmızı uzun dalga boylu → küçük enerjili foton.' },
      rule: 'E_g ↑ → λ ↓.' },
    { id: 'super', t: 2, title: 'Süper iletkenlik', say: 'Bazı malzemeler kritik sıcaklığın altında direncini tamamen kaybeder ve manyetik alanı içinden dışarı iter (Meissner). Bu yüzden mıknatıs süper iletkenin üstünde havada asılı kalır.',
      setup: { mode: 'super', mat: 'YBCO', T: 77 }, look: 'YBCO 77 K\'de (sıvı azot) süper iletken; 100 K\'e çıkar.',
      ask: { q: 'MR cihazlarında süper iletken mıknatıs kullanılmasının nedeni nedir?', choices: ['Direnç sıfır olduğu için çok büyük akım kayıpsız taşınır', 'Hafif olması', 'Işık yayması'], answer: 0, why: 'Güçlü alan için büyük akım gerekir; ısı kaybı olmaz.' },
      rule: 'T < T_c → R = 0 ve Meissner.' },
    { id: 'nano', t: 3, title: 'Nano ölçek', say: '1 nm metrenin milyarda biridir. Bir küpü küçük küplere böldükçe toplam yüzey artar: yüzey/hacim = 6/a. Nano ölçekte yüzey atomlarının oranı büyük olduğundan maddenin özellikleri değişir.',
      setup: { mode: 'nano', lga: -8 }, look: '10 nm\'lik küplerde yüzey/hacim 6·10⁸ m⁻¹.',
      ask: { q: 'Kenarı yarıya inen küplerde yüzey/hacim oranı ne olur?', choices: ['Yarıya iner', 'İki katına çıkar', 'Değişmez'], answer: 1, why: '6/a: a yarıya → oran 2 katı.' },
      rule: 'A/V = 6/a.' },
    { id: 'laser', t: 4, title: 'LASER', say: 'LASER: uyarılmış salma ile ışığın güçlendirilmesi. Pompalama atomları yarı kararlı düzeye çıkarır; bu düzeyde temel düzeyden çok atom olunca (nüfus terslenmesi) gelen foton aynı fazda yeni fotonlar doğurur ve aynalar arasında çığ büyür.',
      setup: { mode: 'laser', pump: 0.8 }, look: 'Pompalama 0,8: E₂ > E₁ → ▶ ile fotonlar çoğalıyor. 0,5\'e indir.',
      ask: { q: 'LASER ışığını sıradan ampul ışığından ayıran özellik hangisi değildir?', choices: ['Tek renkli olması', 'Eş fazlı olması', 'Boşlukta daha hızlı gitmesi'], answer: 2, why: 'Bütün ışıklar boşlukta c ile gider.' },
      rule: 'Nüfus terslenmesi + uyarılmış salma + aynalar.' },
  ],
  questions: [
    q({ id: 'cihaz', t: 0, title: 'Cihaz seçimi', topic: 'Görüntüleme Cihazları, LCD ve Plazma',
      stem: 'Görüntüleme cihazlarıyla ilgili;\nI. Ultrason cihazı yüksek frekanslı ses dalgalarının yansımasını kullanır.\nII. MR cihazı iyonlaştırıcı X ışınlarıyla görüntü oluşturur.\nIII. Röntgende kemikler X ışınlarını yumuşak dokudan daha çok soğurur.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve III', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'cihaz', device: 'mr' }, build: 'Görüntüleme: ultrason, MR, röntgen.', look: 'MR: manyetik alan + radyo dalgası.',
      explanation: 'I ve III doğru. MR manyetik alan ve radyo dalgası kullanır, iyonlaştırıcı değildir (II yanlış).', rule: 'MR iyonlaştırıcı değil.' }),
    q({ id: 'led', t: 1, title: 'LED rengi', topic: 'Yarı İletken Teknolojisi',
      stem: 'Yasak enerji aralığı 2,48 eV olan yarı iletkenden yapılmış LED\'in yaydığı ışığın dalga boyu kaç nm\'dir? (hc = 1240 eV·nm)',
      choices: { A: '400', B: '450', C: '500', D: '550', E: '620' }, answer: 'C',
      setup: { mode: 'diyot', Vd: 3, Eg: 2.48 }, build: 'Diyot ve LED: E_g = 2,48 eV.', look: 'λ = 500 nm.',
      explanation: 'λ = 1240/2,48 = 500 nm.', rule: 'λ = hc/E_g.' }),
    q({ id: 'super', t: 2, title: 'Süper iletken', topic: 'Süper İletkenler',
      stem: 'Süper iletkenlerle ilgili;\nI. Kritik sıcaklığın altında elektrik dirençleri sıfırdır.\nII. Manyetik alanı içlerinden dışarı iterler.\nIII. Oda sıcaklığında kolayca kullanılırlar.\nyargılarından hangileri doğrudur?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'C',
      setup: { mode: 'super', mat: 'Nb', T: 5 }, build: 'Süper iletken: niyobyum 5 K.', look: 'R = 0, mıknatıs havada.',
      explanation: 'I ve II tanımdır. Bilinen süper iletkenler çok düşük sıcaklık ister (III yanlış).', rule: 'T < T_c.' }),
    q({ id: 'nano', t: 3, title: 'Yüzey/hacim', topic: 'Nanoteknoloji',
      stem: 'Kenarı 1 cm olan bir küp, kenarı 10 nm olan küplere bölünüyor.\nToplam yüzey alanı kaç katına çıkar?',
      choices: { A: '10³', B: '10⁴', C: '10⁵', D: '10⁶', E: '10⁹' }, answer: 'D',
      setup: { mode: 'nano', lga: -8 }, build: 'Nano ölçek: a = 10 nm.', look: 'Toplam yüzey 10⁶ katı.',
      explanation: '1 cm / 10 nm = 10⁶ → her kenara 10⁶ küp, toplam (10⁶)³ küp. Toplam yüzey 6a²·N = 6·(10⁻⁸)²·10¹⁸ = 6·10² m² ; başlangıç 6·10⁻⁴ m² → 10⁶ kat.', rule: 'Toplam yüzey ∝ 1/a.' }),
    q({ id: 'laser', t: 4, title: 'LASER', topic: 'LASER Işınları',
      stem: 'LASER ışığının elde edilmesi için;\nI. nüfus terslenmesi,\nII. uyarılmış salma,\nIII. ışığın aynalar arasında güçlendirilmesi\nolaylarından hangileri gereklidir?',
      choices: { A: 'Yalnız I', B: 'Yalnız II', C: 'I ve II', D: 'II ve III', E: 'I, II ve III' }, answer: 'E',
      setup: { mode: 'laser', pump: 0.8 }, build: 'LASER: pompalama 0,8.', look: 'Nüfus terslenmesi ve foton çığı.',
      explanation: 'Üçü de LASER\'in çalışma ilkesinin parçasıdır.', rule: 'Pompa → terslenme → uyarılmış salma → kovuk.' }),
  ],
  tips: [
    { title: 'Cihazlar', see: '"iyonlaştırıcı", "hangi cihaz"', look: 'Görüntüleme.', rule: 'X/gama iyonlaştırıcı; ses ve MR değil.' },
    { title: 'Yarı iletken', see: '"ileri yön", "LED rengi"', look: 'Diyot ve LED.', rule: 'İleri yön iletir; λ = 1240/E_g.' },
    { title: 'Süper iletken', see: '"kritik sıcaklık", "Meissner"', look: 'Süper iletken.', rule: 'R = 0, alan dışlanır.' },
    { title: 'LASER', see: '"uyarılmış salma"', look: 'LASER.', rule: 'Tek renk, eş faz, paralel.' },
  ],
};
