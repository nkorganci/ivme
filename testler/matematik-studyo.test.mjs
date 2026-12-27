// Matematik laboratuvarı konu verisi: yapı, görev algılama ve soru üreticileri.
// Her üretici çok sayıda tohumla çalışır; doğru cevap testler/lib/matematik-cozucu.mjs ve lib/cozucu/<konu>.mjs
// içindeki, üreticiden bağımsız kaba kuvvet çözücüsüyle karşılaştırılır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { GROUPS, READY, TOPICS } from '../frontend/src/interactive/math/catalog.js';
import { daysAfter, dealRound, dueCards, hookKey, interleave, isDue, parseKey, quizKey, rate, ratingOf } from '../frontend/src/interactive/math/deck.js';
import { numeric, rngFrom } from '../frontend/src/interactive/math/make.js';
import { WORKED_EXAMS } from '../frontend/src/learn/content/worked-exams.js';
import { SOLVE } from './lib/matematik-cozucu.mjs';

const dir = new URL('../frontend/src/interactive/math/', import.meta.url);
const only = process.env.KONU;
const files = readdirSync(new URL('topics/', dir)).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
const topics = await Promise.all(files.filter((id) => !only || id === only).map(async (id) => (await import(new URL(`topics/${id}.js`, dir))).default));
const solverFile = (id) => new URL(`./lib/cozucu/${id}.mjs`, import.meta.url);
const solvers = Object.fromEntries(await Promise.all(topics.map(async ({ id }) => [id, existsSync(solverFile(id)) ? (await import(solverFile(id))).default : {}])));
const csv = readFileSync(new URL('../veri/sorular-tum.csv', import.meta.url), 'utf8');
const SEEDS = Number(process.env.TOHUM || 240);

/** Dolar işaretleri çift, tanımsız değer yok, JSX kaçışı yok. */
function clean(text, where) {
  assert.equal(typeof text, 'string', `${where}: metin değil`);
  assert.ok(text.trim(), `${where}: boş`);
  assert.equal((text.replace(/\$\$/g, '').match(/\$/g) ?? []).length % 2, 0, `${where}: tek $ → ${text}`);
  assert.ok(!/undefined|NaN|Infinity|\[object/.test(text), `${where}: bozuk değer → ${text}`);
  assert.ok(!/[{}]/.test(text.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, '').replace(/\{\s*…?\s*\}/g, '')), `${where}: $ dışında süslü parantez → ${text}`);
}

test('katalog: 56 konu, tekil kimlikler, durak sayıları dosyalarla aynı', () => {
  assert.equal(TOPICS.length, 56);
  assert.equal(new Set(TOPICS.map((t) => t.id)).size, 56);
  assert.ok(TOPICS.every((t) => GROUPS.some((g) => g.id === t.group)));
  const units = readdirSync(new URL('../frontend/src/learn/content/dersler/', import.meta.url)).map((f) => f.replace('.ders', ''));
  for (const id of units.filter((u) => u !== 'index')) if (/^[a-z-]+$/.test(id)) assert.ok(TOPICS.some((t) => t.id === id) || !READY.length, `${id} katalogda yok`);
  if (!only) assert.deepEqual(READY.map((t) => t.id).sort(), [...files].sort(), 'hazır konular ile dosyalar uyuşmuyor');
  for (const topic of topics) assert.equal(READY.find((t) => t.id === topic.id)?.stops, topic.stops.length, `${topic.id}: durak sayısı`);
});

for (const topic of topics) {
  test(`${topic.id}: yapı ve görevler`, () => {
    const scenes = readFileSync(new URL(`scenes/${topic.id}.jsx`, dir), 'utf8');
    const exported = scenes.slice(scenes.lastIndexOf('export default'));
    for (const id of Object.keys(topic.scenes)) assert.match(exported, new RegExp(`\\b${id}\\b`), `${id} sahnesi dışa aktarılmamış`);
    // Tek ters eğik çizgi metinde kaybolur: "\cdot" ekrana "cdot" diye çıkar. JSX etiketleri (label="…") bunun dışındadır.
    const lost = scenes.replace(/="[^"\n]*"/g, '').match(/.{0,20}(?<!\\)\\(?:cdot|times|div|[dt]?frac|sqrt|approx|pi|theta|alpha|beta|circ|sin|cos|tan|cot|log|ln|lim|int|sum|infty|left|right|text|quad|to|pm|le|ge|ne|mathbb|Rightarrow)(?![a-z]).{0,20}/);
    assert.equal(lost?.[0], undefined, `${topic.id}: sahnede ters eğik çizgi eksik`);
    assert.ok(topic.stops.length >= 3 && topic.patterns.length >= 3, 'en az 3 durak ve 3 kalıp');
    assert.equal(new Set([...topic.stops, ...topic.patterns].map((x) => x.id)).size, topic.stops.length + topic.patterns.length, 'durak/kalıp kimlikleri tekil');
    for (const stop of topic.stops) {
      const at = `${topic.id}/${stop.id}`;
      const scene = topic.scenes[stop.scene];
      assert.ok(scene, `${at}: sahne yok`);
      for (const [name, text] of Object.entries({ title: stop.title, say: stop.wonder.say, ask: stop.wonder.ask, why: stop.wonder.why, mission: stop.mission.say, rule: stop.rule, cue: stop.hook.cue, line: stop.hook.line, means: stop.hook.means, icon: stop.hook.icon })) clean(text, `${at}.${name}`);
      stop.wonder.options.forEach((o) => clean(o, at)); stop.mission.goals.forEach((g) => clean(g.text, at)); (stop.mission.hints ?? []).forEach((h) => clean(h, at));
      assert.ok(stop.wonder.options.length >= 2 && stop.wonder.options[stop.wonder.answer], `${at}: tahmin cevabı`);
      assert.ok(stop.story.length >= 3, `${at}: en az 3 kare`);
      stop.story.forEach((b) => clean(b.say, at));
      const start = { ...scene.initial, ...stop.setup };
      const keys = Object.keys(scene.initial);
      for (const patch of [stop.setup ?? {}, stop.mission.sample, ...stop.story.map((b) => b.set)]) for (const k of Object.keys(patch)) assert.ok(keys.includes(k), `${at}: sahnede olmayan alan ${k}`);
      for (const goal of stop.mission.goals) {
        assert.equal(!!goal.done(start), false, `${at}: görev başlangıçta tamam görünüyor (${goal.text})`);
      }
      const last = stop.mission.goals.at(-1);
      assert.equal(!!last.done({ ...start, ...stop.mission.sample }), true, `${at}: örnek durum son görevi sağlamıyor`);
    }
    for (const p of topic.patterns) for (const key of ['title', 'see', 'move', 'trap']) clean(p[key], `${topic.id}/${p.id}.${key}`);
    for (const r of topic.real) {
      assert.ok(csv.includes(`${r.code},`), `${r.code} soru bankasında yok`);
      assert.ok(!r.stop || topic.stops.some((s) => s.id === r.stop), `${r.code}: durak yok`);
      clean(r.first, `${r.code}: ilk hamle`);
      assert.ok(r.steps?.length || WORKED_EXAMS[r.code], `${r.code}: cevaptan sonra gösterilecek çözüm yok`);
      (r.steps ?? []).forEach((line) => clean(line, r.code));
    }
  });

  const makers = [...topic.stops.map((s) => [s.id, s.check]), ...topic.patterns.map((p) => [p.id, p.make])];
  for (const [id, make] of makers) {
    test(`${topic.id}/${id}: üretici bağımsız çözümle uyuşuyor`, () => {
      const solve = solvers[topic.id][id] ?? SOLVE[`${topic.id}/${id}`];
      assert.ok(solve, 'bağımsız çözücü yazılmamış');
      const stems = new Set();
      for (let seed = 1; seed <= SEEDS; seed += 1) {
        const q = make(rngFrom(seed * 7919));
        const at = `${topic.id}/${id}#${seed}`;
        clean(q.stem, at);
        [...(q.lines ?? []), ...(q.solution ?? []), ...(q.ask ? [q.ask] : []), ...(q.first ? [q.first] : [])].forEach((line) => clean(line, at));
        assert.ok(q.solution?.length, `${at}: çözüm yok`);
        if (q.figure) { clean(q.figure.ariaLabel, `${at}: grafiğin metin karşılığı`); assert.ok(q.figure.items?.length && [q.figure.x, q.figure.y].every((r) => r.length === 2 && r[0] < r[1]), `${at}: grafik eksik`); }
        assert.ok(q.options.length >= 3 && q.options.length <= 5, `${at}: ${q.options.length} şık`);
        assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, `${at}: aynı şık → ${q.options.map((o) => o.text)}`);
        q.options.forEach((o) => { clean(o.text, at); if (o.note) clean(o.note, at); });
        assert.ok(q.answer >= 0, at);
        const expected = solve(q.data, q);
        const same = (value) => (typeof expected === 'number' ? Math.abs(numeric(value) - expected) < 1e-7 : String(value) === String(expected));
        assert.ok(same(q.value), `${at}: beklenen ${JSON.stringify(expected)}, üretilen ${JSON.stringify(q.value)} · ${q.stem}`);
        assert.equal(q.options.filter((o) => same(o.value)).length, 1, `${at}: doğru değer tek şıkta değil`);
        if (q.lab) { const scene = topic.scenes[q.lab.scene]; assert.ok(scene, `${at}: laboratuvar sahnesi`); for (const k of Object.keys(q.lab.state)) assert.ok(k in scene.initial, `${at}: ${k}`); }
        stems.add(q.stem + (q.lines ?? []).join() + q.options.map((o) => o.text).sort().join());
      }
      assert.ok(stems.size >= 8, `yalnız ${stems.size} farklı soru çıkıyor`);
    });
  }
}

test('deste: kart eklenir, aralık açılır, unutulan kart geri gelir', () => {
  const day = 86400000; const at = new Date(2027, 0, 10, 12).getTime();
  let cards = rate({}, hookKey('a', 'x'), ratingOf('first'), at);
  assert.equal(isDue(cards['k:a/x'], at), false, 'yeni bilinen kart aynı gün sorulmaz');
  const firstGap = new Date(cards['k:a/x'].due) - at;
  assert.ok(firstGap >= day / 2);
  cards = rate(cards, 'k:a/x', ratingOf('first'), at + firstGap);
  assert.ok(new Date(cards['k:a/x'].due) - (at + firstGap) > firstGap, 'başarılı tekrarda aralık uzar');
  const lapse = rate(cards, 'k:a/x', ratingOf('miss'), at + firstGap);
  assert.ok(new Date(lapse['k:a/x'].due) < new Date(cards['k:a/x'].due), 'unutulan kart daha erken gelir');
  const saved = JSON.parse(JSON.stringify(cards));
  assert.deepEqual(dueCards(saved, at + 400 * day), ['k:a/x'], 'kayıttan okunan kart da çalışır');
  assert.deepEqual(parseKey(quizKey('konu-adi', 'kalip-1')), { kind: 's', topic: 'konu-adi', id: 'kalip-1' });
});

test('karışık dizilim: aynı konu mümkün oldukça art arda gelmez', () => {
  const list = ['a1', 'a2', 'a3', 'b1', 'b2', 'c1'];
  const out = interleave(list, (x) => x[0]);
  assert.deepEqual([...out].sort(), list);
  assert.ok(out.every((x, i) => !i || x[0] !== out[i - 1][0]), out.join());
});

test('düğmede yazan gün, kart değerlendirilince gerçekten geleceği gündür', () => {
  const at = new Date(2027, 0, 10, 12).getTime(); const day = 86400000;
  const cards = rate(rate({}, 'k:a/x', ratingOf('first'), at), 'k:a/x', ratingOf('first'), at + 3 * day);
  const then = at + 20 * day;
  const gaps = ['miss', 'second', 'first'].map((r) => daysAfter(cards, 'k:a/x', ratingOf(r), then));
  assert.ok(gaps[0] >= 1 && gaps[0] < gaps[1] && gaps[1] < gaps[2], `unuttum < zorlandım < hatırladım: ${gaps}`);
  for (const [i, r] of ['miss', 'second', 'first'].entries()) {
    const next = rate(cards, 'k:a/x', ratingOf(r), then);
    assert.equal(isDue(next['k:a/x'], then + (gaps[i] - 1) * day), false, `${r}: bir gün önce gelmez`);
    assert.equal(isDue(next['k:a/x'], then + gaps[i] * day), true, `${r}: yazan gün gelir`);
  }
});

test('karışık tur: her konudan sırayla bir soru, konu azsa ikinci soruya geçilir', () => {
  assert.deepEqual(dealRound([['a1', 'a2', 'a3'], ['b1', 'b2'], ['c1']], 5), ['a1', 'b1', 'c1', 'a2', 'b2']);
  assert.deepEqual(dealRound([['a1', 'a2'], ['b1']], 6), ['a1', 'b1', 'a2'], 'soru yetmezse elde olan kadar');
  const six = dealRound('abcdefg'.split('').map((x) => [`${x}1`, `${x}2`]), 6);
  assert.equal(new Set(six.map((x) => x[0])).size, 6, 'yeterli konu varsa hepsi ayrı konudan');
  assert.deepEqual(dealRound([], 6), []);
});
