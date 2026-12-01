"""Ollama ile yalnızca öğretmen sınavı kaynak KATALOG metaverisini sınıflandır.

PDF metni, soru görselleri, cevap anahtarları ve dosya içerikleri modele gönderilmez.
Model çıktısı yalnız inceleme ipucudur; kaynak kapsamı veya yeniden kullanım izni kararı değildir.
"""
import json
import os
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / "Kaynaklar" / "Ogretmenlik" / "TAM_SINAVLAR.json"
MODEL = os.environ.get("OLLAMA_MODEL", "qwen3.5:9b")
URL = os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434/api/generate")
REPORT = Path(__file__).resolve().parents[1] / "docs" / "kaynak-denetimi" / "ogretmenlik-yayin-izin-incelemesi.json"


def main():
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    rows = catalog.get("documents", [])
    metadata = sorted({
        (str(row.get("kind", "")), str(row.get("branch", "")))
        for row in rows
    })
    counts = Counter(str(row.get("kind", "")) for row in rows)
    rights_recorded = sum(any(key in row for key in (
        "rights", "license", "reuse_permission", "question_bank_import_allowed"
    )) for row in rows)
    not_independently_authenticated = sum(
        row.get("official_original_independently_authenticated") is False for row in rows
    )
    prompt = (
        "Classify these exam-source metadata labels into one of: AGS, HISTORICAL_EB, "
        "OABT, COMMON_KPSS, OTHER. Return compact JSON mapping each exact pair to a label. "
        "Do not infer question content, source completeness, answer correctness, or reuse rights. "
        "Pairs: " + json.dumps(metadata, ensure_ascii=False)
    )
    payload = json.dumps({
        "model": MODEL,
        "prompt": prompt,
        "stream": False,
        "think": False,
        "options": {"temperature": 0, "num_predict": 400},
    }).encode("utf-8")
    request = Request(URL, data=payload, headers={"Content-Type": "application/json"})
    with urlopen(request, timeout=120) as response:
        answer = json.load(response).get("response", "").strip()
    practice_path = ROOT / "Kaynaklar" / "Ogretmenlik" / "practice-test" / "kaynak-katalogu.json"
    practice_rows = json.loads(practice_path.read_text(encoding="utf-8")).get("documents", []) if practice_path.exists() else []
    report = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "policy": "Metadata audit only. No PDF pages, question text, images, or answer keys were copied.",
        "past_exam_sources": [
            {
                "source_path": "Kaynaklar/" + str(row.get("path", "")),
                "source_file_present": (ROOT / "Kaynaklar" / str(row.get("path", ""))).is_file(),
                "sha256": row.get("sha256"),
                "year": row.get("year"),
                "branch": row.get("branch"),
                "exam_kind": row.get("kind"),
                "source_kind": row.get("source_kind"),
                "archive_content_status": row.get("status"),
                "rights_metadata_present": any(key in row for key in (
                    "rights", "license", "reuse_permission", "question_bank_import_allowed"
                )),
                "publication_decision": "DO_NOT_IMPORT_PENDING_WRITTEN_RIGHTSHOLDER_PERMISSION",
            }
            for row in rows
        ],
        "practice_sources": [
            {
                "source_path": str(row.get("path", "")),
                "sha256": row.get("sha256"),
                "rights": row.get("rights"),
                "question_bank_import_allowed": row.get("question_bank_import_allowed", False),
                "publication_decision": "DO_NOT_IMPORT_PERSONAL_USE_ONLY_OR_PERMISSION_UNCONFIRMED",
            }
            for row in practice_rows
        ],
        "metadata_model": {"name": MODEL, "hint": answer, "is_authoritative": False},
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "model": MODEL,
        "metadata_only": True,
        "source_documents": len(rows),
        "counts_by_catalog_kind": counts,
        "branch_label_pairs": len(metadata),
        "rights_metadata_recorded": rights_recorded,
        "official_originals_not_independently_authenticated": not_independently_authenticated,
        "practice_sources": len(practice_rows),
        "saved_review_report": str(REPORT),
        "ollama_review_hint": answer,
        "decision": "Advisory only; rights/content review stays human and deterministic.",
    }, ensure_ascii=False, indent=2, default=dict))


if __name__ == "__main__":
    main()
