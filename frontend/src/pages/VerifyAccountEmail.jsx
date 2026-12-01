import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import AuthCard from '../components/AuthCard.jsx';
import { Field } from '../components/Field.jsx';
import { Alert, Loading } from '../components/States.jsx';

export default function VerifyAccountEmail() {
  const { user, loading, logout, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [localLink, setLocalLink] = useState('');
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/giris" replace />;
  if (!user.emailVerificationRequired) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setStatus('');
    setError('');
    setLocalLink('');
    const fields = new FormData(event.currentTarget);
    try {
      const result = await api.post('/api/auth/email-verification/resend', editing ? {
        email: String(fields.get('email')).trim(),
        password: fields.get('password'),
      } : {});
      await refreshUser();
      setEditing(false);
      if (result?.localLink) setLocalLink(result.localLink);
      else setStatus('Gelen kutunu ve spam klasörünü kontrol et. Bağlantı ulaşmadıysa iki dakika sonra tekrar isteyebilirsin.');
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  }

  return <AuthCard title="E-posta adresini doğrula"
    footer={<button type="button" className="btn btn-secondary"
      onClick={() => logout().catch(reason => setError(reason.message))}>Çıkış yap</button>}>
    {localLink
      ? <p>Yerel ortamda <strong>{user.email}</strong> adresini doğrulamak için <Link to={localLink}>doğrulama bağlantısını aç</Link>.</p>
      : <p>İvme’ye devam etmek için <strong>{user.email}</strong> adresine gelen bağlantıyı aç.</p>}
    {status && <Alert type="success">{status}</Alert>}
    {error && <Alert type="error">{error}</Alert>}
    <form onSubmit={submit}>
      {editing && <>
        <Field label="Yeni e-posta adresi" name="email" type="email" autoComplete="email" required maxLength={254} />
        <Field label="Mevcut şifre" name="password" type="password" autoComplete="current-password" required />
      </>}
      <div className="quick">
        <button className="btn btn-primary" disabled={busy}>{editing ? 'Adresi değiştir ve gönder' : 'Bağlantıyı yeniden gönder'}</button>
        <button type="button" className="btn btn-secondary" disabled={busy}
          onClick={() => { setEditing(!editing); setError(''); }}>{editing ? 'Vazgeç' : 'E-posta adresini değiştir'}</button>
      </div>
    </form>
    <button type="button" className="btn btn-secondary"
      onClick={() => refreshUser().then(current => {
        if (current.emailVerificationRequired) setError('E-posta adresin henüz doğrulanmadı.');
      }).catch(reason => setError(reason.message))}>Doğrulamayı kontrol et</button>
  </AuthCard>;
}
