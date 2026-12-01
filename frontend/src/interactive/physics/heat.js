import { range, options } from './controls.js';

export default {
  "05.01": [
    {
      title: "Kalorimetrede karıştır",
      condition: "Yalıtılmış kapta 20 °C soğuk ve 80 °C sıcak örnek karışıyor. Hâl değişimi yok. Soğuk örnek 1 kg su, özısısı 4,2 kJ/(kg·°C).",
      controls: [
        range("Sıcak örnek kütlesi (kg)", 0.5, 3, 0.5, 1),
        range("Sıcak örneğin özısısı (kJ/kg·°C)", 1.4, 4.2, 1.4, 4.2),
      ],
      measure: (m, c) => [
        ["Denge sıcaklığı (°C)", (84+80*m*c)/(4.2+m*c)],
        ["Soğuk suya geçen ısı (kJ)", 4.2*((84+80*m*c)/(4.2+m*c)-20)],
      ],
    },
    {
      title: "Erime platosu",
      condition: "1 kg saf buz 0 °C’de başlar. Isıtıcı her saniye 10 kJ verir. Erime ısısı 334 kJ/kg. Erimeden sonra sıvının özısısı 4,2 kJ/(kg·°C).",
      controls: [
        range("Süre (s)", 0, 60, 1, 20),
      ],
      measure: (t) => [
        ["Verilen enerji (kJ)", 10*t],
        ["Erimiş kütle (kg)", Math.min(1,10*t/334)],
        ["Sıcaklık (°C)", Math.max(0,10*t-334)/4.2],
      ],
    },
    {
      title: "Termometreyi kalibre et",
      condition: "Doğrusal termometrenin buz ve kaynama noktaları sabit basınçta ölçülüyor.",
      controls: [
        range("Buz noktasında okuma", 0, 20, 1, 10),
        range("Kaynama noktasında okuma", 80, 140, 5, 110),
        range("Sıcaklık (°C)", 0, 100, 5, 50),
      ],
      measure: (a, b, t) => [
        ["Ölçekte okuma", a+(b-a)*t/100],
      ],
    }
  ],
  "05.02": [
    {
      title: "Yalıtım ve uzama",
      condition: "Bir metrelik çubukta doğrusal genleşme. α değerleri 10⁻⁶/K olarak cam için 9, alüminyum için 23 alınır.",
      controls: [
        options("Malzeme", ["Cam","Alüminyum"]),
        range("Sıcaklık artışı (°C)", 0, 100, 5, 40),
        range("Başlangıç boyu (m)", 1, 4, 1, 1),
      ],
      measure: (k, t, l) => [
        ["Uzama (mm)", (k===0?9:23)*l*t/1000],
      ],
    },
    {
      title: "Sıcak yüzeyden enerji aktarımı",
      condition: "Sıcak yüzeyin çevresindeki maddeyi değiştir. Işınım her durumda sürebilir.",
      controls: [
        options("Çevre", ["Vakum","Durgun katı temas","Hareketli hava"]),
      ],
      measure: (k) => [
        ["Baskın ek aktarım", k===0?'Yalnız ışınım':k===1?'Temas boyunca iletim':'Hava hareketiyle taşınım'],
      ],
    }
  ],
  "05.03": [
    {
      title: "Aynı işi iki kaynaktan sağla",
      condition: "İstenen yararlı enerjiyi sabit tut. Kaynak A ve B için örnek dönüşüm verimleri %40 ve %80. Bunlar seçilmiş çalışma noktalarıdır.",
      controls: [
        range("İstenen yararlı enerji (kJ)", 10, 100, 5, 60),
        options("Dönüştürücü", ["A","B"]),
      ],
      measure: (q, k) => [
        ["Gereken giriş (kJ)", q/(k===0?.4:.8)],
        ["Çevreye giden (kJ)", q/(k===0?.4:.8)-q],
      ],
    }
  ],
};
