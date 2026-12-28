# İvme devir notu

Önce `git status --short`, [AGENTS.md](../AGENTS.md) ve yalnız ilgili açık görev okunur. Yeni kullanıcı talimatı bu notun önüne geçer.

| Alan | Değer |
|---|---|
| İnteraktif fizik | 38 katalog atölyesi (Hareket ayrı ünite) rehberli stüdyo: Konu anlatımı → Laboratuvar → Sınav soruları → Kalıplar; tahmin/ölçüm kaydı `?bolum=defter`. Kontrol `node testler/fizik-studyolari.mjs`. Sırada öğretmen rubriği ve gecikmeli aktarım. |
| Matematik Laboratuvarı | MAT-LAB-03: `/interaktif-ogrenme?ders=matematik`. 56 konunun hepsi teknik olarak hazır (274 durak, 462 bağlı ÖSYM sorusu). "Soru tipleri" atlası da 56 konuda hazır (1.109 tip, 8.904 banka sorusu). İlerleme öğrencinin hesabında durur ([kayıt](sistem/ilerleme.md#matematik-laboratuvarı-kaydı-mat-lab-04)). Açık: öğretmen incelemesi ve öğrenci ölçümü. Yazım kuralları ve denetim [becerisinde](../.agents/skills/ivme-matematik-laboratuvari/SKILL.md). |
| MAT-LAB-04 sürüyor | Soru tipleri atlası **56/56** konuda hazır; eski kalıp listesi kaldırıldı. İlerleme hesaba yazılıyor (V110). Sırada ilk yazılan 15 konunun tip filmleri var: Temel Kavramlar, Sayı Basamakları, Bölme–Bölünebilme, EBOB–EKOK, Rasyonel, Üslü ve Köklü bitti (129 tip), kalan 8 konu hâlâ durağın filmini gösteriyor. Ardından az sorulu tipler. Köklü İfadeler dahil buraya kadarı 27.12.2026’da yayına gönderildi; canlı sürümü `deploy/status.py` gösterir. Etiketler, araçlar ve sıralı kalan iş üst dizindeki `veri-hatti/matematik-soru-tipleri/README.md` dosyasındadır. |
| Sıradaki görev | 16.05 TYT ve AYT Fizik ders taslaklarının öğretmen incelemesi. Hareket 16.04 A8 banka eşlemesi ve gecikmeli öğrenci ölçümü açık. |
| Son kapanan | `16.04` bağımsız yeniden denetim (`testler/kanit/konu/16-04-opus-yeniden-denetim.json`); `16.03` silme kısmı (video/ses, tekrar dosya, kapanmış YKS/Pratik 2 betikleri; taşımalar ertelendi); model konu arayüzü (`/konuyu-ogrenelim/ogren/fizik-hareket`) |
| Sıradaki komut | `node --test testler/konu-paketi.test.mjs`; sayfa `python scripts/ivme.py sayfa "/konuyu-ogrenelim/ogren/fizik-hareket" --bekle Hareket --ekran` |

## Dondurulan iş: Pratik 2

11.026 soru ana OGM bankasında; MEBİ/Pratik 2 aktarımı **kapalı**: yeni soru arama, çıkarım, OCR/model ve aktarım başlatılmaz; `scripts/mebi-pratik2-lifecycle.json` kapalı kalır, eski plan ve paket panosu yeniden oluşturulmaz. Çalışan Pratik 2 süreci yoktur. İmleç: kabul kaydı `veri/mebi-pratik-2/pdf-closeout/acceptance.json`, kaynak kanıtları `veri/mebi-pratik-2/20261111-source-inventory/` (16.03'e dek silinmez); PDF/hash/kategori kayıtları `learning_catalog.source_audits.inventory_audit.mebiPdfCloseout`.

## Açık kararlar (kullanıcı)

- **16.03 silmeleri:** her kategori (video/ses, zip, tekrar PDF, önbellek, eski döküm; konu anlatımında sayı sınırı yok, sistemde karşılığı olmayan dosya silinmez) için kuru liste sunulur; kullanıcı onaylamadan hiçbir dosya silinmez. Önce güncel veritabanı dökümü alınır. Adresi olmayan video listelenir, karar kullanıcıya aittir.
- **16.04:** Kullanıcı içerikten devam edilmesini istedi; içerik taslağı tamamlandı. Teknik kabul geçti (25/28); öğretmen onayı ve öğrenci ölçümü bekliyor.
- **Yeni soru edinimi:** 100 bin yeni soru istenirse dışlanan adaylar açılmadan ayrı kaynak edinimi projesi tanımlanır ([kaynak kaydı](tarifler/kaynak-kaydi.md#yks-kaynak-birleştirme-kapalı)).

## Etkin ve bekleyen işler

- **YKS-TAKIP:** Hedef, öğrenci ana sayfası, karma test ve e-posta akışları yerel kabulü geçti. Varsayılan olarak doğrulamasız normal hesaplar şifre sonrası doğrulama ekranına gider. Yerel hızlı giriş de aynı durumu döndürür. Doğrulama adresi, doğrudan açıldığında veya yenilendiğinde paketlenen ön yüzü sunar. Ekran yeniden gönderim ve mevcut şifreyle adres düzeltmeyi destekler. 45 arka uç testi, ön yüz derlemesi ve tarayıcı akışları doğrulandı. VPS'de Gmail kimlik bilgisi girildikten sonra sentetik bir hesapla doğrulama e-postası ve 08.00 raporunun gelen kutusuna teslimini denetle. [Ayarlar](sistem/ilerleme.md#yks-öğrenci-ana-sayfası-ve-e-posta-raporları)

- **12.03 VPS:** `net.ivme.dev` Contabo'da V105 ile yayında. Öğrenci verisi, 190.171 medya dosyası, HTTPS, tek tıkla yayın ve ilk günlük yedek doğrulandı. Sırada gerçek telefonda öğrenci oturumu, PDF/QR/video ve aktif süre kabulü var. [İşletim ve yayın tarifi](tarifler/tek-tikla-yayin.md)
- **Yedek düzeni (27.12.2026, kullanıcı kararı):** Her veritabanının tek yedeği tutulur. Sunucuda `~/bin/keep-one-backup.sh` her gece beş projede en yeni doğrulanan dökümü bırakır; bilgisayarda canlı kopyalar `yedekler/contabo-gunluk/<proje>`, yerel `ivme` ve `sat` `yedekler/yerel`, PDF metin veritabanı `pipeline/postgres-data-v2` ve `pipeline/backups` içindedir. `learning_catalog` yalnız etkin etiket kopyasını tutar (V111 ve yayın betikleri). Silinenler `veri/kaynak-kayit/silme-gunlugu.jsonl` içindedir. `Ivme-OffsiteBackup` Windows görevi kurulu değil: D: kopyaları yalnız `python deploy/offsite_backup.py` ile yenilenir.
- **TAS-10:** VPS'deki beş rol hesabı V109 geçişine hazır. Gmail uygulama şifresini kurulum betiğiyle kaydettikten sonra `git push ivme test:production` çalıştır ve gerçek posta kutusuna teslimi doğrula. [Ayarlar](tarifler/izleme.md#canlı-öğrenci-e-postası)
- **Öğretmenlik kaynakları:** 358 PDF `Kaynaklar/Ogretmenlik/ogretmen-AGS` ve `ogretmen-OABT` altında, DB envanteri yazıldı; 240 resmî bağlantının 36'sı yerelde yok ve ÖSYM PDF erişimi engelli (35'i 2025–2026 AGS/ÖABT). Kanıt `Kaynaklar/Ogretmenlik/ARSIV_DURUMU.md`; erişim açıldığında `python -X utf8 veri-hatti/ogretmen-sinavlari/duzenle.py --apply`, ardından `tamamla.py` (üst dizinden). Tam soru bankası aktarımı yapılmadı.
- **MAT-TYT (etkin):** TYT 29/32; sıradaki konu `node scripts/konu-ogrenme-kapsam.mjs --liste --kontrol` ile bulunur. 16. adım başlayana dek içerik üretimi bu sırayı korur; 16.04'ten sonra yeni konu paketi standardına geçilir.
- **Kullanıcı/insan girdisi bekleyen:** TAS-08 ve TAS-09 öğretmen kararları, Fizik pilotu değerlendirmesi, TAS-10 Gmail uygulama şifresi, TAS-02 dış izleme kurulumu. Ayrıntı [yol haritasında](plan/README.md).
- Başlangıçtaki `frontend/src/learn/derin/sayma-permutasyon*`, `derin/index.js`, `derin/cizimler.jsx` kullanıcı çalışmasıdır; ilgisiz commit'lere alınmaz.

## Kurallar özeti

Referans günü 2026-10-31: DB'ye ulaşmamış olay/kuyruk/log yeniden oynatılmaz; öğrenci kayıtları, soru kimlikleri ve içerik karar geçmişi korunur. Push ve dış dağıtım yalnız açık talimatla. Geçerli kanıtı sebepsiz tekrarlama.
