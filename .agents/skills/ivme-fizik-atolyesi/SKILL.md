---
name: ivme-fizik-atolyesi
description: İvme İnteraktif Öğrenme içindeki TYT ve AYT fizik atölyelerini konu PDF’si, gerçek soru ve bağımsız aktarım görevi üzerinden geliştirir.
---

# İvme fizik atölyesi

Çalışma birimi bir katalog konusu ve onu paylaşan deney düzeneğidir. İlgili `categoryId` için `frontend/src/interactive/physics/catalog.json` içinden üniteyi, PDF sayfasını, hazır deney hedefini ve soru kimliğini oku.

- Kaynak sayfasındaki varsayımı sorunun istediği işlemle eşleştir. Soru şeklinin yönü, birimler ve basılı anahtar önemliyse orijinali incele. MEBİ konu özeti ile aynı içeriğin tam kitap sayfası tek anlatımdır. Daha iyi bir temsil gerekiyorsa OGM sunusu veya ikinci bir eserden örnek seç. Elde kalan belirsizliği öğretmen notuna yaz.
- Ünite modelinde kontrolü ve gözlenebilir büyüklüğü tanımla. `models.js` içindeki konu girişinin doğru deney ve başlangıç ayarını açtığını doğrula. Öğrenci tek değişkeni değiştirip iki ölçümden hangi sonucu çıkarabilir? Modelin bir sınır durumunu elle hesapla ve ilgili model testine ekle.
- İlk bağımsız soru için mevcut konu paketini kullan. `transfer.json` aynı ilkeyi farklı bağlama, `recall.json` sonraki güne taşır. İpucu ve düzeltme ilk yanıtın üstüne yazılmaz. Öğrencinin gerekçesi öğretmen rubriğine kalır.
- Kapsam ve uç değerler için uygulama kökünde `node --test testler/interaktif-fizik-atolyeleri.test.mjs` çalıştır. Tarayıcı kabulü `node testler/interaktif-fizik-atolyeleri-ui.mjs` ve `--mobile` seçeneğidir. Formül, puanlama, rota ve sayfa denetimleri model çağrısı gerektirmez.
- Kaynak veya soru sürümü değişmemişse mevcut kanıtı kullan. Yeni bir kavram ayrımı gerekiyorsa yalnız ilgili sayfa ve soru için öğretim tasarımı iste. Yerel CSV’de uygulama durumunu ve insan değerlendirmesini ayrı kaydet.
