// Small helpers for the exercises: random numbers, exact fractions and the way formulas are written.
export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const nonzero = (r, a, b) => { for (;;) { const n = int(r, a, b); if (n) return n; } };
export const pick = (r, list) => list[Math.floor(r() * list.length)];
export const shuffle = (r, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));

/** An exact fraction as text: '3/4', '-2'. */
export const frac = (n, d = 1) => { const g = (gcd(n, d) || 1) * (d < 0 ? -1 : 1); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };
/** A number as people read it: a real minus sign, and brackets when asked. */
export const show = (v) => String(v).replace(/-/g, '−');
export const inside = (v) => (String(v).startsWith('-') ? `(${show(v)})` : show(v));
export const up = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
export const down = (n) => String(n).replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);

/** Coefficients from the highest power: [3, -2, 1] gives '3x² − 2x + 1'. */
export function poly(c, x = 'x') {
  let out = '';
  c.forEach((v, i) => {
    if (!v) return;
    const p = c.length - 1 - i, size = Math.abs(v), body = (size === 1 && p ? '' : size) + (p ? x + (p > 1 ? up(p) : '') : '');
    out += out ? ` ${v < 0 ? '−' : '+'} ${body}` : (v < 0 ? '−' : '') + body;
  });
  return out || '0';
}
export const at = (c, x) => c.reduce((sum, v) => sum * x + v, 0);
export const derive = (c) => c.slice(0, -1).map((v, i) => v * (c.length - 1 - i));
export const complex = (a, b) => (!b ? show(a) : `${a ? `${show(a)} ${b < 0 ? '−' : '+'} ` : b < 0 ? '−' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}i`);
/** 'a·x + b·y' with the variable names given: [2, -1] gives '2x − y'. */
export const linear = (c, names = ['x', 'y', 'z']) => c.reduce((out, v, i) => { if (!v) return out; const body = (Math.abs(v) === 1 ? '' : Math.abs(v)) + names[i]; return out ? `${out} ${v < 0 ? '−' : '+'} ${body}` : (v < 0 ? '−' : '') + body; }, '') || '0';

// Boolean algebra
/** Reads A'B + C, !A.B, A(B+C)... Returns { run(values), size } or null. size counts the letters. */
export function readBoolean(text, names) {
  const s = String(text).toUpperCase().replace(/^\s*F\s*(\([^)]*\))?\s*=/, '').replace(/[’`´′]/g, "'").replace(/\s+/g, ''), tokens = [...s];
  let i = 0, size = 0;
  const sum = () => { let left = product(); while ('+|∨'.includes(tokens[i] ?? ' ')) { i++; const a = left, b = product(); left = (v) => a(v) | b(v); } return left; };
  const product = () => { let left = factor(); for (;;) { if ('.*·&∧'.includes(tokens[i] ?? ' ')) i++; else if (!(names.includes(tokens[i]) || '(!¬~'.includes(tokens[i] ?? ' '))) return left; const a = left, b = factor(); left = (v) => a(v) & b(v); } };
  const factor = () => {
    const c = tokens[i++];
    let f;
    if ('!¬~'.includes(c ?? ' ')) { const a = factor(); return (v) => 1 - a(v); }
    if (c === '(') { f = sum(); if (tokens[i++] !== ')') throw new Error('bracket'); } else if (names.includes(c)) { const k = names.indexOf(c); size++; f = (v) => v[k]; } else throw new Error('letter');
    while (tokens[i] === "'") { i++; const a = f; f = (v) => 1 - a(v); }
    return f;
  };
  try { const run = sum(); return i === tokens.length && s ? { run, size } : null; } catch { return null; }
}
export const bitsOf = (n, width) => [...n.toString(2).padStart(width, '0')].map(Number);
/** The shortest sum of products for the rows that give 1. Terms are strings such as '1-0'. */
export function simplest(ones, width) {
  const has = (term, n) => bitsOf(n, width).every((b, i) => term[i] === '-' || Number(term[i]) === b), all = [...Array(2 ** width).keys()];
  let terms = [''];
  for (let i = 0; i < width; i++) terms = terms.flatMap((t) => ['0', '1', '-'].map((c) => t + c));
  terms = terms.filter((t) => all.every((n) => !has(t, n) || ones.includes(n)));
  const wider = (a, b) => a !== b && [...b].every((c, i) => a[i] === '-' || a[i] === c), primes = terms.filter((t) => !terms.some((o) => wider(o, t))), cost = (t) => [...t].filter((c) => c !== '-').length;
  const covers = primes.map((t) => ones.reduce((mask, n, i) => (has(t, n) ? mask | (1 << i) : mask), 0)), full = 2 ** ones.length - 1;
  let best = null;
  const search = (k, mask, chosen, size) => {
    if (best && (size > best.size || (size === best.size && chosen.length >= best.terms.length))) return;
    if (mask === full) { best = { terms: chosen, size }; return; }
    if (k === primes.length) return;
    search(k + 1, mask | covers[k], [...chosen, primes[k]], size + cost(primes[k])); search(k + 1, mask, chosen, size);
  };
  search(0, 0, [], 0);
  return best;
}
export const termText = (term, names) => [...term].map((c, i) => (c === '-' ? '' : names[i] + (c === '0' ? "'" : ''))).join('') || '1';
