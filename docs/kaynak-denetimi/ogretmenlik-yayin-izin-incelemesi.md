# Öğretmenlik soru kaynakları · yayın izni denetimi

PDF içeriği kopyalanmadan katalog metaverisi denetlenmiştir.

- 161 geçmiş sınav kaydı: 149 tam kaynak, 12 soru görseli seti.
- 161 kaydın hiçbirinde lisans/yeniden kullanım izni alanı yok; katalog kapsam kabulü yayın izni değildir.
- 158 kaynak kaydı resmî asıl olarak bağımsız doğrulanmamış.
- İki deneme PDF’i kişisel kullanım olarak işaretlenmiş ve otomatik banka aktarımı kapalı.
- Arşivdeki 161 dosyanın yolu mevcut; rapordaki SHA-256 ve yol eşleşmesi her kaynak için tutulur.
- Öğretmenlik kaynak ekranı için 525 yerel PDF tarandı: 375 arşiv + 147 Telegram kategorili + 3 adı AGS/Eğitim Bilimleri ile eşleşen ön-kontrol dosyası. SHA-256 ile bulunan birebir kopya sayısı 0; her PDF'in sayfa sayısı okunabildi.
- Envanterde tür etiketleri dosya adı/klasörden belirlenir; yayınevi/marka künye metninde bulunamazsa tahmin edilmez. Sınav yılı ve basım yılı ayrıdır.

**Karar:** Yazılı hak sahibi izni veya yeniden dağıtım lisansı gelene kadar hiçbir soru/cevap görseli öğrenci bankasına aktarılmaz. Dosyalar arşivde yerinde kalır; silme veya taşıma yapılmaz. Sorunlu kaynakların yol ve hash bazlı kaydı [makine raporundadır](ogretmenlik-yayin-izin-incelemesi.json).

ÖSYM’nin 2024, 2025 ve 2026 duyuruları yalnız kitapçıkların %10’unu kamuya açtığını; adayların tam kitapçıklara sınırlı süre eriştiğini ve yazılı izin olmadan çoğaltma/yayımlama yapılamayacağını belirtiyor. Örnek: [2026 AGS/ÖABT resmî duyurusu](https://www.osym.gov.tr/2026-ags-ve-2026-oabt-temel-soru-kitapciklari-ve-cevap-anahtarlari-yayimlandi). Uygulamadaki bağlantılar ÖSYM sayfalarına gider; kitapçıkları aynalamaz.

İzin raporunu `python scripts/ogretmen-kaynak-metadata-ollama.py`, PDF metaveri listesini `D:\workspace\ivme\.venv\Scripts\python.exe scripts/ogretmen-pdf-envanteri.py` ile yeniden üret. İkinci komut [öğretmenlik PDF listesi](../../frontend/src/data/teacher-pdf-inventory.json) dosyasını oluşturur. Ollama (`qwen3.5:9b`) yalnız belirsiz dosya adlarına tür etiketi önerir; yayın izni veya soru doğruluğuna karar vermez.
