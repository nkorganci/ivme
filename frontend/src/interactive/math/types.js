// Soru tipleri: banka sorularının tiplere dağılımı, tip durumu ve sıradaki sorunun seçimi.
// kodlar/<konu>.json: tip → "<soru kodu>:<düzey><biçim> …"; sıra, çalışma sırasıdır.

export const LEVELS = { 1: 'Isınma', 2: 'Orta', 3: 'İleri', 4: 'Çıkmış' };
export const FORMATS = { d: 'Doğrudan', o: 'Öncüllü', g: 'Hikâyeli', s: 'Şekilli', h: 'Hata bul', t: 'Yeni işlem' };
/** Üç ayrı soru ilk denemede çözülünce tip pekişmiş sayılır. */
export const FIRM = 3;
const RUN = 2;

export function parseCode(line) {
  const [, code, level, format] = /^(.+):([1-4])([a-z]?)$/.exec(line) ?? [];
  return code ? { code, level: Number(level), format: format || null } : null;
}

/** Yazılmış tipler ile kod listesini birleştirir. Anlatımda çözülen örnek, öğrencinin çözeceği listeye girmez. */
export function buildTypes(data, codes) {
  return {
    ...data,
    types: data.types.map((type) => {
      const questions = (codes[type.id] ?? '').split(' ').map(parseCode).filter((q) => q && q.code !== type.sample?.code);
      return { ...type, questions, levels: Object.keys(LEVELS).map(Number).filter((l) => questions.some((q) => q.level === l)), formats: Object.keys(FORMATS).filter((f) => questions.some((q) => q.format === f)) };
    }),
  };
}

/** Sorunun ait olduğu tip; anlatımda çözülen örnek de sayılır. */
export const typeOfCode = (types, code) => types.find((t) => t.sample?.code === code || t.questions.some((q) => q.code === code));

/** Tipleri konunun duraklarına göre kümeler; küme içinde yazıldıkları sıra korunur. */
export const byStop = (types, stops) => stops.map((stop) => ({ stop, types: types.filter((t) => t.stop === stop.id) })).filter((g) => g.types.length);

const results = (entry) => Object.values(entry?.q ?? {});
export const firstTries = (entry) => results(entry).filter((r) => r === 'first').length;
export const solvedCount = (entry) => results(entry).filter((r) => r !== 'miss').length;

/** yeni → görüldü → çözüldü → pekişti */
export function typeStatus(entry) {
  if (!entry) return 'yeni';
  if (firstTries(entry) >= FIRM) return 'pekisti';
  return solvedCount(entry) ? 'cozuldu' : 'goruldu';
}

/** İstenen düzeyde çözülmemiş ilk soru; o düzey bittiyse önce üst, sonra alt düzey, en son yanlış kalanlar. */
export function nextQuestion(type, entry, level = 1, skip) {
  const q = entry?.q ?? {};
  const open = type.questions.filter((x) => !q[x.code] && x.code !== skip);
  const order = [...type.levels].sort((a, b) => (a < level) - (b < level) || Math.abs(a - level) - Math.abs(b - level));
  for (const l of order) { const hit = open.find((x) => x.level === l); if (hit) return hit; }
  return type.questions.find((x) => q[x.code] === 'miss' && x.code !== skip) ?? null;
}

/** Art arda iki ilk deneme doğrusu bir üst düzeye, art arda iki kaçırma bir alt düzeye taşır. */
export function nextLevel(type, level, run) {
  const last = run.slice(-RUN);
  if (last.length < RUN) return level;
  if (last.every((r) => r === 'first')) return type.levels.find((l) => l > level) ?? level;
  if (last.every((r) => r === 'miss')) return [...type.levels].reverse().find((l) => l < level) ?? level;
  return level;
}

/** İlk hamle seçenekleri: doğru tip ve hamlesi açıkça farklı iki başka tip (önce başka duraktan olanlar). */
export function moveChoices(type, types, shuffled, count = 2) {
  const others = shuffled(types.filter((t) => t.id !== type.id && t.move !== type.move && !(type.near ?? []).includes(t.id)));
  const far = [...others.filter((t) => t.stop !== type.stop), ...others.filter((t) => t.stop === type.stop)].slice(0, count);
  return shuffled([{ text: type.move, see: type.see, ok: true }, ...far.map((t) => ({ text: t.move, title: t.title, see: t.see, ok: false }))]);
}

/** Bakışta tanı turu: her tipten en çok bir soru; öğrencinin görmediği sorular önce. */
export function spotRound(types, record, shuffled, limit = 8) {
  return shuffled(types.filter((t) => t.questions.length)).slice(0, limit).map((type) => {
    const seen = record(type.id)?.q ?? {};
    const pool = type.questions.filter((q) => q.level <= 3);
    const fresh = shuffled(pool.filter((q) => !seen[q.code]));
    return { type, question: fresh[0] ?? shuffled(pool.length ? pool : type.questions)[0] };
  });
}
