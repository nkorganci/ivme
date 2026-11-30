// Üçüncü, ayrı alıştırma formu. Sorular öğrenciye ilk iki formda gösterilmez.
function soru(tip, duzey, metin, dogru, neden, yanlislar) {
  const id = `set-yeni-${tip}`;
  const secenekler = [{ id: `${id}-a`, metin: dogru, neden, dogru: true },
    ...yanlislar.map(([metin, neden], i) => ({ id: `${id}-${i + 1}`, metin, neden }))];
  return { id, tip, duzey, soru: metin, secenekler };
}

export default [
  soru('hareket-turu', 1, 'Düz rayda ilerleyen bir tramvayın gövdesi ve tekerleği hangi hareketleri yapar?',
    'Gövde öteleme, tekerlek öteleme ve dönme.', 'Gövdenin yönü sabit kalır. Tekerlek merkezi ilerler ve tekerlek ekseni çevresinde döner.',
    [['İkisi de yalnız döner.', 'Gövdenin konumu ray boyunca değişir ve gövde dönmez.'], ['İkisi de yalnız ötelenir.', 'Tekerleğin kendi üzerindeki işaret merkezi çevresinde tur atar.'], ['Gövde titreşir, tekerlek yalnız döner.', 'Soru gövdenin ray boyunca ilerlemesini veriyor. Tekerlek merkezi de ilerler.']]),
  soru('referans', 1, 'Doğuyu pozitif al. A doğuya 4 m/s, B batıya 3 m/s ile gidiyor. B’nin A’ya göre hızı nedir?',
    '−7 m/s', 'B’nin hızından A’nın hızını çıkar: −3 − 4.',
    [['+7 m/s', 'Hızların farkının büyüklüğü 7, B’nin A’ya göre yönü batı.'], ['+1 m/s', 'İki hızı da pozitif alırsan yön bilgisi kaybolur.'], ['−3 m/s', 'Bu B’nin yere göre hızıdır. A’nın hareketini de hesaba kat.']]),
  soru('skaler-vektor', 1, '“Batıya 12 m”, “toplam yol 20 m”, “3 s” ifadelerinden hangisi vektörel yer değiştirme olabilir?',
    'Batıya 12 m.', 'Bir yer değiştirme büyüklük ve yön taşır.',
    [['Toplam yol 20 m.', 'Toplam yol hareket parçalarının uzunluklarını toplar.'], ['3 s.', 'Süre yalnız ne kadar zaman geçtiğini belirtir.'], ['Üçü de.', 'Yol ile sürenin yönü yoktur.']]),
  soru('yol-yer', 2, 'Bir yürüyüşçü 5 m doğuya, sonra 12 m güneye gidiyor. Toplam yol ve yer değiştirme büyüklüğü sırasıyla nedir?',
    '17 m ve 13 m', 'Yol 5 + 12. Dik bileşenlerin bileşkesi √(5² + 12²).',
    [['13 m ve 17 m', 'Bileşke en kısa uzaklığı verir. Yürüyüş bu kısayolu izlemedi.'], ['17 m ve 7 m', 'Parçalar zıt yönde aynı doğru üzerinde olsaydı fark alınırdı.'], ['12 m ve 5 m', 'Her iki sonuç da iki hareket parçasını dikkate alır.']]),
  soru('ort-hiz-surat', 2, 'Pozitif yön seçilmiş düz parkurda sporcu 30 m pozitif, sonra 42 m negatif yönde koşuyor. Toplam süre 12 s. Ortalama hız ve sürat nedir?',
    '−1 m/s ve 6 m/s', 'Yer değiştirme 30 − 42, toplam yol 30 + 42. İkisini de 12 s’ye böl.',
    [['+1 m/s ve 6 m/s', 'Son konum başlangıcın negatif tarafında.'], ['−6 m/s ve 1 m/s', 'İşaretli farkı hızda, toplam yolu süratte kullan.'], ['0 m/s ve 6 m/s', 'Geri dönmek başlangıca ulaşmak demek değildir.']]),
  soru('xt-grafik', 2, 'Konum–zaman doğrusu 2 s’de 9 m, 7 s’de 19 m konumundan geçiyor. Hız nedir?',
    '2 m/s', 'Eğim (19 − 9) / (7 − 2).',
    [['10 m/s', '10 m konum değişimi. Hız için geçen süreye böl.'], ['19/7 m/s', 'Doğrunun eğimi için verilen iki noktanın farklarını kullan.'], ['−2 m/s', 'Zaman ilerlerken konum artıyor. Eğim pozitif.']]),
  soru('vt-grafik', 2, 'Hız önce 5 s boyunca +2 m/s, sonra 2 s boyunca −3 m/s. Toplam yol ve yer değiştirme nedir?',
    '16 m ve +4 m', 'İki alan +10 m ve −6 m. Yol büyüklüklerin toplamı, yer değiştirme işaretli toplam.',
    [['4 m ve +16 m', 'Pozitif ve negatif alanları net yer değiştirmede birlikte kullan.'], ['16 m ve −4 m', 'Pozitif alan, negatif alan büyüklüğünden 4 m fazla.'], ['10 m ve −6 m', 'Bunlar ayrı aralıkların yer değiştirmeleri. İki aralığı birleştir.']]),
  soru('grafik-donusum', 2, 'Konum 1 s’de 16 m, 5 s’de 4 m. x–t grafiği arada doğruysa v–t grafiği nedir?',
    '−3 m/s’de yatay çizgi.', 'Doğrunun eğimi (4 − 16) / (5 − 1) ve sabit.',
    [['+3 m/s’de yatay çizgi.', 'Konum azaldığı için eğim eksi.'], ['16’dan 4’e düşen doğru.', 'Bunlar konum değerleri. Hız grafiği için eğimi kullan.'], ['0 m/s’de yatay çizgi.', 'Konum doğrusu yatay olmadığı için hız sıfır olamaz.']]),
  soru('sabit-hiz', 3, 'Aynı yönde giden iki bisikletli arasında 56 m var. Arkadaki 9 m/s, öndeki 5 m/s ile gidiyor. Arkadaki kaç saniyede yetişir?',
    '14 s', 'Aradaki fark her saniye 9 − 5 = 4 m kapanır.',
    [['4 s', '4 m/s kapanma hızıdır. Süre için 56 m’yi bu hıza böl.'], ['56/9 s', 'Öndeki bisikletli ilerlemeye devam eder.'], ['56/5 s', 'Öndeki aracın hızı, iki aracın arayı kapatma hızı değildir.']]),
  soru('ivme', 3, 'Hız 4 s içinde +9 m/s’den +1 m/s’ye iner. Ortalama ivme nedir ve sürat nasıl değişir?',
    '−2 m/s², sürat azalır.', 'Hız değişimi −8 m/s. Hız pozitif kalırken büyüklüğü küçülür.',
    [['+2 m/s², sürat azalır.', 'Son hızdan ilk hızı çıkarınca fark negatif olur.'], ['−8 m/s², sürat azalır.', '−8 m/s hız değişimidir. Ortalama ivme için 4 s’ye böl.'], ['−2 m/s², sürat artar.', 'Hızın büyüklüğü 9’dan 1’e geriler.']]),
  soru('yon-degistirme', 3, 'Doğrularla birleştirilen v–t noktaları (0, −2), (2, +2), (4, 0), (5, +1), (7, −1). Cisim kaç kez yön değiştirir?',
    '2 kez.', 'İşaret önce eksiden artıya, sonra artıdan eksiye geçer. 4. saniyedeki sıfırın iki yanında işaret artı.',
    [['3 kez.', 'Sıfıra dokunup aynı işaretle dönmek yön değişimi değildir.'], ['1 kez.', 'İlk ve son aralıkların her biri ayrı bir işaret değişimi içerir.'], ['0 kez.', 'Eksi ve artı hızlar zıt hareket yönlerini gösterir.']]),
  soru('at-grafik', 3, 'İlk hız +4 m/s. İvme 3 s boyunca −2 m/s², ardından 4 s boyunca +1 m/s². Son hız nedir?',
    '+2 m/s', 'İvmelerin alanlarını ilk hıza ekle: 4 − 2 × 3 + 1 × 4.',
    [['−2 m/s', 'Bu, hızın net değişimidir. İlk hızı da ekle.'], ['+14 m/s', 'İlk ivme alanı negatiftir ve hızdan eksilir.'], ['+4 m/s', 'İki ivme alanı birbirini sıfırlamaz.']]),
];
