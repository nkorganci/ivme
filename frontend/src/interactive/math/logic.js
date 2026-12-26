// Önermeler cebiri: sembolik ifade → doğruluk değeri ve KaTeX yazımı.
// İfade: 'p' | 0 | 1 | ['degil', x] | ['ve' | 'veya' | 'yada' | 'ise' | 'denk', x, y].
import { ek, int, pick, quiz, shuffle, until } from './make.js';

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

// ---------- İki mantık konusunun ortak soru parçaları ----------
export const PQR = ['p', 'q', 'r'];
export const ROWS = envs(PQR);
export const triple = (e) => PQR.map((n) => +e[n]).join(', ');
/** Harfi bazen değiliyle değiştirir. */
export const lit = (rng, x, share = 0.4) => (rng() < share ? not(x) : x);

/** Beş ifadeden yalnız biri istenen değerdedir; şıkları ve gerekçeleri kurar. */
export function oneOf(rng, env, want, make) {
  const right = until(rng, make, (x) => truth(x, env) === want);
  const wrong = [];
  while (wrong.length < 4) { const x = until(rng, make, (y) => truth(y, env) !== want && ![right, ...wrong].some((z) => form(z) === form(y))); wrong.push(x); }
  return { right: `$${form(right)}$`, wrong: wrong.map((x) => [`$${form(x)}$`, `$${form(x, env)} \\equiv ${+truth(x, env)}$.`]), work: `$${form(right)}$ için $${form(right, env)} \\equiv ${+want}$.` };
}

const COLORS = { Kırmızı: 'kırmızıdır', Mavi: 'mavidir', Yeşil: 'yeşildir' };
/** p: renk, q: çift, r: eşikten büyük. f istenen değerdeyken kart hangisi olabilir? */
export function cardQuiz(rng, f, want) {
  const cut = int(rng, 4, 6); const color = pick(rng, Object.keys(COLORS));
  const cards = shuffle(rng, Object.keys(COLORS).flatMap((k) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ name: `${k} ${n}`, env: { p: k === color, q: n % 2 === 0, r: n > cut } }))));
  const good = cards.find((x) => truth(f, x.env) === want); const bad = cards.filter((x) => truth(f, x.env) !== want);
  const wrong = bad.filter((x, i) => bad.findIndex((y) => triple(y.env) === triple(x.env)) === i).concat(bad).slice(0, 4);
  const only = ROWS.filter((e) => truth(f, e) === want).length === 1; const { p, q, r } = good.env;
  return quiz(rng, {
    stem: `Bir kart için $p$: “Kart ${COLORS[color]}.”, $q$: “Üzerindeki sayı çifttir.”, $r$: “Üzerindeki sayı ${ek(cut, 'den')} büyüktür.” önermeleri veriliyor. $${form(f)} \\equiv ${+want}$ olduğuna göre kart hangisi olabilir?`, right: good.name,
    wrong: wrong.map((x) => [x.name, `Bu kartta $${form(f, x.env)} \\equiv ${+!want}$.`]),
    solution: [`${only ? 'Tek durum' : good.name}: $p \\equiv ${+p}$, $q \\equiv ${+q}$, $r \\equiv ${+r}$.`, `${only ? `Uyan kart ${good.name}: ` : ''}$${form(f, good.env)} \\equiv ${+want}$.`], data: { f: form(f), color, cut, want: +want },
  });
}
