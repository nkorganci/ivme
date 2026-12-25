// Önermeler cebiri: sembolik ifade → doğruluk değeri ve KaTeX yazımı.
// İfade: 'p' | 0 | 1 | ['degil', x] | ['ve' | 'veya' | 'yada' | 'ise' | 'denk', x, y].
const OPS = {
  ve: ['\\wedge', (a, b) => a && b],
  veya: ['\\vee', (a, b) => a || b],
  yada: ['\\veebar', (a, b) => a !== b],
  ise: ['\\Rightarrow', (a, b) => !a || b],
  denk: ['\\Leftrightarrow', (a, b) => a === b],
};
export const symbol = (name) => OPS[name][0];
export const not = (x) => ['degil', x];
/** Değili alınmış harfi harfe, harfi değiline çevirir. */
export const flip = (x) => (Array.isArray(x) && x[0] === 'degil' ? x[1] : not(x));

export function truth(x, env) {
  if (typeof x === 'string') return Boolean(env[x]);
  if (!Array.isArray(x)) return Boolean(x);
  const [name, a, b] = x;
  return name === 'degil' ? !truth(a, env) : OPS[name][1](truth(a, env), truth(b, env));
}

/** KaTeX; env verilirse harflerin (ve değillerinin) yerine 0/1 yazılır. */
export function form(x, env) {
  if (!Array.isArray(x)) return env && typeof x === 'string' ? String(+truth(x, env)) : String(x);
  const [name, a, b] = x;
  if (name === 'degil') return Array.isArray(a) ? `(${form(a, env)})'` : env ? String(+truth(x, env)) : `${a}'`;
  const side = (y) => (Array.isArray(y) && y[0] !== 'degil' ? `(${form(y, env)})` : form(y, env));
  return `${side(a)} ${OPS[name][0]} ${side(b)}`;
}

/** Doğruluk tablosunun satırları; 1’ler önce. */
export const envs = (names) => names.reduce((rows, name) => rows.flatMap((row) => [{ ...row, [name]: true }, { ...row, [name]: false }]), [{}]);
export const same = (x, y, names) => envs(names).every((e) => truth(x, e) === truth(y, e));
