// Fizik stüdyoları: her katalog atölyesi (catalog.json) için tek bir ModuleUnit modülü.
// Modül dosyası labs/<dosya>.jsx; varsayılan dışa aktarım { Lab, initial, focus, intro, lesson, questions, tips }.
// focus[i] katalogdaki i. konunun başlangıç düzeneğidir; lesson/questions öğelerindeki t alanı konu sırasıdır.
const files = import.meta.glob('./labs/*.jsx');

const META = {
  '01.02': ['vektor', 'Vektörler ve bağıl hareket', 'Vektörleri uç uca ekle, bileşenlere ayır; nehirde kayık ve hareketli gözlemciyle bağıl hızı canlı gör.'],
  '01.03': ['kuvvet', 'Kuvvet, sürtünme ve Newton yasaları', 'Serbest cisim diyagramını kur: çekme kuvveti, statik–kinetik sürtünme, eğik düzlem ve bağlı cisimlerde ivme ile ip gerilmesi.'],
  '01.04': ['atislar-hava', 'Atışlar, serbest düşme ve hava direnci', 'Yatay, eğik ve düşey atışı yörüngeyle izle; hava direnciyle limit hıza ulaşan cismi v–t grafiğinde gör.'],
  '01.05': ['enerji', 'İş, güç ve enerjinin korunumu', 'Kuvvet–yol grafiğinin altındaki alanı ölç, pistte kayan cismin enerji çubuklarını izle; sürtünme ısıya ne kadar enerji çeviriyor?'],
  '01.06': ['momentum', 'İtme ve momentum', 'Kuvvet–zaman alanından itmeyi bul; esnek, esnek olmayan çarpışma ve patlamada momentum ile kinetik enerjiyi karşılaştır.'],
  '01.07': ['tork', 'Tork, denge ve ağırlık merkezi', 'Kuvvetin açısını ve kolunu değiştir; kirişe yük as, destek tepkilerini ve ağırlık merkezini canlı hesapla.'],
  '01.08': ['makine', 'Basit makineler ve verim', 'Kaldıraç, makara–palanga, eğik düzlem ve çıkrıkta kuvvetten kazancı ve yoldan kaybı ölç; işin korunduğunu gör.'],
  '01.09': ['cembersel', 'Çembersel hareket ve virajlar', 'Yarıçap ve hızı değiştir; merkezcil ivme, ip gerilmesi, düşey çemberde tepe–dip kuvvetleri ve virajda güvenli hızı canlı gör.'],
  '01.10': ['donme', 'Dönme, eylemsizlik momenti ve açısal momentum', 'Halka, disk ve küreyi eğik düzlemde yarıştır; kollarını kapatan patencide açısal momentumun korunduğunu izle.'],
  '01.11': ['kutle-cekim', 'Kütle çekimi ve Kepler yasaları', 'Uzaklığı değiştir, çekim kuvvetini ve g’yi ölç; eliptik yörüngede eşit sürelerde taranan alanları ve T²/a³ oranını karşılaştır.'],
  '01.12': ['bhh', 'Basit harmonik hareket ve sarkaçlar', 'Yay ve ipli sarkacı salındır; x–t, v–t, a–t grafikleri, enerji ve periyot formülü birlikte değişsin.'],
  '02.01': ['yuk', 'Elektrik yükleri ve yüklenme', 'İletken küreleri dokundur, yükün yarıçapla paylaşıldığını gör; etkiyle yükleme ve elektroskop yapraklarını adım adım izle.'],
  '02.02': ['alan', 'Elektriksel kuvvet, alan ve potansiyel', 'Yükleri sürükle: Coulomb kuvveti, alan vektörleri, potansiyel ve iş canlı; levhalar arasında yüklü parçacığın sapmasını izle.'],
  '02.03': ['devre-plus', 'Elektrik devreleri, direnç ve üreteçler', 'Devreyi kur: eşdeğer direnç, akım, gerilim ve parlaklık; tel direnci R = ρL/A ve pillerin seri–paralel bağlanması.'],
  '02.04': ['sigac', 'Sığaç ve elektrik enerjisi', 'Levha alanı, aralık ve yalıtkanı değiştir; pil bağlıyken ve ayrılmışken Q, V, C, E ve enerjiyi karşılaştır.'],
  '02.05': ['manyetizma', 'Manyetik alan ve manyetik kuvvet', 'Tel, halka ve bobinin alanını sağ elle bul; alandaki tele etkiyen kuvveti ve yüklü parçacığın çembersel yolunu izle.'],
  '02.06': ['induksiyon', 'Manyetik akı ve indüksiyon', 'Çerçeveyi alana sok, çubuğu raylarda kaydır: akı–zaman grafiğinin eğimi emk’yı, Lenz kuralı akımın yönünü verir.'],
  '02.07': ['alternatif', 'Alternatif akım ve transformatör', 'Tepe ve etkin değer, frekans; direnç, bobin ve sığaçta faz farkı; transformatörde sarım oranı ile gerilim–akım dengesi.'],
  '03.01': ['aydinlanma', 'Aydınlanma ve gölge', 'Kaynağı uzaklaştır ve yüzeyi eğ: E = I·cosα / d². Noktasal ve geniş kaynakla tam gölge–yarı gölge sınırlarını çiz.'],
  '03.02': ['ayna-mercek', 'Aynalar ve mercekler', 'Cismi sürükle: düzlem, çukur ve tümsek ayna; ince ve kalın kenarlı mercekte özel ışınlar, görüntünün yeri, boyu ve türü.'],
  '03.03': ['kirilma', 'Kırılma, tam yansıma, prizma ve renk', 'Gelme açısını değiştir: Snell yasası, sınır açısı, görünür derinlik, prizmada renklere ayrılma ve renk karışımı.'],
  '04.01': ['ozkutle', 'Madde, ölçme ve özkütle', 'Kütle–hacim grafiğinde eğimi ölç, taşırma kabıyla hacim bul, sıvıları karıştırıp karışımın özkütlesini hesapla.'],
  '04.02': ['dayaniklilik', 'Dayanıklılık ve ölçek', 'Cismi k kat büyüt: alan k², hacim k³ büyür; kesit alanı/hacim oranının dayanıklılığı nasıl düşürdüğünü gör.'],
  '04.03': ['kilcallik', 'Adezyon, kohezyon ve kılcallık', 'Boru yarıçapını ve sıvıyı değiştir: menisküs şekli, yükselme–alçalma ve yüzey gerilimi canlı.'],
  '04.04': ['basinc', 'Basınç ve kaldırma kuvveti', 'Katı, sıvı ve gaz basıncını ölç; Pascal presi, Bernoulli borusu ve yüzen–askıda–batan cisimlerde kaldırma kuvveti.'],
  '05.01': ['isi', 'Isı, sıcaklık ve hal değişimi', 'Isıtma eğrisinde Q = mcΔT ve Q = mL; termometre ölçeklerini dönüştür, iki sıvıyı karıştırıp denge sıcaklığını bul.'],
  '05.02': ['genlesme', 'Isı aktarımı ve genleşme', 'Çubuğu ısıt: ΔL = L₀·λ·ΔT; çift metal şerit bükülmesi ve iletim hızı malzeme, kesit ve uzunlukla.'],
  '05.03': ['verim', 'Verim ve enerji kaynakları', 'Aynı işi iki sistemle yap: harcanan, yararlı ve kayıp enerjiyi akış çubuklarıyla karşılaştır; yenilenebilir kaynakları sınıflandır.'],
  '06.01': ['yay-dalga', 'Yay dalgaları', 'Atma gönder: hız gerilmeye ve yay cinsine bağlı; sabit ve serbest uçta yansıma, ortam değişiminde iletilen–yansıyan atma, girişim.'],
  '06.02': ['su-dalga', 'Su dalgaları', 'Dalga leğeninde frekansı ve derinliği değiştir: yansıma, kırılma, yarıkta kırınım ve iki kaynaktan girişim çizgileri.'],
  '06.03': ['ses', 'Ses ve deprem dalgaları', 'Frekans ve genliği değiştir: yükseklik, şiddet, yankı ve ortam hızı; P–S dalgası varış farkından depremin uzaklığını bul.'],
  '06.04': ['yarik', 'Çift ve tek yarıkta girişim', 'λ, d, L ve ortamı değiştir; perdedeki aydınlık–karanlık saçaklar, yol farkı ve saçak genişliği canlı.'],
  '06.05': ['em-dalga', 'Işığın dalga doğası, Doppler ve EM dalgalar', 'Kaynağı hareket ettir: önde dalga boyu kısalır, arkada uzar. EM spektrumunda λ, f ve foton enerjisini eşle.'],
  '07.01': ['atom', 'Atom modelleri ve Bohr', 'Hidrojen enerji düzeylerinde geçiş seç: yayınlanan fotonun enerjisi ve dalga boyu; fotonla ve elektronla uyarılmayı karşılaştır.'],
  '07.02': ['radyoaktivite', 'Radyoaktivite ve yarı ömür', 'Çekirdekleri bozundur: N = N₀·(1/2)^(t/T) eğrisi; alfa, beta ve gama bozunmasında Z ve A nasıl değişir?'],
  '07.03': ['gorelilik', 'Özel görelilik', 'Işık saatini hızlandır: γ çarpanı, zaman genişlemesi, boy kısalması ve kütle–enerji eşdeğerliği.'],
  '07.04': ['foton', 'Fotoelektrik olay, Compton ve de Broglie', 'Işığın frekansını ve şiddetini değiştir: kesme gerilimi, en büyük kinetik enerji ve akım–gerilim eğrisi; Compton ve de Broglie.'],
  '07.05': ['teknoloji', 'Modern fiziğin teknolojideki uygulamaları', 'Diyot ve LED’in akım–gerilim eğrisi, süper iletkenin kritik sıcaklığı, laserde uyarılmış yayınım ve görüntüleme cihazlarının ilkeleri.'],
};

export const STUDIOS = Object.fromEntries(Object.entries(META)
  .filter(([, [file]]) => files[`./labs/${file}.jsx`])
  .map(([id, [file, title, summary]]) => [id, { id, title, summary, load: files[`./labs/${file}.jsx`] }]));
