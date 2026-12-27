import { useMemo, useSyncExternalStore } from 'react';
import { api } from '../../api.js';
import { useAuth } from '../../auth.jsx';
import { hookKey, parseKey, quizKey, rate, rateDaily, ratingOf, typeKey } from './deck.js';
import { createRecord } from './record.js';
import { typeStatus } from './types.js';

const PATH = '/api/math-lab/progress';
const VISIT_GAP = 10 * 60_000;
/** Kaydın nerede durduğu, öğrenciye söylenen haliyle. */
export const SAVED = { hesapta: 'İlerlemen hesabında, her cihazda görünür.', bekliyor: 'İlerlemen şimdilik bu cihazda; bağlantı gelince hesabına kaydedilir.', yerel: 'İlerlemen yalnız bu tarayıcıda duruyor.' };

/** Öğrencinin laboratuvardaki işlemleri: durak ilerlemesi, soru tipi sonuçları, kendi kancası ve tekrar kartları. */
const actionsOf = ({ update }) => ({
  visit: (topic, stop) => update(topic, (s) => (s.last?.topic === topic && s.last.stop === stop && Date.now() - s.last.at < VISIT_GAP ? s : { ...s, last: { topic, stop, at: Date.now() } })),
  stop: (topic, stop, patch) => update(topic, (s) => ({ ...s, stops: { ...s.stops, [`${topic}/${stop}`]: { ...s.stops[`${topic}/${stop}`], ...patch, at: Date.now() } } })),
  /** Durak bitti: kanca ve soru kartı desteye girer; ilk aralığı denemenin sonucu belirler. */
  finish: (topic, stop, result) => update(topic, (s) => {
    const id = `${topic}/${stop}`;
    const first = !s.stops[id]?.done;
    const rating = ratingOf(result);
    let { cards } = s;
    if (first) cards = rate(rate(cards, hookKey(topic, stop), rating), quizKey(topic, stop), rating);
    return { ...s, cards, stops: { ...s.stops, [id]: { ...s.stops[id], done: true, at: Date.now() } } };
  }),
  seeType: (topic, id) => update(topic, (s) => (s.types[`${topic}/${id}`] ? s : { ...s, types: { ...s.types, [`${topic}/${id}`]: { at: Date.now(), q: {} } } })),
  /** Tipin banka sorusu sonuçlandı. Her sorunun ilk sonucu kartı planlar; yanlış kalan sonradan çözülürse yalnız kayıt düzelir. */
  typeResult: (topic, id, code, result, plan = true) => update(topic, (s) => {
    const key = `${topic}/${id}`;
    const old = s.types[key]?.q?.[code];
    if (old && old !== 'miss') return s;
    return {
      ...s,
      cards: plan && !old ? rateDaily(s.cards, typeKey(topic, id), result) : s.cards,
      types: { ...s.types, [key]: { ...s.types[key], at: Date.now(), q: { ...s.types[key]?.q, [code]: old && result !== 'miss' ? 'second' : result } } },
    };
  }),
  review: (card, rating) => update(parseKey(card).topic, (s) => ({ ...s, cards: rate(s.cards, card, rating) })),
  ownHook: (topic, stop, text) => update(topic, (s) => {
    const key = `${topic}/${stop}`;
    return (s.hooks[key] ?? '') === text ? s : { ...s, hooks: { ...s.hooks, [key]: text }, hooksAt: { ...s.hooksAt, [key]: Date.now() } };
  }),
});

/** Kullanıcı başına tek kayıt: laboratuvarın bütün sayfaları aynı ilerlemeyi görür. */
const labs = new Map();
function labOf(userId) {
  const id = userId ?? 'anon';
  if (!labs.has(id)) {
    const remote = userId ? {
      load: () => api.get(`${PATH}?expectedUserId=${userId}`),
      save: (topic, state, revision) => api.put(`${PATH}/${topic}`, { state, revision, expectedUserId: userId }),
    } : null;
    const record = createRecord({ key: `ivme:matlab:${id}:v1`, remote });
    labs.set(id, { record, actions: actionsOf(record) });
  }
  return labs.get(id);
}

/** Laboratuvar kaydı: { state, ready, saved } ve işlemler. Tarayıcıda durur, oturum açıksa hesapla eşitlenir. */
export function useMathLab() {
  const { user } = useAuth();
  const { record, actions } = labOf(user?.id);
  const view = useSyncExternalStore(record.subscribe, record.get);
  return useMemo(() => ({ ...view, ...actions }), [view, actions]);
}

export const stopState = (state, topic, stop) => state.stops[`${topic}/${stop}`] ?? {};
export const typeRecord = (state, topic, id) => state.types[`${topic}/${id}`];
/** Konuda pekişen soru tipi sayısı. */
export const firmTypes = (state, topic) => Object.entries(state.types).filter(([key, entry]) => key.startsWith(`${topic}/`) && typeStatus(entry) === 'pekisti').length;
export const doneStops = (state, topic) => Object.entries(state.stops).filter(([key, value]) => value.done && key.startsWith(`${topic}/`)).length;
