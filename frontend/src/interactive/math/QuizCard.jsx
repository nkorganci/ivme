import { useMemo, useState } from 'react';
import { MathText } from '../../learn/math.jsx';
import Plot from '../kit/Plot.jsx';
import { rngFrom } from './make.js';

const LETTERS = 'ABCDE';
const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/** Soru metni; varsa grafiği, öncülleri ve kökü. */
export function Stem({ q }) {
  return <><div className="mx-stem"><MathText text={q.stem} /></div>
    {q.figure && <Plot height={320} {...q.figure} className="mx-figure" />}
    {q.lines && <ul className="mx-lines">{q.lines.map((line, i) => <li key={i}><MathText text={line} /></li>)}</ul>}
    {q.ask && <p className="mx-stem"><MathText text={q.ask} /></p>}</>;
}

/** Her açılışta yeni sayılarla kurulan soru. İki deneme vardır; yanlış şık kendi hatasını söyler. */
export default function QuizCard({ make, hint, seed: start, onResult, onLab, onNext, nextLabel, eyebrow = 'Kendin çöz' }) {
  const [seed, setSeed] = useState(() => start ?? newSeed());
  const [picks, setPicks] = useState([]);
  const [helped, setHelped] = useState(false);
  const q = useMemo(() => make(rngFrom(seed)), [make, seed]);
  const solved = picks.includes(q.answer);
  const closed = solved || picks.length >= 2;
  const last = picks[picks.length - 1];
  const first = q.first ?? hint;

  const choose = (i) => {
    if (closed || picks.includes(i)) return;
    const next = [...picks, i];
    setPicks(next);
    if (i === q.answer) onResult?.(next.length === 1 && !helped ? 'first' : 'second');
    else if (next.length >= 2) onResult?.('miss');
  };
  const again = () => { setSeed(newSeed()); setPicks([]); setHelped(false); };

  return <section className="mx-quiz" data-answer={q.answer}>
    <p className="mx-eyebrow">{eyebrow}</p>
    <Stem q={q} />
    <ol className="mx-options">{q.options.map((option, i) => {
      const state = closed && i === q.answer ? 'right' : picks.includes(i) ? 'wrong' : '';
      return <li key={`${seed}-${i}`}><button type="button" className={state} disabled={closed || picks.includes(i)} onClick={() => choose(i)}>
        <b>{LETTERS[i]}</b><MathText text={option.text} />{state && <i aria-hidden="true">{state === 'right' ? '✓' : '✗'}</i>}</button></li>;
    })}</ol>
    <div aria-live="polite">
      {last !== undefined && last !== q.answer && <div className="mx-feedback bad"><strong>{closed ? 'Olmadı, birlikte bakalım.' : 'Bu değil, bir hakkın daha var.'}</strong>
        <MathText text={q.options[last].note ?? 'Aradığın şeyi ve verilen koşulları yeniden oku.'} /></div>}
      {solved && <div className="mx-feedback ok"><strong>{picks.length === 1 ? 'Doğru.' : 'İkinci denemede buldun.'}</strong></div>}
      {!closed && helped && first && <div className="mx-feedback info"><strong>İlk hamle</strong><MathText text={first} /></div>}
    </div>
    {closed && q.solution && <ol className="mx-solution">{q.solution.map((line, i) => <li key={i}><MathText text={line} /></li>)}</ol>}
    <div className="mx-actions">
      {!closed && !helped && first && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setHelped(true)}>İlk hamle ipucu</button>}
      {q.lab && onLab && <button type="button" className="btn btn-secondary btn-sm" onClick={() => onLab(q.lab)}>Laboratuvarda kur</button>}
      {closed && <button type="button" className="btn btn-secondary btn-sm" onClick={again}>↻ Yeni sayılarla</button>}
      {closed && onNext && <button type="button" className="btn btn-primary btn-sm" onClick={onNext}>{nextLabel}</button>}
    </div>
  </section>;
}
