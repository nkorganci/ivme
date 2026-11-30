"""Fizik ders taslaklarını yayımlı konu kimlikleri ve yerel SHA-256 kaynak kayıtlarıyla derler."""

import argparse
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PACKAGES = ROOT / "frontend/src/learn/konu/paketler"
INDEX = PACKAGES / "fizik-dersleri.json"
ROUTES = PACKAGES / "fizik-ders-rotalari.json"
EXISTING = {"Hareket Kavramları", "İvme Kavramı"}
SOURCE_URL = re.compile(r"https://ogm-large-cdn\.eba\.gov\.tr/mebi/pdf/[a-zA-Z0-9_-]+\.pdf")


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def source_index():
    by_topic = {}
    with (ROOT / "veri/kaynak-kayit/kayit.jsonl").open(encoding="utf-8") as inventory:
        for line in inventory:
            row = json.loads(line)
            if (row.get("ders") == "Fizik" and row.get("tur") == "konu_anlatimi"
                    and SOURCE_URL.fullmatch(row.get("kaynak_url") or "")):
                by_topic.setdefault(row["konu_id"], []).append(row)
    return by_topic


def source_for(topic, candidates):
    for row in sorted(candidates, key=lambda row: (row.get("karar") != "kalir", row["sha256"])):
        for name in row.get("yollar", []):
            path = Path(name)
            if path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == row["sha256"]:
                return {"url": row["kaynak_url"], "sha256": row["sha256"]}
    raise ValueError(f"PDF kimliği veya dosya içeriği doğrulanamadı: {topic['title']}")


def content_for(exam):
    authored = {}
    for line in (PACKAGES / f"fizik-{exam.lower()}.txt").read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        title, *content = (field.strip() for field in line.split("|"))
        if len(content) != 7 or not all(content) or title in authored or content[4] == content[5]:
            raise ValueError(f"Geçersiz ders satırı: {exam} {title}")
        authored[title] = content
    return authored


def compile_lessons():
    inventory = source_index()
    tree = read(ROOT / "frontend/src/data/curriculumIdentities.json")["curriculumNavigation"]["courses"]
    lessons = {}
    for course in tree:
        if course["subjectId"] != "fizik" or course["exam"] not in {"TYT", "AYT"}:
            continue
        exam = course["exam"]
        authored = content_for(exam)
        for unit in course["units"]:
            for topic in unit["topics"]:
                title = topic["title"]
                if exam == "TYT" and title in EXISTING:
                    continue
                category = topic["categoryId"]
                rule, example, solution, question, correct, wrong, explanation = authored.pop(title)
                key = f"fizik-{exam.lower()}-{category.rsplit('.', 1)[1]}"
                lessons[key] = {
                    "id": key, "categoryId": category, "title": title, "exam": exam, "unit": unit["title"],
                    "source": source_for(topic, inventory.get(category, [])),
                    "rule": rule, "example": example, "solution": solution,
                    "question": question, "correct": correct, "wrong": wrong, "explanation": explanation,
                }
        if authored:
            raise ValueError(f"Müfredat karşılığı bulunamadı: {', '.join(authored)}")
    return lessons


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    lessons = compile_lessons()
    routes = {lesson["categoryId"]: key for key, lesson in lessons.items()}
    for path, data in ((INDEX, lessons), (ROUTES, routes)):
        output = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        if args.check:
            if path.read_text(encoding="utf-8") != output:
                parser.exit(1, f"{path.name} güncel değil.\n")
        else:
            path.write_text(output, encoding="utf-8")
    print(f"Doğrulanmış PDF kimliğine bağlı {len(lessons)} fizik ders taslağı.")


if __name__ == "__main__":
    main()
