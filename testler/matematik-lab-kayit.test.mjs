// Matematik laboratuvarı kaydının hesapla eşitlenmesi: birleştirme kuralları, iki cihaz, kopan bağlantı, çakışan yazma.
// Sunucu burada bellektedir; gerçek uç MathLabProgressTest içinde denenir.
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRecord, EMPTY, mergePart, samePart, topicPart, topicsOf, withPart } from '../frontend/src/interactive/math/record.js';
import { int, pick, rngFrom } from '../frontend/src/interactive/math/make.js';

const KEY = 'ivme:matlab:7:v1';
/** localStorage benzeri depo. */
const shelf = (start) => { const map = new Map(start ? [[KEY, JSON.stringify(start)]] : []); return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v), state: () => JSON.parse(map.get(KEY) ?? 'null') }; };
const fail = (status) => Object.assign(Error(`durum ${status}`), { status });
/** Alan sırasını bozar: veritabanı da nesneyi yazıldığı sırayla döndürmez. */
const reorder = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, reorder(x)])) : v);
function server() {
  const rows = new Map(); const log = [];
  const api = {
    rows, log, down: null, before: null,
    async load() { log.push('oku'); if (api.down) throw fail(api.down); return { topics: Object.fromEntries([...rows].map(([topic, row]) => [topic, { revision: row.revision, state: reorder(JSON.parse(row.state)) }])) }; },
    async save(topic, part, revision) {
      log.push(`yaz ${topic}`); await api.before?.(topic); if (api.down) throw fail(api.down);
      if (api.reject === topic) throw fail(400);
      if ((rows.get(topic)?.revision ?? 0) !== revision) throw fail(409);
      rows.set(topic, { revision: revision + 1, state: JSON.stringify(part) }); return { revision: revision + 1 };
    },
  };
  return api;
}
const open = [];
afterEach(() => { for (const leave of open.splice(0)) leave(); });
/** Açık sayfası olan cihaz; sayfa sınama bitince kapanır. */
function device(remote, start, { delay = 60_000, storage = shelf(start) } = {}) {
  const record = createRecord({ key: KEY, remote, storage, delay }); let paints = 0;
  const leave = record.subscribe(() => { paints += 1; }); open.push(leave);
  return { record, storage, leave, paints: () => paints };
}
const stop = (topic, id, patch, at) => [topic, (s) => ({ ...s, stops: { ...s.stops, [`${topic}/${id}`]: { ...s.stops[`${topic}/${id}`], ...patch, at } } })];
const answer = (topic, type, code, result, at) => [topic, (s) => { const key = `${topic}/${type}`; return { ...s, types: { ...s.types, [key]: { at, q: { ...s.types[key]?.q, [code]: result } } } }; }];

function randomPart(rng) {
  const some = (names, make) => Object.fromEntries(names.filter(() => rng() < 0.6).map((name) => [name, make()])); const at = () => int(rng, 1, 4);
  return {
    stops: some(['a', 'b', 'c'], () => ({ at: at(), guess: int(rng, 0, 2), ...(rng() < 0.5 ? { done: true } : {}) })),
    types: some(['x', 'y'], () => ({ at: at(), q: some(['q1', 'q2', 'q3'], () => pick(rng, ['first', 'second', 'miss'])) })),
    hooks: some(['a', 'b'], () => ({ text: pick(rng, ['bir', 'iki', '']), at: at() })),
    cards: some(['k:a', 's:a', 't:x'], () => ({ due: `2027-01-0${int(rng, 1, 9)}T09:00:00.000Z`, stability: int(rng, 1, 9) / 7, last_review: `2027-01-0${int(rng, 1, 3)}T08:00:00.000Z` })),
    ...(rng() < 0.5 ? { last: { stop: pick(rng, ['a', 'b']), at: at() } } : {}),
  };
}

test('birleştirme: sıra, gruplama ve yineleme sonucu değiştirmez', () => {
  const rng = rngFrom(11);
  for (let i = 0; i < 400; i += 1) {
    const [a, b, c] = [randomPart(rng), randomPart(rng), randomPart(rng)];
    assert.ok(samePart(mergePart(a, b), mergePart(b, a)), 'a+b = b+a');
    assert.ok(samePart(mergePart(mergePart(a, b), c), mergePart(a, mergePart(b, c))), '(a+b)+c = a+(b+c)');
    assert.ok(samePart(mergePart(a, a), mergePart(a, {})), 'a+a = a');
    assert.ok(samePart(mergePart(mergePart(a, b), b), mergePart(a, b)), 'yeniden eklemek değiştirmez');
    for (const id of Object.keys(a.stops)) if (a.stops[id].done) assert.ok(mergePart(a, b).stops[id].done, 'biten durak geri açılmaz');
  }
});

test('birleştirme: sorunun sonucu ve kart', () => {
  const q = (x, y) => mergePart({ types: { t: { at: 1, q: { k: x } } } }, { types: { t: { at: 2, q: { k: y } } } }).types.t.q.k;
  assert.deepEqual([q('first', 'first'), q('first', 'miss'), q('miss', 'second'), q('miss', 'miss')], ['first', 'second', 'second', 'miss']);
  const [old, young] = ['2027-01-01T00:00:00.000Z', '2027-01-05T00:00:00.000Z'].map((last_review) => ({ due: '2027-02-01T00:00:00.000Z', last_review }));
  assert.equal(mergePart({ cards: { 'k:a': young } }, { cards: { 'k:a': old } }).cards['k:a'], young);
});

test('konu payı: ayrılıp geri konunca aynı kayıt; öbür konuya dokunmaz', () => {
  const state = { ...EMPTY, stops: { 'turev/egim': { done: true, at: 5 }, 'turev-uygulamalari/kutu': { at: 6 } }, types: { 'turev/kural': { at: 7, q: { 'AYT-1': 'first' } } }, hooks: { 'turev/egim': 'eğim = hız' }, hooksAt: { 'turev/egim': 9 }, cards: { 'k:turev/egim': { due: '2027-01-01' }, 's:turev-uygulamalari/kutu': { due: '2027-01-02' } }, last: { topic: 'turev', stop: 'egim', at: 9 } };
  assert.deepEqual(topicsOf(state).sort(), ['turev', 'turev-uygulamalari']);
  const part = topicPart(state, 'turev');
  assert.deepEqual(part, { stops: { egim: { done: true, at: 5 } }, types: { kural: { at: 7, q: { 'AYT-1': 'first' } } }, hooks: { egim: { text: 'eğim = hız', at: 9 } }, cards: { 'k:egim': { due: '2027-01-01' } }, last: { stop: 'egim', at: 9 } });
  assert.deepEqual(topicsOf(state).reduce((all, topic) => withPart(all, topic, topicPart(state, topic)), EMPTY), state);
  assert.deepEqual(withPart(EMPTY, 'turev', part).last, state.last);
});

test('tarayıcıda biriken eski kayıt hesaba taşınır, ikinci açılışta yeniden yazılmaz', async () => {
  const remote = server(); const before = { stops: { 'limit/yaklas': { done: true, at: 3 } }, hooks: { 'limit/yaklas': 'kapıya kadar' }, cards: {}, last: { topic: 'limit', stop: 'yaklas', at: 3 } };
  const first = device(remote, before); await first.record.flush();
  assert.equal(first.record.get().saved, 'hesapta');
  assert.deepEqual(JSON.parse(remote.rows.get('limit').state).hooks, { yaklas: { text: 'kapıya kadar', at: 0 } });
  const again = device(remote, first.storage.state()); await again.record.flush();
  assert.deepEqual(remote.log, ['oku', 'yaz limit', 'oku'], 'alan sırası değişse de fark sayılmaz');
});

test('yeni cihaz: hesaptaki kayıt gelene kadar bekler, sonra kaldığı yeri bilir', async () => {
  const remote = server(); const old = device(remote);
  old.record.update(...stop('limit', 'yaklas', { done: true }, 3)); await old.record.flush();
  const fresh = device(remote);
  assert.equal(fresh.record.get().ready, false);
  await fresh.record.flush();
  assert.equal(fresh.record.get().ready, true);
  assert.deepEqual(fresh.record.get().state.stops, { 'limit/yaklas': { done: true, at: 3 } });
  assert.deepEqual(fresh.storage.state().stops, fresh.record.get().state.stops);
  assert.equal(device(remote, fresh.storage.state()).record.get().ready, true, 'kaydı olan cihaz beklemez');
});

test('iki cihaz aynı konuya yazarsa ikisinin ilerlemesi de kalır', async () => {
  const remote = server(); const a = device(remote); const b = device(remote);
  await Promise.all([a.record.flush(), b.record.flush()]);
  a.record.update(...stop('limit', 'yaklas', { done: true }, 5)); a.record.update(...answer('limit', 'grafik', 'q1', 'first', 6)); await a.record.flush();
  b.record.update(...stop('limit', 'iki-yan', { done: true }, 7)); b.record.update(...answer('limit', 'grafik', 'q2', 'miss', 8)); await b.record.flush();
  assert.deepEqual(remote.log.slice(2), ['yaz limit', 'yaz limit', 'oku', 'yaz limit'], 'eski sürümle yazılamadı, okuyup birleştirdi');
  const both = JSON.parse(remote.rows.get('limit').state);
  assert.deepEqual(Object.keys(both.stops).sort(), ['iki-yan', 'yaklas']); assert.deepEqual(both.types.grafik.q, { q1: 'first', q2: 'miss' });
  a.record.update(...answer('limit', 'grafik', 'q2', 'second', 9)); await a.record.flush();
  assert.ok(samePart(JSON.parse(remote.rows.get('limit').state), topicPart(a.record.get().state, 'limit')));
});

test('bağlantı yokken çalışma sürer; dönünce hesaba yazılır', async () => {
  const remote = server(); const { record, storage } = device(remote); await record.flush();
  remote.down = 503;
  record.update(...stop('limit', 'yaklas', { done: true }, 5)); await record.flush();
  assert.equal(record.get().saved, 'bekliyor'); assert.equal(record.get().state.stops['limit/yaklas'].done, true); assert.equal(storage.state().stops['limit/yaklas'].done, true);
  assert.equal(remote.rows.size, 0);
  remote.down = null; await record.flush();
  assert.equal(record.get().saved, 'hesapta'); assert.equal(remote.rows.size, 1);
});

test('sayfa kapandıysa bekleyen değişiklik sonraki açılışta bulunur', async () => {
  const remote = server(); const old = device(remote); await old.record.flush(); remote.down = 0;
  old.record.update(...stop('limit', 'yaklas', { done: true }, 5)); old.leave(); await old.record.flush(); remote.down = null;
  const next = device(remote, old.storage.state()); await next.record.flush();
  assert.equal(JSON.parse(remote.rows.get('limit').state).stops.yaklas.done, true);
});

test('gönderim sürerken gelen değişiklik de aynı turda gider', async () => {
  const remote = server(); const { record } = device(remote); await record.flush();
  remote.before = () => { remote.before = null; record.update(...stop('limit', 'iki-yan', { done: true }, 6)); };
  record.update(...stop('limit', 'yaklas', { done: true }, 5)); await record.flush();
  assert.deepEqual(Object.keys(JSON.parse(remote.rows.get('limit').state).stops), ['yaklas', 'iki-yan']);
});

test('kabul edilmeyen konu öbürlerini durdurmaz', async () => {
  const remote = server(); remote.reject = 'limit'; const { record } = device(remote); await record.flush();
  record.update(...stop('limit', 'yaklas', { done: true }, 5)); record.update(...stop('turev', 'egim', { done: true }, 6)); await record.flush();
  assert.deepEqual([...remote.rows.keys()], ['turev']); assert.equal(record.get().saved, 'bekliyor');
});

test('izin yoksa kayıt yalnız tarayıcıda kalır; oturumsuz kullanımda sunucu aranmaz', async () => {
  const remote = server(); remote.down = 403; const { record } = device(remote, null); await record.flush();
  assert.deepEqual([record.get().saved, record.get().ready], ['yerel', true]);
  record.update(...stop('limit', 'yaklas', { done: true }, 5)); await record.flush();
  assert.deepEqual(remote.log, ['oku'], 'reddedilen istek yinelenmez');
  const alone = device(null); alone.record.update(...stop('limit', 'yaklas', { done: true }, 5)); await alone.record.flush();
  assert.deepEqual([alone.record.get().saved, alone.record.get().ready, alone.storage.state().stops['limit/yaklas'].done], ['yerel', true, true]);
});

test('depolama kapalıysa kayıt sayfa açıkken kaybolmaz ve hesaba yine yazılır', async () => {
  const remote = server(); const closed = { getItem() { throw Error('kapalı'); }, setItem() { throw Error('kapalı'); } };
  const { record } = device(remote, null, { storage: closed }); await record.flush();
  record.update(...stop('limit', 'yaklas', { done: true }, 5)); record.update(...stop('limit', 'iki-yan', { done: true }, 6)); await record.flush();
  assert.deepEqual(Object.keys(record.get().state.stops), ['limit/yaklas', 'limit/iki-yan']);
  assert.deepEqual(Object.keys(JSON.parse(remote.rows.get('limit').state).stops), ['yaklas', 'iki-yan']);
});

test('değişmeyen kayıt ne yazılır ne yeniden çizilir; kısa aralıkla gelen değişiklikler tek istekte gider', async () => {
  const remote = server(); const { record, paints } = device(remote, null, { delay: 5 }); await record.flush(); const drawn = paints();
  record.update('limit', (s) => s); assert.equal(paints(), drawn);
  record.update(...stop('limit', 'yaklas', { guess: 1 }, 5)); record.update(...stop('limit', 'yaklas', { done: true }, 6));
  await new Promise((done) => { setTimeout(done, 40); });
  assert.deepEqual(remote.log, ['oku', 'yaz limit']); assert.deepEqual(JSON.parse(remote.rows.get('limit').state).stops.yaklas, { guess: 1, done: true, at: 6 });
});
