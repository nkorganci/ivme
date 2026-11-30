# Hareket v2 bağımsız denetimi ve düzeltmeler

Denetçi **GPT-6.1 Sol, extra high**, yazandan ayrı oturum; kullanıcı Opus yerine bu modeli seçti.
İlk hedef `468087f`: **19/28, FAIL** (eşik24; hiçbir ölçütte0 olmamalı).
153 kör maddeden 143 kesin cevap anahtarla uyumlu; sekiz kök netleştirildi.
İki gerçek soru kırpımı ayrıca çözüldü; resmî anahtar/öğretmen onayı kapanmadı.

| Bulgu | Sorun | Düzeltme |
|---|---|---|
| F01 P1 | %80 toplam, eksik tipleri gizliyor | Her tanımlı tipte ilk doğru; yabancı kimlik puana girmez |
| F02 P1 | Yenileme yanlış denemeyi siler | Kullanıcı/sürüm/soru/tur bazında anlık kayıt; seçim, yanlış, aşama ve tur geçmişi geri yüklenir |
| F03 P1 | Yanlış tahmin deneyi kilitler; açıklama erken | Her tahmin deneye geçer; gözlemden sonra açıklama ve ayrı gerekçe seçimi |
| F04 P1 | Çözüm açmak bağımsız doğru sayılır; çıkış önceden görülür | Ayrı24 kavram sorusu; beş aşamalı öğrenci notları; örnek yalnız çalışma, ayrı nicel kapıda iki farklı ilk doğru gerekir |
| F05 P2 | Hareket haritası x–t olur; K/L kaybolur | Eşit zaman damgalı uzay noktaları; çizgi adı ve kesik çizgi |
| F06 P1 | Hız kesişiminde tam doğru seçenek yok | Hızlar eşit; konum ilişkisi belirlenemez. Eşit/farklı konum karşı örnek testi |
| F07 P2 | Tip kartı ve karma tip seçimi eksik | Kural/koşul/tuzak kartları; bilinmeyen sıklık etiketi; çözümden önce tip seçimi |
| F08 P2 | Y4/Y5/Y10 yönergeleri modelde yapılamaz | Zıt yön/eşit sürat; eşit iki yol süre sayaçları; 100m/s sabit hız hazır durumu |

Ek kök düzeltmeleri: çark/salıncak kapsamı, çoklu sınıflama, parçalı sabit hız, pozitif x/t,
tünelde ön/arka uç zamanları, ortalama ivme. Yeni24 madde ayrı kör aşamada çözüldü;
eski sekiz kök önceki bilgi geçmişi açık tutularak yeniden değerlendirildi.

Kanıtlar `testler/kanit/konu/16-04-sol-*.json`: ilk kör cevaplar, manifest, ilk rapor ve
yeni kör cevaplar. İlk rapor yalnız hedef468087f'yi puanlar; düzeltmeleri onaylamaz.
Regresyon: `node testler/konu-paketi-v2-regresyon-ui.mjs [--mobil]` gerçek etkileşim;
`node testler/konu-paketi-v2-ui.mjs [--mobil]` fixture ekran taramasıdır.
20/20 test, masaüstü/mobil 11'er regresyon senaryosu ve113 ekran kontrolü geçti.
Bağımsız yeniden denetim bekliyor; ilk19/28 kendiliğinden PASS yapılmaz.

Eski `:v2` kayıtları korunur; yeni kabul `:v2:r2` içindedir. Tekrar turu görülmemiş aktarım değildir.
Öğretmen kabulü, resmî kaynak/anahtar, yeni iki tipin banka kanıtı ve gecikmeli öğrenci ölçümü açıktır.
16.04 bütünü BITTI değildir; sonraki adım bağımsız yeniden denetimdir.


## Nicel kapsam düzeltmesi

`0c6b9e0` ara denetimi 24/28 verdi: yedi bulgu kapalı, F04 kısmi kaldı.
Bu ara rapor `testler/kanit/konu/16-04-sol-ara-denetim.json` içindedir.
Her durağa öğretilen nicel ilişkiden iki yeni madde ve ayrı `nicel-kontrol` kapısı eklendi.
Örnekleri açmak veya kavram sorularını çözmek bu kapıyı geçirmez; iki soruda ilk doğru gerekir.
Yeni16 madde anahtar gösterilmeden bağımsız çözdürülür. Kalıcı kabul `:v2:r3` içindedir;
önceki `:v2` ve `:v2:r2` verileri silinmez. Son bağımsız denetim bu ek kapıları ayrıca inceler.

Yeni16 nicel sorunun bağımsız kör kontrolü16/16 uyumlu; cevap ve karşılaştırma kanıtları aynı klasörde `16-04-sol-nicel-*.json`.


## Opus 5.5 yeniden denetimi (`d99dcc7`)

Sonuç **23/28, FAIL** (sıfır yok; eşik 24). Bağımsızlık kısmi: aynı konuşmada Fable 5.2 haritayı ve v2 durak
taslağını yazmıştı; Sol düzeltmelerini yazan değil. Testler 17/17, masaüstü/mobil regresyon 11/11; yeni nicel,
tip seti, yanılgı ve araç kutusu maddeleri elle yeniden hesaplandı, hepsi doğru. Kanıt `testler/kanit/konu/16-04-opus-denetim.json`.

| Bulgu | Sorun | Önerilen düzeltme |
|---|---|---|
| A1 P1 | Tahmin sonrası "doğru açıklama" sorusunda yanlış şıkların gerekçeleri de doğru cümleler; 15 blokta birden çok doğru seçenek | Gerekçe sorusu için ayrı, gerçekten yanlış akıl yürütmeler yaz (içerik) ya da soruyu kaldır, açıklamayı göster |
| A2 P1 | Ölçme maddelerinin çoğu iki seçenekli; düzeyli sette yeni tur aynı maddelerle, ikinci turda cevap elemeyle bilinir | Ön/son test, set ve karma için 3–4 seçenek; yeni turda eşdeğer yeni madde ya da sayı değişen ikiz |
| A3 P2 | Yeni turdaki doğru `ilk:true` kaydedilir, tur numarası yok | Kayda `tur` yaz; yeni turda şık sırasını tura göre karıştır |
| A4 P2 | v2 sayısal içeriği bağımsız hesap testinde yok | `konu-paketi-v2.test.mjs`'e bağımsız hesap |
| A5 P2 | Haritadaki düzey 4 (ÖSYM, süreli) yok; ayrılan ÖSYM soruları yalnız dış bağlantı | Düzey 4'ü sayfada ölçülen ayrı adım yap |
| A6 P3 | Kavram kapısında düzeltilen yanlış seriyi 1 başlatır | Yanlışta seri 0 kalmalı |
| A7 P3 | "sürattten" yazım hatası (`fizik-hareket.v2.js:178`) | Metni düzelt |
| A8 P3 | Yeni iki tipin banka sorusu ve MEBİ kaynak görselleri yok | Banka taraması, kaynak görseli |

Geçmek için en az A1 ve A2 (ölçüt 10 ve 12) gerekir; A4 ölçüt 1'i tamamlar.

### Düzeltme turu: içerik (Fable 5.2)

- **A1 kapandı:** 8 açılış tahmini ve 13 yanılgı döngüsü için ayrı gerekçe soruları yazıldı (`paketler/fizik-hareket.gerekce.js`): bir doğru açıklama ve deney gözlemiyle çürütülen iki yanlış akıl yürütme. `TahminDeney` bu alanı okur.
- **A2 içerik kısmı kapandı:** ön test, son test, karma tur ve düzeyli set 4 seçenek; ilk hamle ve kavram kapısı 3 seçenek (`paketler/fizik-hareket.ek-secenek.js`, 118 yeni çeldirici, her biri kendi geri bildirimiyle). Düzeyli setin 12 maddesine aynı ilkeyi farklı sayı ve yüzeyle soran ikiz yazıldı (`tipCalismalari[].ikiz`).
- **A7 kapandı:** yazım hatası düzeltildi.
- **Kalan kod işi (Sonnet 5.5):** yeni turda yanlış yapılan maddenin yerine `ikiz`'i göstermek (A2'nin kod yarısı), A3 tur kaydı ve şık sırası, A4 bağımsız hesap testi (yeni ikizler ve ek seçenekler dahil), A5 düzey 4, A6 seri sayacı.
- Doğrulama: `node --test` 17/17; regresyon masaüstü/mobil 11/11; ekran taraması 113 kontrol, taşma yok. Regresyon testindeki gerekçe adımı yeni alanı okuyacak biçimde güncellendi (eski test hatalı davranışı bekliyordu).

### Düzeltme turu: kod (Sonnet 5.5)

- **A2 kod:** düzeyli setin yeni turu (`_setTur` > 0) asıl maddeler yerine ikizleri gösterir (`tipCalismalari[].ikiz`); geçiş ölçütü aynı.
- **A3:** durak ve set kayıtlarına `tur` yazılır (`{ilk, tur, zaman}`; set için `_kayit` listesi); şık sırası tura göre karışır, yeni turda aynı sıra tekrar etmez.
- **A4:** `testler/konu-paketi-v2.test.mjs` 3 test ekledi: 16 nicel madde, 9 tipin asıl ve ikiz maddeleri ile yön değiştirme sayımı paketten bağımsız hesapla; seçenek sayısı ve tek doğru denetimi. 20/20.
- **A5:** yeni bölüm *Düzey 4 · ÖSYM*: ayrılan TYT-0910, 0912, 0913 gerçek soru görseli ve A–E şıklarıyla sorulur; cevap gerçek soru API'siyle (`usePractice`) sunucuda değerlendirilir, öğrenciye cevap anahtarı gönderilmez; ilk deneme `durum.osym` içine yazılır. Üçü tamamlanmadan son test açılmaz. Süre göstergesi yalnız bilgidir. Önceden bu soruyu çözmüş öğrencide sonuç görülmemiş aktarım sayılmaz.
- **A6:** kavram kapısında yanlış yapılan soru seriyi sıfırda bırakır, bir sonraki soruya geçilir.
- Regresyon senaryoları güncellendi (yeni turda ikizler, tur kaydı, Düzey 4 kilidi). Masaüstü/mobil 12/12, ekran taraması 113 kontrol, taşma yok.
- **Açık:** A8 (yeni iki tipin banka sorusu, MEBİ kaynak görseli); öğretmen onayı; Düzey 4 sonucunun ustalık motoruna bağı 16.06. Sonraki adım Opus 5.5 ile yeni oturumda yeniden denetim.


## Opus 5.5 yeniden denetimi (`95586e0`)

Sonuç **25/28, PASS** (sıfır yok; yalnız teknik kabul). Yeni oturum; denetçi düzeltme turunu yazmadı, önceki puan tablosunu gördü.
Testler 20/20, regresyon masaüstü/mobil 12/12, ekran taraması 113 kontrol, taşma yok; Düzey 4 canlı sayfada üç görsel ve
A–E şıklarıyla açıldı (kalıcı DB'ye cevap gönderilmedi). 21 gerekçe sorusu, 118 ek çeldirici, 12 ikiz, 24 kavram ve 16 nicel
madde ile v2 örnekleri elle yeniden çözüldü. A1, A3, A6, A7 kapandı; A2 ve A5 artıklı kapandı; A4 kısmi; A8 açık.
Değişen puanlar: 10 ve 12 → 2; 1 (B2), 2 ve 3 (A8) 1'de kaldı. Kanıt `testler/kanit/konu/16-04-opus-yeniden-denetim.json`.

| Bulgu | Sorun | Önerilen düzeltme |
|---|---|---|
| B1 P2 | Düzey 4'e ayrılan 0910/0912/0913, araç kutusundan sonra açılan Gerçek sorular listesinde ve tip kartı düğmesiyle önceden çözülebilir; `osym` kaydı deneme zamanını değil `Date.now()` yazar | Düzey 4 bitene kadar bu kodları listelerden çıkar; kayda denemenin `createdAt` değeri ve "önceden görüldü" bayrağı |
| B2 P2 | A4 kısmi: yanılgı sayısal maddeleri (Y3, Y5, Y9, Y12, Y13), v2 örnekleri ve türetimler bağımsız hesap testinde yok (elle doğru) | Teste ekle; ölçüt 1 → 2 |
| B3 P3 | Setin 2. ve sonraki yeni turlarında aynı ikizler gelir; ezberle geçilir | Tur ≥ 2 için yeni madde; `ek-secenek.js` yorumunu düzelt |
| B4 P3 | Y7 tanı "Süratleri." geri bildirimi yanlış: +v/−v eğimde süratler eşittir (ekranda şimdilik görünmez) | Metni düzelt |
| B5 P3 | Kavram kapısının 24 temel yanlış şıkkı doğru şıkla aynı genel açıklamayı alır | Ayrı neden yaz |
| B6 P3 | Yeni turda farklı şık sırası garanti değil; Düzey 4 süresi kaydedilmez | Sıra çakışırsa döndür; süreyi kaydet ya da bilgi diye belgele |

Öğretmen onayı, A8 ve gecikmeli öğrenci ölçümü açıktır; 16.04 BITTI değildir. B1, 16.06 Düzey 4 verisini okumadan önce kapanmalı.

## Pilot kabulü ve yaygınlaştırma

| Story | Uygulama ve kabul durumu |
|---|---|
| 1 · Konu girişi | Öğrenci menüsünde konu öğrenme, Soru Çöz ve kaynak erişimi düzenlendi. İlk tıklama ve öğrenci/öğretmen görev gözlemi bekliyor. |
| 2 · Eski girişler | Güncel Hareket Kavramları ve İvme Kavramı kartları model dersi açar. Kuvvet, Newton ve sürtünme ayrı konu kartları olarak kalır. Önceki pilot kendi ilerlemesiyle erişilebilir ve yeni pakete bağlantı verir. Bağımsız Hareket laboratuvarı deney araçlarını korur ve derse dönüş sağlar. |
| 3 · PDF | Hareket durakları katalogdaki OGM 416, 417, 419 ve 420 kaynaklarına sayfa bağlantısıyla gider, dönüşte ilgili etkinlik açılır. MEBİ Hareket Kavramları s. 3 ve İvme Kavramı s. 1 özgün PDF’leri SHA-256 eşleşmesiyle kayda bağlandı. Bu bağlantılar dersteki adımı açık tutar. |
| 4 · İlk deneme | Düzey 4 soruları paketin diğer soru listelerinden, Düzey 4 tamamlanana kadar ayrılır. Kayda sunucu zamanı, etkin süre ve kayıtlı önceki etkileşim bilgisi girer. Başka tarayıcıda oluşan eski yerel kabul kaydı veya platform dışı görülme kanıtı varsa öğrenci beyanı ayrıca alınır. |
| 5 · Örnekler ve geri bildirim | Yanılgıların yeniden sınamaları, çözümlü örnekler ve türetim uygulamaları bağımsız hesapla sınanır. 24 temel çeldirici ayrı geri bildirim taşır. Üç farklı form kullanılır. Doğru şık aynı tipin yeni formunda farklı yere gelir. A8 banka sorusu eşlemesi açık. |
| 6 · Öğretmen incelemesi | Öğretmen Doğrulaması içinde Hareket modeli, PDF sayfaları, örnek çözümler ve bağımsız soru görselleri birlikte açılır. İçerik sürümü değiştiğinde geçmiş karar saklanır ve güncel inceleme tekrar istenir. Gerçek öğretmen kararı açık. |
| 7 · Ajan üretimi | Mevcut [kanıt hattı](../tarifler/konu-paketi.md) kullanılacak. Yazar yalnız kanıt paketinden iddia çıkarır. Ayrı denetçi kaynak sayfasını açar, soruları önce kendi çözer ve her bulguya blok veya soru kimliği ekler. 16.07'nin Hareket v2 paketiyle uçtan uca doğrulaması açık. |
| 8 · Kalıcılık | Ölçüm protokolü ve sürüme bağlı kabul raporu hazır. Gerçek sonuç ve karar bekliyor. |
| 9 · Yaygınlaştırma | Hareket kabulünden sonra Newton yasaları. İkinci kabulden sonra Türkçe paragrafta metinden kanıt seçme etkinliği. Branş öğretmeni, aynı rubrik ve yeterli kaynakla geçişi onaylar. |
| 10 · Ders yükü | 34 ham dosyanın tarayıcıda toplu ayrıştırılması yerine derleme çıktısı dizini ve seçilen ders için ayrı yükleme kullanılır. Aynı Vite komutuyla öğrenme bağlamı dosyası gzip olarak 493,46 kB’den 113,57 kB’ye indi. Bu değer derleme dosyasına aittir. Cihazdaki ilk etkileşim süresi henüz ölçülmedi. |
| 11 · PDF üstverisi | Görüntüleyici kaynak öğesini bir kez okur ve başlığı ile bağlam bağlantılarını aynı yanıtla gösterir. PDF dosya doğrulaması ayrı kalır. |
| 12 · Katalog | Metadata içinde iki yerde gönderilen müfredat gezinmesi üst düzeyde bir kez gönderilir. Kategori listesi işlem içinde bir kez okunur. Yayımlı katalog bulunmayan yerel ortamda endpoint yanıtı doğrulandı. Temsili katalogla p95 ve aktarım ölçümü açık. |
| 13 · Eski içerik | Aşağıdaki rota kararları geçerli. Hareket kaynak görsellerinin dokuzu eski pilotun sürümlü kaydında kullanılıyor. 16.03 dosya taşımaları ve canlı kullanım ölçümü açık. |

### Öğretmen inceleme görevi

Dağıtılan Git commit kimliğini ve ders adını kaydet. Derste OGM 416 s. 1 ile yol ve yer değiştirme örneğini, OGM 419 s. 1 ve OGM 420 s. 1 ile grafik ve ivme adımlarını karşılaştır. TYT-0910, TYT-0912 ve TYT-0913'ü önce bağımsız çöz. Kaynak doğruluğu, örnek çözüm, çeldirici geri bildirimi, erişilebilirlik ve yardımsız ölçüm için ayrı kabul veya düzeltme kararı yaz. Her düzeltmeye etkinlik ya da soru kimliği ve gerekçe ekle. Sonraki paket içerik değişikliğinde yeni commit ve yeni karar kaydı kullan. A8 için yön değiştirme ve a–t alanı/ilk hız türlerinin özgün banka kodu ve soru görseli doğrulanana kadar boşluk kalır.

### Öğrenci ölçüm protokolü

Öğretmenle onaylanacak başlangıç eşiği en az 10 eşleştirilmiş öğrenci, 7 ± 1 gün sonra görülmemiş yardımsız sorularda en az %70 doğruluk ve aynı kazanımlara ait ön teste göre en az 15 yüzde puan artıştır. Sayıları pilot başlamadan kaydet. Öğrenciye ön test, ders sonu görülmemiş görev ve gecikmeli eşdeğer görev ver. Önceden görülmüş, ipuçlu, eksik ve tamamlanan denemeleri ayrı say. İlk tıklama, görevi tamamlama ve yanlış dönüşleri eski ve yeni menüde aynı görevle gözlemle. Karar belgesine doğru sayısını, paydaları, kayıp öğrencileri ve öğretmen gerekçesini yaz. Öğretmen kabulü ve ölçüm eşiği sağlanınca ikinci konu kararı alınır.

Raporu `python -X utf8 scripts/hareket-pilot-kabul.py --inceleme inceleme.json --olcum olcum.json` ile üret. İnceleme dosyası Öğretmen Doğrulaması ekranındaki dışa aktarımdır. Ölçüm JSON'unda `paketSurumu`, önceden kaydedilmiş `esik` (`ogrenci`, `dogruluk`, `artis`, `minGun`, `maxGun`) ve `katilimcilar` bulunur. Her satırda anonim `kod`, `on` (`dogru`, `toplam`) ve `gecikmeli` (`dogru`, `toplam`, `gun`, `gorulmemis`, `yardimsiz`) kullanılır. Eksik aşamayı boş bırak. Rapor eşleşen paydaları ve dışlama sayısını gösterir. Geçerli bir öğretmen kararı ve ölçüm sağlanırsa ikinci pilot için karar kayda geçirilebilir.

### Eski girişler ve saklama kararı

- `/konuyu-ogrenelim/fizik/hareket-kuvvet`: Önceki pilotun 8 bölümü ve kayıt anahtarı için sakla. Yeni konuya bağlantı göster.
- `/interaktif-ogrenme/fizik/hareket`: Bağımsız simülasyon, özgün kontrol araçları ve yer imleri için sakla. Yeni dersten açıldığında oraya dön.
- `/pratik-2`: Kapanan aktarımın eski yer imleri için mevcut yönlendirmeyi sakla. Yeni veri hattı çalıştırma.
- `/konu-anlatimlari` ve belge kimlikli alt yollar: Liste bağlantılarını ve açılan PDF, sayfa ve çizim kimliklerini sakla.
- `frontend/public/ogren/fizik/hareket-kuvvet/kaynak-*.webp`: 2.231.470 bayt, dokuz dosya. Eski pilotun kaynak sayfası kaydındaki dokuz SHA-256 ile eşleşir. 07, 08, 10 ve 11 numaralı görseller model pakette de kayıtlıdır. Kaynak kanıtına bağlı oldukları için sakla.
- Kullanım bağı ve benzersiz kanıtı doğrulanmamış fizik varlıkları için karar beklemede. Dosya işlemi gerekirse 16.03 kuru listesi, boyut, onay ve veritabanı yedeği ile ayrı yürütülür.
