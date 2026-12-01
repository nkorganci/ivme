"""Öğretmenlik PDF envanterini üretir; PDF içeriğini dışarı vermez.

Tarama; dosya adı, klasör yolu, SHA-256, PDF sayfa sayısı ve bibliyografik
PDF metaverisi ile sınırlıdır. Ollama yalnız belirsiz dosya adlarına tür etiketi
önerir. Soru metni, cevap anahtarı, sayfa görüntüsü veya OCR çıktısı kaydedilmez.
"""
import hashlib
import json
import os
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
APP = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "Kaynaklar" / "Ogretmenlik"
TELEGRAM = ROOT / "veri-hatti" / "telegram" / "indirilen" / "kategorili"
PRECHECK = ROOT / "veri-hatti" / "telegram" / "indirilen" / "on-kontrol"
OUTPUT = APP / "frontend" / "src" / "data" / "teacher-pdf-inventory.json"
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.5:9b")
OLLAMA_URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434/api/generate")

PUBLISHERS = [
    ("Benim Hocam", ["benim hocam"]), ("Yediiklim", ["yediiklim", "yedi iklim"]),
    ("Hoca Kafası", ["hoca kafasi", "hoca kafası"]), ("Yayın Denizi", ["yayin denizi", "yayın denizi"]),
    ("KR Akademi", ["kr akademi"]), ("Pegem Akademi", ["pegem"]), ("Yargı", ["yargi", "yargı"]),
    ("Data", ["data"]), ("İsem", ["isem", "isem"]), ("Dizgi Akademi", ["dizgi"]),
    ("Paraf", ["paraf"]), ("İndeks", ["indeks"]), ("Anamorfik", ["anamorfik"]),
    ("Murat", ["murat yayin", "murat yayın"]), ("Limit", ["limit yayin", "limit yayın"]),
    ("Karekök", ["karekok", "karekök"]), ("Tasarı", ["tasari", "tasarı"]),
    ("Özdil", ["ozdil", "özdil"]), ("Dijika", ["dijika"]), ("Pusula", ["pusula"]),
    ("Marka", ["marka"]), ("CBA", ["cba"]), ("Çap", ["cap yayin", "çap yayın"]),
    ("Eis", ["eis yayin", "eis yayın"]), ("Endemik", ["endemik"]),
    ("Hız", ["hiz yayin", "hız yayın"]), ("Esen", ["esen yayin", "esen yayın"]),
]

TYPE_RULES = [
    ("Cevap anahtarı", ("CEVAP_ANAHTARI", "CEVAP ANAHTARI", "CEVAPLAR")),
    ("Çıkmış soru", ("CIKMIS_SORU", "ÇIKMIŞ SORU", "CIKMIS SORU", "TAM_DOGRULANAN",
                     "RESMI_YAYIMLANAN_KISMI", "INCELEME_BEKLEYEN", "KABUL_EDILMEYEN_KISMI")),
    ("Deneme", ("DENEME", "DENEMELER", "PRACTICE-TEST")),
    ("Soru bankası", ("SORU_BANKASI", "SORU BANKASI", "SORUBANKASI", "SB 20", "SB 202")),
    ("Konu anlatımı", ("KONU_ANLATIMI", "KONU ANLATIMI", "KONU ANLATIM", "KONU ÖZETİ", "KONU OZETI")),
    ("Ders notu", ("DERS_NOTU", "DERS NOTU", "DERS NOTLARI", "VIDEO DERS NOTU")),
]
BRANCH_LABELS = [
    ("Eğitim Bilimleri", "egitim bilimleri"), ("Türk Dili ve Edebiyatı", "turk dili ve edebiyati"),
    ("Sosyal Bilgiler", "sosyal bilgiler"), ("Fen Bilimleri", "fen bilimleri"),
    ("Din Kültürü", "din kulturu"), ("Sınıf Öğretmenliği", "sinif ogretmenligi"),
    ("Okul Öncesi", "okul oncesi"), ("İlköğretim Matematik", "ilkogretim matematik"),
    ("Coğrafya", "cografya"), ("Matematik", "matematik"), ("Türkçe", "turkce"),
    ("Tarih", "tarih"), ("Fizik", "fizik"), ("Kimya", "kimya"), ("Biyoloji", "biyoloji"),
    ("İngilizce", "ingilizce"), ("Rehberlik", "rehberlik"), ("Özel Eğitim", "ozel egitim"),
]


def clean_text(value):
    return re.sub(r"\s+", " ", str(value or "")).strip()


def normalized(value):
    value = unicodedata.normalize("NFKD", clean_text(value).casefold())
    value = "".join(c for c in value if not unicodedata.combining(c))
    return value.replace("ı", "i")


def hash_file(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def publisher_from(text, official_booklet=False):
    haystack = re.sub(r"[\W_]+", " ", normalized(text))
    for name, aliases in PUBLISHERS:
        if any(re.search(r"(?<!\w)" + re.escape(re.sub(r"[\W_]+", " ", normalized(alias)).strip()) + r"(?!\w)", haystack) for alias in aliases):
            return name
    if official_booklet:
        return "ÖSYM"
    return "Belirtilmemiş"


def resource_type(relative_path, filename):
    candidate = normalized(relative_path + " " + filename)
    for label, terms in TYPE_RULES:
        if any(normalized(term) in candidate for term in terms):
            return label
    if any(normalized(part) == "kaynak" for part in Path(relative_path).parts):
        return "Kaynak kitabı / konu kaynağı"
    return "Sınıflandırma bekliyor"


def branch_from_name(filename):
    haystack = re.sub(r"[\W_]+", " ", normalized(filename))
    for label, alias in BRANCH_LABELS:
        if re.search(r"(?<!\w)" + re.escape(alias) + r"(?!\w)", haystack):
            return label
    return "Belirtilmemiş"


def infer_path(path):
    rel = path.relative_to(ROOT).as_posix()
    parts = Path(rel).parts
    name = path.name
    folded = normalized(rel)
    exam = "ÖABT" if "oabt" in folded else "MEB-AGS" if "ags" in folded else "Öğretmenlik"
    year = None
    branch = "Belirtilmemiş"
    source_group = "Kaynaklar arşivi"
    content_status = "Katalog doğrulaması yok"

    if parts[0] == "Kaynaklar":
        if len(parts) > 3:
            for part in parts[3:]:
                if re.fullmatch(r"20\d{2}", part):
                    year = int(part)
                    break
            if "ogretmen-AGS" in parts:
                branch = parts[4] if len(parts) > 4 and not re.fullmatch(r"20\d{2}", parts[4]) else "Genel / Eğitim Bilimleri"
                if "Tarihsel_KPSS_Egitim_Bilimleri" in parts:
                    exam = "Tarihsel Eğitim Bilimleri"
            elif "ogretmen-OABT" in parts:
                branch = parts[4] if len(parts) > 4 else "Belirtilmemiş"
            elif "practice-test" in parts:
                branch = parts[4] if len(parts) > 4 else "Genel"
        if "Tam_Dogrulanan" in parts:
            content_status = "Tam kaynak kapsamı kabul edilmiş; yayın izni ayrıca doğrulanmalı"
        elif "Inceleme_Bekleyen" in parts or "Kismi" in parts:
            content_status = "İçerik/tamlık incelemesi bekliyor"
        else:
            content_status = "Kaynak niteliği ayrıca incelenmeli"
    elif parts[0] == "veri-hatti":
        if len(parts) > 3 and parts[3] == "on-kontrol":
            source_group = "Telegram ön-kontrol"
            branch = branch_from_name(name)
            content_status = "Ön-kontrol klasöründe; AGS/ÖABT adıyla eşleşti, sınav/cevap doğrulaması bekliyor"
            if "egitim bilimleri" in folded:
                exam = "Tarihsel Eğitim Bilimleri"
        else:
            source_group = "Telegram indirmeleri"
            exam = "ÖABT" if "oabt" in folded else "MEB-AGS"
            branch = parts[5] if len(parts) > 5 else "Belirtilmemiş"
            content_status = "Dosya yerel arşivde; soru/cevap içeriği doğrulanmadı"

    filename_clean = re.sub(r"^[0-9a-fA-F]{10}_", "", name)
    title_from_filename = Path(filename_clean).stem.replace("_", " ").replace("(1)", "").strip()
    publication_year = next((int(x) for x in re.findall(r"20\d{2}", title_from_filename)), None)
    if source_group == "Kaynaklar arşivi":
        publication_year = None
    return {
        "sourcePath": rel,
        "fileName": name,
        "bookTitle": title_from_filename or name,
        "exam": exam,
        "examYear": year,
        "publicationYear": publication_year,
        "branch": branch.replace("_", " "),
        "resourceType": resource_type(rel, filename_clean),
        "sourceGroup": source_group,
        "contentStatus": content_status,
        "publicationStatus": "İzin doğrulaması bekliyor; uygulamaya aktarılmadı",
    }


def ollama_classify(rows):
    pending = [row for row in rows if row["resourceType"] == "Sınıflandırma bekliyor"]
    if not pending:
        return 0
    labels = {"Deneme", "Soru bankası", "Konu anlatımı", "Ders notu", "Kaynak kitabı / konu kaynağı", "Çıkmış soru", "Cevap anahtarı", "Diğer"}
    accepted = 0
    for start in range(0, len(pending), 35):
        batch = pending[start:start + 35]
        names = [row["bookTitle"] for row in batch]
        prompt = (
            "Classify PDF bibliographic filenames only. No PDF contents are provided. "
            "Return compact JSON mapping each exact filename to one label: "
            "Deneme, Soru bankası, Konu anlatımı, Ders notu, Kaynak kitabı / konu kaynağı, "
            "Çıkmış soru, Cevap anahtarı, Diğer. If uncertain use Diğer. Names: "
            + json.dumps(names, ensure_ascii=False)
        )
        payload = json.dumps({"model": OLLAMA_MODEL, "prompt": prompt, "stream": False,
                              "think": False, "options": {"temperature": 0, "num_predict": 500}}).encode("utf-8")
        request = Request(OLLAMA_URL, data=payload, headers={"Content-Type": "application/json"})
        try:
            with urlopen(request, timeout=180) as response:
                text = json.load(response).get("response", "")
            match = re.search(r"\{[\s\S]*\}", text)
            mapping = json.loads(match.group(0)) if match else {}
            for row in batch:
                label = mapping.get(row["bookTitle"])
                if label in labels:
                    row["resourceType"] = label
                    accepted += 1
        except Exception:
            continue
    return accepted


def main():
    try:
        import pymupdf
    except ImportError as error:
        raise SystemExit("PyMuPDF eksik; D:\\workspace\\ivme\\.venv Python yorumlayıcısını kullan.") from error

    paths = []
    for root in (ARCHIVE, TELEGRAM / "AGS", TELEGRAM / "ÖABT"):
        if root.exists():
            paths.extend(p for p in root.rglob("*.pdf") if p.is_file())
    if PRECHECK.exists():
        for path in PRECHECK.rglob("*.pdf"):
            name = normalized(path.name)
            if path.is_file() and any(term in name for term in ("ags", "oabt", "egitim bilimleri")):
                paths.append(path)
    raw_count = len(paths)

    # SHA-256 üzerinden aynı PDF'nin farklı klasörlerdeki kopyalarını tek içerik satırında birleştir.
    groups = defaultdict(list)
    for index, path in enumerate(paths, 1):
        digest = hash_file(path)
        groups[digest].append(path)
        if index % 50 == 0:
            print(f"SHA-256 taraması: {index}/{raw_count}", flush=True)

    accepted_catalog = json.loads((ARCHIVE / "TAM_SINAVLAR.json").read_text(encoding="utf-8"))
    accepted_by_path = {str(row.get("path", "")): row for row in accepted_catalog.get("documents", [])}
    records = []
    for digest, locations in groups.items():
        ordered = sorted(locations, key=lambda item: (item.parts[0] != "Kaynaklar", str(item).casefold()))
        primary = ordered[0]
        row = infer_path(primary)
        metadata_record = accepted_by_path.get(primary.relative_to(ROOT / "Kaynaklar").as_posix()) if primary.is_relative_to(ROOT / "Kaynaklar") else None
        try:
            doc = pymupdf.open(primary)
            row["pageCount"] = doc.page_count
            metadata = doc.metadata or {}
            pdf_title = metadata.get("title", "")
            if pdf_title and not re.search(r"(?i)scan|camscanner|skm_|untitled", pdf_title):
                row["pdfMetadataTitle"] = clean_text(pdf_title)
                row["bookTitle"] = clean_text(pdf_title)
                row["titleSource"] = "PDF metaverisi"
            else:
                row["titleSource"] = "Dosya adı"
            first_page_text = doc[0].get_text()[:12000] if doc.page_count else ""
            official_booklet = bool(metadata_record and str(metadata_record.get("source_kind", "")).startswith((
                "ORIGINAL_BOOKLET", "PAIRED_OFFICIAL"
            ))) or "Resmi_Yayimlanan_Kismi" in primary.parts
            row["publisher"] = publisher_from(primary.name + " " + pdf_title + " " + first_page_text,
                                               official_booklet=official_booklet)
            row["publisherEvidence"] = "Dosya adı/başlık/ilk sayfa metni" if row["publisher"] != "Belirtilmemiş" else "Künye metninden bulunamadı"
            doc.close()
        except Exception as error:
            row["pageCount"] = None
            row["publisher"] = publisher_from(primary.name)
            row["metadataError"] = type(error).__name__
        row["sha256"] = digest
        row["copyCount"] = len(locations)
        row["sourcePaths"] = [item.relative_to(ROOT).as_posix() for item in ordered]
        if metadata_record:
            row["contentStatus"] = str(metadata_record.get("status", row["contentStatus"])) + "; yayın izni ayrıca doğrulanmalı"
            row["questionCount"] = metadata_record.get("substantial_question_count")
            row["answerCount"] = metadata_record.get("answer_count")
        records.append(row)

    ollama_labeled = ollama_classify(records)
    records.sort(key=lambda r: (r["exam"], r["examYear"] or r["publicationYear"] or 0,
                               r["branch"].casefold(), r["bookTitle"].casefold()))
    data = {
        "generatedBy": "scripts/ogretmen-pdf-envanteri.py",
        "metadataOnly": True,
        "rightsNotice": "PDF içerikleri kopyalanmadı. Telif/yayın izni doğrulanmadı; bu envanter dosyaları yayımlamaz.",
        "localPdfCount": raw_count,
        "uniquePdfCount": len(records),
        "duplicateCopiesCollapsed": raw_count - len(records),
        "ollamaModel": OLLAMA_MODEL,
        "ollamaLabelsAccepted": ollama_labeled,
        "documents": records,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({key: data[key] for key in (
        "localPdfCount", "uniquePdfCount", "duplicateCopiesCollapsed", "ollamaModel", "ollamaLabelsAccepted"
    )}, ensure_ascii=False, indent=2))
    print(f"Kaydedildi: {OUTPUT}")


if __name__ == "__main__":
    main()
