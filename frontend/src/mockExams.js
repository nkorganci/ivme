// Deneme Analizi hesapları. Net = doğru − yanlış / 4.

export const SECTIONS = ['TYT', 'AYT', 'DİĞER'];

/** Elle girişte hazır ders satırları (soru sayıları ÖSYM dağılımı). */
export const TEMPLATES = {
  TYT: [['Türkçe', 40], ['Tarih', 5], ['Coğrafya', 5], ['Felsefe', 5], ['Din Kültürü', 5],
    ['Matematik', 40], ['Fizik', 7], ['Kimya', 7], ['Biyoloji', 6]],
  'AYT Sayısal': [['Matematik', 40], ['Fizik', 14], ['Kimya', 13], ['Biyoloji', 13]],
  'AYT Sözel': [['Edebiyat', 24], ['Tarih-1', 10], ['Coğrafya-1', 6], ['Tarih-2', 11], ['Coğrafya-2', 11],
    ['Felsefe grubu', 12], ['Din Kültürü', 6]],
};

export const net = (correct, wrong) => correct - wrong / 4;
export const percent = (correct, questions) => questions ? Math.round((correct / questions) * 100) : 0;

/** Bölümün neti; denemede o bölüm yoksa null. */
export function sectionNet(exam, section) {
  const rows = exam.subjects.filter((s) => s.section === section);
  return rows.length ? rows.reduce((sum, s) => sum + net(s.correct, s.wrong), 0) : null;
}

const fold = (text) => text.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]+/gu, '');
const subjectKey = (section, name) => `${section}|${fold(name)}`;

const emptyTotals = () => ({ questions: 0, correct: 0, wrong: 0, blank: 0 });
function addTo(totals, row) {
  totals.correct += row.correct;
  totals.wrong += row.wrong;
  totals.blank += row.blank;
  totals.questions += row.correct + row.wrong + row.blank;
}

/** Ders satırları: bütün denemelerin toplamı ve her denemedeki sonuç (byExam[deneme.id]). */
export function subjectStats(exams) {
  const rows = new Map();
  for (const exam of exams) {
    for (const s of exam.subjects) {
      const key = subjectKey(s.section, s.name);
      if (!rows.has(key)) rows.set(key, { key, section: s.section, subject: s.name, ...emptyTotals(), byExam: {} });
      const row = rows.get(key);
      addTo(row, s);
      row.byExam[exam.id] = { correct: s.correct, wrong: s.wrong, blank: s.blank, net: net(s.correct, s.wrong) };
    }
  }
  return [...rows.values()]
    .map((row) => ({ ...row, net: net(row.correct, row.wrong), success: percent(row.correct, row.questions) }))
    .sort((a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section));
}

/**
 * Konu satırları, ada göre birleştirilir: kazanım kodları yayınevine göre değiştiği için anahtar olamaz.
 * Sıra: ders sırası, sonra önce en çok yanlış + boş yapılan konu.
 */
export function topicStats(exams) {
  const order = new Map(subjectStats(exams).map((row, index) => [row.key, index]));
  const rows = new Map();
  for (const exam of exams) {
    for (const t of exam.topics) {
      const parent = subjectKey(t.section, t.subject);
      const key = `${parent}|${fold(t.name)}`;
      if (!rows.has(key)) {
        rows.set(key, { key, parent, section: t.section, subject: t.subject, name: t.name, ...emptyTotals(), examIds: new Set() });
      }
      addTo(rows.get(key), t);
      rows.get(key).examIds.add(exam.id);
    }
  }
  return [...rows.values()]
    .map(({ examIds, ...row }) => ({ ...row, exams: examIds.size, success: percent(row.correct, row.questions) }))
    .sort((a, b) => order.get(a.parent) - order.get(b.parent)
      || (b.wrong + b.blank) - (a.wrong + a.blank) || a.name.localeCompare(b.name, 'tr'));
}

/** Hiçbir denemede cevaplanmamış dersler (ör. sayısal öğrencisinin sözel testleri). */
export const unanswered = (subjects) => new Set(subjects.filter((s) => !s.correct && !s.wrong).map((s) => s.key));
