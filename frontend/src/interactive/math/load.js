// Konu verisi, sahneler ve soru tipleri ayrı parçalar halinde, yalnız açılınca yüklenir.
import { buildTypes } from './types.js';

const DATA = import.meta.glob('./topics/*.js');
const SCENES = import.meta.glob('./scenes/*.jsx');
const TYPES = import.meta.glob('./types/*.js');
const CODES = import.meta.glob('./types/kodlar/*.json', { import: 'default' });

export const loadTopic = (id) => DATA[`./topics/${id}.js`]().then((m) => m.default);
export const loadScenes = (id) => SCENES[`./scenes/${id}.jsx`]().then((m) => m.default);
/** Konunun soru tipleri ve banka soruları; henüz yazılmamış konuda null. */
export async function loadTypes(id) {
  const data = TYPES[`./types/${id}.js`];
  if (!data) return null;
  const [m, codes] = await Promise.all([data(), CODES[`./types/kodlar/${id}.json`]()]);
  return buildTypes(m.default, codes);
}
