import { useCallback, useEffect, useState } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../auth.jsx';
import { Markdown } from '../math.jsx';
import { V2Blok, V2Soru, Gorsel } from './v2Bloklar.jsx';
import { SoruDeposu, SoruAlani, useSoruDurumu } from './SoruDurumu.jsx';
import { dogrulaV2, kazanc, paketHazirla, testSonucu, sinavGecisi, AYRILAN_OSYM } from './v2Kurallari.js';
import { usePractice } from '../../usePractice.js';
import QuestionImage from '../../components/QuestionImage.jsx';
import ChoiceButtons from '../../components/ChoiceButtons.jsx';
import Modal from '../../components/Modal.jsx';
import { Gercek, Tekrar } from './KonuSayfasi.jsx';
import { KarmaOge } from './bloklar.jsx';
import araclar from './paketler/arac-kutusu-fizik.js';
import yeniSet from './paketler/fizik-hareket-yeni-set.js';
import './KonuV2.css';
import EtkinlikRehberi, { etkinlikAdi } from './EtkinlikRehberi.jsx';

function Test({ form, id, durum, yaz, tohum }) {
  const saved = durum[id] || {};
  const answers = saved.cevaplar || {};
  const result = saved.sonuc;
  const complete = testSonucu(form, answers);
  const pretest = id === 'on';
  const sira = Math.min(Math.max(0, saved.sira || 0), form.length - 1);
  const git = value => yaz(id, prev => ({ ...prev, sira: value }));
  return <section><h2>{id === 'on' ? 'Başlamadan önce' : 'Son kavram testi'}</h2>
    {pretest && <p className="kp-test-sayac" aria-live="polite">Soru {sira + 1} / {form.length} · {form.filter(q => answers[q.id] !== undefined).length} soru yanıtlandı</p>}
    {(pretest ? [form[sira]] : form).map(q => <V2Soru key={q.id} oge={q} tohum={`${tohum}:${q.id}`} gizli deger={answers[q.id]} onChange={v => { if (result) return; yaz(id, prev => ({ ...prev, cevaplar: { ...prev?.cevaplar, [q.id]: v } })); }} />)}
    <div className="kp-gezin">
      {pretest && <><button type="button" className="btn btn-secondary" disabled={sira === 0} onClick={() => git(sira - 1)}>Geri</button><button type="button" className="btn btn-secondary" disabled={sira === form.length - 1} onClick={() => git(sira + 1)}>İleri</button></>}
      {!result && <button type="button" className="btn btn-primary" disabled={!complete} onClick={() => yaz(id, prev => ({ ...prev, cevaplar: answers, sonuc: complete }))}>{pretest ? 'Bitir' : 'Testi bitir'}</button>}
    </div>
    {result && <p role="status">Test tamamlandı: {result.dogru}/{result.toplam}.</p>}
    {id === 'son' && result && <><p>{durum.on?.sonuc ? <>Ön: %{durum.on.sonuc.puan}, son: %{result.puan}. Normalize kazanç: {kazanc(durum.on.sonuc.puan, result.puan)?.toFixed(2) ?? 'Ön puan 100 olduğundan hesaplanmaz'}.</> : <>Son: %{result.puan}. Ön test tamamlanmadığı için normalize kazanç hesaplanmaz.</>} Bu bir öğretmen kabulü değildir.</p>{form.map(q => <details key={q.id}><summary>{q.soru}</summary><p>{q.secenekler.find(s => s.dogru)?.neden}</p></details>)}</>}
  </section>;
}
function Onkosul({ ders, tamam, onDone, tohum }) {
  const [mode, setMode] = useSoruDurumu(`${tohum}:mode`, 'kontrol');
  const [sayfa, setSayfa] = useSoruDurumu(`${tohum}:sayfa`, 0);
  const [exit, setExit] = useSoruDurumu(`${tohum}:exit`, {});
  return <section><h3>{ders.baslik}</h3><p>{ders.neden}</p>{tamam ? <p>Ön koşul tamamlandı. Mikro dersi yeniden açabilirsin.</p> : null}
    {mode === 'kontrol' && <><V2Soru oge={ders.kontrol} tohum={tohum} onDone={ilk => ilk ? onDone(true) : setMode('ders')} /><button className="btn btn-secondary" onClick={() => setMode('ders')}>Mikro dersi aç</button></>}
    {mode === 'ders' && <><h4>{ders.ekranlar[sayfa].baslik}</h4><Markdown text={ders.ekranlar[sayfa].metin} /><Gorsel g={ders.ekranlar[sayfa].gorsel} />{ders.ekranlar[sayfa].dene && <V2Soru key={sayfa} oge={ders.ekranlar[sayfa].dene} tohum={`${tohum}:${sayfa}`} />}
      <div className="kp-gezin"><button className="btn btn-secondary" disabled={!sayfa} onClick={() => setSayfa(s => s - 1)}>Geri</button><button className="btn btn-primary" onClick={() => sayfa + 1 < ders.ekranlar.length ? setSayfa(s => s + 1) : setMode('cikis')}>Sonraki →</button></div></>}
    {mode === 'cikis' && ders.cikis.map((q, i) => <V2Soru key={i} oge={q} tohum={`${tohum}:cikis:${i}`} onDone={() => { const next = { ...exit, [i]: true }; setExit(next); if (ders.cikis.every((_, n) => next[n])) onDone(true); }} />)}
  </section>;
}
function DurakV2({ d, paket, sorular, motor, durum, yaz, tohum, onGercek, sonrakiBolum, onBolum, dersAdresi, ilkAdim }) {
  const saved = durum[d.id] || {};
  const [step, setStep] = useState(() => { const kayit = ilkAdim ?? durum._etkinlik?.[d.id]; return Number.isInteger(kayit) && kayit >= 0 && kayit < d.bloklar.length ? kayit : Math.max(0, d.bloklar.findIndex((_, i) => saved[i] === undefined)); });
  useEffect(() => { document.querySelector('.kp-etkinlik-rehberi')?.scrollIntoView({ block: 'start' }); }, [step]);
  const etkinligeGit = i => { setStep(i); yaz('_etkinlik', prev => ({ ...prev, [d.id]: i })); };
  const attempt = durum[`${d.id}:turlar`]?.[step] || 0;
  const retry = Boolean(durum[`${d.id}:hatalar`]?.[`${step}:${attempt}`]);
  const [yonerge, setYonerge] = useState(null);
  const rehberYaz = useCallback(metin => setYonerge({ step, attempt, metin }), [step, attempt]);
  const b = d.bloklar[step];
  const done = saved[step] !== undefined;
  const finish = first => {
    if (['sina','nicel-kontrol'].includes(b.tur) && !first) { yaz(`${d.id}:hatalar`, prev => ({ ...prev, [`${step}:${attempt}`]: true })); return; }
    yaz(d.id, prev => ({ ...prev, [step]: { ilk: first, tur: attempt, zaman: Date.now() } }));
  };
  return <section><h2>{d.baslik}</h2><EtkinlikRehberi bloklar={d.bloklar} step={step} saved={saved} done={done} onIleri={() => step + 1 < d.bloklar.length ? etkinligeGit(step + 1) : onBolum()} sonrakiBolum={sonrakiBolum} yonerge={yonerge?.step === step && yonerge?.attempt === attempt ? yonerge.metin : null} />
    <SoruAlani id={`${tohum}:${d.id}:${step}:tur${attempt}`}><V2Blok key={`${step}:${attempt}`} b={b} paket={paket} sorular={sorular} motor={motor} tohum={`${tohum}:${d.id}:${step}${attempt ? `:t${attempt}` : ''}`} onDone={finish} onGercek={onGercek} onYonerge={rehberYaz} /></SoruAlani>
    {d.kaynak?.length > 0 && <details>
      <summary>Bu bölümün kaynakları</summary>
      <ul>{d.kaynak.map(id => {
        const source = paket.kaynaklar.find(k => k.id === id);
        if (!source) return null;
        return <li key={id}>{source.pdfId
          ? <Link to={`/konu-anlatimlari/${source.pdfId}#page=${source.sayfa}`}
              state={{ lessonReturn: `${dersAdresi}&adim=${step + 1}` }}>
              {source.ad} · s. {source.sayfa}
            </Link>
          : <span>{source.ad} · s. {source.sayfa} · PDF bağlantısı doğrulanmayı bekliyor</span>}</li>;
      })}</ul>
    </details>}
    {b.tur === 'tipler' && !done && <button className="btn btn-primary" onClick={() => finish(true)}>İncelemeyi tamamla</button>}
    {retry && !done && <p role="status">Bağımsız doğru ölçütü henüz tamamlanmadı. Gerekçeleri incele, sonra yeniden dene. <button className="btn btn-secondary" onClick={() => { yaz(`${d.id}:turlar`, prev => ({ ...prev, [step]: attempt + 1 })); }}>Yeni deneme</button></p>}
    {done && <p role="status">{b.tur === 'ornek' ? 'Örnek incelendi; bağımsız doğru ölçümü durak çıkışında yapılır.' : 'Etkinlik tamamlandı.'}</p>}
    <footer className="kp-etkinlik-gezin"><p>{!step ? 'Bölümün ilk etkinliğindesin.' : `Önceki: ${etkinlikAdi(d.bloklar[step - 1])}`}{!done && ' İlerlemek için yukarıdaki “Şimdi” yönergesini tamamla.'}</p><div className="kp-gezin"><button type="button" className="btn btn-secondary" disabled={!step} onClick={() => etkinligeGit(step - 1)}>← Önceki etkinlik</button>{step < d.bloklar.length - 1 ? <button type="button" className="btn btn-primary kp-etkinlik-ileri" aria-describedby="kp-etkinlik-yonerge" disabled={!done} onClick={() => etkinligeGit(step + 1)}>Sonraki etkinlik →</button> : <button type="button" className="btn btn-primary" disabled={!done || !sonrakiBolum} onClick={onBolum}>Sonraki bölüme geç: {sonrakiBolum}</button>}</div></footer>
  </section>;
}
function Calisma({ sorular, id, durum, yaz, tohum, tani = false, tur = 0 }) {
  const saved = durum[id] || {};
  return <section>{sorular.map((q, i) => <div key={q.id}><p className="kp-etiket">Soru {i + 1}</p><V2Soru oge={q} tohum={`${tohum}:${q.id}`} gerekce={!tani} donenDogru={id === 'set' ? Math.min(tur, 2) : null} onDone={ilk => { if (saved[q.id] === undefined) { yaz(id, prev => ({ ...prev, [q.id]: ilk })); yaz('_kayit', prev => [...(prev || []), { kapi: id, soru: q.id, tur, ilk, zaman: Date.now() }]); } }} /></div>)}<p>{sorular.filter(q => saved[q.id] !== undefined).length}/{sorular.length} tamamlandı.</p></section>;
}

function OsymSoru({ kod, sorular, sira, yaz, kayit }) {
  const soru = sorular[kod];
  const practice = usePractice(soru?.id, null, { anindaCevap: true, checkExposure: true });
  const st = practice.state;
  const ilkCevap = st?.attempts?.find(a => a.eventType === 'ANSWER');
  const kaydet = (cevap, oncedenGoruldu) => {
    if (!cevap?.createdAt) return;
    yaz('osym', prev => prev?.[kod] ? prev : {
      ...prev, [kod]: {
        ilk: cevap.correct === true,
        zaman: cevap.createdAt,
        aktifSaniye: cevap.activeSeconds,
        oncedenGoruldu,
      },
    });
  };
  useEffect(() => {
    if (!practice.loading && !kayit && ilkCevap) kaydet(ilkCevap, true);
  }, [practice.loading, kayit, ilkCevap]);
  const cevapla = async secim => {
    const next = await practice.submit('ANSWER', secim);
    kaydet(next?.attempts?.find(a => a.eventType === 'ANSWER'), next?.priorExposure !== false);
  };
  if (!soru) return <p role="alert">Soru yüklenemedi: {kod}</p>;
  return <section className="kp-soru"><p className="kp-etiket">ÖSYM {soru.yil} · Soru {sira + 1}</p>
    <QuestionImage id={soru.id} alt={`ÖSYM ${soru.yil} TYT hareket sorusu`} />
    {practice.loading ? <p role="status">Deneme geçmişi yükleniyor…</p> : ilkCevap
      ? <p role="status" className="kp-geri">{ilkCevap.correct ? 'Doğru.' : 'Yanlış.'} Bu soruda ilk denemen kaydedildi{ilkCevap.selectedAnswer ? ` (${ilkCevap.selectedAnswer})` : ''}. {st?.correctAnswer ? <strong>Doğru cevap: {st.correctAnswer}.</strong> : 'Cevap yükleniyor…'}</p>
      : <ChoiceButtons count={5} keyboardShortcuts={false} disabled={practice.busy || !st?.canAnswer} onSelect={cevapla} />}
    {kayit && kayit.oncedenGoruldu !== false && <p>Bu kayıt görülmemiş soru ölçümüne dahil edilmez.</p>}
    {ilkCevap && st?.correctAnswer && soru.hasSolutionImage && <QuestionImage id={soru.id} solution alt="Sorunun kaynak çözümü" />}
    {practice.error && <p role="alert">{practice.error}{ilkCevap && st?.canReveal && <button type="button" className="btn btn-secondary" disabled={practice.busy} onClick={() => practice.submit('REVEAL')}>Cevabı yeniden yükle</button>}</p>}
  </section>;
}
function Duzey4({ sorular, durum, yaz }) {
  const [basla] = useState(() => Date.now());
  const [simdi, setSimdi] = useState(Date.now());
  const bitti = AYRILAN_OSYM.every(k => durum.osym?.[k] !== undefined);
  useEffect(() => { if (bitti) return undefined; const t = setInterval(() => setSimdi(Date.now()), 1000); return () => clearInterval(t); }, [bitti]);
  const sn = Math.floor((simdi - basla) / 1000);
  const yeni = AYRILAN_OSYM.filter(k => durum.osym?.[k]?.oncedenGoruldu === false);
  const dogru = yeni.filter(k => durum.osym[k].ilk).length;
  return <section><h2>Düzey 4 · ÖSYM soruları</h2>
    <p>Bu üç gerçek TYT sorusu derste çözülmedi. Her birinde ilk hamleni yap, sonra cevabı işaretle; ilk denemen kaydedilir ve değiştirilemez. Süre yalnız bilgi içindir: {String(Math.floor(sn / 60)).padStart(2, '0')}:{String(sn % 60).padStart(2, '0')}.</p>
    {AYRILAN_OSYM.map((k, i) => <OsymSoru key={k} kod={k} sira={i} sorular={sorular} yaz={yaz} kayit={durum.osym?.[k]} />)}
    <p>{Object.keys(durum.osym || {}).length}/{AYRILAN_OSYM.length} tamamlandı{bitti ? `; görülmemiş sorularda ilk denemede ${dogru}/${yeni.length} doğru.` : '.'} Daha önce bu soruları gören öğrenci için sonuç görülmemiş aktarım sayılmaz.</p>
  </section>;
}

export default function KonuV2({ paket: raw, sorular, motor }) {
  const { user } = useAuth();
  const paket = paketHazirla(raw);
  const key = `ivme:konu-paketi:${paket.id}:${user?.id ?? 'anon'}:v2:r3`;
  const [durum, setDurum] = useState(() => { try { const v = JSON.parse(localStorage.getItem(key) || '{}'); return v && !Array.isArray(v) && typeof v === 'object' ? v : {}; } catch { return {}; } });
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const [ak, setAk] = useState(0);
  const tur = durum._setTur || 0;
  const [uyari, setUyari] = useState('');
  const [sifirlaAcik, setSifirlaAcik] = useState(false);
  const [sifirlama, setSifirlama] = useState(0);
  const bolum = params.get('bolum') || durum._bolum || 'on';
  const yaz = (id, value) => setDurum(s => { const next = { ...s, [id]: typeof value === 'function' ? value(s[id]) : value }; try { localStorage.setItem(key, JSON.stringify(next)); } catch { setUyari('İlerleme bu tarayıcıda kaydedilemiyor.'); } return next; });
  const sifirla = () => {
    try { localStorage.removeItem(key); }
    catch { setUyari('İlerleme sıfırlanamadı. Tarayıcı depolama iznini kontrol edip yeniden dene.'); return; }
    setDurum({});
    setAk(0);
    setUyari('');
    setSifirlaAcik(false);
    setSifirlama(v => v + 1);
    setParams({ bolum: 'on' }, { replace: true });
  };
  const seed = `${user?.id || 'anon'}:${paket.id}:v2:r3`;
  useEffect(() => { document.querySelector('.kp-v2-ana')?.scrollIntoView({ block: 'start' }); }, [bolum]);
  const tamam = d => d.bloklar.every((_, i) => durum[d.id]?.[i] !== undefined);
  const asilSet = paket.sinavSeti.duzeyler.flatMap(d => d.sorular);
  const ikizSet = paket.sinavSeti.duzeyler.flatMap(d => paket.tipCalismalari.filter(t => t.bagimsiz.duzey === d.duzey && t.ikiz).map(t => t.ikiz));
  const sets = tur >= 2 ? yeniSet : tur === 1 && ikizSet.length === asilSet.length ? ikizSet : asilSet;
  const setDone = sets.every(q => durum.set?.[q.id] !== undefined);
  const setPass = sinavGecisi(sets, durum.set || {}).gecti;
  const error = dogrulaV2(paket);
  if (error.length) return <p role="alert">İçerik yüklenemedi: {error.join(', ')}</p>;
  const nav = [['ak', 'Ön koşullar · Araç kutusu'], ['on', 'Ön test'], ...paket.duraklar.map((d, i) => [d.id, `${i + 1}. ${d.baslik}`]), ['tip', 'İlk hamle'], ['set', 'Düzeyli alıştırma'], ['osym', 'Düzey 4 · ÖSYM'], ['karma', 'Karışık tur'], ['son', 'Son test'], ['gercek', 'Gerçek sorular'], ['tekrar', 'Tekrar ve kaynak']];
  const git = id => {
    yaz('_bolum', id);
    setParams({ bolum: id });
  };
  const d = paket.duraklar.find(d => d.id === bolum);
  const active = nav.some(([id]) => id === bolum) ? bolum : 'on';
  return <SoruDeposu key={sifirlama} anindaCevap={paket.id === 'fizik-hareket'} degerler={durum._sorular || {}} yaz={(id, update) => yaz('_sorular', prev => ({ ...prev, [id]: update(prev?.[id]) }))}><article className="kp-sayfa"><div className="kp-gezin"><Link to="/konuyu-ogrenelim/harita">← Konu haritası</Link>
    <Link to="/interaktif-ogrenme/fizik/hareket"
      state={{ lessonReturn: location.pathname + location.search }}>Hareket laboratuvarı</Link>{paket.id === 'fizik-hareket' && <button type="button" className="btn btn-secondary" onClick={() => setSifirlaAcik(true)}>İlerlemeyi sıfırla</button>}</div>{uyari && !sifirlaAcik && <p role="alert">{uyari}</p>}{sifirlama > 0 && <p role="status">Hareket ilerlemen sıfırlandı. Yeniden başlayabilirsin.</p>}
    {sifirlaAcik && <Modal title="Hareket ilerlemesini sıfırla" onClose={() => setSifirlaAcik(false)} footer={<><button type="button" className="btn btn-secondary" onClick={() => setSifirlaAcik(false)}>Vazgeç</button><button type="button" className="btn btn-primary" onClick={sifirla}>Sıfırla ve yeniden başla</button></>}>
      <p>Bu tarayıcıda hesabına ait Hareket cevapları, test sonuçları, etkinlik ve araç kutusu ilerlemesi sıfırlanacak.</p><p>Diğer konuların ilerlemesi ve bankadaki gerçek soru deneme geçmişin korunur.</p>{uyari && <p role="alert">{uyari}</p>}
    </Modal>}
    <div className="kp-duzen"><aside className="kp-v2-yan"><header className="kp-ust kp-v2-banner"><h1>{paket.baslik}</h1><p className="kp-onay">Öğretmen kontrolü bekliyor</p></header><nav className="kp-yol" aria-label="Konu bölümleri">{nav.map(([id, ad]) => <button key={id} type="button" aria-current={active === id ? 'step' : undefined} onClick={() => git(id)}>{ad}{paket.duraklar.some(d => d.id === id && tamam(d)) ? ' ✓' : ''}</button>)}</nav></aside>
      <main className="card kp-kart kp-v2-ana" key={active}>
        {['on', 'son'].includes(active) ? <Test form={paket.kavramTesti[active]} id={active} durum={durum} yaz={yaz} tohum={seed} />
        : active === 'ak' ? <><h2>Ön koşullar</h2><div className="kp-v2-kontroller">{araclar.map((a, i) => <button key={a.id} className="btn btn-secondary" onClick={() => setAk(i)}>{a.id}{durum.ak?.[a.id] ? ' ✓' : ''}</button>)}</div><Onkosul key={ak} ders={araclar[ak]} tamam={durum.ak?.[araclar[ak].id]} onDone={() => yaz('ak', { ...durum.ak, [araclar[ak].id]: true })} tohum={`${seed}:${ak}`} /></>
        : active === 'tip' ? <><h2>İlk hamleyi seç</h2><Calisma sorular={paket.tipCalismalari.map(t => t.tani)} id="tip" durum={durum} yaz={yaz} tohum={seed} tani /></>
        : active === 'set' ? <><h2>Düzeyli alıştırma</h2><p>İlk denemede en az %80 ve her tipten doğru gerekir. Bu set, çalışılmış senaryolardan oluşur.</p><SoruAlani id={`set:tur${tur}`}><Calisma key={tur} sorular={sets} id="set" durum={durum} yaz={yaz} tohum={`${seed}:tur${tur}`} tur={tur} /></SoruAlani>{setDone && !setPass && tur >= 2 && <p role="status">Bu dersteki üç form tamamlandı. Gerekçelere dön veya <Link to="/calisma/yeni">yeni sorular çöz</Link>.</p>}{setDone && !setPass && tur < 2 && <button className="btn btn-secondary" onClick={() => { yaz('_setGecmisi', prev => [...(prev || []), { tur, cevaplar: durum.set, zaman: Date.now() }]); yaz('set', {}); yaz('_setTur', tur + 1); }}>Gerekçeleri inceleyip yeni tur başlat</button>}</>
        : active === 'osym' ? <Duzey4 sorular={sorular} durum={durum} yaz={yaz} />
        : active === 'karma' ? <><h2>Karışık tur</h2><SoruAlani id="karma">{paket.karma.map((q, i) => <SoruAlani key={q.id} id={q.id}><KarmaOge oge={q} sira={i} tipler={paket.tipler} onSonuc={ilk => yaz('karma', prev => ({ ...prev, [q.id]: prev?.[q.id] ?? ilk }))} /></SoruAlani>)}</SoruAlani>{paket.yanilgilar.filter(y => ['Y2', 'Y11', 'Y13'].includes(y.kod)).map(y => <V2Soru key={y.kod} oge={y.yenidenSina.soru} tohum={`${seed}:${y.kod}`} onDone={() => yaz('gecikmeli', prev => ({ ...prev, [y.kod]: true }))} />)}</>
        : active === 'gercek' ? <Gercek paket={paket} sorular={sorular} tip={params.get('tip')}
          ayrilanlar={AYRILAN_OSYM.every(k => durum.osym?.[k] !== undefined) ? [] : AYRILAN_OSYM} />
        : active === 'tekrar' ? <Tekrar paket={{ ...paket, tekrar: paket.tekrar.map(k => ({ soru: k.on, cevap: k.arka })) }} />
        : <DurakV2 key={active} ilkAdim={params.has('adim') ? Number(params.get('adim')) - 1 : undefined}
          dersAdresi={`/konuyu-ogrenelim/ogren/${paket.id}?bolum=${encodeURIComponent(active)}`} d={d || paket.duraklar.find(d => d.id === active)} paket={paket} sorular={sorular} motor={motor} durum={durum} yaz={yaz} tohum={seed} onGercek={tip => setParams({ bolum: 'gercek', tip })} sonrakiBolum={nav[nav.findIndex(([id]) => id === active) + 1]?.[1]} onBolum={() => git(nav[nav.findIndex(([id]) => id === active) + 1][0])} />}
        {!d && <footer className="kp-gezin"><span /><button type="button" className="btn btn-primary" disabled={!nav[nav.findIndex(([id]) => id === active) + 1]} onClick={() => git(nav[nav.findIndex(([id]) => id === active) + 1][0])}>Sonraki bölüm →</button></footer>}
      </main></div></article></SoruDeposu>;
}
