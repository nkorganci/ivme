import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionNet, subjectStats, topicStats, unanswered } from '../frontend/src/mockExams.js';

const subject = (section, name, correct, wrong, blank) => ({ section, name, questions: correct + wrong + blank, correct, wrong, blank });
const topic = (name, code, correct, wrong, blank) => ({ section: 'TYT', subject: 'Matematik', name, code, correct, wrong, blank });
const exams = [
  { id: 1, subjects: [subject('TYT', 'Matematik', 3, 4, 33), subject('AYT', 'Edebiyat', 0, 0, 24)],
    topics: [topic('Rasyonel Sayılar', '21.3.1', 0, 1, 0), topic('Kümeler', '21.10.1', 1, 0, 0)] },
  { id: 2, subjects: [subject('TYT', 'Matematik', 10, 2, 28)],
    topics: [topic('RASYONEL SAYILAR.', '9.9.9', 1, 0, 1)] },
];

test('dersler denemeler boyunca toplanır ve net hesaplanır', () => {
  const [math, literature] = subjectStats(exams);
  assert.deepEqual([math.questions, math.correct, math.wrong, math.blank, math.net], [80, 13, 6, 61, 11.5]);
  assert.equal(math.byExam[1].net, 2);
  assert.deepEqual([...unanswered([math, literature])], [literature.key]);
  assert.equal(sectionNet(exams[0], 'TYT'), 2);
  assert.equal(sectionNet(exams[1], 'AYT'), null);
});

test('konular koda değil ada göre birleşir; zayıf konu önce gelir', () => {
  const rows = topicStats(exams);
  assert.deepEqual(rows.map((r) => [r.name, r.exams, r.questions, r.correct, r.wrong, r.blank, r.success]),
    [['Rasyonel Sayılar', 2, 3, 1, 1, 1, 33], ['Kümeler', 1, 1, 1, 0, 0, 100]]);
});
