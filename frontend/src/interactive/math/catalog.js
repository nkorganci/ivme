// Matematik laboratuvarının konu sırası (kimlikler Konuyu Öğrenelim kavram kimlikleriyle aynıdır).
// stops: konudaki durak sayısı; yazılmamış konuda alan yoktur ve ana ekranda "sırada" görünür.
export const GROUPS = [
  { id: 'sayilar', exam: 'TYT', title: 'Sayılar', tone: 'blue', say: 'Sayının içini aç: eşler, basamaklar, kalanlar, ortak katlar.' },
  { id: 'cebir', exam: 'TYT', title: 'Denklem ve cebir', tone: 'cyan', say: 'Terazi, uzaklık ve alanla işlem kurallarının nedenini gör.' },
  { id: 'problemler', exam: 'TYT', title: 'Problemler', tone: 'magenta', say: 'Cümleyi şeride, yola ve tabloya çevir; denklem kendiliğinden gelsin.' },
  { id: 'veri', exam: 'TYT', title: 'Veri', tone: 'olive', say: 'Grafiği oku, ortalamayı dengede gör.' },
  { id: 'mantik', exam: 'TYT', title: 'Mantık ve kümeler', tone: 'purple', say: 'Anahtarlar, sözler ve bölgelerle kesin düşün.' },
  { id: 'fonksiyon', exam: 'TYT', title: 'Fonksiyon, polinom, ikinci derece', tone: 'blue', say: 'Girdi–çıktı makineleri ve alan modelleri.' },
  { id: 'sayma', exam: 'TYT', title: 'Sayma ve olasılık', tone: 'warn', say: 'Ağaç, kutu ve çok tekrarla say.' },
  { id: 'ayt-olasilik', exam: 'AYT', title: 'Olasılık ve ispat', tone: 'warn', say: 'Pascal, daralan evren ve sağlam gerekçe.' },
  { id: 'ayt-cebir', exam: 'AYT', title: 'Karmaşık sayılar, eşitsizlik, parabol', tone: 'cyan', say: 'Döndür, kaydır, işaretini oku.' },
  { id: 'trigonometri', exam: 'AYT', title: 'Trigonometri', tone: 'purple', say: 'Dönen noktadan dalgaya, dalgadan denkleme.' },
  { id: 'ustel', exam: 'AYT', title: 'Üstel, logaritma, diziler', tone: 'olive', say: 'Katlanarak büyü, geri say, adım adım topla.' },
  { id: 'analiz', exam: 'AYT', title: 'Limit, türev, integral', tone: 'magenta', say: 'Yaklaş, eğimi yakala, biriktir.' },
];

const T = (id, group, title, glyph, ask, stops) => ({ id, group, title, glyph, ask, stops, exam: GROUPS.find((g) => g.id === group).exam });

export const TOPICS = [
  T('temel-kavramlar', 'sayilar', 'Temel kavramlar', '2n+1', 'Tek + tek neden çift?', 5),
  T('sayi-basamaklari', 'sayilar', 'Sayı basamakları', 'AB', 'AB − BA neden hep 9’un katı?', 4),
  T('bolme-bolunebilme', 'sayilar', 'Bölme ve bölünebilme', '÷', 'Rakamları toplamak neden işe yarar?', 5),
  T('ebob-ekok', 'sayilar', 'EBOB ve EKOK', '6 | 36', 'En büyük kare fayans kaç santim?', 5),
  T('rasyonel-sayilar', 'sayilar', 'Rasyonel sayılar', '¾', '0,999… gerçekten 1 mi?', 5),
  T('birinci-derece-denklemler', 'cebir', 'Birinci dereceden denklemler', 'x = ?', 'Karşıya geçince işaret neden değişir?', 4),
  T('esitsizlikler', 'cebir', 'Eşitsizlikler', '<', 'Eksiyle çarpınca yön neden değişir?', 4),
  T('mutlak-deger', 'cebir', 'Mutlak değer', '|x|', '|x − 3| aslında neyi ölçüyor?', 4),
  T('uslu-ifadeler', 'cebir', 'Üslü ifadeler', '2ⁿ', '2⁰ neden 1?', 5),
  T('koklu-ifadeler', 'cebir', 'Köklü ifadeler', '√', '√9 + √16 neden √25 değil?', 5),
  T('carpanlara-ayirma', 'cebir', 'Çarpanlara ayırma', 'a²−b²', 'İki karenin farkı hangi dikdörtgen?', 5),
  T('oran-oranti', 'cebir', 'Oran ve orantı', 'a : b', 'Biri artarken diğeri ne yapar?', 5),
  T('sayi-kesir-problemleri', 'problemler', 'Sayı ve kesir problemleri', '⅓', 'Kalanın kalanı bütünün kaçta kaçı?', 4),
  T('yas-isci-problemleri', 'problemler', 'Yaş ve işçi problemleri', '1/a', 'Yaş farkı neden hiç değişmez?', 4),
  T('yuzde-karisim', 'problemler', 'Yüzde ve karışım', '%', '%20 zam, %20 indirim: başa döner miyiz?', 4),
  T('kar-zarar', 'problemler', 'Kâr ve zarar', '₺', '%25 kâr, satışın yüzde kaçı?', 4),
  T('hareket-problemleri', 'problemler', 'Hareket problemleri', 'v·t', 'İki araç nerede karşılaşır?', 5),
  T('grafik-rutin-olmayan', 'problemler', 'Grafik ve rutin olmayan problemler', '⇄', 'Formül yoksa nereden başlanır?', 4),
  T('veri-grafikleri', 'veri', 'Veri grafikleri', '▂▅▇', 'Grafik seni nasıl yanıltır?', 5),
  T('merkezi-egilim', 'veri', 'Ortalama, ortanca, tepe değer', 'x̄', 'Ortalama neden denge noktası?', 5),
  T('onermeler', 'mantik', 'Önermeler', '∧ ∨', '“Ve” ile “veya” nasıl anahtar olur?', 4),
  T('kosullu-onerme', 'mantik', 'Koşullu önerme ve niceleyiciler', '⇒', 'Bir söz ne zaman bozulur?', 4),
  T('kumeler-temel', 'mantik', 'Kümeler: temel kavramlar', '{ }', 'n elemandan neden 2ⁿ alt küme?', 4),
  T('kume-islemleri', 'mantik', 'Küme işlemleri', '∩', 'Ortakları neden bir kez çıkarırız?', 4),
  T('fonksiyon-kavrami', 'fonksiyon', 'Fonksiyon kavramı', 'f(x)', 'Her eşleme fonksiyon mudur?', 5),
  T('fonksiyon-grafikleri', 'fonksiyon', 'Fonksiyon grafikleri', '↗', 'Eğim gerçekte ne anlatır?', 5),
  T('bileske-ters', 'fonksiyon', 'Bileşke ve ters fonksiyon', 'f∘g', 'İki makine arka arkaya bağlanırsa?', 5),
  T('polinom-islemleri', 'fonksiyon', 'Polinomlar', 'P(x)', 'Katsayılar toplamı neden P(1)?', 5),
  T('ikinci-derece-denklemler', 'fonksiyon', 'İkinci dereceden denklemler', 'x²', 'Kareyi tamamlamak için ne eksik?', 5),
  T('sayma-permutasyon', 'sayma', 'Sayma ve permütasyon', 'n!', 'Neden çarpıyoruz, toplamıyoruz?', 5),
  T('kombinasyon', 'sayma', 'Kombinasyon', 'C(n,r)', 'Sıra önemsizse kaç kez fazla saydık?', 5),
  T('olasilik', 'sayma', 'Olasılık', 'P(A)', 'Zar bir önceki atışı hatırlar mı?', 5),
  T('binom', 'ayt-olasilik', 'Binom açılımı', '(a+b)ⁿ', 'Katsayılar neden Pascal üçgeni?', 5),
  T('kosullu-olasilik', 'ayt-olasilik', 'Koşullu olasılık', 'P(A|B)', 'Bilgi gelince evren nasıl küçülür?', 5),
  T('ispat-yontemleri', 'ayt-olasilik', 'İspat yöntemleri', '∎', 'Bin örnek neden ispat değildir?', 6),
  T('karmasik-sayilar', 'ayt-cebir', 'Karmaşık sayılar', 'i', 'i ile çarpmak neden 90° döndürür?', 5),
  T('ikinci-derece-esitsizlikler', 'ayt-cebir', 'İkinci dereceden eşitsizlikler', 'x² > 4', 'İşaret nerede değişir?', 6),
  T('denklem-esitsizlik-sistemleri', 'ayt-cebir', 'Denklem ve eşitsizlik sistemleri', '{ ⁄', 'Doğru parabole kaç kez dokunur?', 5),
  T('fonksiyon-donusumleri', 'ayt-cebir', 'Fonksiyon dönüşümleri', 'f(x−a)', 'x − 2 neden sağa kaydırır?', 5),
  T('parabol', 'ayt-cebir', 'Parabol', '∪', 'Tepe neden köklerin tam ortasında?', 5),
  T('trigonometri-acilar', 'trigonometri', 'Yönlü açılar ve radyan', 'π', 'Radyan aslında neyi ölçüyor?', 5),
  T('trigonometrik-fonksiyonlar', 'trigonometri', 'Trigonometrik fonksiyonlar', 'sin', 'Dönen nokta nasıl dalga çizer?', 6),
  T('sinus-kosinus-teoremleri', 'trigonometri', 'Sinüs ve kosinüs teoremleri', '△', 'Dik açı bozulunca Pisagor’a ne olur?', 5),
  T('ters-trigonometrik-fonksiyonlar', 'trigonometri', 'Ters trigonometrik fonksiyonlar', 'arcsin', 'Sinüs nasıl geri alınır?', 4),
  T('toplam-fark-iki-kat', 'trigonometri', 'Toplam, fark ve iki kat açı', 'α + β', 'sin 75° neden sin 45° + sin 30° değil?', 5),
  T('trigonometrik-denklemler', 'trigonometri', 'Trigonometrik denklemler', 'sin x = ½', 'Çözümler neden iki koldan gelir?', 5),
  T('ustel-fonksiyon', 'ustel', 'Üstel fonksiyon', 'aˣ', 'Hep aynı katla büyümek ne demek?', 5),
  T('logaritma', 'ustel', 'Logaritma', 'log', 'Kaç kez çarptım?', 6),
  T('diziler', 'ustel', 'Diziler', 'aₙ', 'Merdivenin 100. basamağı nerede?', 6),
  T('limit', 'analiz', 'Limit', 'lim', 'Hiç varmadan nereye gidiyoruz?', 5),
  T('sureklilik', 'analiz', 'Süreklilik', '⌒', 'Deliği hangi değer kapatır?', 5),
  T('turev', 'analiz', 'Türev', 'f ′', 'Tek bir andaki hız nasıl ölçülür?', 7),
  T('turev-uygulamalari', 'analiz', 'Türevin uygulamaları', 'max', 'En büyük kutuyu nasıl buluruz?', 5),
  T('belirsiz-integral', 'analiz', 'Belirsiz integral', '∫', 'Türevi geri sarınca neden + c?', 5),
  T('belirli-integral', 'analiz', 'Belirli integral', '∫ₐᵇ', 'Eğri altındaki alan nasıl toplanır?', 5),
  T('integral-uygulamalari', 'analiz', 'İntegralin uygulamaları', '∬', 'İki eğrinin arası nasıl ölçülür?', 5),
];

export const groupOf = (topic) => GROUPS.find((g) => g.id === topic.group);
export const topicOf = (id) => TOPICS.find((t) => t.id === id);
export const READY = TOPICS.filter((t) => t.stops);
export const topicPath = (id) => `/interaktif-ogrenme/matematik/${id}`;
/** Sıradaki / önceki hazır konu. */
export function neighbour(id, step) {
  const i = READY.findIndex((t) => t.id === id);
  return READY[i + step] ?? null;
}
