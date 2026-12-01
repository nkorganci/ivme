import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { usePageTitle } from '../hooks.js';
import AuthCard from '../components/AuthCard.jsx';
import { Field } from '../components/Field.jsx';
import { Alert } from '../components/States.jsx';

export default function Register() {
  const { user, register, refreshUser } = useAuth();
  usePageTitle('Kayıt');
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '', confirm: '', category: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [localLink, setLocalLink] = useState('');

  const link = new URLSearchParams(location.hash.slice(1));
  const signupToken = link.get('kayit');
  const existingToken = link.get('dogrula');

  async function verify(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (existingToken) await api.post('/api/auth/email-verification/confirm', { token: existingToken });
      else {
        const result = await api.post('/api/auth/email-verification', { email: form.email.trim() });
        if (result?.localLink) {
          setLocalLink(result.localLink);
          return;
        }
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!existingToken || !submitted || !user) return;
    refreshUser().catch(() => {});
  }, [existingToken, submitted, user?.id, refreshUser]);

  if (user && !existingToken) return <Navigate to={from} replace />;
  if (!signupToken || existingToken) return (
    <AuthCard title="E-posta doğrulama" footer={<Link to={user ? "/eposta-dogrula" : "/giris"}>{user ? "Hesabıma dön" : "Giriş yap"}</Link>}>
      {localLink && !signupToken && !existingToken
        ? <p>Yerel ortamda kayda devam etmek için <Link to={localLink}>doğrulama bağlantısını aç</Link>.</p>
        : submitted ? <Alert type="success">{existingToken
        ? 'E-posta adresin doğrulandı.'
        : 'Adres yeni kayıt için uygunsa doğrulama bağlantısı e-posta kutuna ulaşacak.'}</Alert>
        : <form onSubmit={verify}>
          {!existingToken && <Field label="E-posta" type="email" autoComplete="email" required
            value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />}
          {error && <Alert type="error">{error}</Alert>}
          <button className="btn btn-primary btn-block" disabled={busy}>
            {existingToken ? 'Adresimi doğrula' : 'Doğrulama bağlantısı gönder'}
          </button>
        </form>}
    </AuthCard>
  );

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    const username = form.username.trim();
    if (!/^[\p{L}\p{N}_.-]{3,30}$/u.test(username)) next.username = 'Kullanıcı adı 3–30 karakter olmalı (harf, rakam, _ . -).';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Geçerli bir e-posta adresi gir.';
    if (!['STUDENT', 'PARENT', 'TEACHER'].includes(form.category)) next.category = 'Hesap kategorisi seçmelisin.';
    if (!form.phone.trim()) next.phone = 'Cep telefonu gerekli.';
    if (form.password.length < 8) next.password = 'Şifre en az 8 karakter olmalı.';
    else if (new TextEncoder().encode(form.password).length > 72) next.password = 'Şifre en fazla 72 bayt olmalı.';
    if (form.confirm !== form.password) next.confirm = 'Şifreler eşleşmiyor.';
    setErrors(next);
    setError('');
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await register(username, form.email.trim(), form.phone.trim(), form.password, form.category, signupToken);
      setSubmitted(true);
      setForm({ username: '', email: '', phone: '', password: '', confirm: '', category: '' });
    } catch (err) {
      setErrors(err.fields);
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title={submitted ? 'Kaydınız alındı' : 'Kayıt ol'}
      footer={
        <>
          <Link to="/kayit">Yeni doğrulama bağlantısı iste</Link>{' · '}<Link to="/giris" state={location.state}>Giriş yap</Link>
        </>
      }
    >
      {submitted ? <Alert type="success">Kaydınız alındı. Yönetici onayı verildikten sonra sisteme giriş yapabilirsiniz.</Alert> : <form onSubmit={submit} noValidate>
        <Field as="select" label="Hesap kategorisi" value={form.category} onChange={set('category')} required error={errors.category}>
          <option value="">Seçiniz</option>
          <option value="STUDENT">Öğrenci</option>
          <option value="PARENT">Veli</option>
          <option value="TEACHER">Öğretmen</option>
        </Field>
        <Field label="Kullanıcı adı" autoComplete="username" autoFocus value={form.username} onChange={set('username')} error={errors.username} />
        <Field label="E-posta" type="email" autoComplete="email" hint="Doğrulama bağlantısını aldığın adresi gir." value={form.email} onChange={set('email')} error={errors.email} />
        <Field label="Cep telefonu" type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx veya +90…" hint="Numara şu anda SMS ile doğrulanmıyor ve giriş için kullanılmıyor." value={form.phone} onChange={set('phone')} error={errors.phone} />
        <Field
          label="Şifre"
          type="password"
          autoComplete="new-password"
          hint="En az 8 karakter; daha uzun bir şifre tercih et."
          value={form.password}
          onChange={set('password')}
          error={errors.password}
        />
        <Field label="Şifre (tekrar)" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} />
        {error && !Object.keys(errors).length && <Alert type="error">{error}</Alert>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Kayıt yapılıyor…' : 'Kayıt ol'}
        </button>
      </form>}
    </AuthCard>
  );
}
