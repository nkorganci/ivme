import { useState } from 'react';
import { MathText } from '../../learn/math.jsx';
import RealQuestion, { useTopOf } from './RealQuestion.jsx';
import { typeRecord } from './store.js';
import { typeOfCode } from './types.js';

/** Konunun çıkmış soruları. Sonuç, sorunun ait olduğu tipin ilerlemesine yazılır; çözümden sonra o tipe geçilebilir. */
export default function Exams({ topic, exam, types, lab, onType }) {
  const resultOf = (code) => typeRecord(lab.state, topic.id, typeOfCode(types.types, code)?.id)?.q?.[code];
  const [at, setAt] = useState(() => Math.max(0, topic.real.findIndex((r) => !resultOf(r.code))));
  const [ended, setEnded] = useState(null);
  const item = topic.real[at];
  const top = useTopOf(item?.code);
  if (!item) return <p className="muted">Bu konunun bağlı çıkmış sorusu yok. MEB pratik soruları “Soru tipleri” bölümünde.</p>;
  const total = topic.real.length;
  const type = typeOfCode(types.types, item.code);
  const stop = topic.stops.find((s) => s.id === item.stop);
  const solved = topic.real.filter((r) => ['first', 'second'].includes(resultOf(r.code))).length;
  const next = () => {
    const order = topic.real.map((_, i) => (at + 1 + i) % total);
    setAt(order.find((i) => !resultOf(topic.real[i].code)) ?? order[0]);
  };
  return <div className="mx-realtab">
    <div className="mx-levels"><nav className="mx-nums" aria-label="Çıkmış sorular">{topic.real.map((r, i) => {
      const result = resultOf(r.code);
      const mark = result === 'miss' ? 'yanlış kaldı' : result ? 'çözüldü' : '';
      return <button key={r.code} type="button" className={result === 'miss' ? 'miss' : result ? 'done' : ''} aria-label={`${i + 1}. soru${mark && `, ${mark}`}`} aria-current={i === at ? 'true' : undefined} onClick={() => setAt(i)}>{i + 1}</button>;
    })}</nav>
    <p className="muted small">{total} sorunun {solved} tanesini çözdün. Önce tipini tanı, sonra ilk hamleyi yap.</p></div>
    <div ref={top} className="mx-top"><RealQuestion key={item.code} item={{ ...item, trap: type?.trap }} eyebrow={stop ? `${exam} · ${stop.short ?? stop.title}` : undefined}
      onResult={(result, before) => { setEnded(item.code); if (type) lab.typeResult(topic.id, type.id, item.code, result, !before); }}
      onNext={total > 1 ? next : undefined} nextLabel="Sıradaki soru →" /></div>
    {ended === item.code && type && <p className="mx-kind">Bu soru <strong><MathText text={type.title} /></strong> tipinden.
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onType(type.id)}>Tipin mantığına bak →</button></p>}
  </div>;
}
