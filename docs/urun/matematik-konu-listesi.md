# Matematik konu listesi (9–12. sınıf, TYT → AYT)

Bu belge Konuyu Öğrenelim matematiğinin **tek takip listesidir**. Claude, Codex/ChatGPT ve
diğer agent'lar matematik içerik işine başlamadan önce bu listeyi okur. Kullanıcı
**mevcut ve yeni her konuya, konuya uygun laboratuvar eklenmesini** istedi.

**Çalışma sırası (kullanıcı kararı):** önce TYT matematiğinin **konu içerikleri** bitirilir:
aşağıdaki otomatik listede ilk 🟡/⬜ TYT satırından (`--liste --kontrol` “sıradaki konu”)
başlayıp sırayla ilerle. **Lablar en son yapılır:** bütün TYT içerik satırları ✅ olunca
lab tablosundaki ilk `LAB YOK` TYT satırına dön. İçerik derinleştirilirken lab yazılmaz;
var olan lab bozulmamalı (ilgili `testler/lab-<konu>.test.mjs` geçmeli). Girdisi
değişmemiş bitmiş anlatımı, kaynağı veya soruları yeniden üretme; testleri sebepsiz tekrarlama.

**Öncelikli liste: TYT ve ortak konular.** Sınav kapsamı `TYT + AYT` olan konu tek
derstir; temel anlatım iki sınava hitap eder. AYT aşamasında aynı konuyu yeniden baştan
yazma; yalnız varsa AYT'ye özgü eksik bölümleri aynı ders içinde tamamla ve etiketle.
Yalnız AYT konuları bekler. Katalogdaki geniş başlık tek başına her alt konunun ortak
olduğunu göstermez; ortak etiket, AYT'ye özgü anlatımın tamamlandığı anlamına gelmez.

Uygulamadaki karşılığı: **Konuyu Öğrenelim → İçerik durumu**
(`/konuyu-ogrenelim/icerik-durumu`). Sınav kapsamı, bitti/eksik durumu ve kalan hazırlık
aynı ölçümden üretilir. Konu haritasındaki rozetler öğrencinin kişisel ilerlemesidir.

## İçerik “bitti” işareti ve laboratuvar kabulü

**İki kabul birlikte gerekir:** aşağıdaki otomatik dört içerik ölçütü + konu
hedeflerini karşılayan labın teknik kabulü. Otomatik tablo ve uygulamanın
`İçerik durumu` ekranı şu anda yalnız dört içerik ölçütünü hesaplar; lab durumunu
henüz hesaplamaz. Bu yüzden aşağıdaki ✅ ve bitti sayısı **içerik hazırlığıdır**;
genel konu hazırlığı tamamlandı diye yorumlanmaz. Lab durumu aynı belgedeki ayrı
tabloda elle, kapsam/kanıt/kalan işle tutulur; üretilen bölüme elle sütun eklenmez.

Bu doküman güncellemesi lab sayacını veya uygulama ekranını değiştirmez. Lab kabulünü
otomatik ölçüme bağlamak, gerçek lab kabul kayıtlarıyla yapılacak sonraki teknik iştir.

Durum sütunu elle yazılmaz. `node scripts/konu-ogrenme-kapsam.mjs --liste` ders dosyalarını
ölçer ve aşağıdaki tabloyu yeniden yazar; `--liste --kontrol` belge ölçümle uyuşmazsa
hata verir ve `python scripts/ivme.py kontrol` bunu commit öncesi çalıştırır. Bir satır
yalnız dört ölçütün hepsi sağlanınca ✅ olur:

1. **Ders derinliği** (bölme pilotu standardı): en az 8 bölüm, 20 gerekçeli çözümlü örnek,
   3 adım tamamlama, 4 etkileşimli keşif; her bölümde üç düzeyli `::duzey` ve `::sorgula`.
   Biçim ve matematik denetimi `testler/konu-ogrenme-bicim.test.mjs`,
   `testler/konu-ogrenme-derin.test.mjs` (ders `DERIN` listesine eklenir).
2. **Çıkmış soru:** en az 3 görseli okunmuş, cevabı DB anahtarıyla karşılaştırılmış rehberli
   ÖSYM çözümü (`::cikmis`, `WORKED_EXAMS`). Her birine aynı kalıpta özgün “benzer soru”
   (`::ornek`/`::soru`) eşlik eder. Çıkmış sorular `veri/sorular-tum.csv` kategorisinden
   seçilir; görsel başka konuyu soruyorsa kullanılmaz.
3. **Video protip:** iki TYT kampı listesindeki ilgili videodan en az 2 kaynaklı protip
   (alıntı + kare + koşul + karşı örnek; [video hattı](../tarifler/konu-paketi.md)).
   Listede o konuya video yoksa ölçüt uygulanmaz.
4. **Ders anlatım PDF'i:** yalnız özet değil, `pdfAnlatim` altındaki ders anlatım sunusu
   veya TYT video notu sayfaları okunmuş olmalı. Okunan dosya/sayfalar
   `scripts/matematik-konu-listesi.json` → `pdfOkundu` alanına yazılır (örn.
   `"TYT-AYT Ortak/Ders Anlatim Sunulari 9. Sinif/28 - SAYI PROBLEMLERI.pdf s.1-17"`).

Bu dört ölçüt teknik/yapısal içerik kabulüdür. Lab için ayrıca
[öğretim ve anlamlı doğrulama standardı](ogretim-standardi.md) uygulanır:
konuya uygun model, amaçlı öğrenci eylemi, neden/koşul, hataya özel geri bildirim,
bağımsız aktarım ve doğrulanmış gerçek soru eşlemesi gerekir. Dosya veya kaydırıcı
varlığı lab kabulü değildir. İçerik + lab teknik kabulü, öğretmen onayı veya
öğrencide ölçülmüş öğrenme anlamına gelmez; bu kabuller ayrıca raporlanır.

## Bir konuyu bitirme sırası

1. TYT içerikleri bitene kadar `node scripts/konu-ogrenme-kapsam.mjs --liste --kontrol`
   çıktısındaki “sıradaki konu” ile başla ve 2–5. ile 8. adımları uygula (lab adımı 6–7
   TYT içerikleri bitince yapılır). İçerikler bitince lab tablosundaki ilk eksik TYT
   konusunu seç; içerik zaten ✅ olduğu için doğrudan 6. adıma geç.
2. `pdfAnlatim` dosyalarını oku (metin + gerekli sayfa görselleri); konunun alt başlıklarını,
   tanımlarını ve çözümlü örnek türlerini çıkar. Okunanı `pdfOkundu`'ya yaz.
3. `videolar` içinden konu anlatım videolarının altyazısını al, püf noktası adaylarını
   bul, karesiyle doğrula; görev/ipucu dosyası yaz ve `video protips` üret.
4. Çıkmış soruları görselinden çöz, CSV cevabıyla karşılaştır, `worked-*.js` kaydı ve
   kanıt satırı ekle ([öğretim sözleşmesi](ogretim-standardi.md#ders-yazma-adımları)).
5. `.ders` dosyasını 8 bölüme genişlet (eski kimlikler korunur; yeni bölümler `s1b`…),
   `frontend/src/learn/derin/<ders>.js` + `-cizim.jsx` keşiflerini yaz, `DERIN` listesine ekle.
6. Lab hedeflerini ve tipik yanılgıları seç; mevcut keşfi değerlendir, en uygun
   modeli kur/geliştir. Öğrenci eylemi → gerekçe → azalan yardım → yeni soruya
   aktarım akışını ve hedefe özgü gerçek soru bağını tamamla. Aynı pilotu kopyalama.
   Bitmiş içerikte 2–5. adımları baştan yapma; yalnız labın gerektirdiği boşlukları kapat.
7. Labı bağımsız matematik hesabı, sınır/koşul, yanlış cevap, ipucu, yeniden deneme,
   masaüstü/mobil ve klavye yollarıyla doğrula; kapsam/kanıt/kalanı lab satırına yaz.
   Görülmemiş soruda yardımsız çözüm ve gecikmeli aktarım için insan kabulünü ayrı tut.
8. İçerik değiştiyse ilgili denetimler: `node --test testler/konu-ogrenme-*.test.mjs`, `node scripts/cevap-anahtari.mjs`,
   banka (`node scripts/konu-ogrenme-banka.mjs`, `node scripts/ortak-set-tani.mjs --yaz`),
   `--kesif <ders>` UI testi; sonra `--liste`, `python scripts/ivme.py kontrol`, yerel commit.

İçerik ölçümü değişince bu listenin üretilen bölümünü aynı commit'te yeniden üret.
Lab kabulü/kapsamı değişince lab satırını, görev durumunu ve devirdeki sonraki somut
adımı güncelle. İçerik ve lab teknik kabulü birlikte olmadan konuyu genel olarak kapatma.

## Laboratuvar kapsamı ve devam sırası

**Yeni lab kabulüne göre:** TYT **16/32 teknik hazır**, AYT **0/24 teknik hazır**.
Teknik hazır: `temel-kavramlar`, `sayi-basamaklari`, `bolme-bolunebilme`, `ebob-ekok`, `rasyonel-sayilar`, `birinci-derece-denklemler`, `esitsizlikler`, `mutlak-deger`, `uslu-ifadeler`, `koklu-ifadeler`, `carpanlara-ayirma`, `oran-oranti`, `sayi-kesir-problemleri`, `yas-isci-problemleri`, `yuzde-karisim`, `kar-zarar`; kalan 40 konuda standarda göre kabulü
kayıtlı lab yok. Mevcut etkileşimli keşiflerin bulunması bu kabulün yapıldığı
anlamına gelmez; önce kullanılabilirlikleri değerlendirilir.

**Sıradaki lab (TYT içerikleri bitince):** `hareket-problemleri` labı; sonra `grafik-rutin-olmayan` ve aşağıdaki TYT sırası. Her konu [ortak lab motoruyla](ogretim-standardi.md#ortak-lab-motoru-mat-lab-02)
yazılır: `konular/<konu>.js` + çizim + bağımsız matematik testi + UI akışı + kabul
manifesti; gerçek sorular görseli okunarak seçilir. Yeni konu hazırlanırken lab aynı
konu paketi içinde yapılır. TYT içerik ve lab açıkları tamamlanınca AYT sırasına geçilir.

`LAB YOK`: bu standarda göre kabul kaydı yok. `KISMİ`: lab var, hedef/kanıt eksiği
var. `TEKNİK HAZIR` (✅): kritik hedefler, bağımsız aktarım ve teknik/UI kabulü tamam;
öğretmen ve öğrenci değerlendirmesi ayrıca belirtilir. Her kabul değişiminde durum,
kapsanan/açık hedefler, kanıt bağlantısı ve üstteki sayım güncellenir. Yeni konu
kimliği eklenirse lab tablosuna da aynı kimlikle satır eklenir. Teknik kabulden önce insan
ölçümü yapılması şart değildir; ölçülmemiş etki başarı diye sunulmaz.

Aşağıdaki model önerileri **adaydır**. Gerçek sorudaki öğrenme ihtiyacına göre daha
etkili temsil veya etkileşim seçilebilir; aynı ekran veya etkinlik bütün konulara
zorlanmaz. Ortak model birden çok satıra hizmet edebilir; her satırın hedef ve
aktarım kabulü ayrı tamamlanır. Kurallar [lab sözleşmesindedir](ogretim-standardi.md).

**Matematik Laboratuvarı stüdyoları:** İnteraktif Öğrenme'deki duraklı stüdyolar aşağıdaki tablodan ayrıdır ve onun kabul durumunu değiştirmez. 56 konunun hepsi teknik olarak hazırdır; durak sayısı `frontend/src/interactive/math/catalog.js` içindeki `stops` alanındadır. Kapsam sınırları: `trigonometri-acilar` ve `ters-trigonometrik-fonksiyonlar` için bankada uygun çıkmış soru bulunamadı, sayfa bunu söyler; dönel cisim hacmi OGM 12. sınıf integral belgelerinde ve bankada geçmediği için `integral-uygulamalari` içinde yoktur.

### TYT ve ortak konuların labları

| Konu kimliği | Lab durumu / kabul kanıtı | İlk hedef ve uygun model adayı |
|---|---|---|
| `temel-kavramlar` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/temel-kavramlar.json`; öğretmen/öğrenci kabulü yok | Tek–çift pilotu + sayı kümeleri, işaret/sıralama, ardışık, uç değer hedefleri; 10 doğrulanmış ÖSYM sorusu. Açık: işlem önceliği labda yok (ders keşfi) |
| `sayi-basamaklari` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/sayi-basamaklari.json`; öğretmen/öğrenci kabulü yok | Çözümleme (AB−BA), yer değişimi/elde, rakam koşulu (en büyük/küçük), basamak sayısı ve sondaki sıfırlar; 7 doğrulanmış ÖSYM sorusu. Basamak sayısı hedefinde bankada eşleşen soru yok |
| `bolme-bolunebilme` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/bolme-bolunebilme.json`; öğretmen/öğrenci kabulü yok | Bölme algoritması (kalan < bölen), kuralla aday üretme (3/4/9/11), bileşik kural (3·4 vs 2·6 karşı örneği), kalan ve döngü (iki döngü, EKOK); 10 doğrulanmış ÖSYM sorusu |
| `ebob-ekok` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/ebob-ekok.json`; öğretmen/öğrenci kabulü yok | Asal çarpan ve bölen sayısı, EBOB·EKOK = a·b, EBOB mu EKOK mu (bölme/kurma), periyodik olaylar; 8 doğrulanmış ÖSYM sorusu (5’i Sayı Kümeleri kataloğundaki komşu bankalardan) |
| `rasyonel-sayilar` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/rasyonel-sayilar.json`; öğretmen/öğrenci kabulü yok | Ortak bölme (EKOK ızgarası), ölçek okuma (eş aralık, ondalık), devirli ondalık → kesir, sıralama ve ara kesir; 6 doğrulanmış ÖSYM sorusu. Devirli hedefinde bankada eşleşen soru yok |
| `birinci-derece-denklemler` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/birinci-derece-denklemler.json`; öğretmen/öğrenci kabulü yok | Denk işlem (terazi, tek kefeye işlem tuzağı), çözüm yok/sonsuz (iki doğru), denklem sistemi (kesişim), istenen ifade (denklemin katı); 6 doğrulanmış ÖSYM sorusu (aynı kategorideki eşitsizlik bankasından). Özel durum hedefinde eşleşen soru derste çözülmüş |
| `esitsizlikler` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/esitsizlikler.json`; öğretmen/öğrenci kabulü yok | Aralık ve tam sayılar (açık/kapalı uç), yön değişimi (kx+c eşlemesi), ifadenin aralığı (farkta çapraz uç, karede 0), iki bilinmeyenli tam sayı bölgesi; 5 doğrulanmış ÖSYM sorusu. İfade aralığı hedefinde uygun soru derste çözülmüş |
| `mutlak-deger` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/mutlak-deger.json`; öğretmen/öğrenci kabulü yok | Uzaklık (\|x−a\|=r iki nokta), işarete göre açma (parçalı ifade, kritik noktalar), bant (merkez ± yarıçap), uzaklıklar toplamı (ortanca); 7 doğrulanmış ÖSYM sorusu |
| `uslu-ifadeler` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/uslu-ifadeler.json`; öğretmen/öğrenci kabulü yok | Negatif taban ve parantez, kuvvet kuralları (çarpma/üssün üssü), ortak paranteze alma ve büyüme, ortak üsle sıralama; 5 doğrulanmış ÖSYM sorusu. Negatif taban ve sıralama hedeflerinde eşleşen soru yok/derste çözülmüş |
| `koklu-ifadeler` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/koklu-ifadeler.json`; öğretmen/öğrenci kabulü yok | Kök dışına çıkarma (en büyük kare çarpan), kökü yerleştirme ve sıralama, eşlenik, köklü denklemde sahte kök; 5 doğrulanmış ÖSYM sorusu (üslü ifadeler bankasından, aynı katalog). Eşlenik ve denklem hedeflerinde uygun sorular derste çözülmüş |
| `carpanlara-ayirma` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/carpanlara-ayirma.json`; öğretmen/öğrenci kabulü yok | Gruplama (ortak parantez), iki kare farkı (L → dikdörtgen), üç terimli (çarpım c, toplam b), sadeleştirme ve yasak değer; 3 doğrulanmış ÖSYM sorusu (polinom bankasından). Sadeleştirme hedefinde uygun soru derste çözülmüş |
| `oran-oranti` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/oran-oranti.json`; öğretmen/öğrenci kabulü yok | Oranı koruma (sınırlayıcı bileşen), doğru/ters orantı ve doğrusal ≠ orantılı, paylaştırma (doğru/ters), bileşik orantı (birim iş); 6 doğrulanmış ÖSYM sorusu. Bileşik hedefinde uygun soru derste çözülmüş |
| `sayi-kesir-problemleri` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/sayi-kesir-problemleri.json`; öğretmen/öğrenci kabulü yok | Sıra ve sayım (iki kez sayılan), kalanın kesri, hepsini ucuz say (adet–tutar), sondan başa; 7 doğrulanmış ÖSYM sorusu (problem kategorisindeki komşu bankalardan). Sondan başa hedefinde eşleşen soru yok |
| `yas-isci-problemleri` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/yas-isci-problemleri.json`; öğretmen/öğrenci kabulü yok | Yaş farkı (sabit fark, değişen oran), yaş toplamı (kişi × yıl), birlikte çalışma (hızlar toplanır), farklı verim (çırak-saat); 2 doğrulanmış ÖSYM sorusu. İşçi/verim hedeflerinde derste çözülmemiş uygun soru yok |
| `yuzde-karisim` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/yuzde-karisim.json`; öğretmen/öğrenci kabulü yok | Ardışık yüzde (çarpanlar), bütün değişince yüzde, karışımda madde korunumu, ağırlıklı ortalama; 10 doğrulanmış ÖSYM sorusu |
| `kar-zarar` | ✅ TEKNİK HAZIR — [kabul kaydı](ogretim-standardi.md#matematik-laboratuvarı-standardı), `testler/kanit/lab/kar-zarar.json`; öğretmen/öğrenci kabulü yok | Kâr yüzdesi (maliyet tabanı), kampanya ve ardışık indirim (gerçek oran), kâr–zarar farkından maliyet, fire ve birim fiyat; gerçek soru TYT-0710 (0649, 0658, 0672 derste çözüldü). İçerik ✅ |
| `hareket-problemleri` | ⬜ LAB YOK | Konum–zaman ve kapanan mesafe; yön, bağıl hız ve mola koşullarını modele bağla. Gerçek soru adayları TYT-0695, 0711, 0731, 0742, 0743 (0666, 0673, 0685, 0700 derste çözüldü) |
| `grafik-rutin-olmayan` | ⬜ LAB YOK | Tablo/grafikten kısıt çıkarma ve strateji seçimi; gereksiz bilgiyi ele. Gerçek soru adayları TYT-0664, 0708, 0722, 0725, 0727 (0670, 0692, 0704 derste çözüldü) |
| `veri-grafikleri` | ⬜ LAB YOK | Aynı verinin farklı grafikleri; ölçek ve sunum değişince değişmeyen bilgiyi oku. Gerçek soru adayları TYT-0803, 0805, 0807, 0811 (0796, 0798, 0809 derste çözüldü) |
| `merkezi-egilim` | ⬜ LAB YOK | Veri noktalarını değiştir; ortalama/ortanca/yayılım ve aykırı değerin etkisini ayır. Gerçek soru adayları TYT-0795, 0797, 0800, 0802, 0804, 0806, 0808 (0799, 0801, 0810 derste çözüldü) |
| `onermeler` | ⬜ LAB YOK | Doğruluk durumları kurma ve yanlış çıkarımı onarma; bağlaçların anlamını ayır. Gerçek soru adayları AYT_Sayisal-0043…0051 (0748, 0749, 0751 derste çözüldü; ⇒ içeren 0750, 0752, 0753 koşullu önerme dersinde çözüldü) |
| `kosullu-onerme` | ⬜ LAB YOK | Koşul, karşı durum ve niceleyici; bir örnek, karşı örnek ve genel iddiayı ayır. TYT çıkmışlarının tamamı (0750, 0752, 0753) derste çözüldü; lab gerçek sorusu AYT setinden seçilecek |
| `kumeler-temel` | ⬜ LAB YOK | Eleman/alt küme kurma; üyelik, kapsama ve boş küme durumlarını ayır. Gerçek soru adayları TYT-0754, 0755, 0762 ve AYT_Sayisal-0052…0061 (0756, 0758, 0759 derste çözüldü) |
| `kume-islemleri` | ⬜ LAB YOK | Bölge seçimi ve ortak eleman sayımı; kesişim/birleşim/tümleyeni soruya çevir. Gerçek soru adayları AYT_Sayisal-0053, 0057, 0059, 0060 ve TYT-0754, 0755 (0757, 0760, 0761 derste çözüldü) |
| `fonksiyon-kavrami` | ⬜ LAB YOK | Girdi–çıktı eşleme; fonksiyon olma, tanım/görüntü ve bire birlik koşullarını sına. Gerçek soru adayları TYT-0781, 0784 (grafik) — 0782, 0786, 0788 derste çözüldü; 0787, 0789 fonksiyon grafikleri, 0783, 0785 bileşke dersinde |
| `fonksiyon-grafikleri` | ⬜ LAB YOK | Bağlı tablo–grafik–cebir; eğim, kesişim ve temsil değişiminde aynı ilişkiyi tanı. Gerçek soru adayları TYT-0781, 0784 (0787, 0789, 0790 derste çözüldü; 0791 bileşke dersinde) |
| `bileske-ters` | ⬜ LAB YOK | İşlem makineleri ve ters adımlar; sıra ile tanım/görüntü koşullarını koru. TYT bileşke çıkmışları (0783, 0785, 0791) derste çözüldü; lab gerçek sorusu AYT setinden seçilecek |
| `polinom-islemleri` | ⬜ LAB YOK | Katsayı/terim yapısı, bölme ve yerine koyma; hangi stratejinin neden işe yaradığını seç. Gerçek soru adayları TYT-0793 ve AYT_Sayisal-0088, 0089, 0092, 0093, 0096 (0087, 0090, 0091 derste çözüldü; 0086 ve 0094 çarpanlara ayırma labında) |
| `ikinci-derece-denklemler` | ⬜ LAB YOK | Alan/parabol ve çarpanlar; kök, diskriminant ve çözüm yöntemi seçimini ilişkilendir |
| `sayma-permutasyon` | ⬜ LAB YOK | Küçük örnek uzay ve sistematik listeleme; sıra, koşul ve tekrar saymayı denetle |
| `kombinasyon` | ⬜ LAB YOK | Seçim ile sıralamayı karşılaştır; aynı grubu tekrar saymayı görünür kıl |
| `olasilik` | ⬜ LAB YOK | Eş olasılıklı örnek uzay kurma; deneysel sıklık ile teorik olasılığı ayır |

### AYT konularının labları (TYT sonrasında)

| Konu kimliği | Lab durumu | İlk hedef ve uygun model adayı |
|---|---|---|
| `binom` | ⬜ LAB YOK | Seçim yolları ve açılım katsayıları; terim seçimiyle kombinasyon bağını kur |
| `kosullu-olasilik` | ⬜ LAB YOK | Koşulla daralan örnek uzay; bağımsızlık ve değişen paydayı ayır |
| `ispat-yontemleri` | ⬜ LAB YOK | İspat adımı kurma/hata bulma; örnek, karşı örnek ve genel ispatı ayır |
| `karmasik-sayilar` | ⬜ LAB YOK | Karmaşık düzlemde işlemler; cebirsel sonuçla geometrik temsili ilişkilendir |
| `ikinci-derece-esitsizlikler` | ⬜ LAB YOK | İşaret çizelgesi ve aralık; kök, katlı kök ve tanımsız noktayı ayır |
| `denklem-esitsizlik-sistemleri` | ⬜ LAB YOK | Eğri/bölge kesişimleri; ortak çözümü cebir ve grafikle kontrol et |
| `fonksiyon-donusumleri` | ⬜ LAB YOK | Grafik dönüşümleri; değişkenin içindeki/dışındaki işlemleri karşılaştır |
| `parabol` | ⬜ LAB YOK | Katsayı, kök ve tepe noktası; cebirsel biçimi amaca göre seç |
| `trigonometri-acilar` | ⬜ LAB YOK | Birim çemberde açı ve yay; derece/radyan, yön ve bölgeyi ilişkilendir |
| `trigonometrik-fonksiyonlar` | ⬜ LAB YOK | Çember–grafik geçişi; işaret, periyot ve tanım koşullarını çıkar |
| `sinus-kosinus-teoremleri` | ⬜ LAB YOK | Üçgeni değiştir; verilenlere göre teorem seç, mümkün üçgen koşulunu denetle |
| `ters-trigonometrik-fonksiyonlar` | ⬜ LAB YOK | Kısıtlı aralıkta ters eşleme; esas değer ve tanım/görüntü koşullarını koru |
| `toplam-fark-iki-kat` | ⬜ LAB YOK | Açı bileşimi ve özdeşlik yapısı; uygun dönüşümü seç, sayısal denemeyi ispat sayma |
| `trigonometrik-denklemler` | ⬜ LAB YOK | Çemberde kök ve periyot; aralık kısıtını ve kaybolan/fazladan çözümleri denetle |
| `ustel-fonksiyon` | ⬜ LAB YOK | Tekrarlı çarpan ve grafik; tabana göre artış/azalışı ve sınırları ilişkilendir |
| `logaritma` | ⬜ LAB YOK | Üstel ilişkiyi tersine çevir; taban/iç koşulları ve işlem kurallarını gerekçelendir |
| `diziler` | ⬜ LAB YOK | Terim–indis ve fark/oran; örüntü tahmini ile genel terimin gerekçesini ayır |
| `limit` | ⬜ LAB YOK | İki yandan yaklaşma ve tablo/grafik; fonksiyon değeriyle limiti ayır |
| `sureklilik` | ⬜ LAB YOK | Nokta değeri ve iki yan limit; üç koşulu birlikte denetle |
| `turev` | ⬜ LAB YOK | Sekant–teğet ve değişim oranı; geometrik sezgiyi limit ve sembolik işleme bağla |
| `turev-uygulamalari` | ⬜ LAB YOK | İşaret, artış/azalış ve optimizasyon; kritik nokta ile gerçek uç değeri ayır |
| `belirsiz-integral` | ⬜ LAB YOK | Ters türev ve fonksiyon ailesi; sabitin rolünü türevle sağla |
| `belirli-integral` | ⬜ LAB YOK | Bölümlere ayırma ve birikim; işaretli integral ile geometrik alanı ayır |
| `integral-uygulamalari` | ⬜ LAB YOK | Bölgeyi parçalama ve uygun sınır seçimi; alan/hacmi problemdeki niceliğe bağla |

## Otomatik içerik listesi

<!-- liste:basla (node scripts/konu-ogrenme-kapsam.mjs --liste üretir; elle düzenleme) -->
TYT: **29/32 bitti**. Sıradaki TYT konusu: `sayma-permutasyon`.

### TYT (şu anki aşama)

| # | Durum | Kimlik | Konu | Sınıf | Sınav kapsamı | Bölüm/örnek/tamamla/keşif | Rehberli çıkmış / TYT 2018–26 | Video protip · liste | PDF okundu | Kalan iş |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | ✅ BİTTİ | `temel-kavramlar` | Sayı Kümeleri ve Temel Kavramlar | 9 | TYT + AYT | 10/28/3/5 | 4 / 50 (Sayı Kümeleri) | 2 · PL1 10, PL2 10 | 3/3 | — · PDF karşılaştırmasında eksik bulunan dört kalıp eklendi: harfli ardışık çift ifadeler (±2), bir sayının ardışık katları, ortak harfli iki çarpım, irrasyonel katsayıları sıfırlama. |
| 2 | ✅ BİTTİ | `sayi-basamaklari` | Sayı Basamakları | 9 | TYT + AYT | 8/22/3/6 | 5 / 50 (Sayı Kümeleri) | 3 · PL1 2, PL2 0 | 2/3 | — · PDF karşılaştırmasıyla iki kalıp eklendi: AB+BA=(A+B)² / AB−BA=A²−B² türü ve ABC+BCA+CAB=111(A+B+C). |
| 3 | ✅ BİTTİ | `bolme-bolunebilme` | Bölme ve Bölünebilme Kuralları | 9 | TYT + AYT | 8/27/3/4 | 4 / 11 (Bölünebilme Kuralları) | 2 · PL1 2, PL2 3 | 3/3 | — · Bu konunun OGM ders anlatım sunusu veya TYT video notu yok; konu özetleri ve MEBİ özeti okundu. MEBİ'deki “önce birler, sonra son iki/üç basamak, en son rakam toplamı” sırası dersteki aday-eleme stratejisiyle örtüşüyor. |
| 4 | ✅ BİTTİ | `ebob-ekok` | Asal Çarpanlar, EBOB–EKOK ve Periyodik Problemler | 9 | TYT + AYT | 10/28/4/6 | 3 / 50 (Sayı Kümeleri) | 2 · PL1 2, PL2 3 | 3/3 | — · Ders anlatım sunusu veya TYT video notu yok; özetler ve MEBİ kaynak, ders karşılıyor. Çıkmış: AYT_Sayisal-0022 (asal bölen kümeleri) eklendi; TYT-0713 ve AYT_Sayisal-0021 bağımsız aktarım sorusu. |
| 5 | ✅ BİTTİ | `rasyonel-sayilar` | Rasyonel Sayılar ve Ondalık Sayılar | 9 | TYT + AYT | 10/26/4/6 | 5 / 50 (Sayı Kümeleri) | 2 · PL1 4, PL2 5 | 2/4 | — · Kaynaklar dersle karşılaştırıldı; eklenen: a,b̄ + b,ā = 10 sayımı (0,9̄ = 1 tuzağı). Protip: teleskop çarpım ve kalanın kesri. |
| 6 | ✅ BİTTİ | `birinci-derece-denklemler` | Birinci Dereceden Denklemler ve Denklem Sistemleri | 9 | TYT + AYT | 8/25/5/5 | 3 / 28 (Birinci Dereceden Denklemler ve Eşitsizlikler) | 2 · PL1 2, PL2 1 | 3/4 | — · Sunu 12 aralık kavramını işler (eşitsizlikler dersinin kaynağı). Eklenen: derece koşulu, üçerli toplamlar. Protip: n nesne n−1 aralık; çözüm kümesi bütün sayılar için iki koşul. |
| 7 | ✅ BİTTİ | `esitsizlikler` | Aralıklar ve Birinci Dereceden Eşitsizlikler | 9 | TYT + AYT | 8/23/5/5 | 4 / 28 (Birinci Dereceden Denklemler ve Eşitsizlikler) | 2 · PL1 2, PL2 2 | 3/4 | — · Eklenen: (x+y)/(xy) = 1/x + 1/y ile aralık. Protip: fark aralığında negatifle çarpıp toplama; tam sayılarda uç değer seçimi. |
| 8 | ✅ BİTTİ | `mutlak-deger` | Mutlak Değer | 9 | TYT + AYT | 8/26/3/5 | 4 / 28 (Birinci Dereceden Denklemler ve Eşitsizlikler) | 2 · PL1 2, PL2 3 | 2/2 | — · Sunu 16 dosya adına rağmen denklem sistemlerini işler (birinci derece denklemler s3). Eklenen: işaret çarpanı |x|/x, ağırlıklı üç uzaklık toplamı. Protip: |a−b|=|b−a| ile birleştirme; sağ taraf x'liyse kök kontrolü. |
| 9 | ✅ BİTTİ | `uslu-ifadeler` | Üslü İfadeler ve Üslü Denklemler | 9 | TYT + AYT | 8/25/3/4 | 4 / 18 (Üslü İfadeler ve Denklemler) | 2 · PL1 2, PL2 5 | 3/4 | — · Kaynaklar dersle karşılaştırıldı; eklenen: farklı tabanları birbirine yerleştirme (5^x = 3, 9^y = 125). Protip: çift kuvvette iki durum; eşit oranlı dörtlüde x³ = a²d. |
| 10 | ✅ BİTTİ | `koklu-ifadeler` | Köklü İfadeler ve Köklü Denklemler | 9 | TYT + AYT | 8/26/3/4 | 4 / 18 (Üslü İfadeler ve Denklemler) | 2 · PL1 2, PL2 3 | 4/4 | — · Kaynak kalıpları (tanım aralığı, çift kökte |x|, eşlenik, derece eşitleme, kök içine alma, a±2√b) derste var. Çıkmış: TYT-0641, TYT-0643 eklendi. Protip: karesiz kalan çarpan; kök derecesi kadar kuvvet ve çift kökte kontrol. |
| 11 | ✅ BİTTİ | `carpanlara-ayirma` | Çarpanlara Ayırma ve Rasyonel İfadeler | 10 | TYT + AYT | 8/25/3/4 | 3 / 3 (Polinomlar) | 2 · PL1 2, PL2 2 | 4/4 | — · 8 bölüme derinleştirildi (3 keşif modeli: ortak kenar, kare içinde kare, çapraz çarpım). Çıkmış: TYT-0792, TYT-0794, AYT_Sayisal-0095. Sunulardan eklenen: üslü ifadede değişken değiştirme, büyük sayılarda iki kare farkı, sadeleşen kesir parametresi. |
| 12 | ✅ BİTTİ | `oran-oranti` | Oran ve Orantı | 9 | TYT + AYT | 8/34/3/4 | 4 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 2, PL2 4 | 3/3 | — · PDF karşılaştırmasıyla eklenenler: katsayılı genişletme, ax=by=cz, altın oran, dişli çark, oran zinciri, kalan kişi-gün, aritmetik/geometrik ortalama (hiçbir derste yoktu). Çıkmış: TYT-0701, TYT-0723 eklendi. |
| 13 | ✅ BİTTİ | `sayi-kesir-problemleri` | Sayı ve Kesir Problemleri | 9 | TYT + AYT | 8/23/3/4 | 4 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 6, PL2 3 | 3/3 | — · 8 bölüme derinleştirildi (keşif: kuyrukta en çok/en az, kalanın kesri / bütünün kesri, hepsini ucuz say). Çıkmış: TYT-0651, 0655, 0659, 0660. Kaynaklardan: kuyruk, kutu dağıtımı, katlanan sayfa, zıplayan top, dolu/kısmen dolu kap, mum, tel orta noktası. |
| 14 | ✅ BİTTİ | `yas-isci-problemleri` | Yaş, İşçi ve Havuz Problemleri | 9 | TYT + AYT | 8/28/4/4 | 4 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 4, PL2 2 | 2/2 | — · Doğum yılı, değişen grup, kişi-saat-verim, ikili ekip hızları, kısmi/dönüşümlü iş ve havuz sınırları eklendi. Son committeki üç keşif bağlandı. Görseli okunan TYT-0650, 0681, 0683, 0741 ve özgün benzerleri; PDF sayfa kanıtı kayıtlı. |
| 15 | ✅ BİTTİ | `yuzde-karisim` | Yüzde ve Karışım Problemleri | 9 | TYT + AYT | 8/24/3/4 | 3 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 4, PL2 2 | 2/2 | — · Alt grup yüzdesi, yüzde puanı, ters değişim, ağırlıklı ortalama, çapraz farkın gerekçesi, tekrarlı dökme, saf madde ve buharlaşma sınırları. Tuz örnekleri kütle birimiyle düzeltildi; altyazıdaki %120 hatası kareden %20 doğrulandı. |
| 16 | ✅ BİTTİ | `kar-zarar` | Kâr–Zarar ve İndirim Problemleri | 9 | TYT + AYT | 8/26/3/4 | 3 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 2, PL2 1 | 2/2 | — |
| 17 | ✅ BİTTİ | `hareket-problemleri` | Hareket Problemleri | 9 | TYT + AYT | 8/25/3/4 | 4 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 2, PL2 2 | 2/2 | — |
| 18 | ✅ BİTTİ | `grafik-rutin-olmayan` | Rutin Olmayan Problemler: Grafik, Tablo ve Strateji | 9 | TYT + AYT | 8/20/4/4 | 3 / 100 (Denklemler ve Eşitsizlikler ile İlgili Uygulamalar) | 2 · PL1 1, PL2 2 | 2/2 | — |
| 19 | ✅ BİTTİ | `veri-grafikleri` | Verilerin Grafikle Gösterilmesi | 9 | TYT | 8/20/3/4 | 3 / 17 (Veri) | 2 · PL1 1, PL2 1 | 2/2 | — |
| 20 | ✅ BİTTİ | `merkezi-egilim` | Merkezi Eğilim ve Yayılım Ölçüleri | 9 | TYT | 8/20/3/4 | 3 / 17 (Veri) | 2 · PL1 1, PL2 1 | 2/2 | — |
| 21 | ✅ BİTTİ | `onermeler` | Önermeler ve Bileşik Önermeler | 9 | TYT + AYT | 8/20/3/4 | 3 / 6 (Önermeler ve Bileşik Önermeler) | 2 · PL1 2, PL2 1 | 2/2 | — |
| 22 | ✅ BİTTİ | `kosullu-onerme` | Koşullu Önerme ve Niceleyiciler | 9 | TYT + AYT | 8/20/3/4 | 3 / 6 (Önermeler ve Bileşik Önermeler) | 2 · PL1 2, PL2 1 | 1/1 | — |
| 23 | ✅ BİTTİ | `kumeler-temel` | Kümelerde Temel Kavramlar ve Alt Küme | 9 | TYT + AYT | 8/20/3/4 | 3 / 9 (Kümeler) | 2 · PL1 2, PL2 1 | 3/3 | — |
| 24 | ✅ BİTTİ | `kume-islemleri` | Kümelerde İşlemler ve Küme Problemleri | 9 | TYT + AYT | 8/20/4/4 | 3 / 9 (Kümeler) | 2 · PL1 4, PL2 2 | 5/5 | — |
| 25 | ✅ BİTTİ | `fonksiyon-kavrami` | Fonksiyon Kavramı ve Fonksiyon Çeşitleri | 10 | TYT + AYT | 8/20/3/4 | 3 / 11 (Fonksiyonlar) | 2 · PL1 4, PL2 4 | 3/3 | — |
| 26 | ✅ BİTTİ | `fonksiyon-grafikleri` | Fonksiyon Grafikleri ve Doğrusal Modeller | 10 | TYT + AYT | 8/20/3/4 | 3 / 11 (Fonksiyonlar) | 2 · PL1 2, PL2 2 | 3/3 | — |
| 27 | ✅ BİTTİ | `bileske-ters` | Bileşke Fonksiyon ve Ters Fonksiyon | 10 | TYT + AYT | 8/20/4/4 | 3 / 11 (Fonksiyonlar) | 2 · PL1 2, PL2 2 | 4/4 | — |
| 28 | ✅ BİTTİ | `polinom-islemleri` | Polinom Kavramı, İşlemler ve Bölme | 10 | TYT + AYT | 8/22/4/4 | 3 / 3 (Polinomlar) | 2 · PL1 0, PL2 2 | 4/4 | — |
| 29 | ✅ BİTTİ | `ikinci-derece-denklemler` | İkinci Dereceden Denklemler ve Kök-Katsayı İlişkileri | 10 | TYT + AYT | 8/26/3/4 | 3 / 3 (Polinomlar) | video yok | 3/3 | — · İki TYT kampı listesinde ikinci derece denklem videosu yok; video ölçütü başka kaynak bulunana kadar uygulanamaz. Kaynaklar dersle karşılaştırıldı; eklenen: rasyonel katsayılı denklemde eşlenik irrasyonel kök, topun yere düşme anı (bağlamın negatif kökü elemesi). |
| 30 | 🟡 EKSİK | `sayma-permutasyon` | Saymanın Temel İlkesi ve Permütasyon | 10 | TYT + AYT | 4/8/2/4 | 0 / 9 (Sıralama ve Seçme) | 0 · PL1 2, PL2 2 | 0/1 | derinleştir (bölüm 4/8, örnek 8/20, tamamla 2/3); çıkmış soru 0/3; video protip 0/2; ders anlatım PDF okunmadı |
| 31 | 🟡 EKSİK | `kombinasyon` | Kombinasyon ve Seçme Problemleri | 10 | TYT + AYT | 4/8/1/1 | 0 / 9 (Sıralama ve Seçme) | 0 · PL1 2, PL2 2 | 0/1 | derinleştir (bölüm 4/8, örnek 8/20, tamamla 1/3, keşif 1/4); çıkmış soru 0/3; video protip 0/2; ders anlatım PDF okunmadı |
| 32 | 🟡 EKSİK | `olasilik` | Olasılık: Basit Olayların Olasılıkları | 10 | TYT + AYT | 4/8/2/1 | 0 / 9 (Basit Olayların Olasılıkları) | 0 · PL1 2, PL2 2 | 0/4 | derinleştir (bölüm 4/8, örnek 8/20, tamamla 2/3, keşif 1/4); çıkmış soru 0/3; video protip 0/2; ders anlatım PDF okunmadı |

### AYT (TYT bitince)

| # | Durum | Kimlik | Konu | Sınıf | Sınav kapsamı | Bölüm/örnek/tamamla/keşif | Rehberli çıkmış / TYT 2018–26 | Video protip · liste | PDF okundu | Kalan iş |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 🟡 EKSİK | `binom` | Binom Açılımı ve Pascal Üçgeni | 10 | AYT | 4/8/2/1 | 0 / 9 (Sıralama ve Seçme) | 0 · PL1 2, PL2 1 | 0/3 | derinleştir (bölüm 4/8, örnek 8/20, tamamla 2/3, keşif 1/4); çıkmış soru 0/3; video protip 0/2; ders anlatım PDF okunmadı · Katalogda yalnız AYT; iki TYT kampı da binomu işler. AYT aşamasında tamamlanır. |
| 2 | 🟡 EKSİK | `kosullu-olasilik` | Koşullu Olasılık, Bağımsız ve Bileşik Olaylar | 11 | AYT | 4/8/2/1 | 0 | video yok | 0/0 | derinleştir (bölüm 4/8, örnek 8/20, tamamla 2/3, keşif 1/4); çıkmış soru 0/3; ders anlatım PDF okunmadı |
| 3 | ⬜ DERS YOK | `ispat-yontemleri` | Tanım, aksiyom, teorem ve ispat yöntemleri | 9 | AYT | — | — | — | 0/0 | ders yok |
| 4 | ⬜ DERS YOK | `karmasik-sayilar` | Karmaşık sayılar | 10 | AYT | — | — | — | 0/0 | ders yok |
| 5 | ⬜ DERS YOK | `ikinci-derece-esitsizlikler` | İkinci derece ve rasyonel eşitsizlikler | 11 | AYT | — | — | — | 0/0 | ders yok |
| 6 | ⬜ DERS YOK | `denklem-esitsizlik-sistemleri` | İkinci derece denklem ve eşitsizlik sistemleri | 11 | AYT | — | — | — | 0/0 | ders yok |
| 7 | ⬜ DERS YOK | `fonksiyon-donusumleri` | Fonksiyon uygulamaları ve dönüşümleri | 11 | AYT | — | — | — | 0/0 | ders yok |
| 8 | ⬜ DERS YOK | `parabol` | İkinci dereceden fonksiyon ve grafikleri | 11 | AYT | — | — | — | 0/0 | ders yok |
| 9 | ⬜ DERS YOK | `trigonometri-acilar` | Yönlü açılar, derece, radyan ve birim çember | 11 | AYT | — | — | — | 0/0 | ders yok |
| 10 | ⬜ DERS YOK | `trigonometrik-fonksiyonlar` | Trigonometrik fonksiyonlar ve grafikleri | 11 | AYT | — | — | — | 0/0 | ders yok |
| 11 | ⬜ DERS YOK | `sinus-kosinus-teoremleri` | Sinüs ve kosinüs teoremleri | 11 | AYT | — | — | — | 0/0 | ders yok |
| 12 | ⬜ DERS YOK | `ters-trigonometrik-fonksiyonlar` | Ters trigonometrik fonksiyonlar | 11 | AYT | — | — | — | 0/0 | ders yok |
| 13 | ⬜ DERS YOK | `toplam-fark-iki-kat` | Toplam, fark ve iki kat açı formülleri | 12 | AYT | — | — | — | 0/0 | ders yok |
| 14 | ⬜ DERS YOK | `trigonometrik-denklemler` | Trigonometrik denklemler | 12 | AYT | — | — | — | 0/0 | ders yok |
| 15 | ⬜ DERS YOK | `ustel-fonksiyon` | Üstel fonksiyon | 12 | AYT | — | — | — | 0/0 | ders yok |
| 16 | ⬜ DERS YOK | `logaritma` | Logaritma fonksiyonu ve denklemleri | 12 | AYT | — | — | — | 0/0 | ders yok |
| 17 | ⬜ DERS YOK | `diziler` | Gerçek sayı dizileri, aritmetik ve geometrik dizi | 12 | AYT | — | — | — | 0/0 | ders yok |
| 18 | ⬜ DERS YOK | `limit` | Limit | 12 | AYT | — | — | — | 0/0 | ders yok |
| 19 | ⬜ DERS YOK | `sureklilik` | Süreklilik | 12 | AYT | — | — | — | 0/0 | ders yok |
| 20 | ⬜ DERS YOK | `turev` | Anlık değişim oranı ve türev | 12 | AYT | — | — | — | 0/0 | ders yok |
| 21 | ⬜ DERS YOK | `turev-uygulamalari` | Türevin uygulamaları | 12 | AYT | — | — | — | 0/0 | ders yok |
| 22 | ⬜ DERS YOK | `belirsiz-integral` | Belirsiz integral | 12 | AYT | — | — | — | 0/0 | ders yok |
| 23 | ⬜ DERS YOK | `belirli-integral` | Belirli integral | 12 | AYT | — | — | — | 0/0 | ders yok |
| 24 | ⬜ DERS YOK | `integral-uygulamalari` | İntegralin alan ve diğer uygulamaları | 12 | AYT | — | — | — | 0/0 | ders yok |
<!-- liste:bitis -->

Sütunlar: *Bölüm/örnek/tamamla/keşif* ders dosyasından sayılır (hedef 8/20/3/4).
*Rehberli çıkmış*: derste görseli okunmuş ÖSYM çözüm sayısı / o kategorideki TYT
2018–2026 soru sayısı (kategori birden çok derse paylaşılır). *Video protip*: konu
sayfasındaki protip sayısı ve iki listedeki ilgili video sayısı. Video kimlikleri,
PDF yolları ve kategori eşlemesi `scripts/matematik-konu-listesi.json` içindedir;
listelerin tamamı `veri/video-hatti/listeler/tam/` altında (PL1 175, PL2 78 video).
