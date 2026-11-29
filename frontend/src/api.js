// fetch sarmalayıcı: JSON, CSRF başlığı, ApiError ve 204 desteği.
import { createReadCache } from './readCache.js';
import { applyCurriculumMetadata } from './curriculumNavigation.js';

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields || {};
  }
}

const csrfCookieName = import.meta.env?.VITE_CSRF_COOKIE_NAME || 'XSRF-TOKEN';

let onUnauthorized = null;
let accountIdentity = null;
export function setApiAccountIdentity(id) { accountIdentity = id; }
/** Oturum düştüğünde (401) çağrılacak işlevi kaydeder. */
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

function readCookie(name) {
  const hit = document.cookie.split('; ').find((c) => c.startsWith(name + '='));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
}

const DEFAULT_MESSAGES = {
  400: 'Gönderilen bilgiler geçersiz.',
  401: 'Oturumun sona erdi. Lütfen yeniden giriş yap.',
  403: 'Bu işlem için yetkin yok.',
  404: 'İstenen kayıt bulunamadı.',
  409: 'İşlem mevcut durumla çakışıyor.',
};

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  if (accountIdentity != null) headers['X-Ivme-User-Id'] = String(accountIdentity);
  const init = { method, credentials: 'same-origin', headers };

  if (method !== 'GET') {
    // Çerez henüz yoksa (ilk istek) sunucudan almak için hafif bir GET at.
    if (!readCookie(csrfCookieName)) {
      await fetch('/api/auth/me', { credentials: 'same-origin' }).catch(() => {});
    }
    const token = readCookie(csrfCookieName);
    if (token) headers['X-XSRF-TOKEN'] = token;
  }
  if (body instanceof FormData) {
    init.body = body; // Content-Type'ı tarayıcı sınır değeriyle birlikte kendisi koyar
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiError(0, 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.');
  }
  if (res.ok && method !== 'GET' && path !== '/api/auth/activity') {
    referenceReads.clear(); pendingReads.clear();
  }
  if (res.status === 204) return null;

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) {
    if (res.headers.get('X-Ivme-Account-Changed') === 'true') {
      window.location.reload();
      throw new ApiError(409, 'Hesap değişti. Sayfa yenileniyor.');
    }
    if (res.headers.get('X-Ivme-Email-Verification') === 'required' && window.location.pathname !== '/eposta-dogrula') {
      window.location.replace('/eposta-dogrula');
    }
    if (res.status === 401 && onUnauthorized && !path.startsWith('/api/auth/')) {
      // Oturum gerçekten düştüyse (me de 401 dönüyorsa) kullanıcıyı çıkış durumuna al.
      fetch('/api/auth/me', { credentials: 'same-origin' })
        .then((r) => r.status === 401 && onUnauthorized())
        .catch(() => {});
    }
    const message = data?.hata || DEFAULT_MESSAGES[res.status] || 'Beklenmeyen bir hata oluştu.';
    throw new ApiError(res.status, message, data?.alanlar);
  }
  return applyCurriculumMetadata(data);
}

/** Boş değerleri atlayarak sorgu dizesi üretir: {a:1,b:''} -> "?a=1" */
export function qs(params) {
  const sp = new URLSearchParams();
  Object.entries(params || {}).forEach(([k, v]) => {
    if(Array.isArray(v))v.filter(item=>item!==undefined && item!==null && item!=='').forEach(item=>sp.append(k,item));
    else if (v !== undefined && v !== null && v !== '') sp.set(k, v);
  });
  const s = sp.toString();
  return s ? '?' + s : '';
}

const pendingReads = createReadCache(path => request('GET', path), {ttl: 0, limit: 100});
const referenceReads = createReadCache(path => pendingReads.get(path));

export const api = {
  get: path => pendingReads.get(path),
  getReference: path => referenceReads.get(path),
  invalidateReferences: () => referenceReads.clear(),
  post: (path, body) => request('POST', path, body ?? {}),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path, body) => request('DELETE', path, body),
  upload: (path, formData) => request('POST', path, formData),
};

export const imageUrl = (id, version) => `/api/questions/${id}/image?v=${encodeURIComponent(`kirp-3-${version ?? ''}`)}`;
export const solutionImageUrl = (id) => `/api/questions/${id}/solution-image`;
export const qrUrl = (id, size = 200) => `/api/questions/${id}/qr?size=${size}`;
