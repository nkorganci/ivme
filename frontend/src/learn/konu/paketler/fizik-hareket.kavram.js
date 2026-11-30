// Kavram kapıları: durak çıkışındaki bağımsız sorular buraya kopyalanmaz.
import { KAVRAM_EK } from './fizik-hareket.ek-secenek.js';

const q = (soru, metin, yanlis, neden, yanlisNedeni) => ({ soru, secenekler: [{ metin, dogru: true, neden }, { metin: yanlis, neden: yanlisNedeni }] });
const temel = {
  'kime-gore': [
    q('Bir cismin konumunu belirtirken neleri seçeriz?', 'Referans noktası, pozitif yön ve birim.', 'Yalnız gidilen yol.', 'Konum seçilen referansa göre yönlü uzaklıktır; yol hareket geçmişidir.', 'Yol birikimli uzunluktur. İki farklı rota aynı konumda bitebildiği için konum yalnız yoldan bulunamaz.'),
    q('Masanın üzerindeki kitap masaya göre dururken Dünya ile birlikte hareketli olabilir mi?', 'Evet; gözlemci değişince hareket tanımı değişebilir.', 'Hayır; duran bir cisim her gözlemciye göre durur.', 'Hareket konumun seçilen gözlemciye göre değişmesidir.', 'Kitabın masaya uzaklığı sabitken Dünya dışındaki gözlemciye göre konumu değişebilir.'),
    q('Eksi konum işareti bir cismin konumunu belirtirken ne anlatır?', 'Seçilen sıfırın eksi yönünde olduğunu.', 'Mutlaka geri yönde gittiğini.', 'Konumun işareti yerini anlatır; hareket yönünü tek bir konumdan çıkaramayız.', 'Eksi konumdayken cisim durabilir veya her iki yönden birine gidebilir. Yön için en az iki konum gerekir.'),
  ],
  'yol-yer': [
    q('Aynı başlangıç ve bitiş noktalarını birleştiren iki farklı rotanın hangi büyüklüğü mutlaka aynıdır?', 'Yer değiştirmesi.', 'Alınan yolu.', 'Yer değiştirme uç noktalara bağlıdır; yol rotaya bağlıdır.', 'Bir rota dolambaçlı olabilir. Uç konumlar aynı kalsa bile dolambaçlı rotada yol artar.'),
    q('Bir cismin aldığı yol negatif olabilir mi?', 'Hayır.', 'Eksi yönde gidiyorsa olabilir.', 'Yol uzunlukların toplamıdır; yönü işaretle taşımaz.', 'Eksi yön, yer değiştirme işaretini etkiler. Her hareket parçasının uzunluğu pozitif katkı yapar.'),
    q('Yön değiştirmeden tek doğru üzerinde ilerleyen cisimde yol ile yer değiştirme büyüklüğü nasıldır?', 'Eşittir.', 'Yer değiştirme büyüklüğü daima daha büyüktür.', 'Doğrusal ve tek yönlü gidişte rota ile başlangıç–bitiş uzaklığı aynıdır.', 'Yer değiştirme başlangıç ile bitiş arasındaki doğrusal uzaklıktır. Tek yönlü doğru üzerinde bu uzaklık yol kadardır.'),
  ],
  'hiz-surat': [
    q('Beklemek ortalama süratin paydasına girer mi?', 'Evet; toplam geçen süreye girer.', 'Hayır; yalnız hareket süresi kullanılır.', 'Soruda beklemeyi dışlayan bir tanım verilmedikçe toplam yol toplam geçen süreye bölünür.', 'Beklemede yol artmaz ama saat ilerler. Bu süreyi çıkarmak ortalama sürati olduğundan yüksek gösterir.'),
    q('Aynı sürede aynı yönde daha fazla yer değiştiren cismin ortalama hız büyüklüğü nasıldır?', 'Daha büyüktür.', 'Aynıdır; süreleri aynı.', 'Aynı paydada daha büyük yer değiştirme, daha büyük ortalama hız büyüklüğüdür.', 'Sürelerin eşit olması yalnız paydayı eşitler. Daha büyük yer değiştirme aynı sürede daha büyük hız verir.'),
    q('Ortalama süratin birimi hangi büyüklüğün birimiyle aynıdır?', 'Hızın büyüklüğünün birimiyle.', 'İvmenin birimiyle.', 'İkisi de uzunluğun süreye oranıdır; aynı birim aynı fiziksel tanım demek değildir.', 'İvme hız değişiminin geçen süreye oranıyla ölçülür ve birimi m/s² olur. Süratin birimi m/s olur.'),
  ],
  xt: [
    q('x–t grafiğinde iki farklı zaman noktasını birleştiren doğrunun eğimi neyi verir?', 'O aralıktaki ortalama hızı.', 'Toplam alınan yolu.', 'Konum değişiminin süreye oranı ortalama hızdır.', 'İki nokta arasındaki eğim yönlü konum farkını kullanır. Dönüş varsa bu fark toplam yolu temsil etmez.'),
    q('x–t grafiği düz bir doğruysa hızı ne belirler?', 'Doğrunun eğimi.', 'Başlangıç konumunun büyüklüğü.', 'Sabit eğim sabit hızdır; başlangıç konumu yalnız doğrunun yerini değiştirir.', 'Aynı eğime sahip iki doğru farklı konumlardan başlayabilir. İki doğrunun anlattığı hız aynıdır.'),
    q('x–t grafiğinde eğimin işareti değişirse ne değişir?', 'Hareket yönü.', 'Mutlaka alınan yolun işareti.', 'Hızın işareti eğimin işaretidir; yolun işareti olmaz.', 'Eğim eksi olduğunda cisim eksi yönde ilerler. Gittiği mesafe yine artar.'),
  ],
  vt: [
    q('v–t grafiğinde eğim hangi niceliği verir?', 'İvmeyi.', 'Konumu.', 'Hız değişiminin süreye oranı ivmedir.', 'Konum v–t eğiminden okunmaz. Yer değiştirme için zaman ekseniyle grafik arasındaki işaretli alanı kullan.'),
    q('v–t grafiğinin alanından konumu bulmak için hangi ek bilgi gerekir?', 'Başlangıç konumu.', 'Cismin kütlesi.', 'Alan yer değiştirmedir; son konum için başlangıç konumuna eklenir.', 'Kütle bilgisi başlangıç yerini vermez. Aynı yer değiştirmeyi yapan iki cisim farklı yerlerde başlayabilir.'),
    q('v–t grafiğinde hız sıfırın altında sabitse cisim nasıl gider?', 'Eksi yönde sabit süratle.', 'Durur.', 'Negatif değer eksi yönlü hızı gösterir; yatay çizgi hızın sabit olduğunu söyler.', 'Yatay çizgi hızın değişmediğini gösterir. Durmak için çizginin zaman ekseni üzerinde olması gerekir.'),
  ],
  'iki-hareketli': [
    q('Aynı yönde sabit hızlarla giden iki araç aynı süratteyse aralarındaki uzaklık değişir mi?', 'Hayır.', 'Her durumda artar.', 'Aynı yönde aynı hızla konumları eşit miktarda değişir; aradaki fark sabittir.', 'Aynı yönde aynı hızda iken iki araç her saniye eşit yol alır. Birbirinden uzaklaşmaz.'),
    q('Sabit hızla giden trenin tünelden tamamen çıkışında hangi nokta çıkışa ulaşmalıdır?', 'Trenin en arkası.', 'Yalnız trenin önü.', 'Tamamen çıkma koşulu son noktanın da tüneli terk etmesidir.', 'Ön uç çıktığında trenin arka kısmı hâlâ içeride olabilir. Çıkış anını arka uç belirler.'),
    q('Öndeki yavaş araca yetişecek hızlı araç için ilk kontrol nedir?', 'Birimler ve hareket yönleri.', 'Hızları yönlerine bakmadan toplamak.', 'Kapanma hızı yönlere göre fark ya da toplamdır; birimler önce eşitlenir.', 'Aynı yönde giden araçlarda kapanma hızı farktır. Yönü kontrol etmeden toplamak yanlış süre verir.'),
  ],
  ivme: [
    q('İvme hangi değişimi tanımlar?', 'Hız vektörünün zamana göre değişimini.', 'Yalnız konumun değerini.', 'İvme, hızın büyüklüğü veya yönü değiştiğinde ortaya çıkar.', 'Konum tek başına hareketin nasıl değiştiğini göstermez. İvme için hızın zamanla değişimini ölç.'),
    q('Hız ve ivme ters yönlüyken cisim henüz durmamışsa sürati nasıl değişir?', 'Azalır.', 'Daima artar.', 'İvme hızın büyüklüğünü azaltacak yöndedir; duruş sonrasında yön ayrıca incelenir.', 'Ters yönlü ivme, durmadan önce hız vektörünün büyüklüğünü azaltır. Duruştan sonra yön yeniden kontrol edilir.'),
    q('Sürati sabit bir cismin ivmesi olabilir mi?', 'Evet; hareket yönü değişiyorsa.', 'Hayır; sürat sabitse ivme kesin sıfırdır.', 'Hız vektörünün yönü değişebilir; sürat yalnız büyüklüktür.', 'Viraj alan bir cismin sürati sabit kalabilir. Dönen hız vektörü ivme oluşturur.'),
  ],
  'uc-grafik': [
    q('İvme sıfır olduğunda hız–zaman grafiğinin eğimi nasıldır?', 'Sıfırdır.', 'Hızın büyüklüğüne eşittir.', 'v–t eğimi ivmedir; sıfır eğim sabit hız demektir.', 'Hızın değeri grafiğin yüksekliğidir. Eğimi bulmak için yükseklikteki değişimi zamana böl.'),
    q('Aynı a–t grafiğine sahip iki cismin ilk hızları farklıysa hız farkları zamanla nasıl olur?', 'Sabit kalır.', 'Mutlaka sıfır olur.', 'İkisine aynı hız değişimi eklenir; ilk hız farkı korunur.', 'İki hıza eşit miktar eklemek aralarındaki farkı değiştirmez. Fark sıfırsa başta da sıfırdır.'),
    q('Hız artı yönde artarken x–t grafiğinin eğimi nasıl değişir?', 'Artar.', 'Sıfıra iner.', 'x–t eğimi hızdır; artan pozitif hız daha büyük pozitif eğimdir.', 'Eğim sıfıra inseydi hız sıfıra yaklaşırdı. Soru, pozitif hızın arttığı durumu veriyor.'),
  ],
};
// A2: her soruya kendi geri bildirimiyle üçüncü seçenek eklenir.
export default Object.fromEntries(Object.entries(temel).map(([durak, sorular]) => [durak, sorular.map((s, i) => ({ ...s, secenekler: [...s.secenekler, { metin: KAVRAM_EK[durak][i][0], neden: KAVRAM_EK[durak][i][1] }] }))]));
