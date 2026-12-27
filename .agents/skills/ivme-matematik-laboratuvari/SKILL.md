---
name: ivme-matematik-laboratuvari
description: İvme Matematik Laboratuvarı'nda (İnteraktif Öğrenme › Matematik) bir TYT/AYT matematik konusunu duraklı simülasyon, neden anlatımı, hafıza kancası, üreticili soru kalıbı ve gerçek ÖSYM sorusuyla yazar ya da düzeltir. Yeni konu eklerken, durak/sahne/kalıp değiştirirken veya tekrar destesine dokunurken kullan.
---

# İvme matematik laboratuvarı

Çalışma birimi bir konudur. Konular `frontend/src/interactive/math/catalog.js` içindeki `TOPICS` sırasındadır; `stops` alanı olmayan konu yazılmamış demektir.

## Öğretim modeli: her durak bir fikir, beş adım

1. **Tahmin et** (`wonder`): günlük bir durum, tek soru, 2–4 seçenek. Doğru mu yanlış mı hemen söylenmez.
2. **Dene** (`mission`): öğrenci sahneyi kendisi değiştirir; görev kendiliğinden algılanır. İkinci görev ilkinin karşı durumudur (ör. tek + tek, sonra tek + çift).
3. **Nedenini gör** (`story`): 3–6 kare. Somut durum → çizim → sembol. Her kare sahnenin durumunu değiştirir ya da aynı görüntüyü adlandırır; son kare harfli ifadeye bağlanır.
4. **Kancala** (`rule`, `hook`): tek cümlelik kural ve anlamına bağlı hafıza kancası. Kanca `means` alanında nedenini söyleyemiyorsa yazma.
5. **Çöz** (`check`): her açılışta yeni sayı; her yanlış şık bir yanılgıdır ve `note` o yanılgıyı söyler. Ardından aynı fikrin gerçek sınav sorusu görünür.

Biten durak iki FSRS kartı bırakır (kanca, yeni sayılı soru). Karışık tur önce “ilk hamle” seçtirir, sonra çözdürür.

Dayanaklar ve sınırları:

- Önce problem, sonra anlatım: kavram ve aktarımda g = 0,36 ([Sinha ve Kapur 2021](https://doi.org/10.3102/00346543211019105)). İşlem becerisinde üstünlük beklenmez.
- Doğru çözülmüş örnek: g = 0,48 ([Barbieri ve ark. 2023](https://doi.org/10.1007/s10648-023-09745-1)). Aynı çalışmada “nedenini yaz” istemi ek kazanç getirmedi; durakları açıklama sorusuyla doldurma.
- Somuttan sembole geçiş ([Fyfe ve ark. 2014](https://doi.org/10.1007/s10648-014-9249-3)); yazarlar daha çok deney gerektiğini belirtir.
- Karışık çalışma, 7. sınıf matematiğinde bir ay sonraki sınavda %61'e karşı %38 ([Rohrer ve ark. 2020](https://files.eric.ed.gov/fulltext/ED595322.pdf)); karışık grupta süre daha uzun olabilir.
- Hatırlama ve aralıklı tekrar en yararlı iki teknik, anahtar sözcük kancası düşük yararlıdır ([Dunlosky ve ark. 2013](https://doi.org/10.1177/1529100612453266)). Kanca bu yüzden tek başına öğretmez, yalnız anlamı çağırır.

Bunlar tasarım gerekçesidir; İvme öğrencisinde ölçülmüş etki değildir.

## Dosyalar

- `topics/<id>.js`: React'siz veri. `scenes` (başlık, `initial`, canlanan sayı alanları `smooth`), `stops`, `patterns`, `real`. Node testleri aynı dosyayı okur.
- `scenes/<id>.jsx`: `export default { sahneKimliği: Bileşen }`; bileşen `({ s, set, go })` alır ve yalnız `s`'yi çizer. Deneme izi gerekiyorsa `s.seen` içinde tut.
- `kit.jsx`: `Stage`, `T`, `Dot`, `Tile`, `Move`, `Axis`, `Hop`, `Span`, `Arrow`, `Handle`, `Stepper`, `Range`, `Pills`, `Switch`, `Act`, `Live`. Grafik için `interactive/kit/Plot.jsx`.
- `make.js`: `quiz`, `statements`, `rat`, `until`, `show`, `tex`, `equals` (formülde “= 2,5” ya da “≈ 2,67”), `about` (cümlede “yaklaşık 2,67”), `mark` (şekil etiketinde “≈ 2,67”), `signed`, `coef`, `poly`; değişen sayıya Türkçe ek `ek(9, 'e')` → 9’a. Sorunun içinde grafik gerekiyorsa `figure` ver: `Plot` özellikleri, düz metin `ariaLabel` zorunlu; birden çok eğrinin adını `curveNames` eksenlerden ve öteki eğrilerden uzağa koyar. `deck.js`: tekrar planı.
- `testler/lib/cozucu/<id>.mjs`: bağımsız çözücüler, `export default { '<durak ya da kalıp kimliği>': (data, q) => değer }`. Ortak araçlar ve ilk üç konunun çözücüleri `testler/lib/matematik-cozucu.mjs`.

## Soru tipleri: konunun bütün soru biçimleri

`types/<id>.js` konuda çıkabilecek soruları tip tip anlatır; sayfada **Soru tipleri** sekmesidir ve her konuda bulunur. Her tip dört adımdır:

1. **Tanı** (`see`): soruda görülen işaret. İlk hamle (`move`) üç seçenekten seçtirilir.
2. **Mantığı** (`show`, `why`, `hook`, `tip`, `trap`): sahne üstünde kısa film, neden, en çok 60 karakterlik kanca, püf noktası ve tuzak.
3. **Birlikte çöz** (`sample`): görseli okunmuş, çözülüp anahtarıyla karşılaştırılmış bir banka sorusu ve gerekçeli adımları.
4. **Sen çöz**: `types/kodlar/<id>.json` içindeki banka soruları ve `pattern` alanındaki üreteçlerle yeni sayılı sorular.

Kod satırı `<kod>:<düzey><biçim>` yazılır. Düzey 1 Isınma, 2 Orta, 3 İleri, 4 Çıkmış; biçim harfleri `types.js` içindeki `FORMATS` listesindedir. Örnek dosya `types/turev.js`.

- Her üreteç en az bir tipe, her `real` kodu bir tipe bağlıdır. Bir pratik sorusu yalnız bir tipte durur. `kodlar/ozet.json` ana sayfadaki sayıları taşır.
- Sorular yalnız bankada etkin kodlardır; yeni soru aranmaz ya da çıkarılmaz. Pratik sorusu çıkmış soru diye gösterilmez.
- Cevap anahtarı yanlış, sorusu hatalı ya da müfredat dışı görünen soru alınmaz; kalıcı kayıt değiştirilmeden kullanıcı kararına bırakılır.
- Filmdeki ve örnek anlatımdaki sayılar, öğrencinin çözeceği bir sorunun sayılarıyla aynı olmaz. Film sözü sahnenin canlı cümlesiyle çelişmez ve onu yinelemez.

## Yazma kuralları

- Durak sayısı 3–5 (çok soru çıkan geniş konuda en çok 6). Üreteç (`patterns`) sayısını soru tipleri belirler; en az 3. Üretecin yazısı: soruda görülen işaret (`see`) → ilk hamle (`move`) → tuzak (`trap`).
- Yuvarlanan sayı tam değermiş gibi söylenmez: `equals`, `about`, `mark` işareti kendisi seçer. Tam kesir okunuyorsa kesri yaz.
- Sahnede her renk, uzunluk ve hareket bir matematik bilgisi taşır. `Live` cümlesi görülen durumu sayılarla söyler. Ölçekli çizim yapılamıyorsa bunu yaz.
- Görev başlangıç durumunda tamamlanmış olmamalı; `mission.sample` son görevi sağlamalı.
- Sahne yazısı her ekranda aynı pikseldedir; 390 px genişlikte bir birim yazı 1,7 sahne birimi kaplar. Alt alta yazılara en az 2,1 × boyut aralık bırak, yan yana etiket yerine tek satırda renkli `tspan` kullan.
- Türkçe kısa ve konuşma dilinde: ölçü ve sayı birlikte, eş anlamlı süs yok. “Kesinlikle” ve “her zaman” yalnız ispatı olan yerde.
- Formüller `$…$`; ondalık `{,}`; düz metinde gerçek eksi `−`. Renkler yalnız `TONE` adlarıyla.
- `$$…$$` telefonda kaydırmadan sığmalı: iki eşitliği yan yana değil, iki ayrı `$$` satırına yaz.
- Üreticinin çözücüsü üreticinin formülünü kopyalamaz: sayarak, deneyerek ya da `data` içindeki ifadeyi hesaplayarak bulur.
- Özgün soru ÖSYM sorusu diye sunulmaz. `real` yalnız görseli okunmuş, anahtarıyla karşılaştırılmış kodlardır; `WORKED_EXAMS` ve `learn/lab/konular/*.js` içindeki doğrulanmış kodlar önce kullanılır. CSV'de olan her kod uygulamada etkin değildir; `--cikmis` ile açıldığını gör. `steps` yalnız `WORKED_EXAMS` kaydı yoksa yazılır; ipucuyla (`first`) aynı harfleri ve aynı yolu kullanır. Yazdıktan sonra çözümü `--cikmis --ekran=klasör` görüntüsünde soruyla yan yana oku.

## Bitirme

1. `KONU=<id> node --test testler/matematik-studyo.test.mjs testler/matematik-esitlik.test.mjs`; yeni üreteçte bir kez de başına `TOHUM=3000` yazarak (nadiren soru kuramayan üreteç yalnız böyle görünür). `node testler/matematik-studyo-sahne.mjs <id>` sahneleri tarayıcısız ve rastgele kullanır: çöken durumu, bozuk sayı ve formülü, tutmayan eşitliği ve işaretsiz yuvarlamayı bulur. Konuda `figure` varsa `node testler/matematik-studyo-sekil.mjs <id>` (uygulama gerekmez): her üreticinin şeklini çok sayıda sayıyla telefon ve masaüstü genişliğinde çizer, çakışan ya da taşan yazıyı bulur.
2. `node testler/matematik-studyo-ui.mjs <id>` ve aynısı `--mobil` (birlikte koşabilir). `--ekran=klasör` ile her durağın görüntüsüne bak: sahne fikri tek bakışta anlatıyor mu? Ardından `<id> --cikmis` (bağlı ÖSYM soruları açılıyor mu) ve `<id> --tekrar --mobil` (kancalar tekrar kartına sığıyor mu). Bütün konular için `--parca=1/4` … `4/4` aynı anda koşabilir.
3. `node --test testler/matematik-soru-tipleri.test.mjs`, ardından `node testler/matematik-studyo-ui.mjs <id> --tipler --metin` (film sözü ile canlı cümle yan yana yazılır, oku), `<id> --tipler --mobil` ve `<id> --kodlar`.
4. `catalog.js` içinde `stops` sayısını yaz; `docs/urun/matematik-konu-listesi.md` laboratuvar bölümünü güncelle.
5. `python scripts/ivme.py kontrol`, sonra yerel `test` dalına yalnız bu işin dosyalarıyla commit.

Teknik kabul öğretmen onayı ya da ölçülmüş öğrenme değildir.
