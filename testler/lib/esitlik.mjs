// Metindeki sayısal eşitlikleri hesaplar: $a = b$ ve $a \approx b$ yazımında iki yan da yalnız sayıysa değerleri tutuyor mu?
// Harf ya da tanınmayan komut içeren ifade atlanır; bu yüzden "sorun yok" yalnız hesaplanabilen eşitlikler için geçerlidir.

const CLOSE = { '(': ')', '{': '}', '[': ']' };
const SPACE = /\\left|\\right|\\,|\\;|\\!|\\:|~|\\displaystyle/g;

/** Yalnız sayılardan oluşan TeX ifadesinin değeri; hesaplanamıyorsa null. */
export function value(tex) {
  const s = tex.replace(SPACE, '').replaceAll('{,}', '.').replace(/\\[dt]frac/g, '\\frac').replace(/\\cdot|\\times/g, '*').replace(/\\div/g, '/').replaceAll('−', '-').replaceAll('\\%', '%');
  if ((s.match(/:/g) ?? []).length > 1) return null; // 2 : 4 : 5 bir orandır, art arda bölme değil
  let i = 0;
  const peek = () => { while (s[i] === ' ') i += 1; return s[i]; };
  const fail = () => { throw Error('sayı değil'); };
  const next = (name) => { peek(); if (!s.startsWith(name, i)) return false; i += name.length; return true; };
  const closed = (mark) => { const v = sum(); if (!next(mark)) fail(); return v; };
  // \dfrac12 ve 2^3 yazımında ayraçsız tek rakam alınır.
  const group = () => { if (next('{')) return closed('}'); if (/\d/.test(peek() ?? '')) { i += 1; return Number(s[i - 1]); } return atom(); };
  function atom() {
    const c = peek();
    if (c === undefined) return fail();
    if (/\d/.test(c)) { const [digits] = /^\d+(\.\d+)?/.exec(s.slice(i)); i += digits.length; return Number(digits); }
    if (CLOSE[c]) { i += 1; return closed(CLOSE[c]); }
    if (next('|')) return Math.abs(closed('|'));
    if (next('\\frac')) { const top = group(); return top / group(); }
    if (next('\\sqrt')) { const n = next('[') ? closed(']') : 2; const v = group(); return v < 0 && n % 2 ? -((-v) ** (1 / n)) : v ** (1 / n); }
    if (next('\\pi')) return Math.PI;
    if (next('\\binom')) { const n = group(); const k = group(); let v = 1; for (let j = 1; j <= k; j += 1) v = (v * (n - k + j)) / j; return v; }
    return fail();
  }
  function power() {
    let v = atom();
    for (;;) {
      if (next('^')) { if (s.slice(i).trimStart().startsWith('\\circ')) fail(); v **= group(); } else if (next('!')) { let f = 1; for (let k = 2; k <= v; k += 1) f *= k; v = f; } else if (next('%')) v /= 100; else return v;
    }
  }
  const signed = () => (next('-') ? -signed() : next('+') ? signed() : power());
  function product() {
    let v = power();
    for (;;) {
      const c = peek();
      if (next('*')) v *= signed(); else if (next('/') || next(':')) v /= signed(); else if (c === '(' || ['\\sqrt', '\\frac', '\\pi'].some((name) => s.startsWith(name, i))) v *= power(); else return v;
    }
  }
  function sum() {
    let v = next('-') ? -product() : (next('+'), product());
    for (;;) { if (next('+')) v += product(); else if (next('-')) v -= product(); else return v; }
  }
  try { const v = sum(); return peek() === undefined && Number.isFinite(v) ? v : null; } catch { return null; }
}

const BREAK = /^(\\approx|\\neq|\\ne|\\leq|\\geq|\\le(?![a-z])|\\ge(?![a-z])|\\Rightarrow|\\Leftrightarrow|\\to|\\implies|\\quad|\\text|\\equiv|\\in|\\cup|\\land|\\lor|[=<>;,])/;
/** Formülü en dıştaki =, ≈, <, ok ve virgüllerden böler: [[önündeki işaret, parça], …]. */
function split(tex) {
  const out = []; let depth = 0; let start = 0; let op = '';
  for (let i = 0; i < tex.length; i += 1) {
    if ('({['.includes(tex[i])) depth += 1; else if (')}]'.includes(tex[i])) depth -= 1;
    if (depth) continue;
    const mark = BREAK.exec(tex.slice(i))?.[0];
    if (!mark || ((mark === ',' || mark === ';') && tex[i - 1] === '\\')) continue;
    out.push([op, tex.slice(start, i)]); op = mark; i += mark.length - 1; start = i + 1;
  }
  return [...out, [op, tex.slice(start)]];
}

const decimals = (tex) => /\{,\}(\d+)/.exec(tex)?.[1].length ?? 0;
/** Metindeki hesaplanabilen eşitlikler: [{ text, a, b, ok }]. ≈ için yuvarlama payı bırakılır. */
export function equalities(text) {
  const out = [];
  for (const [, , tex] of text.matchAll(/(\$\$?)([^$]+)\1/g)) {
    const list = split(tex);
    for (let k = 1; k < list.length; k += 1) {
      const [op, right] = list[k]; const left = list[k - 1][1];
      if (op !== '=' && op !== '\\approx') continue;
      const [a, b] = [value(left), value(right)];
      if (a === null || b === null) continue;
      const gap = Math.abs(a - b); const size = Math.max(1, Math.abs(a), Math.abs(b));
      const rounding = 0.51 * 10 ** -(decimals(right) || decimals(left)) * (decimals(left) ? 6 : 1);
      out.push({ text: `${left.trim()} ${op} ${right.trim()}`, a, b, ok: op === '=' ? gap <= 1e-7 * size : gap <= Math.max(rounding, 0.03 * size) });
    }
  }
  return out;
}
