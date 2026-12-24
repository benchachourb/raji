// What the exercise files share. A text is { ar, en }; `x` inside a text is a formula. A line is a string, { pre, m, post, table } or { code }.
import { show } from './maths.js';

export const T = (ar, en) => ({ ar, en });
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export const BASE = { 2: '₂', 8: '₈', 10: '₁₀', 16: '₁₆' };
export const base = (n, b) => n.toString(b).toUpperCase();
export const group = (s, n = 4) => s.replace(new RegExp(`\\B(?=(.{${n}})+$)`, 'g'), ' ');
export const pad = (n, width) => base(n, 2).padStart(width, '0');
/** An algorithm in French and in English. A C program is the same in both. */
export const code = (fr, en = fr) => ({ code: T(fr.join('\n'), en.join('\n')) });
export const table = (m) => ({ m, table: true });
export const det2 = (a, b, c, d) => a * d - b * c;
export const cells = (m) => m.map((row) => row.map(show));

/** The truth table column of a formula with two or three letters. ops: [[sign, (a, b) => bit]]. */
export function column(r, level, letters, ops, not) {
  const choose = () => ops[Math.floor(r() * ops.length)], [A, B, C] = letters, [o1, o2, o3] = [choose(), choose(), choose()], flip = level > 1 && r() < 0.5, k = level === 1 ? 2 : 3;
  const text = level === 1 ? `${A} ${o1[0]} ${B}` : level === 2 ? `(${A} ${o1[0]} ${B}) ${o2[0]} ${flip ? not(C) : C}` : `(${A} ${o1[0]} ${flip ? not(B) : B}) ${o2[0]} (${B} ${o3[0]} ${C})`;
  const rows = range(0, 2 ** k - 1).map((n) => { const [a, b, c] = pad(n, k).split('').map(Number), n1 = (v) => (flip ? 1 - v : v); if (level === 1) return [a, b, o1[1](a, b)]; const left = o1[1](a, level === 3 ? n1(b) : b), right = level === 3 ? o3[1](b, c) : n1(c); return [a, b, c, left, right, o2[1](left, right)]; });
  const head = level === 1 ? [A, B, text] : [A, B, C, level === 3 ? `${A} ${o1[0]} ${flip ? not(B) : B}` : `${A} ${o1[0]} ${B}`, level === 3 ? `${B} ${o3[0]} ${C}` : flip ? not(C) : C, 'F'];
  return { text, answer: rows.map((row) => row.at(-1)).join(''), table: table([head, ...rows]) };
}
