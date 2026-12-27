// Matematik laboratuvarındaki yazılı eşitlikler tutuyor mu? Durak ve tip yazıları, örnek çözümler, çıkmış soru adımları
// ve üreticilerin çok sayıda tohumla yazdığı soru ile çözümler hesaplanır. KONU=<id> tek konu, TOHUM=<sayı> üretici tohumu.
// Sahnelerin canlı cümlelerini matematik-studyo-sahne.mjs denetler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { READY } from '../frontend/src/interactive/math/catalog.js';
import { about, eq, equals, mark, rngFrom, roughly } from '../frontend/src/interactive/math/make.js';
import { equalities, value } from './lib/esitlik.mjs';

const dir = new URL('../frontend/src/interactive/math/', import.meta.url);
const load = async (path) => (await import(new URL(path, dir))).default;
const SEEDS = Number(process.env.TOHUM || 60);
/** Yanlış olduğunu öğretmek için bilerek yazılan eşitlikler. */
const FALSE_ON_PURPOSE = new Set(['7! - 6! = 6!', '2 = 1', '3 = 5', '6 = 3', '4 = 5', '-0{,}5 = 0{,}5', '-1 = 1', '3^2 = 6', '\\sqrt{1} = -1', '\\sqrt{2} + \\sqrt{8} = \\sqrt{10}', '\\dfrac{1}{2} + \\dfrac{1}{3} = \\dfrac{2}{5}', '\\pi = 180']);
/** Sorusu yanlış önerme gösteren üreticiler. */
const FALSE_IN_QUESTION = new Set(['ispat-yontemleri/adim', 'onermeler/sayisal']);

test('hesaplayıcı: sayısal ifadeyi bulur, harfli ifadeyi atlar', () => {
  for (const [tex, expected] of [['1{,}33 \\cdot 3', 3.99], ['\\dfrac{2^3}{6}', 8 / 6], ['-\\dfrac{9}{2}', -4.5], ['2 \\cdot \\sqrt{8}', 2 * Math.sqrt(8)], ['(3 - 1)^2 : 2', 2], ['|{-3}|', 3], ['5!', 120], ['\\sqrt[3]{-27}', -3],
    ['3\\sqrt{2}', 3 * Math.SQRT2], ['12 \\div (4 - 1)', 4], ['2^{-3}', 0.125], ['\\dfrac{3 \\cdot 4}{2} + 1', 7], ['-2^2', -4], ['5 \\cdot (-3) - (-2)', -13], ['\\binom{5}{2}', 10], ['20\\%', 0.2]]) assert.ok(Math.abs(value(tex) - expected) < 1e-9, `${tex} → ${value(tex)}`);
  for (const tex of ['2x', 'f(3)', '90^\\circ', '2 : 4 : 5', '\\sin 30', '']) assert.equal(value(tex), null, tex);
  assert.deepEqual(equalities('$2 + 3 = 5$, $x = 2$, $\\dfrac{2}{3} \\approx 0{,}67$ ve $3 \\cdot 1{,}88 = 5{,}63$').map((e) => e.ok), [true, true, false]);
  assert.deepEqual(equalities('$\\dfrac{2}{3} \\approx 0{,}8$').map((e) => e.ok), [false]);
});

test('yuvarlanan sayı formülde ≈, cümlede “yaklaşık” ile yazılır; tam değer yalın kalır', () => {
  assert.deepEqual([2.5, 8 / 3, -8 / 3, 0, 8.125, 0.1 + 0.2].map((v) => equals(v)), ['= 2{,}5', '\\approx 2{,}67', '\\approx -2{,}67', '= 0', '\\approx 8{,}13', '= 0{,}3']);
  assert.deepEqual([2.5, 8 / 3, -8 / 3].map((v) => about(v)), ['2,5', 'yaklaşık 2,67', 'yaklaşık −2,67']);
  assert.deepEqual([mark(2.5), mark(8 / 3), mark(66.7, 1), mark(66.66, 1)], ['= 2,5', '≈ 2,67', '= 66,7', '≈ 66,7']);
  assert.deepEqual([eq([0.25, 2]), eq([0.25, 1 / 3]), eq([0.25], 1), roughly([0.25, 2]), roughly([2, 1 / 3])], ['=', '\\approx', '\\approx', '', 'yaklaşık ']);
});

for (const { id } of READY.filter((t) => !process.env.KONU || t.id === process.env.KONU)) {
  test(`${id}: yazılı eşitlikler tutuyor`, async () => {
    const topic = await load(`topics/${id}.js`); const { idea, types } = await load(`types/${id}.js`); const wrong = [];
    const check = (where, ...texts) => { for (const text of texts.flat().filter(Boolean)) for (const e of equalities(text)) if (!e.ok && !FALSE_ON_PURPOSE.has(e.text)) wrong.push(`${where}: ${e.text} (${e.a} ↔ ${e.b})`); };
    check('konunun mantığı', idea);
    for (const t of types) check(`tip ${t.id}`, t.see, t.move, t.why, t.hook, t.tip, t.trap, t.sample.steps, (t.show ?? []).map((b) => b.say));
    for (const s of topic.stops) check(`durak ${s.id}`, s.wonder.say, s.wonder.ask, s.wonder.why, s.wonder.options[s.wonder.answer], s.mission.say, s.mission.hints, s.rule, s.story.map((b) => b.say), s.hook.cue, s.hook.line, s.hook.means);
    for (const p of topic.patterns) check(`kalıp ${p.id}`, p.see, p.move, p.trap);
    for (const r of topic.real) check(r.code, r.first, r.steps);
    for (const [name, make] of [...topic.stops.map((s) => [s.id, s.check]), ...topic.patterns.map((p) => [p.id, p.make])]) if (!FALSE_IN_QUESTION.has(`${id}/${name}`)) for (let k = 1; k <= SEEDS; k += 1) {
      const q = make(rngFrom(k * 7919 + 11));
      check(`üretici ${name}, tohum ${k}`, q.stem, q.lines, q.ask, q.first, q.solution, q.options.map((o) => o.note));
    }
    assert.deepEqual(wrong.slice(0, 8), []);
  });
}
