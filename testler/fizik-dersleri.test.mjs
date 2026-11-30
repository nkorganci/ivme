import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pilotForTopic, hasPhysicsLesson } from '../frontend/src/learn/physics/registry.js';
import lessons from '../frontend/src/learn/konu/paketler/fizik-dersleri.json' with { type: 'json' };
import { comparisons, experiments } from '../frontend/src/learn/konu/paketler/fizik-deneyleri.js';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const curriculum = read('../frontend/src/data/curriculumIdentities.json');
const reviews = read('../backend/src/main/resources/content-review-catalog.json');
const courses = curriculum.curriculumNavigation.courses.filter(c => c.subjectId === 'fizik');

test('yayımlı TYT ve AYT Fizik konularının tümü doğru paket ve PDF kaydına bağlı', () => {
  const linked = new Set();
  let modelTopics = 0;
  for (const course of courses) for (const unit of course.units) for (const topic of unit.topics) {
    const link = pilotForTopic({ ids: [topic.categoryId] });
    assert.ok(link, topic.title);
    const id = link.path.split('/').at(-1);
    if (id === 'fizik-hareket') {
      assert.ok(['Hareket Kavramları', 'İvme Kavramı'].includes(topic.title));
      modelTopics++;
      continue;
    }
    assert.ok(hasPhysicsLesson(id));
    const lesson = lessons[id];
    assert.equal(lesson.categoryId, topic.categoryId);
    assert.equal(lesson.title, topic.title);
    assert.equal(lesson.exam, course.exam);
    assert.equal(lesson.unit, unit.title);
    assert.match(lesson.source.sha256, /^[a-f0-9]{64}$/);
    assert.match(lesson.source.url, /^https:\/\/ogm-large-cdn\.eba\.gov\.tr\/mebi\/pdf\/[a-z0-9_-]+\.pdf$/i);
    assert.notEqual(lesson.correct, lesson.wrong);
    assert.notEqual(lesson.example, lesson.question);
    const review = reviews.items.find(item => item.key === `note:topic-package:${id}`);
    assert.equal(review.refs[0].sha256, lesson.source.sha256);
    assert.match(review.packageVersion, /^[a-f0-9]{64}$/);
    linked.add(id);
  }
  assert.equal(linked.size, Object.keys(lessons).length);
  assert.equal(modelTopics, 2);
});

test('değişkenli deneyler kayıtlı bir konuya bağlı ve tüm aralıklarında sonlu', () => {
  const titles = new Set(Object.values(lessons).map(lesson => lesson.title));
  for (const title of titles) assert.ok(Boolean(experiments[title]) !== Boolean(comparisons[title]), title);
  for (const [title, comparison] of Object.entries(comparisons)) {
    assert.ok(titles.has(title), title);
    assert.equal(comparison.conditions.length, 2);
    assert.notEqual(comparison.conditions[0][1], comparison.conditions[1][1]);
  }
  for (const [title, experiment] of Object.entries(experiments)) {
    assert.ok(titles.has(title), title);
    assert.ok(experiment.min <= experiment.initial && experiment.initial <= experiment.max);
    for (let value = experiment.min; value <= experiment.max; value++) {
      assert.ok(Number.isFinite(experiment.compute(value)), `${title} ${value}`);
    }
    const values = Array.from({ length: experiment.max - experiment.min + 1 }, (_, i) => experiment.compute(i + experiment.min));
    assert.ok(Math.max(...values) - Math.min(...values) > 1e-9, title);
  }
  assert.equal(experiments["Newton'ın Hareket Yasaları"].compute(6), 0);
  assert.equal(experiments['Elektriksel Kuvvet'].compute(2), 9);
  assert.equal(experiments['Serbest Düşme ve Hava Direnç Kuvveti'].compute(2), 20);
  assert.equal(experiments['Radyoaktivite'].compute(3), 80);
});
