import { useEffect, useState } from 'react';
import { MathText } from '../kit/controls.jsx';

const lines = (text) => String(text ?? '').split('\n').filter(Boolean);

/**
 * Konu anlatımı: her adım günlük bağlam → laboratuvarda gör → tahmin → gerekçe → kural sırasını izler.
 * Adım açılınca laboratuvar adımın düzeneğine kurulur; öğrenci istediği an değerleri değiştirebilir.
 */
export default function LessonRunner({ steps, step, onStep, onSetup, record, progress, topicTitle }) {
  const current = steps[step];
  const [picked, setPicked] = useState(null);
  useEffect(() => { setPicked(null); if (current?.setup) onSetup(current.setup); }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!current) return <p className="muted">Bu konu için anlatım adımı yok; laboratuvar sekmesinden devam et.</p>;
  const ask = current.ask;
  const answered = picked !== null;
  const right = ask && picked === ask.answer;
  const next = () => { record('lesson', current.id, { done: true, correct: ask ? right : undefined }); onStep(Math.min(steps.length - 1, step + 1)); };
  return <section className="card st-question qr ls-step" aria-label="Konu anlatımı adımı">
    <header>
      <span className="badge badge-primary">{topicTitle ? `${topicTitle} · ` : ''}Adım {step + 1}/{steps.length}</span>
      {progress?.[current.id]?.done && <span className="badge badge-ok">Tamamlandı</span>}
    </header>
    <h3 className="ls-title">{current.title}</h3>
    {current.context && <p className="ls-context"><MathText text={current.context} /></p>}
    <div className="qr-stem">{lines(current.say).map((line, i) => <p key={i}><MathText text={line} /></p>)}</div>
    {current.setup && <div className="qr-build">
      <p className="qr-step">Laboratuvarda gör</p>
      {current.look && <p><MathText text={current.look} /></p>}
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => onSetup(current.setup)}>↻ Düzeneği yeniden kur</button>
    </div>}
    {ask && <fieldset className="st-mc">
      <legend>Tahmin et · <MathText text={ask.q} /></legend>
      {ask.choices.map((choice, i) => <button key={choice} type="button" disabled={answered}
        className={`btn btn-secondary st-option${picked === i ? ' picked' : ''}${answered && i === ask.answer ? ' right' : ''}${answered && picked === i && !right ? ' bad' : ''}`}
        aria-pressed={picked === i} onClick={() => setPicked(i)}><MathText text={choice} /></button>)}
    </fieldset>}
    {ask && answered && <div className={right ? 'st-ok' : 'st-bad'} role="status">
      <p><strong>{right ? 'Doğru tahmin.' : `Doğrusu: ${ask.choices[ask.answer]}`}</strong></p>
      {lines(ask.why).map((line, i) => <p key={i}><MathText text={line} /></p>)}
    </div>}
    {current.rule && (!ask || answered) && <p className="qr-rule ls-rule"><strong>Akılda tut:</strong> <MathText text={current.rule} /></p>}
    {current.check && (!ask || answered) && <p className="ls-check"><strong>Nasıl kontrol ederim?</strong> <MathText text={current.check} /></p>}
    <div className="ls-nav">
      <button type="button" className="btn btn-secondary btn-sm" disabled={step === 0} onClick={() => onStep(step - 1)}>← Önceki</button>
      {step < steps.length - 1
        ? <button type="button" className="btn btn-primary btn-sm" disabled={ask && !answered} onClick={next}>{ask && !answered ? 'Önce tahmin et' : 'Sonraki adım →'}</button>
        : <button type="button" className="btn btn-primary btn-sm" disabled={ask && !answered} onClick={() => { record('lesson', current.id, { done: true, correct: ask ? right : undefined }); onStep(step, true); }}>Konuyu bitir → sorulara geç</button>}
    </div>
  </section>;
}
