import physicsRoutes from '../konu/paketler/fizik-ders-rotalari.json' with { type: 'json' };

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
const physicsLessonIds = new Set(Object.values(physicsRoutes));
export const hasPhysicsLesson = id => physicsLessonIds.has(id);

export function pilotForTopic(topic) {
  if (topic.ids.some(id => movementIds.has(id))) return movementPackage;
  for (const categoryId of topic.ids) {
    const lessonId = physicsRoutes[categoryId];
    if (lessonId) return { categoryId, path: `/konuyu-ogrenelim/ogren/${lessonId}` };
  }
  return null;
}
