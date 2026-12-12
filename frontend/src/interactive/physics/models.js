import mechanics from './mechanics.js';
import electricity from './electricity.js';
import optics from './optics.js';
import matter from './matter.js';
import heat from './heat.js';
import waves from './waves.js';
import modern from './modern.js';
import stations from './stations.js';
import advanced from './advanced.js';
import comparisons from './comparisons.js';

const base = { ...mechanics, ...electricity, ...optics, ...matter, ...heat, ...waves, ...modern };
export function modesOf(id) {
  return [...base[id], ...(stations[id] ?? []), ...(advanced[id] ?? []), ...(comparisons[id] ?? [])];
}

// Katalog sırasındaki alt konuların başlangıç düzeneği. Diğer düzeneklere aynı ekrandan geçilir.
const entryModes = {
  '01.02': [0,1], '01.03': [2,2,0,1,1], '01.04': [0,1,1,1], '01.05': [1,0,0,1,2],
  '01.06': [1,0,0], '01.07': [2,1,0], '01.08': [1,0], '01.10': [0,0,1], '01.12': [0,1],
  '02.01': [0,1], '02.02': [0,3,0,0,1,2], '02.03': [1,0,1,0], '02.05': [4,1,3,2,0],
  '02.06': [0,1], '02.07': [0,1], '03.01': [0,1], '03.02': [0,0,0,0,1],
  '03.03': [0,0,1,2], '04.01':[1,0,0], '04.04': [1,4,2,3,0], '05.01': [2,0,1,0], '05.02': [1,0],
  '06.01': [0,1,0], '06.02': [2,3,1], '06.03': [1,2], '06.05': [0,1],
  '07.01': [0,1], '07.04': [1,0,3,2], '07.05': [0,1,1,2,3],
};
export function entryMode(id, index) {
  return entryModes[id]?.[index] ?? 0;
}

export function initialValues(story, topicIndex, modeIndex, controls) {
  const values = controls.map(control => control.initial);
  if (story === '01.06' && modeIndex === 0 && topicIndex === 2) values[1] = 1;
  if (story === '03.02' && modeIndex === 0) values[0] = [4,2,2,0,0][topicIndex];
  if (story === '06.04') values[0] = topicIndex;
  if (story === '01.04' && modeIndex === 1) {
    if (topicIndex === 1) values[0] = 0;
    if (topicIndex === 2) values[1] = 0;
    if (topicIndex === 3) values[2] = 0;
  }
  return values;
}
