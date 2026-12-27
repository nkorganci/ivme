// Laboratuvar kaydını hesap yerine tarayıcının kendi deposunda tutar; gerçek öğrenci kaydı oluşmaz.
// Sahte hesap localStorage['sahte-laboratuvar'] içindedir: { topics: { konu: { state, revision } }, delay: ms, status: hata kodu }.
// window.__labClosed doğruyken hiçbir istek kabul edilmez: sayfa kapanırken bellekteki eski kayıt geri yazılmasın.
export const ACCOUNT = 'sahte-laboratuvar';
export async function labFixture(b) {
  await b.cdp('Page.addScriptToEvaluateOnNewDocument', { source: `(() => {
    const PATH = '/api/math-lab/progress', original = window.fetch.bind(window);
    const read = () => ({ topics: {}, ...JSON.parse(localStorage.getItem('${ACCOUNT}') ?? '{}') });
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
    window.fetch = async (input, init = {}) => {
      const path = new URL(typeof input === 'string' ? input : input.url, location.origin).pathname;
      if (!path.startsWith(PATH)) return original(input, init);
      const { delay } = read();
      if (delay) await new Promise((go) => setTimeout(go, delay));
      const account = read();
      if (account.status || window.__labClosed) return reply({ message: 'Sınama hatası' }, account.status || 503);
      if (init.method !== 'PUT') return reply({ topics: account.topics });
      const topic = path.slice(PATH.length + 1), { state, revision } = JSON.parse(init.body), old = account.topics[topic]?.revision ?? 0;
      if (revision !== old) return reply({ message: 'Sürüm eski' }, 409);
      account.topics[topic] = { state, revision: old + 1 };
      localStorage.setItem('${ACCOUNT}', JSON.stringify(account));
      return reply({ revision: old + 1 });
    };
  })()` });
}
