import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import ChoiceButtons from '../../components/ChoiceButtons.jsx';
import QuestionImage from '../../components/QuestionImage.jsx';
import { MathText, Markdown } from '../../learn/math.jsx';
import { usePractice } from '../../usePractice.js';

/** Hazır adım adım çözüm varsa (görseli okunmuş sorular) cevap verildikten sonra gösterilir. */
function Worked({ code, steps }) {
  const [guide, setGuide] = useState(null);
  useEffect(() => {
    let live = true;
    if (!steps) import('../../learn/content/worked-exams.js').then((m) => { if (live) setGuide(m.WORKED_EXAMS[code] ?? null); }).catch(() => {});
    return () => { live = false; };
  }, [code, steps]);
  if (steps) return <ol className="mx-solution">{steps.map((line, i) => <li key={i}><MathText text={line} /></li>)}</ol>;
  if (!guide) return null;
  return <div className="mx-worked"><p><strong>Neyi fark ediyoruz?</strong> <MathText text={guide.cue} /></p>
    <ol className="mx-solution">{guide.steps.map((step, i) => <li key={i}><Markdown text={step.text} /><small className="muted">Neden? <MathText text={step.why} /></small></li>)}</ol>
    <p><strong>Sonuç:</strong> <MathText text={guide.result} /></p></div>;
}

function Body({ question, item }) {
  const practice = usePractice(question.id);
  const [picked, setPicked] = useState(null);
  const [hint, setHint] = useState(false);
  const { state, busy, error, loading } = practice;
  const answers = state?.attempts?.filter((a) => a.eventType === 'ANSWER') ?? [];
  const lastAnswer = answers[answers.length - 1];
  const correct = !!lastAnswer?.correct;
  const finished = correct || !!state?.correctAnswer;
  const send = async () => {
    const next = await practice.submit('ANSWER', picked);
    if (next && !next.attempts?.at(-1)?.correct) setPicked(null);
  };
  return <>
    <QuestionImage id={question.id} readingWidth alt={`${question.year} ${question.examType} matematik sorusu`} />
    {loading && <p className="muted">Soru hazırlanıyor…</p>}
    {error && <p className="field-error" role="alert">{error}</p>}
    {state && <>
      <ChoiceButtons count={question.choiceCount ?? 5} value={picked ?? (finished ? lastAnswer?.selectedAnswer : null)} disabled={busy || finished || !state.canAnswer}
        keyboardShortcuts={false} correct={correct ? lastAnswer.selectedAnswer : state.correctAnswer ?? null}
        wrong={lastAnswer && !correct && !picked ? lastAnswer.selectedAnswer : null}
        onSelect={(letter) => { setPicked(letter); practice.selectionChanged(); }} />
      <div className="mx-actions">
        {!finished && state.canAnswer && <button type="button" className="btn btn-primary btn-sm" disabled={!picked || busy} onClick={send}>Cevabımı kontrol et</button>}
        {!finished && item.first && !hint && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setHint(true)}>İlk hamle ipucu</button>}
        {!finished && state.canReveal && <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => practice.submit('REVEAL')}>Cevabı göster</button>}
        <Link className="small" to={`/soru/${encodeURIComponent(item.code)}`}>Soru sayfası</Link>
      </div>
      <div aria-live="polite">
        {hint && !finished && <div className="mx-feedback info"><strong>İlk hamle</strong><MathText text={item.first} /></div>}
        {lastAnswer && !correct && !finished && <div className="mx-feedback bad"><strong>Bu şık değil.</strong><span>Soruyu durakta gördüğün modelle yeniden kur.</span></div>}
        {finished && <div className={`mx-feedback ${correct ? 'ok' : 'info'}`}><strong>{correct ? 'Doğru: gerçek sınav sorusunu çözdün.' : `Doğru cevap ${state.correctAnswer}.`}</strong>{item.first && <MathText text={item.first} />}</div>}
      </div>
      {finished && <Worked code={item.code} steps={item.steps} />}
    </>}
  </>;
}

/** Konunun gerçek ÖSYM sorusu: görseli, şıkları ve geri bildirimiyle sayfanın içinde. Cevap olağan çalışma geçmişine yazılır. */
export default function RealQuestion({ item, eyebrow = 'Gerçek sınav sorusu' }) {
  const [question, setQuestion] = useState(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let live = true;
    setQuestion(null); setMissing(false);
    api.get(`/api/questions/code/${encodeURIComponent(item.code)}`).then((q) => { if (live) setQuestion(q); }, () => { if (live) setMissing(true); });
    return () => { live = false; };
  }, [item.code]);
  return <section className="mx-real" data-code={item.code}>
    <p className="mx-eyebrow">{eyebrow}{question ? ` · ${question.year} ${question.examType}` : ''}</p>
    {missing && <p className="muted">Bu soru şu an açılamadı. <Link to={`/soru/${encodeURIComponent(item.code)}`}>Soru sayfasında dene</Link></p>}
    {!question && !missing && <p className="muted">Soru yükleniyor…</p>}
    {question && <Body key={question.id} question={question} item={item} />}
  </section>;
}
