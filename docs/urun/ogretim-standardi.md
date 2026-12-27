# Öğretim standardı

Konu anlatımı, laboratuvar, soru kalıbı ve ders yazma kuralları. Hedef: hiç bilmeyen öğrencinin mantığı kavraması ve gerçek soruda doğru yöntemi hızlı seçebilmesi. Yeni konular aşağıdaki **konu paketi standardı** ile üretilir; model konu kullanıcı onayı bekler. Mevcut 34 matematik dersi ve eski ekranlar kendi kurallarıyla (alt bölümler) çalışmayı sürdürür.

## Konu paketi standardı (v1 · 16.04)

**Durum:** model konu TYT Fizik – Hareket (`/konuyu-ogrenelim/ogren/fizik-hareket`) öğretmen değerlendirmesinde. Diğer yayımlı TYT ve AYT Fizik konu kartlarının PDF dayanaklı ilk taslakları, öğretmen kabulü bekleyen sürümler olarak hazırlanır. Şema [konu-paketi-v1](../semalar/konu-paketi-v1.schema.json); paket `frontend/src/learn/konu/paketler/<kimlik>.js` (saf veri), sayfa `learn/konu/KonuSayfasi.jsx`, bloklar `learn/konu/bloklar.jsx`. Yeni konu veridir: konuya özel JSX yazılmaz; yeni blok türü en az üç konuda kullanılacaksa eklenir.

**Amaç:** öğrenci formülü ezberlemesin; kavramı ayırt etsin, soruyu görünce tipini tanısın ve ilk hamleyi bilsin. Bu yüzden anlatım **soru tiplerinden geriye doğru** kurulur.

**Üretim sırası (bir oturum bir konu):**
1. **Aday sorular:** konunun banka soruları DB'den çekilir (kazanım kodu ve kaynak adıyla); `python scripts/konu/soru_tabakasi.py` görselleri kod etiketli tabakalara dizer.
2. **Soru tipi haritası:** görseller tek tek okunur; her soru bir tipe yazılır. Tip = *soruda görülen işaret → ilk hamle → kural → geçerlilik koşulu → tuzak*. Tekrar eden kopyalar (aynı soru, farklı kod) ve yanlış etiketli sorular not edilir. ÖSYM soruları ayrıca sayılır; hangi tipin sınavda fiilen sorulduğu anlatımın ağırlığını belirler.
3. **Kaynak:** konunun OGM not sayfaları okunur; her durak en az bir kaynak sayfasına bağlanır. Kaynakta olmayan genişletme "özgün türetim"dir, kaynak diye sunulmaz.
4. **Paket yazımı:** aşağıdaki akış ve bloklarla; sonra `python scripts/konu/soru_bagi.py <kimlik>` (kodları bankada doğrular, kimlik bağını yazar; cevap anahtarı ön yüze yazılmaz).
5. **Denetim:** `node --test testler/konu-paketi.test.mjs`, ayrı derleme, masaüstü ve mobil ekran denetimi, rubrik.

**Konu sayfası akışı:** *Sınavda nasıl gelir?* (tip tablosu, ÖSYM yılları, soru biçimi) → duraklar → *Karışık tur* → *Gerçek sorular* → *Tekrar, video, kaynak*. Her durak aynı sırayı izler:

| Blok | İşi | Kural |
|---|---|---|
| `neden` | Günlük durum + tahmin sorusu | Tahmin, anlatımdan önce gelir; her şıkkın kendi açıklaması var |
| `model` | Etkileşimli deney (motor adı + deney kimliği + görev) | Görev bir soru sorar; süs değildir. Motor yoksa blok konmaz |
| `fikir` | Temel fikir, isteğe bağlı "bir adım derine in" | Ekranda tek fikir; terim açıklanarak girer |
| `ornek` | Çözümlü örnek: her adımda *ne* ve *neden*, sonda *nasıl kontrol ederim* | `gizli`: son adımları öğrenci önce kendi yazar (azalan yardım) |
| `puf` | Püf noktası, geçerlilik koşulu, yanılttığı yer, sınavda geliş biçimi | Koşulsuz kısa yol yazılmaz |
| `cikmis` | Gerçek ÖSYM sorusu adım adım: işaret → adımlar → sonuç → alınacak ders | Görsel okunmadan yazılmaz; sonuç DB anahtarıyla aynı olmalı |
| `tani` | İlk hamle antrenmanı: gerçek soru çözülmez, yalnız nasıl başlanacağına karar verilir | Cevabı açığa çıkarmaz |
| `tipler` | Durağın soru tipi kartları | Her tip bir durakta öğretilir |
| `sina` | Kendini sına: `secim`, `yargi` (I–II–III, her yargı ayrı), `hata` (hatalı adımı bul) | En az iki farklı biçim; durak bununla biter |

Karışık turda tipler sırasız gelir ve öğrenci **önce tipi seçer**, sonra çözer. `cikmis`/`tani` ile işlenen soru bağımsız soru listesine girmez. İlerleme şimdilik tarayıcıda tutulur; ustalık motoruna (FSRS, %80, aralıklı tekrar) bağlanması 16.06 işidir, o yüzden bu sayfa puan veya ustalık olayı yazmaz.

**Kalite rubriği (her ölçüt 0–2; yayın eşiği: hiçbir ölçüt 0 değil ve toplam ≥ 24/28):**

| # | Ölçüt | 2 puan |
|---|---|---|
| 1 | Doğruluk | Bütün sayısal sonuçlar testte bağımsız hesapla doğrulanmış; ÖSYM çözümleri resmî anahtarla aynı |
| 2 | Kaynak bağı | Her durak okunmuş bir kaynak sayfasına bağlı; kaynaktaki hata düzeltilip not edilmiş |
| 3 | Soru tipi kanıtı | Tipler gerçek soru görsellerinden çıkarılmış; sayılar ve ÖSYM yılları yazılı |
| 4 | Sıfırdan anlaşılırlık | Her terim ilk geçtiği yerde gündelik dille açıklanmış |
| 5 | Tahmin önce | Her durak anlatımdan önce tahmin ister |
| 6 | Görselin işlevi | Model bir soruya cevap arar; değişen ve sabit nicelik görünür |
| 7 | Örnek kalitesi | Her adımda neden; sonuç kontrolü; azalan yardım |
| 8 | Püf noktasının koşulu | Her kısa yolun geçerlilik koşulu ve yanılttığı yer yazılı |
| 9 | İlk hamle | Her tipte "soruda ne görürsen → ne yaparsın" açık; en az iki `tani`/`cikmis` |
| 10 | Yanlışa özel geri bildirim | Her yanlış şık, o şıkkı seçtiren düşünceye cevap verir; moral bozmaz |
| 11 | Çok yönlü sınama | Seçim + yargı + hata bulma + tip tanıma |
| 12 | Aktarım | Karışık tur ve bağımsız gerçek sorular; derste çözülen soru ölçüme girmez |
| 13 | Geri çağırma | Durak sonu sınama ve ders sonu tekrar kartları |
| 14 | Dil ve yük | Kısa cümle, ekranda tek fikir, mobilde taşma yok |

Rubrik puanı teknik kabuldür; öğretmen onayı ve öğrenci aktarım kanıtı ayrıdır (`onay` alanı insan girdisi olmadan değişmez).

## Kalıcı öğretim beklentisi (Claude ve Codex)

- **Sıra:** günlük yaşam bağlamı → tahmin ve etkileşimli görsel → gerekçeli çözümlü örnekler → örneklerden çıkarılan kısa yollar (geçerlilik koşulu, neden çalıştığı, yanıltacağı durum) → öğrencinin denemesi ve gerçek sorular. Terimleri ve sembolleri açıklayarak başla; temel → bağlantılar → ileri gerekçe/özel durum. Örnekte her adımda **ne / neden / nasıl kontrol ederim** göster; "temelden" başlangıçtır, bilgili öğrenci ileri düzeyi seçebilir; jargon, küçük yazı, yoğun tek ekran ve acele ettiren dil yok.
- **Görseller süs değildir:** değişen miktarı, sabit ilişkiyi ve işlemin nedenini gösterir; öğrenci değeri değiştirebilir; şekil, sayı ve açıklama tutarlı güncellenir. Olgusal ilginç bilgi uydurulmaz. Özgün soru kodu/görseli korunur; görmeden ayrıntılı çözüm yazılmaz; otomatik konu eşlemesi görsel inceleme veya öğretmen onayı gibi sunulmaz; çözümü derste gösterilen soru bağımsız ustalık testine girmez.
- **Matematik sırası (kullanıcı kararı):** önce TYT konu içerikleri, laboratuvarlar en son; sıradaki konu `node scripts/konu-ogrenme-kapsam.mjs --liste --kontrol` ile bulunur ([konu listesi](matematik-konu-listesi.md) ölçülen durumdan üretilir, değişince aynı commit'te `--liste` ile yenilenir; eski ✅ yalnız dört içerik ölçütüdür, lab kabulünü ölçmez). Bitmiş anlatımı, kaynak ve soruları gerekçesiz baştan üretme; kapsam `PILOT_YAPISI` yapısal ölçüttür, öğretmen onayı değildir.
- **TYT–AYT ortak konu tek derstir:** kapsam `TYT + AYT` gösterilir; ikinci AYT dersi veya kopya anlatım oluşturulmaz; AYT'ye özgü bölüm aynı derste ayrıca etiketlenir (`@bolum s5 15 AYT | Başlık`; hedefi o sınavı içermeyen öğrencide zorunlu sayılmaz); geniş kategori bağı alt konunun iki sınava girdiğinin kanıtı değildir.
- **Video protip (ürün kararı):** kaynaklı video ipuçları konu sayfasında ve ilgili bölümde "Öğretmen kontrolü bekliyor" etiketiyle gösterilir; öğretmen onayı beklemez ve `teacherApproved` kendiliğinden değişmez; her protip kural, koşul, örnek, neden, karşı örnek ve zamanlı video bağlantısı taşır; gösterim puan/olay üretmez; ham transkript ve yerel yol paketlenmez. Yaygınlaştırma aşamalıdır ([12.15](../plan/12-icerik-ve-yayin.md#1215--tas-11-video-kanıt-ve-ipucu-pilotu)); başlıktan ipucu uydurulmaz.
- Yeni ders yalnız `.ders` özetiyle tamamlanmış sayılmaz: keşif anlatımı, görsel model, gerekçeli örnek, aktarım sorusu, koşullu kısa yol ve yanlış düşünce geri bildirimi gerekir; her bölümde üç düzeyi dolu `::duzey` ve en az bir `::sorgula` bulunur. Teknik kabul öğretmen onayı veya öğrenme etkisi diye sunulmaz.
- Öğrenme motoru referans PDF'si öneridir; kullanıcı talimatı ve React/Spring/PostgreSQL mimarisinin yerine geçmez (IndexedDB uygulaması kurulmaz).

## Dosya haritası (`frontend/src/learn/` altında)

| Yer | Görev |
|---|---|
| `content/dersler/*.ders` | Elle yazılan ders; sabit ders/bölüm/soru kimlikleri korunur; `content/parser.js` ayrıştırıcı (tarayıcı ve Node aynı kod) |
| `content/explorations.js`, `derin/<ders>.js` + `-cizim.jsx`, `derin/index.js`, `derin/cizimler.jsx` | Giriş ve bölüm keşifleri (öğretim verisi, kontroller, deterministik model, SVG); keşif kimliği ders önekiyle başlar, `lessonId` sahibi derse eşit |
| `lesson/models.js`, `Exploration.jsx`, `Blocks.jsx`, `DailyInquiry.jsx`, `GuidedExam.jsx`, `FigureZoom.jsx`, `learning-experience.css` | Sınırlı deterministik modeller (`eval` yok), görerek anla → birlikte çöz → kendin dene akışı, ortak bloklar (çözümlü örnekler sırayla açılır, gerekçe hep görünür), `::sorgula` (puan/olay üretmez), rehberli gerçek soru, büyütme penceresi |
| `content/worked-exams.js`, `worked-math-continuation.js` | Görseli okunmuş gerçek sınav sorularının açıklamalı çözümü ve kısa yolu (kod, konu, çözüm gerekçesi, görsel SHA-256 burada tutulur; görsel değişirse yeniden kontrol) |
| `content/kanit/*.json`, `content/evidence.js` | Kaynaklı konu kanıtı ([içerik hattı](../tarifler/konu-paketi.md) üretir) |
| `scripts/konu-ogrenme-banka.mjs` → `frontend/src/learn/bank/*.json` | DB'yi salt okuyarak soru/konu bağı üretir; elle düzenlenmez, cevap anahtarı içermez; varsayılan eşlemeler başlık/anahtar kelimedir, hepsi görsel incelenmiş değildir |
| `pages/LessonPage.jsx`, `engine/`, `LearnContext.jsx`, `api.js` | Ön test, düzey, bölüm yolu, kontrol soruları, son test, tamamlanma; plan/tekrar/ustalık ve olaylar (mevcut geçmiş korunur) |
| `components/QuestionImage.jsx` | `readingWidth` ile ders örneklerini okunur genişlikte gösterir |

## Ders yazma adımları

1. `.ders`: `@ders`, `@tip`, `@ustalik`, `@oturum`, `@ontest`, `@bolum`, `@kartlar`, `@ozet`, `@pratik`, `@aciklama`, `@havuz`. Ders/ünite/resmî konu adı DB kataloğundan `kategori:` kimliğiyle okunur (`learn/catalog.js`; ikinci ad listesi tutulmaz); `baslik:` öğretim başlığı; `sinav:` bağlı kategorilerin sınavlarıyla aynı olmalı (iki sınavda `excel.tyt…` ve `excel.ayt…` birlikte). Kanıtsız bölüm kapsamı yazılmaz; `L1/L2/L3` sınav kapsamı değildir.
2. İlk bölüm `::kesfet <ders-kimliği>`: gerçek günlük ihtiyaç, sıfırdan terim, somut deney, ≥3 gerekçeli çözüm adımı, farklı sayılarla aktarım ve gerekçe; pratik yol örnekten sonra, koşul ve tipik hatayla verilir.
3. `MODEL_CONTROLS` ve `calculateModel`: genel grafik zorlanmaz; kavramın kendisini temsil eder (kesirde eş parça, denklemde denge, kökte alan, harekette kapanan mesafe, koşullu olasılıkta daralan örnek uzay). Tüm kontrol değerlerinde metin, sayı ve şekil tutarlı; klavye, dar ekran, alternatif açıklama ve hareket azaltma desteklenir; sayfa taşmaz.
4. `::duzey` (L1 Temelden varsayılan, L2 Bağlantıları kur, L3 Derinleş), `::sorgula` (`durum:`, `soru:`, `A)`–`E)` seçenekleri `+` doğru `||` gerekçe, `neden:`, `sinav:`, isteğe bağlı `dusun:`/`yanit:`, sayısal cevapta `kontrol:`), `::ornek` (adımda `||` sonrası gerekçe; `?1.` öğrencinin önce yazacağı gizli adım), `::tamamla`, `::strateji`, `::yanilgi`. `testler/konu-ogrenme-bicim.test.mjs` her bölümde düzey, sorgulama, ≥2 gerekçeli örnek ve her adımda gerekçe arar. Öğrencinin seçtiği düzey korunur; iki yanlış kontrol L1, hepsi doğru ve "Eminim" bir üst düzey önerir; ön testi atlayana karşılaştırma gösterilmez; bölüm tamamlama kontrol sorularının cevaplanmasını ister; keşif ve rehberli örnekler ustalık/puan olayı üretmez.
5. Gerçek soru: kaynak görüntüsünden incele, `::cikmis KOD tip=…` ile doğru bölümde bağla (`WORKED_EXAMS` elle incelenmiş eşlemedir, önceliklidir; `practiceIds` otomatik ve ustalık seçiminden çıkarılır); bölümde en çok bir rehberli `::cikmis`. Bankadaki ÖSYM sorusunun görseli açılır, çözülür, cevap DB anahtarıyla karşılaştırılır (salt okuma); otomatik eşleme yanlış olabilir, başka konuyu soruyorsa kullanılmaz; sonra `node scripts/konu-ogrenme-banka.mjs` ve yalnız ilgili dersin bankasının değiştiği `git diff --stat` ile doğrulanır.
6. Laboratuvarı kur veya mevcut keşfi lab standardına genişlet; konu listesindeki lab durumunu güncelle; ikinci müfredat/soru bankası oluşturma.
7. "Pilot derinliği" (`testler/konu-ogrenme-derin.test.mjs` `DERIN`): ≥8 bölüm (eski kimlikler korunur, yenisi `s1b`, `s2b`…), ≥20 gerekçeli örnek, 3 `::tamamla`, 4 keşif (giriş + bölüm), görseli okunmuş ≥2 gerçek ÖSYM sorusu; test modellerin değişmezlerini ve gerçek soruları tüm olasılıkları tarayan bağımsız çözümle denetler. Bölme–bölünebilme pilotu referanstır (8 bölüm `s1…s4b`, 24 örnek, 8 günlük sorgulama; eski kimlikler korunur; 11'de tam bölünme/işaretli kalan, aralarında asal koşulu, kalanları doğrudan bölememe, kuvvet döngüsü açıkça öğretilir). Geniş kategori (örn. ikinci derece + karmaşık sayılar + sistemler) tek ders ile tamamlanmış sayılmaz; Fizik "Hareket ve Kuvvet" pilotu `/konuyu-ogrenelim/fizik/hareket-kuvvet`, sekiz bölüm, `MotionLab` ortak motoru (`physics/labScenarios.js`), puanlanmayan alıştırmalar; kuvvet diyagramı yalnız ilgili cismin yatay kuvvetlerini karşılaştırır, etki–tepki ayrı cisimlerdedir; ham yerel model çıktısı doğrudan sunulmaz, yalnız `--curate` ile denetlenmiş JSON (`scripts/fizik-pilot-ollama.py`).
8. Ders sorusu, boşluk/eşleştirme/sıralama/gruplama cevabı veya `kategori:` değişince `node scripts/cevap-anahtari.mjs` ve `node --test testler/cevap-anahtari.test.mjs` (aynı commit; `ivme.py kontrol` güncel olmayan anahtarı reddeder).

## Konu haritası

`/konuyu-ogrenelim/harita` yayımlanmış tüm TYT/AYT derslerini listeler (ilk seçim Matematik; mevcut 34 kavramın kimliği ve ilerlemesi korunur); dersi olmayan konu "Anlatım hazırlanıyor" işaretlenir ve Konular ve Kaynaklar'a bağlanır (ustalık/anlatım uydurulmaz). Aynı Excel satırının TYT/AYT kimlikleri tek kartta; filtreler URL'de (`ders`, `sinav`, `unite`, `ara`, `durum`; ders değişince sınav korunur, diğerleri temizlenir); mobilde ders sekmeleri yatay kayar; gezinme öğrenci durumunu değiştirmez; sol sayaç müfredat konularını, üst sayaç öğrenme kavramlarını sayar (aynı ölçü değil). Testler: `node --test testler/konu-haritasi-dersler.test.mjs`, `node testler/konu-haritasi-dersler-ui.mjs`.

## Denetimler

```powershell
node --test testler/konu-ogrenme-icerik.test.mjs testler/konu-ogrenme-motor.test.mjs testler/konu-ogrenme-kesif.test.mjs testler/konu-ogrenme-bicim.test.mjs
node --test testler/bolme-pilot.test.mjs testler/fizik-pilot.test.mjs
cd frontend; node node_modules/vite/bin/vite.js build --outDir ../veri/ui-denetim/konu-ogrenme-dist; cd ..
$env:IVME_TEST_DIST='<tam yol>\veri\ui-denetim\konu-ogrenme-dist'
node testler/konu-ogrenme-ui.mjs [--kesif|--gercek-ornek|--duzey|--laboratuvar <konu>] [ders]
node testler/fizik-pilot-ui.mjs; node testler/kisisel-tercih-ui.mjs; node testler/konu-ogrenme-ortak-set-ui.mjs
node scripts/konu-ogrenme-kapsam.mjs --write      # veri/konu-ogrenme-kapsam.json
node scripts/konu-ogrenme-banka.mjs [--rapor]
```

İzleyici `frontend/dist`'i değiştirebildiği için UI denetimi ayrı `IVME_TEST_DIST` paketiyle yapılır (izleyici kapatılmaz; testler sahte API kullanır, gerçek DB'ye yazmaz; `--live` yalnız okuma). `--kesif` tüm bölüm keşiflerini (kontroller, büyütme, örnek, aktarım), `--gercek-ornek` cevabı saklama, sırayla çözüm açma ve puan/olay üretmemeyi, `--duzey` düzey metninin değiştiğini ve olay yazılmadığını, normal mod ön test → bölümler → son test → ustalık akışını sınar (masaüstü ve mobil; ekranlar `veri/ui-denetim/konu-ogrenme/`). Testler matematik/hesap doğruluğunu, kimlik/biçimi ve ustalıktan dışlamayı kanıtlar; pedagojik başarı veya öğretmen onayı değildir. Bekleyen insan kabulleri: TAS-08 öğretmen kararı (sekiz bölüm kaynağı, dört soru) ve görülmemiş soruyla öğrenci gözlemi (TYT-0592, TYT-0597; sonradan gösterilen çözümle gelen cevap bağımsız başarı sayılmaz; kabul alanları insan girdisi olmadan `true` yapılmaz), Fizik pilotunun öğretmen kabulü.

## Matematik laboratuvarı standardı

**Kullanıcı kararı:** Matematikteki mevcut ve yeni her konu hedefe uygun etkileşimli laboratuvar içerir (TYT–AYT ortak konuda aynı lab; gerekirse AYT hedefi ayrı görev). Adet yerine **hedef → öğrenci hamlesi → görünür ilişki → gerekçe → bağımsız soruya aktarım** aranır; animasyon, kaydırıcı, cevap gösterme veya çoktan seçmeli test tek başına lab sayılmaz (simülasyon fayda sağlamıyorsa hata ayıklama, strateji karşılaştırma, koşul kurma, adım tamamlama). Model seçimi öğrencinin zorlandığı ilişkiye ve yanlış düşünceye göre yapılır, okunmuş TYT/AYT sorularıyla eşleştirilir; aynı rakamlar veya geniş kategori eşleşme kanıtı değildir.

| İhtiyaç | Etkileşim adayları |
|---|---|
| Kesinlik, koşul, istisna | İddia sınama, koşul değiştirme, karşı örnek |
| Denklem, korunan miktar | Denge, parçalama, aynı miktarı farklı temsil |
| Aralık, işaret, uzaklık | Sayı doğrusu, açık/kapalı uç |
| Oran, yüzde, iş, karışım | Çubuk, alan, birim miktar, korunum |
| Fonksiyon, değişim | Bağlı tablo–grafik–cebir, dönüşüm, parametre |
| Sayma, olasılık | Örnek uzay, sistematik sayım, koşulla eleme |
| Cebirsel yapı, strateji | Alan/parçalama, çözüm karşılaştırma, hatalı adımı onarma |
| Limit, türev, integral | Yaklaşma, sekant–teğet, birikim, alan (sayısal örnek ispat değil) |

Her görevde temsilin neden seçildiği yazılır; çok temsil yeni başlayanı yüklemez; ön bilgi eksikse kısa gerekçeli örnekten sonra deney. Ortak gezinme/erişilebilirlik/ipucu bileşenleri yeniden kullanılır, modeller konuya özgüdür; ortak bileşen tüm konuların labını tamamlamaz.

**Her lab için kabul:** (1) ölçülebilir hedef, ön bilgi, kapsam; (2) amaçlı eylem (tahmin/seçim/model kurma/koşul değiştirme/çözüm onarma; sonuç baştan verilmez); (3) değişen ve sabit nicelikler, birim, geçerli alan, sıfır/negatif/sınır/tanımsız durum; (4) deneyden sonra gerekçe veya eksik adım (sonlu deneme ispat değildir; kısa yol koşuluyla verilir); (5) seçilen yanlış düşünceye özel geri bildirim, küçük yönlendirme → ilişki → çözüm adımı ipucu merdiveni; (6) azalan rehberlikle farklı sunum/koşul/yöntem seçimi isteyen aktarım (yalnız sayı değişimi yetmez; çözümü gösterilmiş soru bağımsız ölçüme girmez); (7) görseli okunmuş, hedefle eşleşmiş gerçek TYT/AYT sorusuna ortak pratik ekranından geçiş (genel konu seti hedefe özgü gerçek soru kabulünü kapatmaz; uygun soru yoksa eşleme eksik kalır, özgün alıştırma çıkmış soru diye sunulmaz); (8) masaüstü/mobil, klavye ve dokunma, renk tek bilgi taşıyıcısı değil, kısa aşamalı görev, tıklama sayısı başarı değil. Kısa kabul kaydı konunun `konular/<konu>.js` dosyasında (hedef/yanılgı, model gerekçesi, koşullar, ipuçları, aktarım soruları, çıkmış soru eşlemesi, kanıt, kalan tek iş); `testler/kanit/lab/<konu>.json` teknik kanıttır; ikinci soru bankası veya ilerleme sistemi kurulmaz.

**Doğrulama:** beklenen sonucu modelin kendi fonksiyonundan türetip aynı fonksiyonla karşılaştıran test yazılmaz; bağımsız hesap, bilinen sonuç, korunan ilişki, sınır veya küçük uzayın tam taraması; iddianın koşulu ve karşı örnek sınanır; sayısal yöntemde hata payı belirtilir. Etkileşimde yanlış tahmin, geçersiz giriş, ipucu, yeniden deneme, durum geçişi, yenileme, klavye/mobil kontrol edilir; yerel lab denemesi ustalık olayı yazmaz. **Öğrenme etkisi:** kısa başlangıç ölçümü → görülmemiş eşdeğer soruyla yardımsız son ölçüm → uygun aralıkta (ilk pilot için bir hafta) gecikmeli aktarım; mümkünse benzer düzey ve eşit süreyle mevcut anlatımla karşılaştırma; ölçüt yardımsız doğruluk, matematiksel gerekçe (önceden belirlenmiş rubrik: koşulu tanıma, ilişkiyi kurma, geçerli çıkarım, kontrol), aktarım ve ipucu ihtiyacı; ölçütler denemeden önce yazılır; teknik geçiş, beğeni, rozet veya tıklama öğrenme kanıtı değildir; `teacherApproved` ve öğrenci aktarımı kaydı insan girdisi olmadan değişmez.

**Durumlar:** `LAB YOK`, `KISMİ` (alt hedef/kabul eksik), `TEKNİK HAZIR` (hedefler ve teknik/UI kabulü tamam, insan kabulü açık), `ÖĞRENCİ KANITI VAR` (kapsamı belirtilmiş gerçek ölçüm). Konu hazırlığı ancak içerik ölçütleri + lab `TEKNİK HAZIR` ile kapanır; eski keşif sayıları bu durumlara çevrilmez.

**Ortak lab motoru (MAT-LAB-02):** adres `/konuyu-ogrenelim/laboratuvar/<konu>[?hedef=<id>]` (ders keşfi `LAB_KESIF` buraya bağlanır; durum sekmeler arasında korunur, yenilemede sıfırlanır). `lab/konular/<konu>.js` (saf veri + model: hedefler, tahmin, deney `compute/target/diagnose`, gerekçe, kısa yol/koşul/tuzak, aktarım, gerçek sorular; biçim `konular/index.js` başında), `lab/cizim/<konu>.jsx` (SVG), `lab/TopicLab.jsx`, `GoalWorkbench.jsx`, `topic-lab.css` (tahmin → deney → gerekçe → üç basamaklı ipucuyla aktarım → gerçek soru seti), `engine/sharedSet.js` `lab` türü (`pratik?tur=lab&konu=…&tip=lab-<hedef>&kod=A,B`), `testler/matematik-lab-yapi.test.mjs` (başlangıç hedef değil, örnek hedefi sağlar, yanlış seçeneğe özel geri bildirim, üç ipucu, gerçek soru cevabı CSV ile aynı, derste çözümü gösterilmemiş), `testler/lab-<konu>.test.mjs` (bağımsız hesap), `testler/matematik-laboratuvari-ui.mjs`, `scripts/lab-kanit.py <konu> [--kontrol]`. Yeni konu: `konular/<konu>.js` + `cizim/<konu>.jsx` + `testler/lab-<konu>.test.mjs`, `LAB_LOADERS`/`LAB_KESIF`'e ekle, gerçek soruları görselini okuyarak seç; sıra: `python scripts/ivme.py kalite calistir MAT-LAB-02` → ayrı `vite build --outDir ../veri/ui-denetim/laboratuvar-dist` → `IVME_TEST_DIST=… node testler/konu-ogrenme-ui.mjs --laboratuvar <konu>` → `python scripts/lab-kanit.py <konu>` → `python scripts/ivme.py sayfa "/konuyu-ogrenelim/laboratuvar/<konu>" --bekle Hedefler [--mobil]`. Tek–çift pilotu (MAT-LAB-01: tahmin → koşulu koruyarak dene → karşı örnek/gerekçe → aktarım; denemek ispat değildir) Temel Kavramlar labının ilk hedefidir; pilot alıştırmaları özgündür. Araştırma dayanağı: IES uygulama rehberleri (temsilleri ilişkilendirme, çözümlü örnek + problem çözme, hatırlama çalışması, aralıklı tekrar, cebirsel yapı ve alternatif strateji seçimi); etkililik konuya özgü değerlendirmeyle ayrıca sınanır.

## İnteraktif Öğrenme (`/interaktif-ogrenme`)

**Matematik Laboratuvarı (MAT-LAB-03):** `/interaktif-ogrenme?ders=matematik` konu haritası, `/interaktif-ogrenme/matematik/<konu>[?durak=…&bolum=kalip|cikmis|kanca|serbest]` konu stüdyosu, `/interaktif-ogrenme/matematik/tekrar` tekrar turu. Her durak beş adımdır: tahmin → görevli deney → neden (canlı kareler) → kural ve hafıza kancası → yeni sayılı soru; ardından aynı fikrin görseli okunmuş ÖSYM sorusu sayfa içinde çözülür (cevap olağan çalışma geçmişine yazılır). Biten durağın kancası ve sorusu FSRS ile yeniden gelir; karışık tur önce ilk hamleyi seçtirir. **Soru tipleri** sekmesi (`bolum=kalip&tip=<id>`, MAT-LAB-04) konuda çıkabilecek soru biçimlerini tek tek verir: tanı → mantığı → birlikte çöz → sen çöz. Sorular bankadaki OGM pratik ve ÖSYM sorularıdır, düzey ilk denemelere göre yükselir ya da iner. İlerleme ve kartlar önce tarayıcıya, ardından öğrencinin hesabına yazılır; sunucu ustalığına katılmaz ([kayıt](../sistem/ilerleme.md#matematik-laboratuvarı-kaydı-mat-lab-04)). Yapı, yazma kuralları, araştırma dayanakları ve bitirme adımları `.agents/skills/ivme-matematik-laboratuvari/SKILL.md` içindedir; denetim `testler/matematik-studyo.test.mjs` (bağımsız çözücü), `testler/matematik-studyo-sekil.mjs` (soru şekilleri) ve `testler/matematik-studyo-ui.mjs` (masaüstü/mobil yerleşim; `--tekrar` giriş ve tekrar sayfası, `--cikmis` bağlı ÖSYM soruları, `--tipler` soru tipleri, `--kodlar` tiplerdeki banka kodları). Tip yazılarını `testler/matematik-soru-tipleri.test.mjs` denetler.

Akıllı Öğretmen'den bağımsız; her ünite tek laboratuvar etrafında kurulur; içerik ön yüzdedir (sunucu yalnız SPA yönlendirmesi ve soru görselleri), ilerleme tarayıcıda kullanıcıya özel anahtarla (`interactive/progress.js`). Yapı: `frontend/src/interactive/registry.js` (künye + tembel yükleme), `pages/InteractiveLearning.jsx`, `InteractiveUnit.jsx`, `interactive/shell/ModuleUnit.jsx` (Laboratuvar · Sınav soruları · Kalıplar · Çıkmış sorular), `interactive/kit/` (`Plot`, kaydırıcı, ifade motoru, geometri), `interactive/units/<ders>/<ünite>.jsx` (`{ Lab, initial, intro, questions, tips }`; hesaplar ayrı `.js`), `interactive/motion/` (Fizik Hareket stüdyosu), `interactive/pastQuestions.json` ← `scripts/interaktif-cikmis-sorular.py` (`UNIT_TOPICS`). `Lab` kontrollü bileşendir `({ value, onChange })`. Sınav sorusu: `{ id, title, exam, topic, stem, statements?, ask?, choices, answer, setup, build, look, explanation, rule }`; akış tahmin → laboratuvarda kur/aktar → gözle → sonucu göster; `MathText` `x^2`, `v_0` yazımlarını simgeye çevirir. Kurallar: lab ünitedeki her soru tipini kurabilecek genel model olmalı; sınav soruları özgün, cevapları `testler/interaktif-motorlar.test.mjs` ile motordan sağlanır; tarih/edebiyatta yalnız kesin ders kitabı bilgisi (yaklaşık gösterim belirtilir); renkler `theme.css`, tablo `DataGrid`; JSX metninde `\'` yazılmaz. Yeni ünite: ünite dosyası → `registry.js` → `UNIT_TOPICS` + betik → motor testi → `node --test testler/interaktif-motorlar.test.mjs testler/interaktif-hareket.test.mjs` ve `node testler/interaktif-uniteler-ui.mjs <ders>/<ünite>` (Hareket için `interaktif-ogrenme-ui.mjs`).

## Akıllı Öğretmen içerik tasarımı

Şema [ogretim-icerigi-v1](../semalar/ogretim-icerigi-v1.schema.json), komutlar [konu paketi tarifi](../tarifler/konu-paketi.md#akıllı-öğretmen-içeriği), `generation.promptVersion=ogretim-kavrayis-v2` bu kurallara göre yazılmıştır (örnekler `ornek-veri/ogretim-pilotu/fizik/TYT-0959.json`, `AYT_Sayisal-0370.json`, `matematik/TYT-0557.json`). Hedef: öğrenci çözümü ezberlemesin, türü tanısın, ilk hamleyi bilsin, nedenini görsün ("aaa, sebebi buymuş"); yardım azalan döngüdür: dene → ipucu → hatanı anla → neden → mantığı gör → ikiz soruda yardımsız uygula.

| Katman | Alan | Öğrenci ne zaman görür |
|---|---|---|
| Kalıp kartı / kavrayış (cevapsız) | `pattern`; `insight.analogy`, `mindset`, `radar`, `targetSeconds` | "Büyük fikir" ve özet |
| İlk hamle | `strategyChoice` | İlk denemeden önce |
| İpuçları | `hints` (kavram → strateji → ilk adım; üçüncü yalnız ilk somut adım) | İstedikçe |
| Yanılgı teşhisi | `misconceptions` (her yanlış şık için bir düşünce; sayısal şıkta `check: choice`) | Yanlış şık seçilince |
| Çözüm | `solution.steps` + `selfExplain` (≥1 adımda, gerçek yanılgılı seçenekler; hesaplara SymPy `check`) | Adım adım / doğru cevaptan sonra |
| Kavrayış (cevaplı) | `insight.aha`, `sanityCheck` | Doğru cevap kartı ve özet |
| Anlatım seviyeleri | `solution.levels` (sezgi, kısayol) | Çözümden sonra |
| Görsel / animasyon | `visual` + `predict` | Gerekçe sorusundan sonra |
| İkiz soru | `twin` (aynı derin yapı, farklı yüzey) | En son, yardımsız |

Çözümden önce açılan alan sonucu, doğru şık harfini veya metnini içermez (doğrulayıcı `ANSWER_VALUE`, `LETTER_REFERENCE`, `ANSWER_TEXT`). `analogy` bilinen gündelik durumu yapı eşlemesiyle kurar ve `breaks` (nerede yanılttığı) zorunludur; `mindset` ilk 10 saniyede sorulan karar sorusudur (cevapsız); `radar` 2–4 "bunu görünce → bunu düşün" çifti (`see` metindeki işaret, `think` ilke/ilk adım, sayı ve sonuç yok); `aha` "Aaa: …-mış" ile sorunun gizli basitliği; `sanityCheck` 5 saniyelik bağımsız kontrol; `targetSeconds` TYT 25–60, AYT 45–90. Görsel yalnız anlamaya katkı veriyorsa yazılır (`recommended:false` geçerli): 3–6 kare, kare başına tek fikir, alt yazı ≤2 cümle (ne görüyorsun + neden), yeni öğe ilk karede `focus` ile belirir, `prefers-reduced-motion`'da kapanır, fizik çizimleri fiziksel olarak doğru (kırılma yasası, hareket denklemleri); `predict` aynı ilkeyi taşıyan günlük durumu sorar. Şablonlar: `motion` (hareket, atış, bağıl hareket), `geometry` (optik, kuvvet okları, kaplar, şekiller), `plot`, `number-line`, `grid` (sayma, olasılık), `bar-model`, `circuit`; parametreler `frontend/src/tutor/visualSpec.js` ile aktarımdan önce denetlenir (`VISUAL_INVALID`). Kalıp kartı aynı `pattern.key` ile her soruda birebir aynıdır (`PATTERN_DRIFT`). Üretim: soruyu DB anahtarı ve görselle doğrula (okunamayan uydurulmaz) → yaz → `ogretim dogrula --offline` (`NO_INSIGHT` uyarısı) → `ogretim dogrula` → `ogretim aktar` → öğretmen incelemesi `/akilli-ogretmen-inceleme` (benzetme doğru eşleşiyor ve sınırı söylüyor mu; radar başka sorulara uyuyor mu; aha "neden kolay" diyor mu; görsel karesi tek fikir mi).

## Kaynaklı ders notları ve soru analizi

- Öğrenciye `/kaynakli-ders-notlari/:subjectId`: ders → kategori → konu → soru kalıbı; her kalıpta kökü tanıma, düşünme mantığı, püf noktası, çeldirici, özgün düşünme provası; sonra genel çözüm sırası ve özgün alıştırma; yanıttan sonra hata türüne göre geri dönüş; tek yanıttan konunun bilindiği sonucu çıkarılmaz; özgün mini örnekler kurum sorusu gibi sunulmaz; hazır olmayan konuya sahte içerik eklenmez; geniş başlığa giriş rehberi dar alt konuların tamamlandığı demek değildir. Kapsam `frontend/public/kaynakli-notlar.json`'dadır (`lessonCount`, `patternCount`, `exampleCount`, `groups`); tüm rehberler `teacher_pending`, araştırma arşivinde `DRAFT`; kaynak kontrolü öğretmen onayı değildir.
- Yayın: girdiler `ornek-veri/kaynakli-ders-notlari.json`, `ornek-veri/kaynakli-notlar/*.json`, `ornek-veri/kaynakli-arastirma-gozlemleri.json` → `frontend/public/kaynakli-notlar.json`; sayfalar 1 tabanlı fiziksel; ham soru/PDF tam metni öğrenci JSON'una kopyalanmaz; örnek soru etkin, doğru ders/sınavda, kaynak ve CSV cevabı eşleşen, iptal/`excludeFromGuides` taşımayan olmalı (dışlananlar: `mt-tyt-turkce-02-25` anlam görevi uyuşmazlığı, `3a-tyt-biyoloji-16-02` görsel D anahtar B — özgün anahtar incelemesi açık; banka cevabı/etiketi değiştirilmez); her rehber çıkmış + OGM örnek taşır (çıkmış eşleşme yoksa `past_question_not_found`; resmî arşivde hiç sorulmadığı iddiası değildir; örnek sayısı `rehber × 2` varsayılmaz); Sözel Mantık için dayanak yok, hazır gösterilmez; AYT Türkçe görünen adı mevcut `ayt-edebiyat` grubunu "Türkçe / Edebiyat" diye açar.
- Doğrulama: `scripts/kaynakli_etiket_sayisal.py --check`, `analiz_kaynakli_sorular.py --check`, `yayinla_kaynakli_etiketler.py --check`, `yayinla_kaynakli_notlar.py --check`, `testler/source-data-test.py`, `source-observations-test.py`, `source-research-db-test.py` (`..\.venv` pymupdf; girdiler Git dışı `veri/sorular-tum.csv`, `veri/sorular-ogm.csv` — yoksa `node ornek-veri/ornek_uret.mjs --tum --csv-only` ve `ogm_uret.mjs`); not değişince `yayinla_kaynakli_notlar.py --write`, sonra `kaynakli_arastirma_db.py --write`; ekran `node testler/source-labels-ui.mjs` veya `sayfa /kaynakli-ders-notlari/<ders>`.
- `scripts/analiz_kaynakli_sorular.py` etiket kayıtlarını özgün kaynak soruya bağlar (`ornek-veri/kaynakli-analiz-ozet.json`; soru metni Git'e kopyalanmaz; kapsam yerel envanterdir, ÖSYM tamlık denetimi değildir); kaynak konu etiketleri özgün ve bağımsız pedagojik alt konu değildir; metinsiz/kısa/görsele bağımlı kayıt ayrı sayılır (grafik/şekil/alt çizgi için görsel inceleme gerekebilir); `patternCandidates` insan onayı değildir (`karma-incelenmeli`, `kok-incelenmeli`), öğrenciye çıkma olasılığı diye sunulmaz; sayısal derslerde konular `ornek-veri/etiketler/sayisal-kapsam.csv`'den.
- Araştırma arşivi (`source_research` şeması, `V35__kaynakli_arastirma_arsivi.sql` idempotent DDL; öğrenci tablolarına yazılmaz): `runs` (girdi fingerprint'i, sürüm; bu belge ve `scripts/kaynakli_arastirma_db.py` girdisi olarak hash'lenir, belge değişince yeni `run_key`), `documents`/`document_pages`/`run_documents` (PDF adresi, yol, SHA-256, 1 tabanlı metin; metin çıkarımı şeklin yorumlandığı demek değildir), `question_evidence`, `topic_inventory`, `topic_guides` (yalnız `DRAFT`), `observations` (checksum bağlı gözlem, onay değil; kaynak/PDF checksum'u değişirse eski gözlem geçersiz). Bilinen istisna: `3a-ayt-fizik-56-04` NUL taşır → özgün UTF-8 `originalSourceTextUtf8Base64`, SHA-256, `requiresVisualReview`. Önbellek: `veri/source-research/image-cache.json`, `pdf-cache/`. Komutlar: `kaynakli_arastirma_db.py --status|--find "<konu>"|--write|--export`, `incele_kaynakli_arastirma.py --question KOD --bank CIKMIS|--topic "<konu>" --subject <ders>|--pdf-page <no>:<sayfa>`. Yeni araştırmada önce `--status`/`--find`; checksum değişmediyse mevcut kanıt kullanılır, değiştiyse eski silinmeden yeni sürüm; şekle bağlı soruda önce görsel; incelenmemiş kayıt `SOURCE_LINKED` kalır (otomatik "analiz edildi" yok, uydurma çözüm/onay yok).


### Konu paketi v2 kod pilotu

Hareket v2, ön test ve araç kutusundan başlayan basamaklı akışı kullanır. Şema
`docs/semalar/konu-paketi-v2.schema.json`, bileşenler `frontend/src/learn/konu/` altındadır.
V1 ilerlemesi v2 kabulü sayılmaz; kayıt kullanıcı/sürüm bazında tarayıcıda tutulur.
Test bitmeden gerekçe açılmaz; öğretim alıştırması ve görülmemiş aktarım ayrılır.
Teknik doğrulama ve kalan insan kabulü [kod devrindedir](hareket-v2-icerik-devri.md#kod-pilotu).
