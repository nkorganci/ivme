// Konu verisi ve sahneler ayrı parçalar halinde, yalnız açılınca yüklenir.
const DATA = import.meta.glob('./topics/*.js');
const SCENES = import.meta.glob('./scenes/*.jsx');

export const loadTopic = (id) => DATA[`./topics/${id}.js`]().then((m) => m.default);
export const loadScenes = (id) => SCENES[`./scenes/${id}.jsx`]().then((m) => m.default);
