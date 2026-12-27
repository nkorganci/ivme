// Laboratuvar kaydı: tarayıcıdaki kopya, hesaptaki kopya ve ikisinin birleşmesi. React içermez; Node testleri aynı dosyayı kullanır.
// Hesaba konu konu yazılır. Birleştirme sıradan bağımsızdır: iki cihaz hangi sırayla yazarsa yazsın aynı sonuca varır, ilerleme silinmez.

export const EMPTY = { stops: {}, types: {}, hooks: {}, hooksAt: {}, cards: {}, last: null };
const CARD = /^([kst]):([^/]+)\/(.+)$/;
const blank = (state) => !state.last && !['stops', 'types', 'hooks', 'cards'].some((name) => Object.keys(state[name]).length);

/** Alan sırasından bağımsız metin: veritabanı aynı nesneyi başka sırayla döndürür. */
const canon = (value) => JSON.stringify(value, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v));
export const samePart = (a, b) => canon(a) === canon(b);

/** Kayıtta izi olan konular. */
export function topicsOf(state) {
  const owner = (key) => key.slice(0, key.indexOf('/'));
  return [...new Set([...['stops', 'types', 'hooks'].flatMap((name) => Object.keys(state[name]).map(owner)), ...Object.keys(state.cards).map((key) => CARD.exec(key)?.[2]), state.last?.topic].filter(Boolean))];
}

/** Genel kayıttan bir konunun payı; hesaba bu gider. */
export function topicPart(state, topic) {
  const start = `${topic}/`;
  const own = (map, value = (v) => v) => Object.fromEntries(Object.entries(map).filter(([key]) => key.startsWith(start)).map(([key, v]) => [key.slice(start.length), value(v, key)]));
  const cards = Object.entries(state.cards).map(([key, card]) => [CARD.exec(key), card]).filter(([hit]) => hit?.[2] === topic).map(([[, kind, , id], card]) => [`${kind}:${id}`, card]);
  const part = { stops: own(state.stops), types: own(state.types), hooks: own(state.hooks, (text, key) => ({ text, at: state.hooksAt[key] ?? 0 })), cards: Object.fromEntries(cards) };
  if (state.last?.topic === topic) part.last = { stop: state.last.stop, at: state.last.at };
  return JSON.parse(JSON.stringify(part));
}

/** Konunun payını genel kayda işler. */
export function withPart(state, topic, part) {
  const add = (map, items = {}, name = (id) => `${topic}/${id}`, value = (v) => v) => ({ ...map, ...Object.fromEntries(Object.entries(items).map(([id, v]) => [name(id), value(v)])) });
  return {
    ...state,
    stops: add(state.stops, part.stops),
    types: add(state.types, part.types),
    hooks: add(state.hooks, part.hooks, undefined, (hook) => hook.text),
    hooksAt: add(state.hooksAt, part.hooks, undefined, (hook) => hook.at),
    cards: add(state.cards, part.cards, (id) => `${id.slice(0, 2)}${topic}/${id.slice(2)}`),
    last: part.last && part.last.at > (state.last?.at ?? 0) ? { topic, ...part.last } : state.last,
  };
}

/** İki kayıttan yenisi; aynı anda yazılmışsa her cihazda aynısı seçilsin diye yazılışça büyük olan. */
const newer = (time) => (a, b) => { const gap = time(a) - time(b); return gap > 0 || (gap === 0 && canon(a) >= canon(b)) ? a : b; };
const latest = newer((x) => x.at ?? 0);
const freshCard = newer((card) => Date.parse(card.last_review ?? card.due) || 0);
const join = (a = {}, b = {}, pick) => { const out = { ...a }; for (const [key, value] of Object.entries(b)) out[key] = key in out ? pick(out[key], value) : value; return out; };
/** Biten durak bitmiş kalır; öbür alanlar son yazılandan gelir. */
const joinStop = ({ done: a, ...x }, { done: b, ...y }) => ({ ...latest(x, y), ...(a || b ? { done: true } : {}) });
/** Bir cihazda ilk denemede çözülen, öbüründe kaçırılan soru "ikinci denemede" sayılır. */
const joinType = (a, b) => ({ at: Math.max(a.at ?? 0, b.at ?? 0), q: join(a.q, b.q, (x, y) => (x === y ? x : 'second')) });

export function mergePart(a, b) {
  const last = a.last && b.last ? latest(a.last, b.last) : a.last ?? b.last;
  return { stops: join(a.stops, b.stops, joinStop), types: join(a.types, b.types, joinType), hooks: join(a.hooks, b.hooks, latest), cards: join(a.cards, b.cards, freshCard), ...(last ? { last } : {}) };
}

const AWAY = 60_000; // bu kadar uzak kalınca öbür cihazda yazılanlar yeniden okunur
const REFUSED = [400, 413];

/**
 * Bir öğrencinin kaydı. remote: { load(), save(konu, pay, sürüm) }; oturum yoksa null.
 * Değişiklik önce tarayıcıya yazılır, kısa süre sonra yalnız o konu hesaba gönderilir. Gönderilemeyen kayıp olmaz: sonraki okumada fark yeniden bulunur.
 * Görünüm: { state, ready, saved }. ready: yeni cihazda hesaptaki kayıt gelene kadar false. saved: 'hesapta', 'bekliyor', 'yerel'; ilk sonuçtan önce null.
 */
export function createRecord({ key, remote = null, storage = globalThis.localStorage, delay = 1500 }) {
  let memory = EMPTY; // depolama kapalıysa kayıt bu sayfada durur
  const read = () => { try { const text = storage.getItem(key); if (text) return { ...EMPTY, ...JSON.parse(text) }; } catch { /* kapalı ya da bozuk depolama */ } return memory; };
  const write = (state) => { memory = state; try { storage.setItem(key, JSON.stringify(state)); } catch { /* özel kip */ } };

  const known = new Map(); // konu → { revision, part }: hesaptaki son bilinen hali
  const waiting = new Set(); // hesaba gönderilecek konular
  const refused = new Set(); // sunucunun kabul etmediği konular; sayfa yenilenene kadar yeniden denenmez
  const listeners = new Set();
  let view = { state: read(), ready: !remote || !blank(read()), saved: remote ? null : 'yerel' };
  let loadedAt = 0; let timer; let running = null; let failures = 0; let open = false;

  const publish = (patch) => {
    if (Object.entries(patch).every(([name, value]) => view[name] === value)) return;
    view = { ...view, ...patch };
    for (const listener of listeners) listener();
  };
  const schedule = (ms) => { clearTimeout(timer); if (open) timer = setTimeout(flush, ms); };
  const mine = (state, topic) => mergePart(known.get(topic)?.part ?? {}, topicPart(state, topic));

  async function pull() {
    const { topics } = await remote.load();
    let state = read(); known.clear();
    for (const [topic, { state: part, revision }] of Object.entries(topics)) {
      known.set(topic, { revision, part });
      state = withPart(state, topic, mine(state, topic));
    }
    write(state); loadedAt = Date.now();
    for (const topic of topicsOf(state)) if (!samePart(mine(state, topic), known.get(topic)?.part)) waiting.add(topic);
    publish({ state, ready: true });
  }

  async function push() {
    let clashes = 0;
    while (waiting.size) {
      const [topic] = waiting; waiting.delete(topic); // gönderim sürerken gelen değişiklik konuyu yeniden sıraya koyar
      const old = known.get(topic); const part = mine(read(), topic);
      if (refused.has(topic) || (old && samePart(part, old.part))) continue;
      try {
        const { revision } = await remote.save(topic, part, old?.revision ?? 0);
        known.set(topic, { revision, part });
      } catch (error) {
        if (REFUSED.includes(error.status)) { refused.add(topic); continue; }
        waiting.add(topic);
        clashes += 1;
        if (error.status !== 409 || clashes > 5) throw error;
        await pull();
      }
    }
  }

  /** Bekleyenleri hemen gönderir; sürüyorsa aynı işi bekler. */
  function flush() {
    clearTimeout(timer);
    if (!open) return Promise.resolve();
    running ??= (async () => {
      try {
        if (!loadedAt) await pull();
        await push();
        failures = 0;
        publish({ saved: refused.size ? 'bekliyor' : 'hesapta' });
      } catch (error) {
        const closed = error.status === 401 || error.status === 403;
        if (closed) open = false; // sayfa yeniden açılınca bir kez daha denenir
        failures += 1;
        publish({ ready: true, saved: closed ? 'yerel' : 'bekliyor' });
        schedule(Math.min(AWAY, 2500 * 2 ** failures));
      } finally { running = null; }
    })();
    return running;
  }

  const page = globalThis.document;
  const seen = () => { if (page.visibilityState === 'visible') { if (Date.now() - loadedAt > AWAY) loadedAt = 0; flush(); } else if (waiting.size) flush(); };
  function subscribe(listener) {
    listeners.add(listener);
    if (listeners.size === 1 && remote) {
      open = true;
      page?.addEventListener('visibilitychange', seen); globalThis.addEventListener?.('online', flush);
      if (Date.now() - loadedAt > AWAY) loadedAt = 0;
      flush();
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size || !remote) return;
      page?.removeEventListener('visibilitychange', seen); globalThis.removeEventListener?.('online', flush);
      const close = () => { if (!listeners.size) { open = false; clearTimeout(timer); } };
      if (waiting.size) flush().finally(close); else close();
    };
  }

  return {
    subscribe,
    get: () => view,
    flush,
    /** Kaydı değiştirir. Başka sekmede yazılmış ilerleme silinmesin diye her yazmadan önce yeniden okunur. */
    update(topic, change) {
      const old = read();
      const state = change(old);
      if (state === old) return;
      write(state);
      if (remote) waiting.add(topic);
      publish({ state });
      schedule(delay);
    },
  };
}
