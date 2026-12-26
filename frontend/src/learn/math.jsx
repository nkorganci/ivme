import { Fragment } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

// Ders metni: hafif Markdown (paragraf, - madde, 1. sıralı, > not, **kalın**, *eğik*) ve KaTeX ($…$, $$…$$).
const cache = new Map();

function renderTex(tex, display) {
  const key = `${display ? 'D' : 'I'}${tex}`;
  if (!cache.has(key)) {
    let html;
    try {
      html = katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'htmlAndMathml' });
    } catch {
      html = null;
    }
    cache.set(key, html);
  }
  return cache.get(key);
}

function Tex({ tex, display = false }) {
  const html = renderTex(tex, display);
  if (html == null) return <code>{tex}</code>;
  const Tag = display ? 'div' : 'span';
  return <Tag className={display ? 'lr-math-display' : 'lr-math'} dangerouslySetInnerHTML={{ __html: html }} />;
}

const MATH = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;

function inlineMarkdown(text, keyBase) {
  const parts = [];
  const pattern = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|`([^`]+)`/g;
  let last = 0;
  let match;
  let i = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[1]) parts.push(<strong key={`${keyBase}b${i}`}>{match[1]}</strong>);
    else if (match[2]) parts.push(<em key={`${keyBase}i${i}`}>{match[2]}</em>);
    else parts.push(<code key={`${keyBase}c${i}`}>{match[3]}</code>);
    last = match.index + match[0].length;
    i += 1;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** Satır içi metin: matematik + kalın/eğik. Satır sonları <br> olur. */
export function MathText({ text, className = '' }) {
  const value = String(text ?? '');
  // Formül içeren kalın aralıklar (**$x$ eğim**) önce ayrılır; aksi hâlde formül ayrımı ** işaretlerini yalnız bırakır.
  const out = [];
  let last = 0;
  let k = 0;
  for (const bold of value.matchAll(/\*\*([^*]+?)\*\*/g)) {
    if (!bold[1].includes('$')) continue;
    if (bold.index > last) out.push(...mathRun(value.slice(last, bold.index), `s${k}`));
    out.push(<strong key={`b${k}`}>{mathRun(bold[1], `b${k}`)}</strong>);
    last = bold.index + bold[0].length;
    k += 1;
  }
  if (last < value.length) out.push(...mathRun(value.slice(last), `s${k}`));
  return <span className={className}>{out}</span>;
}

const BASE = '<span class="katex-base">';
/** Satır sonunda ekinden ayrılmayacak formül: kısa ya da KaTeX'in zaten bölmediği tek parça. */
const compact = (tex) => tex.length <= 14 || (renderTex(tex, false) ?? '').split(BASE).length < 3;
/** Uzun formülün [ilk parçası, ortası, son parçası]: bitişik ayraç, ek ya da noktalama yalnız uçtaki parçaya yapışır, formül yine satır sonunda bölünebilir. */
function pieces(tex) {
  const html = renderTex(tex, false);
  const second = html.indexOf(BASE, html.indexOf(BASE) + 1);
  const last = html.lastIndexOf(BASE);
  const open = '<span class="katex"><span class="katex-html" aria-hidden="true">';
  return [`${html.slice(0, second)}</span></span>`, last > second ? `${open}${html.slice(second, last)}</span></span>` : null, open + html.slice(last)]
    .map((part, i) => part && <span key={i} className="lr-math" dangerouslySetInnerHTML={{ __html: part }} />);
}

function mathRun(value, keyBase) {
  const out = [];
  let last = 0;
  let i = 0;
  for (const match of value.matchAll(MATH)) {
    const before = value.slice(last, match.index);
    const formula = <Tex key={`${keyBase}m${i}`} tex={match[1] ?? match[2]} display={!!match[1]} />;
    last = match.index + match[0].length;
    // Formüle bitişik ek ya da noktalama ($A$’nın, $x$,) alt satıra tek başına düşmez; önündeki ayraç ve tırnak da satır sonunda kalmaz.
    const lead = match[2] ? before.match(/[([“‘"'«]+$/)?.[0] ?? '' : '';
    const tail = match[2] ? value.slice(last).match(/^[^\s$*`]+/)?.[0] ?? '' : '';
    if (before.length > lead.length) out.push(...withBreaks(before.slice(0, before.length - lead.length), `${keyBase}t${i}`));
    const stay = (key, ...content) => <span key={`${keyBase}${key}${i}`} style={{ whiteSpace: 'nowrap' }}>{content}</span>;
    if (!lead && !tail) out.push(formula);
    else if (compact(match[2])) out.push(stay('g', lead, formula, tail));
    else {
      const [first, middle, end] = pieces(match[2]);
      out.push(stay('f', lead, first), <Fragment key={`${keyBase}h${i}`}>{middle}</Fragment>, stay('g', end, tail));
    }
    last += tail.length;
    i += 1;
  }
  if (last < value.length) out.push(...withBreaks(value.slice(last), `${keyBase}t${i}`));
  return out;
}

function withBreaks(text, keyBase) {
  return text.split('\n').flatMap((line, i, all) => {
    const items = inlineMarkdown(line, `${keyBase}-${i}`);
    return i < all.length - 1 ? [...items, <br key={`${keyBase}-br${i}`} />] : items;
  });
}

/** Blok düzeyi: paragraflar, listeler, not kutuları, ayrı satırdaki $$…$$. */
export function Markdown({ text, className = '' }) {
  const lines = String(text ?? '').split('\n');
  const blocks = [];
  let current = null;
  const push = () => {
    if (current) blocks.push(current);
    current = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      push();
      continue;
    }
    const bullet = line.match(/^\s*[-•]\s+(.*)$/);
    const ordered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    const quote = line.match(/^>\s?(.*)$/);
    if (/^\$\$.*\$\$$/.test(line.trim()) && line.trim().length > 4) {
      push();
      blocks.push({ type: 'math', text: line.trim().slice(2, -2) });
    } else if (bullet) {
      if (current?.type !== 'ul') { push(); current = { type: 'ul', items: [] }; }
      current.items.push(bullet[1]);
    } else if (ordered) {
      if (current?.type !== 'ol') { push(); current = { type: 'ol', items: [], start: Number(ordered[1]) }; }
      current.items.push(ordered[2]);
    } else if (quote) {
      if (current?.type !== 'quote') { push(); current = { type: 'quote', lines: [] }; }
      current.lines.push(quote[1]);
    } else if (current && (current.type === 'ul' || current.type === 'ol') && /^\s{2,}/.test(raw)) {
      current.items[current.items.length - 1] += ` ${line.trim()}`;
    } else {
      if (current?.type !== 'p') { push(); current = { type: 'p', lines: [] }; }
      current.lines.push(line);
    }
  }
  push();
  return <div className={`lr-md ${className}`}>{blocks.map((block, i) => {
    switch (block.type) {
      case 'math': return <Tex key={i} tex={block.text} display />;
      case 'ul': return <ul key={i}>{block.items.map((item, j) => <li key={j}><MathText text={item} /></li>)}</ul>;
      case 'ol': return <ol key={i} start={block.start}>{block.items.map((item, j) => <li key={j}><MathText text={item} /></li>)}</ol>;
      case 'quote': return <aside key={i} className="lr-callout"><MathText text={block.lines.join('\n')} /></aside>;
      default: return <p key={i}><MathText text={block.lines.join('\n')} /></p>;
    }
  })}</div>;
}

export function Plain({ children }) {
  return <Fragment>{children}</Fragment>;
}
