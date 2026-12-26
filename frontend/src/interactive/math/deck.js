// Tekrar destesi: kanca (k:), soru (s:) ve soru tipi (t:) kartları FSRS ile planlanır. Soru kartı yeni sayılarla, tip kartı yeni bir banka sorusuyla gelir.
import { cardDueDay, newCard, RATING, reviewCard } from '../../learn/engine/cards.js';
import { dayKey, daysBetween } from '../../learn/engine/dates.js';

export const hookKey = (topic, stop) => `k:${topic}/${stop}`;
export const quizKey = (topic, id) => `s:${topic}/${id}`;
export const typeKey = (topic, id) => `t:${topic}/${id}`;
export function parseKey(key) {
  const [, kind, topic, id] = /^([kst]):([^/]+)\/(.+)$/.exec(key) ?? [];
  return { kind, topic, id };
}

/** Denemeden değerlendirme: ilk seferde doğru → iyi, ikinci denemede doğru → zor, bulunamadı → yeniden. */
export const ratingOf = (result) => (result === 'first' ? RATING.good : result === 'second' ? RATING.hard : RATING.again);

/** Kartı değerlendirir; destede yoksa önce ekler. */
export function rate(cards, key, rating, at = Date.now()) {
  return { ...cards, [key]: reviewCard(cards[key] ?? newCard(at), at, rating) };
}

/** Aynı gün çözülen ek sorular aralığı şişirmez: günün ilk sonucu planlar, yalnız kaçırılan soru kartı geri çağırır. */
export function rateDaily(cards, key, result, at = Date.now()) {
  const last = cards[key]?.last_review;
  if (last && result !== 'miss' && dayKey(new Date(last)) === dayKey(new Date(at))) return cards;
  return rate(cards, key, ratingOf(result), at);
}

/** Bu değerlendirme verilirse kart kaç gün sonra gelir? Düğmede gerçek aralık yazsın diye. */
export const daysAfter = (cards, key, rating, at = Date.now()) => daysBetween(dayKey(new Date(at)), cardDueDay(rate(cards, key, rating, at)[key]));

export const isDue = (card, at = Date.now()) => cardDueDay(card) <= dayKey(new Date(at));

/** Bugünün kartları: en çok gecikenler önce seçilir, sonra aynı konu art arda gelmeyecek biçimde dizilir. */
export function dueCards(cards, at = Date.now(), limit = 12) {
  const due = Object.entries(cards).filter(([, card]) => isDue(card, at))
    .sort((a, b) => new Date(a[1].due) - new Date(b[1].due)).slice(0, limit).map(([key]) => key);
  return interleave(due, (key) => parseKey(key).topic);
}

/** Karışık tur: destelerden sırayla birer öğe alınır; hepsi bitmeden aynı konuya dönülmez. */
export function dealRound(decks, limit) {
  const out = [];
  for (let i = 0; out.length < limit && decks.some((deck) => i < deck.length); i += 1) for (const deck of decks) if (i < deck.length && out.length < limit) out.push(deck[i]);
  return out;
}

/** Aynı gruptan öğeleri elden geldiğince birbirinden ayırır (karışık çalışma). */
export function interleave(list, groupOf) {
  const buckets = new Map();
  for (const item of list) {
    const group = groupOf(item);
    if (!buckets.has(group)) buckets.set(group, []);
    buckets.get(group).push(item);
  }
  const out = [];
  let previous = null;
  while (out.length < list.length) {
    const ready = [...buckets.entries()].filter(([, items]) => items.length).sort((a, b) => b[1].length - a[1].length);
    const [group, items] = ready.find(([name]) => name !== previous) ?? ready[0];
    out.push(items.shift());
    previous = group;
  }
  return out;
}
