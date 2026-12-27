import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api.js';
import ChoiceButtons from '../../components/ChoiceButtons.jsx';
import QuestionImage from '../../components/QuestionImage.jsx';
import { MathText, Markdown } from '../../learn/math.jsx';
import { usePractice } from '../../usePractice.js';

const cache = new Map();
/** Soru bilgisini koduna göre getirir; aynı sayfada ikinci kez sorulan kod yeniden istenmez. */
export function fetchQuestion(code) {
  if (!cache.has(code)) cache.set(code, api.get(`/api/questions/code/${encodeURIComponent(code)}`).catch((e) => { cache.delete(code); throw e; }));
  return cache.get(code);
}

export function useQuestion(code) {
  const [state, setState] = useState({ code: null });
  useEffect(() => {
    let live = true;
    fetchQuestion(code).then((question) => { if (live) setState({ code, question }); }, () => { if (live) setState({ code, missing: true }); });
    return () => { live = false; };
  }, [code]);
  return state.code === code ? state : {};
}

/** Sıradaki soruya geçilince sayfa sorunun başına döner; ilk açılışta yerinden oynamaz. */
export function useTopOf(code) {
  const box = useRef(null);
  const shown = useRef(code);
  useEffect(() => {
    if (shown.current === code) return;
    shown.current = code;
    box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [code]);
  return box;
}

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

/** Bankadaki kaynak çözümü: çözüm görseli ya da çözüm videosu. */
function SourceSolution({ question, url }) {
  const [open, setOpen] = useState(false);
  const video = url && /^https:\/\//i.test(url) ? url : null;
  if (!question.hasSolutionImage && !video) return null;
  return <div className="mx-source">
    {question.hasSolutionImage && <button type="button" className="btn btn-secondary btn-sm" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Kaynak çözümü kapat' : 'Kaynağın çözümünü göster'}</button>}
    {video && <a className="btn btn-secondary btn-sm" href={video} target="_blank" rel="noopener noreferrer">▶ Çözüm videosu</a>}
    {open && <QuestionImage id={question.id} solution readingWidth alt="Sorunun kaynaktaki çözümü" />}
  </div>;
}

const isExam = (question) => question.bank === 'CIKMIS';

function Body({ question, item, onResult, onNext, nextLabel }) {
  const practice = usePractice(question.id);
  const [picked, setPicked] = useState(null);
  const [hint, setHint] = useState(false);
  const { state, busy, error, loading } = practice;
  const answers = state?.attempts?.filter((a) => a.eventType === 'ANSWER') ?? [];
  const lastAnswer = answers[answers.length - 1];
  const correct = !!lastAnswer?.correct;
  const finished = correct || !!state?.correctAnswer;
  // Sayfa açıldığında sonucu belli olan soru (daha önce çözülmüş) yeni deneme sayılmaz.
  const before = useRef(null);
  const told = useRef(false);
  if (state && before.current === null) before.current = finished;
  useEffect(() => {
    if (!finished || told.current) return;
    told.current = true;
    onResult?.(!correct ? 'miss' : answers.length === 1 && !hint ? 'first' : 'second', before.current);
  }); // sonuç bir kez bildirilir
  const send = async () => {
    const next = await practice.submit('ANSWER', picked);
    if (next && !next.attempts?.at(-1)?.correct) setPicked(null);
  };
  const good = isExam(question) ? 'Doğru: gerçek sınav sorusunu çözdün.' : 'Doğru.';
  return <>
    <QuestionImage id={question.id} readingWidth alt={isExam(question) ? `${question.year} ${question.examType} matematik sorusu` : `${question.examType} matematik pratik sorusu`} />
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
        {finished && onNext && <button type="button" className="btn btn-primary btn-sm" onClick={onNext}>{nextLabel}</button>}
      </div>
      <div aria-live="polite">
        {hint && !finished && <div className="mx-feedback info"><strong>İlk hamle</strong><MathText text={item.first} /></div>}
        {lastAnswer && !correct && !finished && <div className="mx-feedback bad"><strong>Bu şık değil.</strong>{item.trap ? <span>Tuzağa bak: <MathText text={item.trap} /></span> : <span>Soruyu durakta gördüğün modelle yeniden kur.</span>}</div>}
        {finished && <div className={`mx-feedback ${correct ? 'ok' : 'info'}`}><strong>{before.current ? 'Bu soruyu daha önce tamamlamıştın.' : correct ? good : `Doğru cevap ${state.correctAnswer}.`}</strong>{item.first && <MathText text={item.first} />}</div>}
      </div>
      {finished && <Worked code={item.code} steps={item.steps} />}
      {finished && <SourceSolution question={question} url={state.solutionUrl} />}
    </>}
  </>;
}

/** Banka sorusu: görseli, şıkları ve geri bildirimiyle sayfanın içinde. Cevap olağan çalışma geçmişine yazılır. */
export default function RealQuestion({ item, eyebrow = 'Gerçek sınav sorusu', onResult, onNext, nextLabel }) {
  const { question, missing } = useQuestion(item.code);
  return <section className="mx-real" data-code={item.code}>
    <p className="mx-eyebrow">{eyebrow}{question && isExam(question) ? ` · ${question.year} ${question.examType}` : ''}</p>
    {missing && <><p className="muted">Bu soru şu an açılamadı. <Link to={`/soru/${encodeURIComponent(item.code)}`}>Soru sayfasında dene</Link></p>
      {onNext && <button type="button" className="btn btn-secondary btn-sm" onClick={onNext}>{nextLabel}</button>}</>}
    {!question && !missing && <p className="muted">Soru yükleniyor…</p>}
    {question && <Body key={question.id} question={question} item={item} onResult={onResult} onNext={onNext} nextLabel={nextLabel} />}
  </section>;
}

/** Yalnız sorunun görseli: tanıma turu ve birlikte çözülen örnek için. */
export function QuestionPicture({ code, alt = 'Örnek soru' }) {
  const { question, missing } = useQuestion(code);
  return <div className="mx-picture" data-code={code}>
    {question && <QuestionImage id={question.id} readingWidth alt={alt} />}
    {!question && <p className="muted">{missing ? 'Soru görseli şu an açılamadı.' : 'Soru yükleniyor…'}</p>}
  </div>;
}
