import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '../../auth.jsx';
import { hookKey, quizKey, rate, ratingOf } from './deck.js';

const EMPTY = { stops: {}, patterns: {}, hooks: {}, cards: {}, last: null };

function read(key) {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(key) ?? 'null') }; } catch { return EMPTY; }
}

/** Laboratuvar kaydı: durak ilerlemesi, kendi kancası ve tekrar kartları. Kullanıcıya özel anahtarla tarayıcıda durur. */
export function useMathLab() {
  const { user } = useAuth();
  const key = `ivme:matlab:${user?.id ?? 'anon'}:v1`;
  const [state, setState] = useState(() => read(key));
  const update = useCallback((change) => {
    // Başka sekmede yazılmış ilerleme silinmesin diye her yazmadan önce yeniden okunur.
    const next = change(read(key));
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* özel kipte kayıt olmayabilir */ }
    setState(next);
  }, [key]);

  const actions = useMemo(() => ({
    visit: (topic, stop) => update((s) => ({ ...s, last: { topic, stop, at: Date.now() } })),
    stop: (topic, stop, patch) => update((s) => ({ ...s, stops: { ...s.stops, [`${topic}/${stop}`]: { ...s.stops[`${topic}/${stop}`], ...patch, at: Date.now() } } })),
    /** Durak bitti: kanca ve soru kartı desteye girer; ilk aralığı denemenin sonucu belirler. */
    finish: (topic, stop, result) => update((s) => {
      const id = `${topic}/${stop}`;
      const first = !s.stops[id]?.done;
      const rating = ratingOf(result);
      let { cards } = s;
      if (first) cards = rate(rate(cards, hookKey(topic, stop), rating), quizKey(topic, stop), rating);
      return { ...s, cards, stops: { ...s.stops, [id]: { ...s.stops[id], done: true, at: Date.now() } } };
    }),
    pattern: (topic, id, result) => update((s) => {
      const old = s.patterns[`${topic}/${id}`] ?? { right: 0, tries: 0 };
      return {
        ...s,
        cards: rate(s.cards, quizKey(topic, id), ratingOf(result)),
        patterns: { ...s.patterns, [`${topic}/${id}`]: { right: old.right + (result === 'first' ? 1 : 0), tries: old.tries + 1, at: Date.now() } },
      };
    }),
    review: (card, rating) => update((s) => ({ ...s, cards: rate(s.cards, card, rating) })),
    ownHook: (topic, stop, text) => update((s) => ({ ...s, hooks: { ...s.hooks, [`${topic}/${stop}`]: text } })),
  }), [update]);

  return { state, ...actions };
}

export const stopState = (state, topic, stop) => state.stops[`${topic}/${stop}`] ?? {};
export const doneStops = (state, topic) => Object.entries(state.stops).filter(([key, value]) => value.done && key.startsWith(`${topic}/`)).length;
