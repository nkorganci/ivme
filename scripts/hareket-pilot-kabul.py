"""Hareket pilotunun öğretmen kararı ve anonim öğrenci ölçümü üzerinden geçiş durumunu hesapla."""

import argparse
import json
from fractions import Fraction
from pathlib import Path

APP = Path(__file__).resolve().parents[1]
ITEM_KEY = "note:topic-package:fizik-hareket"


def oku(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def oran(veri):
    dogru, toplam = veri["dogru"], veri["toplam"]
    if type(dogru) is not int or type(toplam) is not int or not 0 <= dogru <= toplam or toplam == 0:
        raise ValueError("Ölçümde doğru ve toplam sayıları geçersiz.")
    return dogru, toplam


def degerlendir(surum, inceleme, olcum):
    karar = next((item for item in (inceleme or {}).get("reviews", []) if item["key"] == ITEM_KEY), {})
    onay = karar.get("currentStatus") == "APPROVE" and karar.get("snapshot", {}).get("packageVersion") == surum
    sonuc = {"paketSurumu": surum, "ogretmenOnayi": onay, "durum": "BEKLIYOR"}
    if not olcum:
        return sonuc
    if olcum["paketSurumu"] != surum:
        raise ValueError("Öğrenci ölçümleri başka bir paket sürümüne ait.")
    esik = olcum["esik"]
    if (type(esik["ogrenci"]) is not int or esik["ogrenci"] < 1
            or not 0 <= esik["dogruluk"] <= 1 or not 0 <= esik["artis"] <= 1
            or not 1 <= esik["minGun"] <= esik["maxGun"]):
        raise ValueError("Önceden kaydedilen ölçüm eşikleri geçersiz.")
    katilimcilar = olcum["katilimcilar"]
    kodlar = [row["kod"] for row in katilimcilar]
    if any(not isinstance(kod, str) or not kod.strip() for kod in kodlar) or len(set(kodlar)) != len(kodlar):
        raise ValueError("Öğrenci kodları boş veya tekrarlı.")
    dislanan = {"eksik": 0, "sureDisi": 0, "oncedenGorulmus": 0, "yardimli": 0}
    on_dogru = on_toplam = son_dogru = son_toplam = eslesen = 0
    for row in katilimcilar:
        on, gecikmeli = row.get("on"), row.get("gecikmeli")
        if not on or not gecikmeli:
            dislanan["eksik"] += 1
            continue
        if not esik["minGun"] <= gecikmeli["gun"] <= esik["maxGun"]:
            dislanan["sureDisi"] += 1
            continue
        if gecikmeli.get("gorulmemis") is not True:
            dislanan["oncedenGorulmus"] += 1
            continue
        if gecikmeli.get("yardimsiz") is not True:
            dislanan["yardimli"] += 1
            continue
        d, t = oran(on)
        on_dogru, on_toplam = on_dogru + d, on_toplam + t
        d, t = oran(gecikmeli)
        son_dogru, son_toplam = son_dogru + d, son_toplam + t
        eslesen += 1
    on_oran = Fraction(on_dogru, on_toplam) if on_toplam else None
    son_oran = Fraction(son_dogru, son_toplam) if son_toplam else None
    artis = son_oran - on_oran if eslesen else None
    yeterli = eslesen >= esik["ogrenci"]
    if onay and yeterli:
        sonuc["durum"] = ("IKINCI_PILOTA_HAZIR" if son_oran >= Fraction(str(esik["dogruluk"]))
                          and artis >= Fraction(str(esik["artis"])) else "PILOTU_IYILESTIR")
    sonuc.update(esik=esik, katilimci=len(katilimcilar), eslesen=eslesen, dislanan=dislanan,
                 on={"dogru": on_dogru, "toplam": on_toplam, "oran": float(on_oran) if on_oran is not None else None},
                 gecikmeli={"dogru": son_dogru, "toplam": son_toplam, "oran": float(son_oran) if son_oran is not None else None},
                 oranArtisi=float(artis) if artis is not None else None)
    return sonuc


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inceleme", type=Path, help="Öğretmen Doğrulaması JSON dışa aktarımı")
    parser.add_argument("--olcum", type=Path, help="Anonim eşleştirilmiş öğrenci ölçümü")
    args = parser.parse_args()
    items = oku(APP / "backend/src/main/resources/content-review-catalog.json")["items"]
    item = next(item for item in items if item["key"] == ITEM_KEY)
    try:
        result = degerlendir(item["packageVersion"],
                             oku(args.inceleme) if args.inceleme else None,
                             oku(args.olcum) if args.olcum else None)
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(2, f"Geçersiz kabul verisi. {error}\n")
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
