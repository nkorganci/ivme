import { errors, index } from 'virtual:ivme-lesson-index';
import { parseLesson } from './parser.js';

const sources = import.meta.glob('./dersler/*.ders', { query: '?raw', import: 'default' });
const lessons = new Map();

function entryFor(id) {
  const source = sources[`./dersler/${id}.ders`];
  if (!source) return null;
  if (!lessons.has(id)) {
    const entry = {};
    entry.promise = source().then(raw => parseLesson(raw, id)).then(
      lesson => { entry.lesson = lesson; },
      error => { entry.error = error; },
    );
    lessons.set(id, entry);
  }
  return lessons.get(id);
}

export function getLesson(id) {
  const entry = entryFor(id);
  if (!entry) return null;
  if (entry.error) throw entry.error;
  if (!entry.lesson) throw entry.promise;
  return entry.lesson;
}

export async function loadLesson(id) {
  await entryFor(id)?.promise;
  return getLesson(id);
}

export const getIndex = () => index;
export const lessonLoadErrors = () => errors;
