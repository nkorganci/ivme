// Existing published curriculum identity; a bounded pilot, separate from math mastery.
export const PHYSICS_PILOT = {
  categoryId: 'excel.tyt.fizik.e8dba464c6b583c83c4c',
  path: '/konuyu-ogrenelim/fizik/hareket-kuvvet',
};
// Hareket paketi yalnız kapsamındaki güncel MEBİ konularından ve eski ünite kimliğinden açılır.
const movementIds = new Set([
  PHYSICS_PILOT.categoryId,
  'mebi.tyt.fizik.62ac11b7-314c-435d-9cc6-08dc086eb842', // Hareket Kavramları
  'mebi.tyt.fizik.6db3313d-7385-482d-9cfc-08dc086eb842', // İvme Kavramı
]);
const movementPackage = { categoryId: PHYSICS_PILOT.categoryId, path: '/konuyu-ogrenelim/ogren/fizik-hareket' };
export const pilotForTopic = topic => topic.ids.some(id => movementIds.has(id)) ? movementPackage : null;
