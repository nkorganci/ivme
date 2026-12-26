import { useState } from 'react';
import { MathText } from '../../learn/math.jsx';

/** Çözmeden önce yöntemi seçme: soruyu tanımak, çözmekten ayrı bir beceridir. options: { text, ok, title?, see? } */
export default function MoveFirst({ options, ask = 'Çözmeden önce: ilk hamlen ne olur?', onPick, onDone, doneLabel = 'Şimdi çöz →' }) {
  const [picked, setPicked] = useState(null);
  const chosen = options[picked];
  const right = options.find((o) => o.ok);
  return <section className="mx-move-first"><p className="mx-ask">{ask}</p>
    <div className="mx-guess">{options.map((o, i) => <button key={i} type="button" disabled={picked !== null} className={picked === null ? '' : o.ok ? 'right' : i === picked ? 'wrong' : ''} onClick={() => { setPicked(i); onPick?.(o.ok); }}><MathText text={o.text} /></button>)}</div>
    <div aria-live="polite">{chosen && <div className={`mx-feedback ${chosen.ok ? 'ok' : 'bad'}`}><strong>{chosen.ok ? 'Doğru yerden başlıyorsun.' : chosen.title ? <>Bu hamle başka bir tipin: <MathText text={chosen.title} /></> : 'Bu hamle başka bir kalıbın.'}</strong>{right.see && <span>İpucu şuydu: <MathText text={right.see} /></span>}</div>}</div>
    {chosen && onDone && <button type="button" className="btn btn-primary" onClick={onDone}>{doneLabel}</button>}
  </section>;
}
