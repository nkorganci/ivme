"""Okulun PDF deneme sonuç raporlarını Deneme Analizi aktarım dosyasına çevirir.

  python -I scripts/deneme-raporu-oku.py <pdf klasörü> <çıktı.json> [--duzenle]

--duzenle: bayt bayt aynı olan PDF kopyalarını siler, kalanları "YYYY-MM-DD Deneme adı.pdf" yapar.
Öğrenci adı okunmaz. Raporlar kişisel veridir: PDF ve çıktı dosyası depoya alınmaz.
PyMuPDF gerekir.
"""

import hashlib
import json
import re
import sys
from pathlib import Path

import pymupdf

MONTHS = {"Oca": 1, "Şub": 2, "Mar": 3, "Nis": 4, "May": 5, "Haz": 6,
          "Tem": 7, "Ağu": 8, "Eyl": 9, "Eki": 10, "Kas": 11, "Ara": 12}
DATE = re.compile(r"^(\d{1,2})-(\w{3})-(\d{4})$")
CODE = re.compile(r"^(\d{1,2}(?:\.\d{1,2})+)\.?\s*")
TOPIC_TITLE = "Kazanım temelli"


def words_of(page):
    """(x0, x1, y ortası, metin) listesi."""
    return [(w[0], w[2], (w[1] + w[3]) / 2, w[4]) for w in page.get_text("words")]


def joined(words):
    lines = []
    for word in sorted(words, key=lambda w: (w[2], w[0])):
        if lines and abs(lines[-1][-1][2] - word[2]) < 2:
            lines[-1].append(word)
        else:
            lines.append([word])
    return " ".join(w[3] for line in lines for w in sorted(line)).strip()


def nearest(anchors, y):
    return min(range(len(anchors)), key=lambda i: abs(anchors[i] - y))


def header(page):
    lines = [joined([w for w in words_of(page) if abs(w[2] - y) < 2 and 150 < w[0] < 450])
             for y in sorted({round(w[2]) for w in words_of(page) if w[2] < 70})]
    for i, line in enumerate(lines):
        match = DATE.match(line)
        if match:
            day, month, year = match.groups()
            name = next(l for l in reversed(lines[:i]) if l and l != line)
            return f"{year}-{MONTHS[month]:02d}-{int(day):02d}", name.lstrip("* ").strip()
    raise ValueError("Deneme tarihi bulunamadı.")


def subject_rows(page):
    words = words_of(page)
    columns = {}
    for title in ("Soru", "Doğru", "Yanlış", "Boş"):
        x0, x1, y, _ = min((w for w in words if w[3] == title), key=lambda w: w[2])
        columns[title] = ((x0 + x1) / 2, y)
    top = columns["Soru"][1] + 8
    bottom = min((w[2] for w in words if w[3] == "Puan" and w[2] > top), default=page.rect.height) - 8

    def numbers(title):
        x = columns[title][0]
        return [(w[2], int(w[3])) for w in words
                if w[3].isdigit() and abs((w[0] + w[1]) / 2 - x) < 8 and top < w[2] < bottom]

    totals = sorted(numbers("Soru"))
    anchors = [y for y, _ in totals]
    names = [[] for _ in anchors]
    limit = columns["Soru"][0] - 12
    for word in words:
        if word[1] < limit and top < word[2] < bottom:
            names[nearest(anchors, word[2])].append(word)
    found = {title: numbers(title) for title in ("Doğru", "Yanlış", "Boş")}
    rows = []
    for index, (y, questions) in enumerate(totals):
        values = {title: next(n for ny, n in found[title] if abs(ny - y) < 3) for title in found}
        rows.append({"name": joined(names[index]), "questions": questions, "correct": values["Doğru"],
                     "wrong": values["Yanlış"], "blank": values["Boş"]})
    return rows


def topic_rows(page):
    """Sütunlar soldan sağa okunur; başlığı olmayan sütun önceki dersin devamıdır."""
    words = words_of(page)
    title = min(w[2] for w in words if w[3] == "Kazanım")
    words = [w for w in words if abs(w[2] - title) > 5]
    centre = lambda w: (w[0] + w[1]) / 2
    heads = {t: sorted({round(centre(w)) for w in words if w[3] == t}) for t in ("DS:", "YS:", "BS:")}
    columns = list(zip(heads["DS:"], heads["YS:"], heads["BS:"]))
    left = 0
    for ds, ys, bs in columns:
        def numbers(x):
            return [(w[2], int(w[3])) for w in words if w[3].isdigit() and abs(centre(w) - x) < 6]

        headers = [w[2] for w in words if w[3] == "DS:" and abs(centre(w) - ds) < 6]
        anchors = sorted([(y, True) for y in headers] + [(y, False) for y, _ in numbers(ds)])
        texts = [[] for _ in anchors]
        ys_ = [y for y, _ in anchors]
        for word in words:
            if word[0] >= left and word[1] < ds - 5:
                texts[nearest(ys_, word[2])].append(word)
        values = [numbers(x) for x in (ds, ys, bs)]
        for index, (y, is_header) in enumerate(anchors):
            text = joined([w for w in texts[index] if abs(w[2] - y) < 16])
            if is_header:
                yield "header", text
            else:
                yield "topic", (text, [next(n for ny, n in column if abs(ny - y) < 3) for column in values])
        left = bs + 6


def place(name, ayt):
    """Rapor adını (bölüm, ders) çiftine çevirir."""
    if name.startswith("Din Kültürü"):
        name = "Din Kültürü"
    if not ayt:
        return "TYT", re.sub(r"-1$", "", name)
    return "AYT", re.sub(r"^(Matematik|Fizik|Kimya|Biyoloji)-2$", r"\1", name)


def read(path):
    with pymupdf.open(stream=path.read_bytes(), filetype="pdf") as doc:
        date, name = header(doc[0])
        subjects, ayt = [], False
        for row in subject_rows(doc[0]):
            ayt = ayt or row["name"] == "Edebiyat"
            section, subject = place(row.pop("name"), ayt)
            if row["correct"] + row["wrong"] + row["blank"] != row["questions"]:
                raise ValueError(f"{path.name}: {subject} satırında toplam tutmuyor.")
            subjects.append({"section": section, "name": subject, **row})
        topics, current, ayt = [], None, False
        for page in list(doc)[1:]:
            if TOPIC_TITLE not in page.get_text():
                continue
            for kind, value in topic_rows(page):
                if kind == "header":
                    ayt = ayt or value == "Edebiyat"
                    current = place(value, ayt)
                    continue
                text, (correct, wrong, blank) = value
                code = CODE.match(text)
                topics.append({"section": current[0], "subject": current[1],
                               "code": code.group(1) if code else "",
                               "name": text[code.end():] if code else text,
                               "correct": correct, "wrong": wrong, "blank": blank})
    # Seçmeli Felsefe, Din Kültürü testinin yerine çözülen testtir; boşsa sayıma girmez.
    unused = {(s["section"], s["name"]) for s in subjects
              if s["name"] == "Seçmeli Felsefe" and not s["correct"] + s["wrong"]}
    return {"examDate": date, "name": name,
            "subjects": [s for s in subjects if (s["section"], s["name"]) not in unused],
            "topics": [t for t in topics if (t["section"], t["subject"]) not in unused]}


def mismatches(exam):
    """Konu satırlarının toplamı ders satırıyla uyuşmayan dersler."""
    if not exam["topics"]:
        return []
    out = []
    for subject in exam["subjects"]:
        key = (subject["section"], subject["name"])
        rows = [t for t in exam["topics"] if (t["section"], t["subject"]) == key]
        got = [sum(t[f] for t in rows) for f in ("correct", "wrong", "blank")]
        want = [subject[f] for f in ("correct", "wrong", "blank")]
        if got != want:
            out.append(f"{key[0]} {key[1]}: konu toplamı D/Y/B {got}, ders satırı {want}")
    return out


def tidy(folder):
    seen = {}
    for path in sorted(folder.glob("*.pdf")):
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest in seen:
            path.unlink()
            print(f"Silindi (birebir kopya): {path.name} = {seen[digest].name}")
        else:
            seen[digest] = path
    for path in seen.values():
        with pymupdf.open(stream=path.read_bytes(), filetype="pdf") as doc:
            date, name = header(doc[0])
        stem = f"{date} {re.sub(r'[<>:\"/\\|?*]', '-', name)}"
        target, number = folder / f"{stem}.pdf", 2
        while target.exists() and target != path:
            target, number = folder / f"{stem} ({number}).pdf", number + 1
        if target != path:
            path.rename(target)


def main(arguments):
    sys.stdout.reconfigure(encoding="utf-8")
    paths = [a for a in arguments if a != "--duzenle"]
    if len(paths) != 2:
        raise SystemExit(__doc__)
    folder, output = Path(paths[0]), Path(paths[1])
    if "--duzenle" in arguments:
        tidy(folder)
    exams = {}
    for path in sorted(folder.glob("*.pdf")):
        exam = read(path)
        exams[exam["examDate"], exam["name"]] = exam
    ordered = [exams[key] for key in sorted(exams)]
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({"exams": ordered}, ensure_ascii=False, indent=1), encoding="utf-8")
    for exam in ordered:
        print(f"{exam['examDate']}  {exam['name']}: {len(exam['subjects'])} ders, {len(exam['topics'])} konu satırı")
        for line in mismatches(exam):
            print("    UYARI " + line)


if __name__ == "__main__":
    main(sys.argv[1:])
