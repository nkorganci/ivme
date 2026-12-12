import { range, options } from './controls.js';

export default {
  "02.01": [
    {
      title: "Yük aktarımını izle",
      condition: "Özdeş metal küreler yalıtkan ayaklarda. A başlangıçta negatif, B nötr. Yalnız yaklaştırmada iki küre de çevreden yalıtılmıştır. Topraklama işleminde B ile yer arasında elektron geçebilir.",
      controls: [
        range("A üzerindeki fazla elektron birimi", 2, 12, 2, 6),
        options("İşlem", ["Yaklaştır","Dokundur ve ayır","Etki altında B topraklanıp önce toprak kesilsin"]),
      ],
      measure: (q, k) => [
        ["A net yükü (e)", k===1?-q/2:-q],
        ["B durumu", k===0?'Yakın yüz pozitif, uzak yüz negatif. Net yük sıfır.':k===1?'A ile aynı negatif yük: '+(-q/2)+' e':'Elektronlar toprağa gitti. B pozitif kalır.'],
      ],
    },
    {
      title: "Yüzeyde yük dağılımı",
      condition: "Aynı fazla yük küçük bir bölgeye bırakılıyor. İletken küre dış alanlardan uzakta.",
      controls: [
        options("Malzeme", ["İletken küre","Kuru yalıtkan"]),
      ],
      measure: (k) => [
        ["Gözlem", k===0?'Elektrostatik dengede dış yüzeye simetrik yayılır.':'Yük bırakıldığı bölgenin yakınında kalır.'],
      ],
    }
  ],
  "02.02": [
    {
      title: "İki yük arasında prob",
      condition: "Aynı doğrultuda +1 µC yükler x=0 ve x=10 m noktalarında. Sağ yön pozitif. Referans potansiyel sonsuzda sıfır.",
      controls: [
        range("Prob konumu (m)", 1, 9, 1, 5),
        range("Deneme yükü (µC)", -3, 3, 1, 1),
      ],
      measure: (x, q) => [
        ["Elektrik alan (N/C)", 9000*(1/x**2-1/(10-x)**2)],
        ["Kuvvet (mN)", 9*q*(1/x**2-1/(10-x)**2)],
        ["Potansiyel (V)", 9000*(1/x+1/(10-x))],
        ["Enerji (mJ)", 9*q*(1/x+1/(10-x))],
      ],
    },
    {
      title: "Eşpotansiyeller arasında yol",
      condition: "Düzgün alan +x yönünde 100 V/m. +2 µC yük taşınır. Y doğrultusunda eklenen yol alanla diktir.",
      controls: [
        range("X yer değiştirme (m)", -3, 3, 1, 2),
        range("Y yönünde sapma (m)", 0, 5, 1, 0),
      ],
      measure: (x, y) => [
        ["Potansiyel değişimi (V)", -100*x],
        ["Alanın yaptığı iş (µJ)", 200*x],
        ["Başlangıçtan son noktaya uzaklık (m)", Math.hypot(x,y)],
      ],
    }
  ],
  "02.03": [
    {
      title: "Devreyi ölç",
      condition: "6 V ideal kaynak. İki ohmik eleman birleştirilir. Kolların uçlarını ve akımlarını karşılaştır.",
      controls: [
        range("İlk direnç (Ω)", 1, 12, 1, 3),
        range("İkinci direnç (Ω)", 1, 12, 1, 3),
        options("Bağlantı", ["Seri","Paralel"]),
      ],
      measure: (r, s, k) => [
        ["Kaynak akımı (A)", k===0?6/(r+s):6/r+6/s],
        ["İlk direnç gerilimi (V)", k===0?6*r/(r+s):6],
        ["İkinci direnç gerilimi (V)", k===0?6*s/(r+s):6],
        ["İlk eleman gücü (W)", k===0?36*r/(r+s)**2:36/r],
      ],
    },
    {
      title: "Üreteç ve tel",
      condition: "Her ideal pil 3 V. Özdeş piller aynı yönde. Telin özdirenci 1 Ω·mm²/m.",
      controls: [
        range("Pil sayısı", 1, 4, 1, 2),
        options("Bağlantı", ["Seri","Paralel"]),
        range("Tel boyu (m)", 1, 8, 1, 4),
        range("Kesit (mm²)", 1, 4, 1, 2),
      ],
      measure: (n, k, l, a) => [
        ["Gerilim (V)", k===0?3*n:3],
        ["Tel direnci (Ω)", l/a],
        ["Akım (A)", (k===0?3*n:3)*a/l],
      ],
    }
  ],
  "02.04": [
    {
      title: "Pil bağlı mı?",
      condition: "Başlangıçta 1 µF ve 6 V. Alan, aralık ve dielektrik başlangıç değerlerine oranla verilir. Ayrılmış kipte ilk yük 6 µC korunur.",
      controls: [
        range("Alan oranı", 1, 4, 1, 1),
        range("Aralık oranı", 1, 4, 1, 1),
        range("Bağıl geçirgenlik", 1, 5, 1, 1),
        options("Kaynak", ["Pil bağlı","Pil ayrılmış"]),
      ],
      measure: (a, d, e, k) => [
        ["Sığa (µF)", e*a/d],
        ["Yük (µC)", k===0?6*e*a/d:6],
        ["Gerilim (V)", k===0?6:6*d/(e*a)],
        ["Enerji (µJ)", k===0?18*e*a/d:18*d/(e*a)],
      ],
    }
  ],
  "02.05": [
    {
      title: "Yüklü parçacık ve tel",
      condition: "Düzgün alan sayfadan dışarıdır. Dik girişte parçacık sağa, paralel girişte alan doğrultusunda ilerler. Dik hız ve aynı kütle için işaret ve hızın etkisini incele.",
      controls: [
        options("Yük işareti", ["Pozitif","Negatif"]),
        range("Hız (birim)", 1, 8, 1, 3),
        options("Giriş açısı", ["Dik","Paralel"]),
      ],
      measure: (q, v, k) => [
        ["Sapma yönü", k===1?'Sapma yok':q===0?'Aşağı':'Yukarı'],
        ["Yarıçap (m/|q|B oranı birim alındığında)", k===0?v:'Doğrusal hareket'],
        ["Manyetik kuvvetin gücü (W)", 0],
      ],
    },
    {
      title: "Pusula ile alanı örnekle",
      condition: "Gözlemci üstten bakar. Bir çubuk mıknatısın ekseninde kuzey kutbunun önünde veya akım taşıyan telin hemen sağında ölç.",
      controls: [
        options("Kaynak", ["Mıknatısın kuzey ucu","Akım sayfadan dışarı ⊙","Akım sayfaya içeri ⊗"]),
      ],
      measure: (k) => [
        ["Pusulanın kuzey ucu", k===0?'Kutuptan dışarı':k===1?'Sayfa düzleminde yukarı':'Sayfa düzleminde aşağı'],
      ],
    },
    {
      title: "Manyetik kuvvet ve tork",
      condition: "Bir metrelik etkin kenarı olan tek sarımlı dikdörtgen çerçeve. Etkin kenar alana dik, çerçevenin alanı 1 m².",
      controls: [
        range("Alan (T)", 0, 4, 0.25, 1),
        range("Akım (A)", -4, 4, 1, 2),
        range("Normal ile alan açısı (°)", 0, 90, 15, 90),
      ],
      measure: (b, i, a) => [
        ["Etkin kenarda kuvvet büyüklüğü (N)", Math.abs(b*i)],
        ["Çerçevede tork büyüklüğü (N·m)", Math.abs(b*i*Math.sin(a*Math.PI/180))],
      ],
    }
  ],
  "02.06": [
    {
      title: "Akı kaydından emk",
      condition: "1 m² halka başlangıçta alanı dik kesiyor. 1 T alan sabit. Son açı halka normali ile alan arasındadır.",
      controls: [
        range("Son açı (°)", 0, 180, 15, 90),
        range("Dönüş süresi (s)", 1, 8, 1, 2),
        range("Sarım sayısı", 1, 10, 1, 2),
      ],
      measure: (a, t, n) => [
        ["Son akı (Wb)", Math.cos(a*Math.PI/180)],
        ["Ortalama emk (V)", n*(1-Math.cos(a*Math.PI/180))/t],
      ],
    },
    {
      title: "Bobin ve hareketli çubuk",
      condition: "Bobinde akım doğrusal değişir. Ayrı deneyde 1 m uzunluğundaki çubuk 1 T alana dik hızla hareket eder.",
      controls: [
        range("İndüktans (H)", 1, 5, 1, 2),
        range("Akım değişim hızı (A/s)", -5, 5, 1, 2),
        range("Çubuk hızı (m/s)", 0, 6, 1, 3),
      ],
      measure: (l, i, v) => [
        ["Öz indüksiyon emk (V)", -l*i],
        ["Çubukta emk büyüklüğü (V)", v],
      ],
    }
  ],
  "02.07": [
    {
      title: "Osiloskopta fazı ölç",
      condition: "Kaynağın tepe gerilimi 10 V. Tek eleman seç. İdeal R=10 Ω, L=0,1 H, C=100 µF.",
      controls: [
        options("Eleman", ["Direnç","Bobin","Sığaç"]),
        range("Frekans (Hz)", 10, 100, 10, 50),
        range("Çevrim açısı (°)", 0, 360, 15, 90),
      ],
      measure: (k, f, p) => [
        ["Gerilim (V)", 10*Math.sin(p*Math.PI/180)],
        ["Akım (A)", k===0?Math.sin(p*Math.PI/180):k===1?-10*Math.cos(p*Math.PI/180)/(2*Math.PI*f*.1):10*2*Math.PI*f*.0001*Math.cos(p*Math.PI/180)],
      ],
    },
    {
      title: "İdeal transformatör",
      condition: "Birincil gerilim 12 V etkin AC. Yüke aktarılan güç 24 W ve kayıp yok.",
      controls: [
        range("İkincil / birincil sarım oranı", 0.5, 4, 0.5, 2),
      ],
      measure: (n) => [
        ["İkincil gerilim (V)", 12*n],
        ["İkincil akım (A)", 2/n],
        ["Birincil akım (A)", 2],
      ],
    }
  ],
};
