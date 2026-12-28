import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import StudentAccountBanner from './components/StudentAccountBanner.jsx';
import DevAccountSwitcher from './components/DevAccountSwitcher.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import { Loading } from './components/States.jsx';
import StudentTrackingPortal from './pages/StudentTrackingPortal.jsx';
import { useAuth } from './auth.jsx';
import VerifyAccountEmail from './pages/VerifyAccountEmail.jsx';
import ExamTrackGate from './components/ExamTrackGate.jsx';

const AdultHome = lazy(() => import('./pages/AdultHome.jsx'));
const Home = lazy(() => import('./pages/Home.jsx'));
const Recommendations = lazy(() => import('./pages/Recommendations.jsx'));
const QuestionCollection = lazy(() => import('./pages/QuestionCollection.jsx'));
const QuestionDetail = lazy(() => import('./pages/QuestionDetail.jsx'));
const StudyNew = lazy(() => import('./pages/StudyNew.jsx'));
const PracticeSession = lazy(() => import('./pages/PracticeSession.jsx'));
const UnfinishedStudies = lazy(() => import('./pages/UnfinishedStudies.jsx'));
const Exam = lazy(() => import('./pages/Exam.jsx'));
const ExamResult = lazy(() => import('./pages/ExamResult.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Feedback = lazy(() => import('./pages/Feedback.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));
const Operator = lazy(() => import('./pages/Operator.jsx'));
const StudentTracking = lazy(() => import('./pages/StudentTracking.jsx'));
const MathTutoring = lazy(() => import('./pages/MathTutoring.jsx'));
const Curriculum = lazy(() => import('./pages/Curriculum.jsx'));
const PdfBankAudit = lazy(() => import('./pages/PdfBankAudit.jsx'));
const TeacherReview = lazy(() => import('./pages/TeacherReview.jsx'));
const TytTrials = lazy(() => import('./pages/TytTrials.jsx'));
const AytTrials = lazy(() => import('./pages/AytTrials.jsx'));
const SourceNotes = lazy(() => import('./pages/SourceNotes.jsx'));
const SourceLabels = lazy(() => import('./pages/SourceLabels.jsx'));
const LearningResources = lazy(() => import('./pages/LearningResources.jsx'));
const TopicPdfViewer = lazy(() => import('./pages/TopicPdfViewer.jsx'));
const Tutor = lazy(() => import('./pages/Tutor.jsx'));
const TutorSession = lazy(() => import('./pages/TutorSession.jsx'));
const TutorReview = lazy(() => import('./pages/TutorReview.jsx'));
const InteractiveLearning = lazy(() => import('./pages/InteractiveLearning.jsx'));
const InteractiveUnit = lazy(() => import('./pages/InteractiveUnit.jsx'));
const LearnSection = lazy(() => import('./learn/LearnSection.jsx'));
const DenemeAnalizi = lazy(() => import('./pages/DenemeAnalizi.jsx'));

function ResourceLibraryRedirect() {
  const location=useLocation();
  return <Navigate to={'/konular-ve-kaynaklar'+location.search+location.hash} replace/>;
}
function LegacyPracticeBankRedirect() {
  const { search, hash } = useLocation();
  return <Navigate to={'/soru-bankasi'+search+hash} replace/>;
}
function LegacyPdfLibraryRedirect() {
  const {search,hash}=useLocation();const params=new URLSearchParams(search);
  if(params.has('kind'))params.set('pdfKind',params.get('kind'));
  params.set('kind','PDF');
  return <Navigate to={'/konular-ve-kaynaklar?'+params+hash} replace/>;
}
function LegacyNoteLibraryRedirect() {
  const {search,hash}=useLocation();const params=new URLSearchParams(search);
  if(['konu','kalip','baslik'].some(key=>params.has(key)))return <Navigate to={'/kaynakli-ders-notlari/tyt-turkce'+search+hash} replace/>;
  params.set('kind','NOTE');
  return <Navigate to={'/konular-ve-kaynaklar?'+params+hash} replace/>;
}

function RoleHome() {
  const { user } = useAuth();
  if (user?.role === 'ADMIN') return <Navigate to="/yonetim" replace />;
  if (user?.role === 'OPERATOR') return <Navigate to="/icerik-bakimi" replace />;
  if (['TEACHER', 'PARENT'].includes(user?.role)) return <AdultHome />;
  return <ExamTrackGate><Home /></ExamTrackGate>;
}

/** Eski /sorular adresi: sorgu dizesi korunarak çıkmış sorulara yönlenir. */
function OldQuestions() {
  const { search } = useLocation();
  return <Navigate to={`/cikmis-sorular${search}`} replace />;
}

/** Eski başlatma bağlantıları konu PDF'si kapsamını koruyarak ortak ekrana açılır. */
function OldStudyNew({ exam }) {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  if (exam) params.set('mode', 'sinav');
  else params.delete('mode');
  const query = params.toString();
  return <Navigate to={`/calisma/yeni${query ? `?${query}` : ''}`} replace />;
}

export default function App() {
  const loginPage = useMatch('/giris');
  return (
    <>{!loginPage && <DevAccountSwitcher />}<Suspense fallback={<Loading text="Sayfa yükleniyor…" />}><Routes>
      <Route path="/giris" element={<Login />} />
      <Route path="/kayit" element={<Register />} />
      <Route path="/eposta-dogrula" element={<VerifyAccountEmail />} />

      <Route element={<RequireAuth />}>
        {/* Sınav ekranı kendi üst çubuğunu kullanır, sol menüsü yoktur. */}
        <Route element={<RequireAuth student />}>
          <Route path="/sinav/:id" element={<><StudentAccountBanner /><Exam /></>} />
        </Route>

        <Route element={<Layout />}>
          <Route index element={<RoleHome />} />
          <Route element={<RequireAuth student />}>
            {/* Ortak menünün içerik sayfaları seçilen sınava (YKS, KPSS...) göre açılır. */}
            <Route element={<ExamTrackGate />}>
              <Route path="/konular-ve-kaynaklar" element={<Suspense fallback={<Loading text="Kaynaklar yükleniyor…" />}><LearningResources /></Suspense>} />
              <Route path="/kaynakli-ders-notlari/:subjectId" element={<Suspense fallback={<Loading text="Kaynaklı ders notları yükleniyor…" />}><SourceNotes /></Suspense>} />
              <Route path="/kaynakli-ders-notlari/etiketler" element={<Suspense fallback={<Loading text="Soru etiketleri yükleniyor…" />}><SourceLabels /></Suspense>} />
              <Route path="/dersler-ve-konular" element={<Suspense fallback={<Loading text="Dersler ve konular yükleniyor…" />}><Curriculum /></Suspense>} />
              <Route path="/dersler-ve-konular/pdf-envanteri" element={<Suspense fallback={<Loading text="PDF envanteri yükleniyor…" />}><PdfBankAudit /></Suspense>} />
              <Route path="/cikmis-sorular" element={<QuestionCollection key="CIKMIS" bank="CIKMIS" />} />
              <Route path="/soru-bankasi" element={<QuestionCollection key="OGM" bank="OGM" />} />
              <Route path="/pratik-2" element={<LegacyPracticeBankRedirect />} />
              <Route path="/calisma/yeni" element={<StudyNew />} />
              <Route path="/calisma/yarim-kalan" element={<UnfinishedStudies />} />
              <Route path="/gecmis" element={<History />} />
              <Route path="/akilli-ogretmen" element={<Suspense fallback={<Loading text="Akıllı Öğretmen yükleniyor…" />}><Tutor /></Suspense>} />
              <Route path="/oneriler" element={<Recommendations />} />
            </Route>
            <Route path="/kaynak-kutuphanesi" element={<ResourceLibraryRedirect />} />
            <Route path="/kaynakli-ders-notlari" element={<LegacyNoteLibraryRedirect />} />
            <Route path="/sorular" element={<OldQuestions />} />
            <Route path="/konu-anlatimlari" element={<LegacyPdfLibraryRedirect />} />
            <Route path="/konu-anlatimlari/:id" element={<Suspense fallback={<Loading text="PDF görüntüleniyor…" />}><TopicPdfViewer /></Suspense>} />
            <Route path="/soru/:code" element={<QuestionDetail />} />
            <Route path="/sinav/yeni" element={<OldStudyNew exam />} />
            <Route path="/pratik/yeni" element={<OldStudyNew />} />
            <Route path="/pratik/:id" element={<PracticeSession />} />
            <Route path="/sinav/:id/sonuc" element={<ExamResult />} />
            <Route path="/ilerleme" element={<Navigate to="/dersler-ve-konular?tab=konular" replace />} />
            <Route path="/ogrenci-takip" element={<StudentTrackingPortal />}>
              <Route index element={<StudentTracking />} />
              <Route path="matematik-ozel-ders" element={<MathTutoring />} />
              <Route element={<ExamTrackGate />}>
                <Route path="tyt-denemeleri" element={<Suspense fallback={<Loading text="TYT denemeleri yükleniyor…" />}><TytTrials /></Suspense>} />
                <Route path="ayt-denemeleri" element={<Suspense fallback={<Loading text="AYT denemeleri yükleniyor…" />}><AytTrials /></Suspense>} />
              </Route>
            </Route>
            <Route path="/akilli-ogretmen/:code" element={<Suspense fallback={<Loading text="Öğretim oturumu yükleniyor…" />}><TutorSession /></Suspense>} />
            {/* İnteraktif Öğrenme sınav seçiminden bağımsızdır; ünite içeriği ön yüzde tanımlıdır. */}
            <Route path="/interaktif-ogrenme" element={<Suspense fallback={<Loading text="İnteraktif Öğrenme yükleniyor…" />}><InteractiveLearning /></Suspense>} />
            <Route path="/interaktif-ogrenme/:subjectId/:unitId" element={<Suspense fallback={<Loading text="Laboratuvar yükleniyor…" />}><InteractiveUnit /></Suspense>} />
            {/* Konuyu Öğrenelim: TYT–AYT Matematik öğrenme motoru; sınav seçiminden bağımsızdır. */}
            <Route path="/konuyu-ogrenelim/*" element={<Suspense fallback={<Loading text="Konuyu Öğrenelim yükleniyor…" />}><LearnSection /></Suspense>} />
            <Route path="/deneme-analizi" element={<DenemeAnalizi />} />
            <Route path="/geri-bildirim" element={<Feedback />} />
          </Route>
          <Route path="/hesap" element={<Account />} />
          <Route element={<RequireAuth admin />}>
            <Route path="/yonetim" element={<Admin />} />
          </Route>
          <Route element={<RequireAuth operator />}>
            <Route path="/fizik-denetimi" element={<Navigate to="/ogretmen-dogrulamasi/fizik" replace />} />
            <Route path="/ogretmen-dogrulamasi" element={<Navigate to="/ogretmen-dogrulamasi/fizik" replace />} />
            <Route path="/ogretmen-dogrulamasi/:subjectId" element={<Suspense fallback={<Loading text="Öğretmen doğrulaması yükleniyor…" />}><TeacherReview /></Suspense>} />
            <Route path="/icerik-bakimi" element={<Operator />} />
            <Route path="/akilli-ogretmen-inceleme" element={<Suspense fallback={<Loading text="İnceleme yükleniyor…" />}><TutorReview /></Suspense>} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></Suspense></>
  );
}
