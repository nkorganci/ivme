// Matematik laboratuvarı soru tipleri: yazılar, banka kodlarının tiplere dağılımı ve ilerleme kuralları.
// Kodların uygulamada gerçekten açıldığını matematik-studyo-ui.mjs --tipler denetler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { READY } from '../frontend/src/interactive/math/catalog.js';
import { parseKey, rateDaily, typeKey } from '../frontend/src/interactive/math/deck.js';
import { rngFrom, shuffle } from '../frontend/src/interactive/math/make.js';
import { buildTypes, byStop, moveChoices, nextLevel, nextQuestion, parseCode, spotRound, typeStatus } from '../frontend/src/interactive/math/types.js';

const dir = new URL('../frontend/src/interactive/math/', import.meta.url);
const json = (path) => JSON.parse(readFileSync(new URL(path, dir), 'utf8'));
const ids = readdirSync(new URL('types/', dir)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
const all = await Promise.all(ids.map(async (id) => ({ id, topic: (await import(new URL(`topics/${id}.js`, dir))).default, data: (await import(new URL(`types/${id}.js`, dir))).default, codes: json(`types/kodlar/${id}.json`) })));
const lines = (text) => text.split(' ');

function clean(text, where) {
  assert.equal(typeof text, 'string', `${where}: metin değil`);
  assert.ok(text.trim() && !/undefined|\u00ad/.test(text), `${where}: boş ya da bozuk`);
  assert.equal((text.match(/\$/g) ?? []).length % 2, 0, `${where}: tek $ → ${text}`);
  assert.ok(!/[{}]/.test(text.replace(/\$[^$]*\$/g, '')), `${where}: $ dışında süslü parantez → ${text}`);
}

test('her konunun soru tipleri yazılı', () => {
  assert.deepEqual([...ids].sort(), READY.map((t) => t.id).sort());
});

test('tip yazıları konu dosyalarıyla uyuşuyor', () => {
  for (const { id, topic, data, codes } of all) {
    clean(data.idea, `${id}: konunun mantığı`);
    assert.ok(data.types.length >= 5, `${id}: en az 5 tip`);
    assert.equal(new Set(data.types.map((t) => t.id)).size, data.types.length, `${id}: tip kimlikleri tekil`);
    assert.deepEqual(Object.keys(codes).sort(), data.types.map((t) => t.id).sort(), `${id}: yazı ile kod dosyası`);
    const makers = [...topic.patterns, ...topic.stops].map((x) => x.id);
    for (const type of data.types) {
      const at = `${id}/${type.id}`;
      for (const key of ['title', 'see', 'move', 'why', 'hook', 'tip', 'trap']) clean(type[key], `${at}.${key}`);
      assert.ok(type.hook.length <= 60, `${at}: kanca kısa olmalı (${type.hook.length})`);
      assert.ok(topic.stops.some((s) => s.id === type.stop), `${at}: durak ${type.stop} yok`);
      for (const maker of [type.pattern ?? []].flat()) assert.ok(makers.includes(maker), `${at}: üretici ${maker} yok`);
      for (const near of type.near ?? []) assert.ok(data.types.some((t) => t.id === near), `${at}: yakın tip ${near} yok`);
      assert.ok(type.sample.steps.length >= 2, `${at}: örnek çözüm adımları`);
      type.sample.steps.forEach((line) => clean(line, `${at} adım`));
      assert.ok(lines(codes[type.id]).some((line) => parseCode(line)?.code === type.sample.code), `${at}: örnek soru ${type.sample.code} bu tipin listesinde değil`);
      if (type.show) { assert.ok(topic.scenes[type.scene], `${at}: sahne`); const keys = Object.keys(topic.scenes[type.scene].initial); for (const beat of [{ set: type.setup ?? {}, say: 'x' }, ...type.show]) { clean(beat.say, at); for (const k of Object.keys(beat.set)) assert.ok(keys.includes(k), `${at}: sahnede olmayan alan ${k}`); } }
    }
    const linked = new Set(data.types.flatMap((t) => t.pattern ?? []));
    for (const p of topic.patterns) assert.ok(linked.has(p.id), `${id}: ${p.id} üreticisi hiçbir tipe bağlı değil`);
  }
});

test('her banka sorusu tek tipte; konunun bütün çıkmış soruları bir tipte', () => {
  const owner = new Map();
  for (const { id, topic, codes } of all) {
    const here = new Set();
    for (const [type, text] of Object.entries(codes)) {
      const levels = lines(text).map((line) => { const q = parseCode(line); assert.ok(q, `${id}/${type}: bozuk satır ${line}`); assert.ok(!here.has(q.code), `${id}: ${q.code} iki tipte`); here.add(q.code); return q.level; });
      assert.deepEqual(levels, [...levels].sort(), `${id}/${type}: sorular kolaydan zora sıralı değil`);
      for (const line of lines(text)) { const { code, level } = parseCode(line); if (level === 4) continue; assert.ok(!owner.has(code), `${code}: hem ${owner.get(code)} hem ${id}/${type}`); owner.set(code, `${id}/${type}`); }
    }
    for (const r of topic.real) assert.ok(here.has(r.code), `${id}: çıkmış soru ${r.code} hiçbir tipte değil`);
  }
});

test('tipler konunun durak sırasıyla kümelenir, hiçbiri kaybolmaz', () => {
  for (const { id, topic, data } of all) {
    const groups = byStop(data.types, topic.stops);
    assert.deepEqual(groups.flatMap((g) => g.types.map((t) => t.id)).sort(), data.types.map((t) => t.id).sort(), id);
    assert.deepEqual(groups.map((g) => g.stop.id), topic.stops.map((s) => s.id).filter((s) => data.types.some((t) => t.stop === s)), `${id}: küme sırası`);
  }
});

test('ana sayfadaki tip ve soru sayıları dosyalarla aynı', () => {
  const expected = Object.fromEntries(all.map(({ id, data, codes }) => [id, [data.types.length, buildTypes(data, codes).types.reduce((n, t) => n + t.questions.length, 0)]]));
  assert.deepEqual(json('types/kodlar/ozet.json'), expected);
  for (const f of readdirSync(new URL('types/kodlar/', dir))) assert.ok(f === 'ozet.json' || existsSync(new URL(`types/${f.replace('.json', '.js')}`, dir)), `${f}: yazısı yok`);
});

test('ilk hamle seçenekleri: tek doğru, birbirinden farklı üç hamle', () => {
  const mix = (seed) => { const rng = rngFrom(seed); return (list) => shuffle(rng, list); };
  for (const { id, data } of all) for (const [i, type] of data.types.entries()) {
    const options = moveChoices(type, data.types, mix(i + 1));
    assert.equal(options.length, 3, `${id}/${type.id}: ${options.length} seçenek`);
    assert.equal(options.filter((o) => o.ok).length, 1);
    assert.equal(new Set(options.map((o) => o.text)).size, 3, `${id}/${type.id}: aynı hamle iki kez`);
  }
});

const sample = { id: 'a', levels: [1, 2, 3], questions: ['x1:1d', 'x2:1g', 'y1:2d', 'z1:3s'].map(parseCode) };

test('sıradaki soru: önce istenen düzey, sonra üst, sonra alt, en son yanlış kalan', () => {
  assert.equal(nextQuestion(sample, undefined, 1).code, 'x1');
  assert.equal(nextQuestion(sample, { q: { x1: 'first' } }, 1).code, 'x2');
  assert.equal(nextQuestion(sample, { q: { x1: 'first', x2: 'miss' } }, 1).code, 'y1');
  assert.equal(nextQuestion(sample, { q: { z1: 'first' } }, 3).code, 'y1', 'üst düzey kalmadıysa en yakın alt düzey');
  assert.equal(nextQuestion(sample, { q: { x1: 'first', x2: 'miss', y1: 'second', z1: 'first' } }, 1).code, 'x2');
  assert.equal(nextQuestion(sample, { q: { x1: 'first', x2: 'second', y1: 'second', z1: 'first' } }, 1), null);
});

test('düzey: iki ilk deneme doğrusu yükseltir, iki kaçırma indirir', () => {
  assert.equal(nextLevel(sample, 1, ['first']), 1);
  assert.equal(nextLevel(sample, 1, ['first', 'first']), 2);
  assert.equal(nextLevel(sample, 3, ['first', 'first']), 3);
  assert.equal(nextLevel(sample, 2, ['miss', 'miss']), 1);
  assert.equal(nextLevel(sample, 2, ['first', 'miss']), 2);
});

test('durum: görüldü, çözüldü, üç ilk deneme doğrusuyla pekişti', () => {
  assert.equal(typeStatus(undefined), 'yeni');
  assert.equal(typeStatus({ q: {} }), 'goruldu');
  assert.equal(typeStatus({ q: { a: 'miss' } }), 'goruldu');
  assert.equal(typeStatus({ q: { a: 'second' } }), 'cozuldu');
  assert.equal(typeStatus({ q: { a: 'first', b: 'first', c: 'first' } }), 'pekisti');
});

test('bakışta tanı turu: her tipten en çok bir soru, görülmemiş olan önce', () => {
  const rng = rngFrom(5);
  const types = all[0].data.types.map((t) => buildTypes({ types: [t] }, all[0].codes).types[0]);
  const full = types.find((t) => t.questions.filter((q) => q.level <= 3).length >= 2);
  const seen = Object.fromEntries(full.questions.filter((q) => q.level <= 3).slice(1).map((q) => [q.code, 'first']));
  const round = spotRound(types, (id) => (id === full.id ? { q: seen } : undefined), (list) => shuffle(rng, list), 99);
  assert.equal(new Set(round.map((x) => x.type.id)).size, round.length);
  assert.equal(round.find((x) => x.type.id === full.id).question.code, full.questions.find((q) => q.level <= 3).code);
});

test('tip kartı günde bir kez ilerler; kaçırılan soru aynı gün geri çağırır', () => {
  const at = new Date(2027, 0, 10, 12).getTime(); const key = typeKey('konu', 'tip');
  assert.deepEqual(parseKey(key), { kind: 't', topic: 'konu', id: 'tip' });
  const one = rateDaily({}, key, 'first', at);
  const two = rateDaily(one, key, 'first', at + 3600000);
  assert.equal(two, one, 'aynı gün ikinci doğru aralığı büyütmez');
  const miss = rateDaily(one, key, 'miss', at + 7200000);
  assert.ok(new Date(miss[key].due) < new Date(one[key].due), 'kaçırınca kart erken gelir');
});
