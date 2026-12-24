// The exercises are checked by a second way of solving them, from what the student sees. SEED=3 npm test tries other numbers.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { NODE_TYPE } from '../src/exercises/algo.js';
import { SUBJECTS, check, makeExam, makeSet, tooLong } from '../src/exercises/exercises.js';
import { readBoolean, simplest } from '../src/exercises/maths.js';

const ASCII = { '−': '-', '×': '*', '·': '*', '√': 'Math.sqrt' };
const toJs = (s) => s.replace(/[−×·√]/g, (c) => ASCII[c]).replace(/([⁰¹²³⁴-⁹])/g, (c) => `**${'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)}`).replace(/eˣ/g, 'Math.exp(x)').replace(/e\^\(/g, 'Math.exp(').replace(/\b(sin|cos)\(/g, 'Math.$1(').replace(/\bln\(/g, 'Math.log(')
  .replace(/(\d)([xni](?![a-z]))/g, '$1*$2').replace(/(\d|\)|x)\s*(\((?!\*)|Math)/g, (m, a, b, at, all) => (/Math\.\w*$/.test(all.slice(0, at + 1)) ? m : `${a}*${b}`)).replace(/-(\w+)\*\*/g, '-1*$1**').replace(/\*-1\*/g, '*-1*');
const evaluate = (s, x) => Function('x', 'n', `return ${toJs(s)}`)(x, x);
const value = (s) => { const [n, d = 1] = s.split('/').map(Number); return n / d; };
const near = (a, b, e = 1e-4) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
const run = (code, result) => { // turns the shown algorithm into JavaScript
  const out = [], js = code.replace(/−/g, '-').split('\n').map((l) => l.trim()).map((l) => {
    let m;
    if ((m = /^function (\w)\(/.exec(l))) return `function ${m[1]}(n) {`;
    if ((m = /^if (.*) then return (.*)$/.exec(l))) return `if (${m[1].replace('=', '===')}) return ${m[2]};`;
    if ((m = /^return (.*)$/.exec(l))) return `return ${m[1]};`;
    if ((m = /^for (\w) from (.*) to (\w+) do$/.exec(l))) return `for (let ${m[1]} = ${m[2]}; ${m[1]} <= ${m[3]}; ${m[1]}++) {`;
    if ((m = /^while (.*) do$/.exec(l))) return `while (${m[1].replace('≥', '>=').replace('≠', '!==')}) {`;
    if ((m = /^if (.*) then$/.exec(l))) return `if (${m[1].replace('mod', '%').replace(' = ', ' === ')}) {`;
    if (l === 'repeat') return 'do {';
    if ((m = /^until (.*)$/.exec(l))) return `} while (!(${m[1].replace('≥', '>=').replace(' = ', ' === ')}));`;
    if (l === 'else') return '} else {';
    if (/^end/.test(l)) return '}';
    if ((m = /^(\w) ← (.*)$/.exec(l))) return `${m[1]} = ${m[2].includes('div') ? `Math.trunc(${m[2].replace('div', '/')})` : m[2].replace('mod', '%')};`;
    if ((m = /^(?:push|enqueue)\(\w, (\d+)\)$/.exec(l))) return `held.push(${m[1]});`;
    if (/^write\(pop/.test(l)) return 'out.push(held.pop());';
    if (/^write\(dequeue/.test(l)) return 'out.push(held.shift());';
    throw new Error(`cannot run: ${l}`);
  }).join('\n');
  return Function('out', `let a, b, c, i, n, q, s, t, x, y; const held = [];\n${js}\nreturn ${result};`)(out);
};
const LETTER = { A: 0, B: 1, C: 2, D: 3 };
const determinantOf = (m) => (m.length === 1 ? m[0][0] : m[0].reduce((s, v, j) => s + (j % 2 ? -v : v) * determinantOf(m.slice(1).map((row) => row.filter((_, k) => k !== j))), 0));
const twos = (n, w) => BigInt.asUintN(w, BigInt(n)).toString(2).padStart(w, '0');
const subsets = (n, k) => (k === 0 ? [[]] : n < k ? [] : [...subsets(n - 1, k), ...subsets(n - 1, k - 1).map((s) => [...s, n - 1])]);
const rankOf = (m) => { for (let k = Math.min(m.length, m[0].length); k; k--) if (subsets(m.length, k).some((R) => subsets(m[0].length, k).some((C) => determinantOf(R.map((i) => C.map((j) => m[i][j]))) !== 0))) return k; return 0; };
const matrixOf = (l) => l.m.map((r) => r.map((v) => Number(String(v).replace('−', '-'))));
const times = ([a, b], [c, d]) => [a * c - b * d || 0, a * d + b * c || 0], div = ([a, b], [c, d]) => times([a, b], [c / (c * c + d * d), -d / (c * c + d * d)]);
/** 'a + bi' with whole numbers. */
const gauss = (s) => { const t = s.replace(/−/g, '-').replace(/\s/g, ''), m = /([+-]?\d*)i$/.exec(t), b = m ? (/\d/.test(m[1]) ? Number(m[1]) : m[1] === '-' ? -1 : 1) : 0; return [Number(m ? t.slice(0, m.index) || 0 : t), b]; };
/** 'a + bi√3' and the like. */
const surd = (s) => { const at = (i) => { const f = s.replace(/−/g, '-').replace(/(\d)([i√])/g, '$1*$2').replace(/i√/g, 'i*√').replace(/√3/g, 'Math.sqrt(3)'); return Function('i', `return ${f}`)(i); }; return [at(0), at(1) - at(0)]; };
/** Any shown formula, with named letters. Products are written without a sign, and powers above the line. */
const body = (s) => { let t = s.replace(/[−×·]/g, (c) => ASCII[c]).replace(/eˣ/g, ' exp(x)').replace(/e\^\(/g, ' exp(').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => `**${'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)}`).replace(/√/g, ' sqrt'), out = '', last = ''; const tokens = t.match(/exp|sqrt|sin|cos|ln|ch|sh|\d+(?:\.\d+)?|[a-zA-Z]|\*\*|[-+*/()]/g) ?? []; tokens.forEach((k, i) => { const starts = /^[a-zA-Z\d(]/.test(k), ends = /^([a-zA-Z]|\d.*|\))$/.test(last); if (starts && ends) out += '*'; out += /^(exp|sqrt|sin|cos)$/.test(k) ? `Math.${k}` : k === 'ln' ? 'Math.log' : k; last = k; });
  out = out.replace(/(^|[(+\-*/])-(\w+)\*\*/g, '$1-1*$2**'); return (v) => Function(...Object.keys(v), `return ${out}`)(...Object.values(v)); };
const limit = (e, h) => { const f = body(e.show[0]); return near((f({ x: h }) + f({ x: -h })) / 2, value(e.answer), 2e-3); };
const area = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i <= n; i++) s += f(a + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return (s * h) / 3; };
/** Runge-Kutta from 0 to end. */
const solve = (f, y, end, n = 4000) => { const h = end / n, add = (a, b, k) => a.map((v, i) => v + k * b[i]); for (let i = 0; i < n; i++) { const x = i * h, a = f(x, y), b = f(x + h / 2, add(y, a, h / 2)), c = f(x + h / 2, add(y, b, h / 2)), d = f(x + h, add(y, c, h)); y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); } return y; };
/** A logic formula as a function: ' and ¬ are NOT, letters side by side are AND. */
const logicOf = (s) => { const k = s.replace(/\s/g, ''); let i = 0; const OP = { '⊕': (a, b) => a ^ b, '↑': (a, b) => 1 - (a & b), '↓': (a, b) => 1 - (a | b), '⇒': (a, b) => (1 - a) | b, '⇔': (a, b) => 1 - (a ^ b), '∧': (a, b) => a & b, '∨': (a, b) => a | b };
  const atom = (v) => { let r; if (k[i] === '¬') { i++; return 1 - atom(v); } if (k[i] === '(') { i++; r = all(v); if (k[i++] !== ')') throw new Error(s); } else { r = v[k[i++]]; if (r === undefined) throw new Error(s); } while (k[i] === "'") { r = 1 - r; i++; } return r; }, product = (v) => { let r = atom(v); while (i < k.length && /[·A-Z(¬]/.test(k[i])) { if (k[i] === '·') i++; r &= atom(v); } return r; }, sum = (v) => { let r = product(v); while (k[i] === '+') { i++; r |= product(v); } return r; }, all = (v) => { let r = sum(v); while (OP[k[i]]) { const f = OP[k[i++]]; r = f(r, sum(v)); } return r; };
  return (v) => { i = 0; const r = all(v); if (i !== k.length) throw new Error(s); return r; }; };
const truth = (s, names = [...new Set(s.match(/[A-Z]/g))].sort()) => { const f = logicOf(s); return [...Array(2 ** names.length).keys()].map((n) => f(Object.fromEntries(names.map((c, i) => [c, (n >> (names.length - 1 - i)) & 1])))).join(''); };
/** C programs wait here, and the last test compiles and runs them. */
const programs = [], inC = (e) => { if (!e.c) return null; const shown = e.show.at(-1).code; assert.equal(shown.ar, shown.en); assert.ok(e.c.startsWith(shown.en)); programs.push(e); return true; };
const PROOF = {
  decoder: (e) => { const s = e.show[0]; if (e.decoder === 'sum') { const column = truth(s.split(' = ')[1], ['A', 'B', 'C']); return e.answer === [...column].flatMap((v, n) => (v === '1' ? [n] : [])).join(' '); } const [, bits] = /= ([01]+)/.exec(s), on = /E = 0/.test(s) ? 0 : 1; return e.answer.length === 2 ** bits.length && [...e.answer].every((v, i) => Number(v) === (on && i === parseInt(bits, 2) ? 1 : 0)); },
  toBase: (e) => parseInt(e.answer, Number({ '₂': 2, '₈': 8, '₁₆': 16 }[e.show[0].split(')').at(-1)])) === Number(/\d+/.exec(e.show[0])[0]),
  fromBase: (e) => { const [, d, b] = /\((\w+)\)([₀-₉]+)/.exec(e.show[0]); return parseInt(d, { '₂': 2, '₈': 8, '₁₆': 16 }[b]) === Number(e.answer); },
  binHex: (e) => { const [, d, b, c] = /\(([\w ]+)\)([₀-₉]+) = \( \? \)([₀-₉]+)/.exec(e.show[0]), B = { '₂': 2, '₈': 8, '₁₆': 16 }; return parseInt(d.replace(/ /g, ''), B[b]) === parseInt(e.answer, B[c]); },
  negative: (e) => { const w = e.answer.length, n = Number(e.show[0].replace('−', '-')), v = parseInt(e.answer, 2); return w === Number(/on (\d+) bits/.exec(e.ask.en)[1]) && (/two’s/.test(e.ask.en) ? e.answer === twos(n, w) : /one’s/.test(e.ask.en) ? v === 2 ** w - 1 + n : e.answer[0] === '1' && v - 2 ** (w - 1) === -n); },
  ieee: (e) => { const v = new DataView(new ArrayBuffer(4)); v.setFloat32(0, Number(e.show[0].replace('−', '-'))); return v.getUint32(0) === parseInt(e.answer, 16); },
  boole: (e) => { const ones = /Σ\((.*)\)/.exec(e.show[0])[1].split(', ').map(Number), w = e.names.length; for (let n = 0; n < 2 ** w; n++) { const bit = (c) => (n >> (w - 1 - LETTER[c])) & 1; if (e.answer.split(' + ').some((t) => (t.match(/[A-D]'?/g) ?? []).every((x) => bit(x[0]) === (x[1] ? 0 : 1))) !== ones.includes(n)) return false; } return true; },
  loop: (e) => run(e.show[0].code.en, 's') === Number(e.answer), while: (e) => run(e.show[0].code.en, /`(\w)`/.exec(e.ask.en)[1]) === Number(e.answer), nested: (e) => run(e.show[0].code.en, 'c') === Number(e.answer), recursion: (e) => run(e.show[0].code.en, /`(.*)`/.exec(e.ask.en)[1]) === Number(e.answer), stack: (e) => run(e.show[0].code.en, 'out').join(' ') === e.answer,
  sorting: (e) => { const a = [...e.show[0].m[0]], b = e.answer.split(' ').map(Number), up = [...a].sort((x, y) => x - y), k = /first pass/.test(e.ask.en) ? 1 : 2; if (/selection/.test(e.ask.en)) return b.slice(0, k).join() === up.slice(0, k).join(); if (/insertion/.test(e.ask.en)) return b.join() === [...a.slice(0, k + 1).sort((x, y) => x - y), ...a.slice(k + 1)].join(); for (let p = 0; p < k; p++) for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) a.splice(i - 1, 2, a[i], a[i - 1]); return a.join() === b.join(); },
  sequenceLimit: (e) => { const n = 1e6; return near(e.show[0].includes('√') ? evaluate(e.show[0].split(' = ')[1], 1e5) : evaluate(e.show[0].split(' = ')[1], n), value(e.answer), 1e-3); },
  recurrence: (e) => { let u = Number(e.show[0].split(' = ')[1]); for (let i = 0; i < 400; i++) u = evaluate(e.show[1].split(' = ')[1].replace('uₙ', 'x').replace(')x', ')*x'), u); return near(u, value(e.answer)); },
  functionLimit: (e) => { const h = 1e-4, f = e.show[0]; return near((evaluate(f, e.at + h) + evaluate(f, e.at - h)) / 2, value(e.answer), 1e-3); },
  derivative: (e) => { const f = e.show[0].split(' = ')[1], h = 1e-5; return near((evaluate(f, e.at + h) - evaluate(f, e.at - h)) / (2 * h), value(e.answer)); },
  tangent: (e) => { const f = e.show[0].split(' = ')[1], [m, p] = e.answer.split(' ').map(Number), h = 1e-5; return near(evaluate(f, e.at), m * e.at + p) && near((evaluate(f, e.at + h) - evaluate(f, e.at - h)) / (2 * h), m); },
  integral: (e) => { const f = e.show[0].replace(/^∫₀?¹? ?/, '').replace(/ dx.*/, ''), n = 400, h = (e.to - e.from) / n; let s = 0; for (let i = 0; i <= n; i++) s += evaluate(f, e.from + i * h) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return near((s * h) / 3, value(e.answer)); },
  taylor: (e) => { const f = e.show[0].split(' = ')[1], k = e.order, R = 0.1; // the polynomial through points near 0 has almost the same coefficients
    const deg = 9, xs = Array.from({ length: deg + 1 }, (_, i) => R * Math.cos((Math.PI * (2 * i + 1)) / (2 * deg + 2))), c = xs.map((x) => evaluate(f, x)); for (let j = 1; j <= deg; j++) for (let i = deg; i >= j; i--) c[i] = (c[i] - c[i - 1]) / (xs[i] - xs[i - j]);
    const p = Array(deg + 1).fill(0); for (let i = deg; i >= 0; i--) { for (let j = deg; j > 0; j--) p[j] = p[j - 1] - xs[i] * p[j]; p[0] = c[i] - xs[i] * p[0]; } return near(p[k], value(e.answer), 2e-2); },
  relation: (e) => { const p = [...e.show[1].matchAll(/\((\d),(\d)\)/g)].map((m) => [m[1], m[2]]), has = (a, b) => p.some(([x, y]) => x === a && y === b), E = e.show[0].match(/\d/g), all = (f) => E.every((a) => E.every((b) => f(a, b))), eq = E.every((a) => has(a, a)) && all((a, b) => E.every((c) => !has(a, b) || !has(b, c) || has(a, c))), sym = all((a, b) => has(a, b) === has(b, a)), anti = all((a, b) => a === b || !has(a, b) || !has(b, a)); return (eq && sym ? 0 : eq && anti ? 1 : 2) === e.answer; },
  complexNumbers: (e) => { const read = (s) => { const t = s.replace(/−/g, '-').replace(/\s/g, ''), im = /([+-]?\d*)i$/.exec(t), b = im ? (im[1] === '' || im[1] === '+' ? 1 : im[1] === '-' ? -1 : Number(im[1])) : 0; return [Number(im ? t.slice(0, im.index) || 0 : t), b]; }, mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], z = [...e.show[0].matchAll(/\(([^)]*)\)/g)].map((m) => read(m[1])), a = read(e.answer); if (e.show[0].includes('/')) return mul(a, z[1]).join() === z[0].join(); if (z.length === 2) return mul(...z).join() === a.join(); const n = '⁰¹²³⁴⁵⁶'.indexOf(e.show[0].at(-1)); let p = [1, 0]; for (let i = 0; i < n; i++) p = mul(p, z[0]); return near(p[0], a[0]) && near(p[1], a[1]); },
  remainder: (e) => { const P = e.show[0].split(' = ')[1], D = e.show[1].split(' = ')[1], [m, p] = e.kind === 'list' ? e.answer.split(' ').map(Number) : [0, Number(e.answer)]; let roots = 0; for (let x = -9; x <= 9; x++) if (evaluate(D, x) === 0) { roots++; if (!near(evaluate(P, x), m * x + p)) return false; } return roots === (e.kind === 'list' ? 2 : 1); },
  determinant: (e) => determinantOf(e.show[0].m.map((r) => r.map((v) => Number(v.replace('−', '-'))))) === Number(e.answer),
  product: (e) => { const [a, b] = e.show.map((l) => l.m.map((r) => r.map((v) => Number(v.replace('−', '-'))))), v = [3, -2], bv = b.map((r) => r[0] * v[0] + r[1] * v[1]), left = a.map((r) => r.reduce((s, x, i) => s + x * bv[i], 0)), c = e.answer.split(' ').map(Number); return left[0] === c[0] * v[0] + c[1] * v[1] && left[1] === c[2] * v[0] + c[3] * v[1] && c.length === 4; },
  system: (e) => { const x = e.answer.split(' ').map(Number); return determinantOf(e.system.map((r) => r.slice(0, -1))) !== 0 && e.show.every((l) => { const [left, right] = l.replace(/−/g, '-').split(' = '); return Function('x', 'y', 'z', `return ${left.replace(/(\d)([xyz])/g, '$1*$2')}`)(...x) === Number(right); }); },
  rank: (e) => { const m = e.matrix, minor = (k) => subsets(m.length, k).some((R) => subsets(m[0].length, k).some((C) => determinantOf(R.map((i) => C.map((j) => m[i][j]))) !== 0)); return [3, 2, 1].find(minor) === Number(e.answer); },
  binaryMaths: (e) => { const m = e.show[0].code ? /^\s*(\d+)\n(\S)\s+(\d+)$/.exec(e.show[0].code.en) : /\((\d+)\)₂ (÷) \((\d+)\)₂/.exec(e.show[0]), x = parseInt(m[1], 2), y = parseInt(m[3], 2); return parseInt(e.answer, 2) === { '+': x + y, '−': x - y, '×': x * y, '÷': Math.floor(x / y) }[m[2]]; },
  pointed: (e) => { const [, d, from, to] = /\(([\d,]+)\)([₀-₉]+) = \( \? \)([₀-₉]+)/.exec(e.show[0]), at2 = (s) => { const [a, b = ''] = s.split(/[.,]/); return parseInt(a + b, 2) / 2 ** b.length; }; return from === '₂' && to === '₁₀' ? at2(d) === Number(e.answer) : from === '₁₀' && at2(e.answer) === Number(d.replace(',', '.')); },
  codes: (e) => { // every code is read back to a number
    const s = e.show[0], given = s.match(/\(([\d ]+)\)/)[1].replace(/ /g, ''), gray = (t) => { let b = '', p = 0; for (const c of t) b += p ^= Number(c); return parseInt(b, 2); }, four = (t, less) => Number(t.match(/.{4}/g).map((x) => parseInt(x, 2) - less).join('')), read = { 'Gray': gray, 'BCD': (t) => four(t, 0), 'XS-3': (t) => four(t, 3) }, name = /Gray|BCD|XS-3/.exec(s)[0], coded = s.indexOf(name) < s.indexOf('='), plain = coded ? e.answer : given; return read[name](coded ? given : e.answer) === (name === 'Gray' ? parseInt(plain, 2) : Number(plain)); },
  ascii: (e) => { const hex = (w) => Buffer.from(w).toString('hex').toUpperCase(), s = e.show[0], w = /« (.*) »/.exec(s); return w ? hex(w[1]) === e.answer : hex(e.answer) === s.split(' ').map((x) => (x.length === 8 ? parseInt(x, 2).toString(16).toUpperCase() : x)).join(''); },
  decode: (e) => { const s = e.show[0].replace(/ /g, ''), low = parseInt(s.slice(1), 2), top = 2 ** (s.length - 1), v = s[0] === '0' ? low : /two’s/.test(e.ask.en) ? low - top : /one’s/.test(e.ask.en) ? low - top + 1 : -low; return v === Number(e.answer) && (/two’s|one’s|sign/.test(e.ask.en)); },
  signedMaths: (e) => { const m = /^(−?\d+) ([+−]) \(?(−?\d+)\)?$/.exec(e.show[0]).map((x) => x.replace('−', '-')), v = new Int8Array([m[2] === '+' ? Number(m[1]) + Number(m[3]) : m[1] - m[3]])[0]; return e.kind === 'bits' ? e.answer === twos(v, 8) : v === Number(e.answer); },
  fixedPoint: (e) => { const [whole, part] = e.format, read = (s) => (s[0] === '1' ? -1 : 1) * parseInt(s.slice(1), 2) / 2 ** part, [w, v] = e.kind === 'bits' ? [e.answer, e.show[0]] : [e.show[0], e.answer]; return w.length === 1 + whole + part && Number(/on (\d+) bits/.exec(e.ask.en)[1]) === w.length && read(w) === Number(v.replace('−', '-')); },
  ieeeRead: (e) => { const v = new DataView(new ArrayBuffer(4)); v.setUint32(0, parseInt(e.show[0], 16)); return v.getFloat32(0) === Number(e.answer); },
  gates: (e) => truth(e.show[0].split(' = ')[1]) === e.answer, logic: (e) => truth(e.show[0]) === e.answer,
  canonical: (e) => { const t = truth(e.show[0].split(' = ')[1], e.names); return [...t].flatMap((v, i) => (v === (/second/.test(e.ask.en) ? '0' : '1') ? [i] : [])).join(' ') === e.answer; },
  nandOnly: (e) => { const f = e.show[0].split(' = ')[1], names = [...new Set(f.match(/[A-D]/g))].sort(), equal = e.options.map((o) => truth(o, names) === truth(f, names)); return equal.filter(Boolean).length === 1 && equal[e.answer] && new Set(e.options).size === 4 && (/NOR/.test(e.ask.en) ? !e.options[e.answer].includes('·') : !e.options[e.answer].includes('+')); },
  adder: (e) => { const g = (k) => parseInt(new RegExp(`${k} = (\\d+)`).exec(e.show[0])[1], 2), [a, w] = [g('A'), /A = (\d+)/.exec(e.show[0])[1].length], less = e.show[0].includes('M = 1'), b = less ? 2 ** w - 1 - g('B') : g('B'); return e.answer === (a + b + (less ? 1 : e.show[0].includes('M') ? 0 : g('C₀'))).toString(2).padStart(w + 1, '0'); },
  mux: (e) => { const row = (i, c, D) => ({ 0: 0, 1: 1, C: c, "C'": 1 - c })[D[i]]; if (e.kind === 'words') { const D = e.answer.split(' '), ones = /Σ\((.*)\)/.exec(e.show[0])[1].split(', ').map(Number); return D.length === 4 && [...Array(8).keys()].every((n) => row(n >> 1, n & 1, D) === Number(ones.includes(n))); } const D = e.show[0].split(/,\s+/).map((x) => x.split(' = ')[1]); return e.kind === 'set' ? [...Array(8).keys()].filter((n) => row(n >> 1, n & 1, D)).join(' ') === e.answer : e.show[1].match(/\b[01]{2}\b/g).map((a) => D[parseInt(a, 2)]).join('') === e.answer; },
  encoder: (e) => e.show.slice(1).map((s) => { const on = [...s].reverse().flatMap((b, i) => (b === '1' ? [i] : [])); return (/smallest/.test(e.ask.en) ? on[0] : on.at(-1)).toString(2).padStart(Math.log2(s.length), '0'); }).join(' ') === e.answer,
  flipflop: (e) => { const m = e.show[0].m, by = (n) => m.find((r) => r[0] === n)?.slice(1), D = by('D'), up = by('J') ?? by('S'), down = by('K') ?? by('R'), T = by('T'); let q = Number(/Q = (\d)/.exec(e.ask.en)[1]); return m[0].slice(1).map((_, i) => { if (D) q = D[i]; else if (T) q ^= T[i]; else if (up[i] && down[i]) q = by('J') ? 1 - q : NaN; else if (up[i]) q = 1; else if (down[i]) q = 0; return q; }).join('') === e.answer; },
  register: (e) => { let s = /= (\d+)/.exec(e.show[0])[1]; const left = /left/.test(e.ask.en.replace(/right.*/, '')), turns = /after (\d+) pulses/.exec(e.ask.en), bits = turns ? Array(Number(turns[1])).fill(null) : e.show[1].match(/[01]/g); for (const b of bits) s = left ? s.slice(1) + b : (b ?? 1 - s.at(-1)) + s.slice(0, -1); return s === e.answer; },
  memory: (e) => { const K = (s) => (s.endsWith('K') ? 1024 * parseInt(s, 10) : s.endsWith('M') ? 2 ** 20 * parseInt(s, 10) : Number(s)), size = (s) => { const [, a, b] = /: ([\dKM]+) × (\d+) bits/.exec(s); return K(a) * b; }, a = Number(e.answer), one = e.show[0].en; if (/Chip/.test(one)) return size(e.show[1].en) / size(one) === a; const [x, w] = one.match(/\d+/g).map(Number); return /address lines/.test(one) ? (2 ** x * w) / 8 / 1024 === a : 2 ** a * w === x * 8 * 1024 * (/MB/.test(one) ? 1024 : 1); },
  excitation: (e) => { // the column is right when every choice for X gives the next state, and every other value fails
    const q = e.show[0].match(/\d/g).map(Number), type = /(\w+) flip-flop/.exec(e.ask.en)[1], next = (s, [a, b]) => (type === 'D' ? a : type === 'T' ? s ^ a : a && b ? (type === 'JK' ? 1 - s : NaN) : a ? 1 : b ? 0 : s), all = type.length === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]; const w = e.answer.split(' '); return w.length === q.length - 1 && w.every((x, i) => all.every((v) => v.every((b, k) => x[k] === 'X' || Number(x[k]) === b) === (next(q[i], v) === q[i + 1]))); },
  automaton: (e) => { let q = /= (\d)(\d)`/.exec(e.ask.en).slice(1).map(Number); const xs = e.show[2]?.match(/[01]/g).map(Number) ?? Array(Number(/each of (\d)/.exec(e.ask.en)[1])).fill(0), f = e.show.slice(0, 2).map((s) => s.split(' = ')[1].replace(/Q₁/g, 'A').replace(/Q₀/g, 'B').replace(/x/g, 'C')); return xs.map((x) => { q = f.map((s) => logicOf(s)({ A: q[0], B: q[1], C: x })); return q.join(''); }).join(' ') === e.answer; },
  counter: (e) => { const [m, a, k] = e.ask.en.match(/\d+/g).map(Number), n = Number(e.answer); if (k === undefined) return 2 ** n >= m && 2 ** (n - 1) < m; let s = a; for (let i = 0; i < k; i++) s = /down/.test(e.ask.en) ? (s === 0 ? m - 1 : s - 1) : s === m - 1 ? 0 : s + 1; return s === n; },
  assign: (e) => run(e.show[0].code.en, `[${e.names}].join(' ')`) === e.answer, repeat: (e) => run(e.show[0].code.en, e.names ? `[${e.names}].join(' ')` : 'n') == e.answer,
  condition: (e) => inC(e) ?? run(e.show[0].code.en, 'y') === Number(e.answer), linkedList: (e) => { if (e.c) return inC(e); const l = [...e.list]; for (const s of e.show[1].code.en.split('\n')) { const x = Number(/\d+/.exec(s)[0]); if (/head/.test(s)) l.unshift(x); else if (/tail/.test(s)) l.push(x); else l.splice(l.indexOf(x), 1); } return l.join(' ') === e.answer && e.show[0] === `L → ${e.list.join(' → ')} → NULL`; },
  ...Object.fromEntries(['expression', 'array', 'matrix', 'strings', 'record', 'parameters', 'files', 'pointers'].map((k) => [k, (e) => inC(e)])),
  bounds: (e) => { const f = body(e.show[0].replace(/ ;.*/, '').replace('A = { ', '').replace('(−1)ⁿ', '(−1)**n')), first = /ℕ\*/.test(e.show[0]) ? 1 : 0, v = [...Array(400).keys()].map((i) => f({ n: i + first })).concat(f({ n: 1e7 }), f({ n: 1e7 + 1 })), [lo, hi] = e.answer.split(' ').map(value); return near(Math.min(...v), lo, 1e-5) && near(Math.max(...v), hi, 1e-5); },
  floor: (e) => { if (e.floorCount) { let c = 0; const [, m, k] = /E\(n\/(\d+)\) = (\d+)/.exec(e.show[0]).map(Number); for (let n = -500; n < 1000; n++) if (Math.floor(n / m) === k) c++; return c === Number(e.answer); } return Function(`return ${e.show[0].replace(/−/g, '-').replace(/·/g, '*').replace(/E\(/g, 'Math.floor(')}`)() === Number(e.answer); },
  polarForm: (e) => { const z = e.show.map((s) => surd(s.split(' = ')[1])), [R, k] = e.answer.split(' ').map(value), n = /`Write|`z([²³⁴⁵⁶])`/.exec(e.ask.en)?.[1], pow = n ? '⁰¹²³⁴⁵⁶'.indexOf(n) : 1; let w = z.length === 2 ? div(z[0], z[1]) : [1, 0]; if (z.length === 1) for (let i = 0; i < pow; i++) w = times(w, z[0]); const r = Math.sqrt(R), t = (k * Math.PI) / 12; return k > -12 && k <= 12 && near(w[0], r * Math.cos(t), 1e-6) && near(w[1], r * Math.sin(t), 1e-6); },
  complexRoot: (e) => { const z = gauss(e.answer); if (!e.pair) { const w = gauss(e.show[0].split(' = ')[1]); return z[0] > 0 && times(z, z).join() === w.join(); } // the shown equation, evaluated at z and at the other root
    const f = (u) => { const js = e.show[0].replace(' = 0', '').replace(/−/g, '-'), m = /^z²(?: ([+-]) (.*?)z)?(?: ([+-]) (.*))?$/.exec(js), part = (sign, s) => { if (sign === undefined) return [0, 0]; const v = gauss(s.replace(/^\((.*)\)$/, '$1') || '1'); return sign === '-' ? [-v[0], -v[1]] : v; }, b = part(m[1], m[2]), c = part(m[3], m[4]), s = times(u, u), t = times(b, u); return [s[0] + t[0] + c[0], s[1] + t[1] + c[1], b]; }; const [p, q, b] = f(z), o = [-b[0] - z[0], -b[1] - z[1]], [p2, q2] = f(o); return !p && !q && !p2 && !q2 && z[0] > o[0]; },
  equivalents: (e) => limit(e, 1e-4), expansionLimit: (e) => limit(e, 2e-3),
  continuity: (e) => { const k = value(e.answer), [a] = e.join, f = e.show.map((s) => /^f\(x\) = (.*?)\s{3}\(x ([≤<≥>≠]) (.*)\)$/.exec(s)).filter(Boolean), h = 1e-6, left = body(f[0][1])({ x: a - h, k }), right = f[1] ? body(f[1][1])({ x: a + h, k }) : k; return Number(f[0][3].replace('−', '-')) === a && near(left, right, 1e-3) && (Boolean(f[1]) || near(body(f[0][1])({ x: a + h }), k, 1e-3)); },
  meanValue: (e) => { const [a, b] = /`\[(.*?), (.*?)\]`/.exec(e.ask.en).slice(1).map((s) => Number(s.replace('−', '-'))), f = (x) => evaluate(e.show[0].split(' = ')[1], x), c = value(e.answer), h = 1e-5; return a < c && c < b && near((f(c + h) - f(c - h)) / (2 * h), (f(b) - f(a)) / (b - a), 1e-4); },
  extrema: (e) => { const f = (x) => evaluate(e.show[0].split(' = ')[1], x), [x, y] = e.answer.split(' ').map(value), h = 1e-2, second = (t) => f(t + h) - 2 * f(t) + f(t - h); return near(f(x), y, 1e-9) && (e.bend ? Math.abs(second(x)) < 1e-6 && second(x - 1) * second(x + 1) < 0 : f(x - h) < y && f(x + h) < y); },
  elementary: (e) => { const a = value(e.answer), s = e.show[0]; if (e.hyper) return near({ ch: Math.cosh, sh: Math.sinh, th: Math.tanh }[s.slice(0, 2)](Math.log(Number(/ln (\d+)/.exec(s)[1]))), a, 1e-9); if (e.logs) { const [l, r] = s.split(' = ').map(body); return near(l({ x: a }), r({}), 1e-9); } const [, f, v] = /`(arg[cs]h)\((.*)\) = ln k`/.exec(e.ask.en); return near((f === 'argch' ? Math.acosh : Math.asinh)(value(v)), Math.log(a), 1e-9); },
  fractions: (e) => { const [l, r] = e.show[0].split(' = '), [A, B, C] = e.answer.split(' ').map(Number); return [7.3, -8.1, 11.7, 0.37].every((x) => near(body(l)({ x }), body(r)({ x, A, B, C }), 1e-8)); },
  byParts: (e) => { const s = e.show[0], f = body(s.replace(/^∫(₀¹)? /, '').replace(/ dx.*/, '')), [a, b] = s.includes('₀¹') ? [0, 1] : [s.match(/x : (\d) →/)[1] * 1, s.includes('→ π') ? Math.PI : Math.E], unit = body(/α·(\S+) \+ β/.exec(e.ask.en)[1].replace('π', String(Math.PI)).replace(/^e/, 'E'))({ E: Math.E }), [p, q] = e.answer.split(' ').map(value); return near(area((x) => f({ x }), a, b), p * unit + q, 1e-6); },
  separable: (e) => { const s = e.show[0], [eq, start] = s.split(/,\s+/), [l, r] = eq.split(' = '), square = start.includes('²'), y0 = square ? Math.sqrt(start.split('= ')[1]) : value(start.split('= ')[1]), end = Number(/y\((\d)\)/.exec(e.ask.en)[1]), g = body(r), y = solve((x, [u]) => [g({ x, y: u }) / (l === '2y·y′' ? 2 * u : 1)], [y0], end)[0]; return (square || l === 'y′') && near(square ? y * y : y, value(e.answer), 1e-6); },
  firstOrder: (e) => { const [eq, start] = e.show[0].split(/,\s+/), [l, r] = eq.split(' = '), a = body(l.replace('y′', '0'))({ y: 1 }), v = e.answer.split(' ').map(Number), y = start ? (x) => v[0] * Math.exp(v[1] * x) + (v[2] ?? 0) : (x) => v[0] * x + v[1], h = 1e-5; return (!start || y(0) === Number(start.split('= ')[1].replace('−', '-'))) && [0.1, 0.4, -0.3].every((x) => near((y(x + h) - y(x - h)) / (2 * h) + a * y(x), body(r)({ x }), 1e-4)); },
  secondOrder: (e) => { const l = e.show[0].split(' = ')[0], coef = (u, d, s) => body(l.replace('y″', 's').replace(/(\d?)y′/, (_, n) => `${n || 1}*d`).replace(/y/, 'u'))({ u, d, s }), p = coef(0, 1, 0), q = coef(1, 0, 0), v = e.answer.split(' ').map(Number); if (coef(0, 0, 1) !== 1) return false; if (e.start) { const [r1, r2] = [...`${e.ask.en}`.matchAll(/C[₁₂](eˣ|e\^\((.*?)x\))?/g)].slice(0, 2).map((m) => (!m[1] ? 0 : m[1] === 'eˣ' ? 1 : m[2] === '−' ? -1 : Number(m[2].replace('−', '-')))), [y0, d0] = e.show[1].match(/= (−?\d+)/g).map((s) => Number(s.slice(2).replace('−', '-'))); return r1 !== r2 && [r1, r2].every((r) => r * r + p * r + q === 0) && v[0] + v[1] === y0 && v[0] * r1 + v[1] * r2 === d0; } return e.kind === 'set' ? v.length === 2 && v[0] !== v[1] && v.every((r) => r * r + p * r + q === 0) : v[1] > 0 && -2 * v[0] === p && v[0] ** 2 + v[1] ** 2 === q; },
  partial: (e) => { const f = body(e.show[0].split(' = ')[1]), [a, b] = /`\((.*?), (.*?)\)`/.exec(e.ask.en).slice(1).map((s) => Number(s.replace('−', '-'))), g = (x, y) => f({ x, y }), h = 1e-3, v = e.answer.split(' ').map(Number); return e.kind === 'number' ? near((g(a + h, b + h) - g(a + h, b - h) - g(a - h, b + h) + g(a - h, b - h)) / (4 * h * h), v[0], 1e-4) : near((g(a + h, b) - g(a - h, b)) / (2 * h), v[0], 1e-4) && near((g(a, b + h) - g(a, b - h)) / (2 * h), v[1], 1e-4); },
  critical: (e) => { const f = body(e.show[0].split(' = ')[1]), g = (x, y) => f({ x, y }), h = 0.5; let [x, y] = e.kind === 'list' ? e.answer.split(' ').map(Number) : [NaN, 0]; const flat = (a, b) => g(a + h, b) === g(a - h, b) && g(a, b + h) === g(a, b - h); if (e.kind === 'list') return flat(x, y); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (flat(a, b)) [x, y] = [a, b]; const around = [...Array(720).keys()].map((i) => Math.sign(g(x + Math.cos((i * Math.PI) / 360), y + Math.sin((i * Math.PI) / 360)) - g(x, y))); return (around.every((s) => s > 0) ? 0 : around.every((s) => s < 0) ? 1 : 2) === e.answer; },
  negation: (e) => { // true on small worlds exactly when the statement is false
    const means = (s, world) => { const [head, tail] = s.split(' : '), q = head.split(', ').map((t) => [t[0], t[1]]), rule = Function('x', 'y', 'z', `return ${tail.replace('x² + 1', 'x').replace(/x²/g, 'x*x').replace(/xy/, 'x*y').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/ = /g, ' === ').replace(/≠/g, '!==').replace(/\((.*?)\) ⇒ \((.*?)\)/, '!($1) || ($2)').replace('∧', '&&')}`), go = (i, v) => (i === q.length ? rule(...v) : world[q[i][0] === '∀' ? 'every' : 'some']((n) => go(i + 1, [...v, n]))); return Boolean(go(0, [])); }, shape = (s) => s.split(' : ')[0].replace(/[∀∃]/g, '');
    const not = { '<': '≥', '≥': '<', '>': '≤', '≤': '>', '=': '≠', '≠': '=' }, form = (t, flip) => { const [h, b] = t.split(' : '), q = h.replace(/[^∀∃]/g, ''), signs = [...b.matchAll(/[<>≤≥=≠]/g)].map((m) => m[0]), last = signs.at(-1); return [flip ? q.replace(/./g, (c) => (c === '∀' ? '∃' : '∀')) : q, flip && b.includes('⇒') ? '∧' : /[⇒∧]/.exec(b)?.[0], ...signs.slice(0, -1), flip ? not[last] : last].join(); };
    const worlds = [...Array(12).keys()].map((n) => [n]).concat([[...Array(14).keys()], [0], [1, 2], [0, 5], [3], [-1, 0, 4], [2, 9], [0, 1, 2, 3], [-3, 7], [1], [4], [6, 8]]); return new Set(e.options).size === e.options.length && shape(e.options[e.answer]) === shape(e.show[0]) && worlds.every((w) => means(e.options[e.answer], w) !== means(e.show[0], w)) && e.options.every((o, i) => (i === e.answer) === (form(o) === form(e.show[0], true))); },
  sets: (e) => { const g = (k) => new Set(e.show.find((s) => s.startsWith(`${k} = `))?.match(/\d+/g)?.map(Number)), n = Number(/, …, (\d+)/.exec(e.show[0])[1]), [A, B, C] = ['A', 'B', 'C'].map(g), op = { '∩': (a, b) => a && b, '∪': (a, b) => a || b, '∖': (a, b) => a && !b, 'Δ': (a, b) => a !== b }, t = /^(\()?A (.) (B|C)(ᶜ)?(?:\) (.) C)? = \?$/.exec(e.show.at(-1)), out = []; for (let x = 1; x <= n; x++) { let v = op[t[2]](A.has(x), t[4] ? !B.has(x) : B.has(x)); if (t[5]) v = op[t[5]](v, C.has(x)); if (v) out.push(x); } return out.join(' ') === e.answer; },
  mapping: (e) => { const f = (x) => evaluate(e.show[0].split(' = ')[1], x); if (e.map) { const [, v] = e.show[1].m.map((r) => r.slice(1)), F = e.show[0].split('F = ')[1].match(/[a-e]/g), one = v.every((y, i) => v.indexOf(y) === i), onto = F.every((y) => v.includes(y)); return (one ? (onto ? 0 : 1) : onto ? 2 : 3) === e.answer; } const out = []; if (e.image) e.show[1].match(/−?\d+/g).forEach((s) => { const y = f(Number(s.replace('−', '-'))); if (!out.includes(y)) out.push(y); }); else { const c = Number(/\{(−?\d+)\}/.exec(e.ask.en)[1].replace('−', '-')); for (let x = -60; x <= 60; x += 0.5) if (f(x) === c) out.push(x); } return out.sort((a, b) => a - b).join(' ') === e.answer; },
  classes: (e) => { const num = (s) => Number(s.replace('−', '-')); if (e.quotient) { const [, top] = /…, (\d+)\}/.exec(e.ask.en), [, n] = /(\d+) \|/.exec(e.show[0]), left = [...Array(Number(top)).keys()].map((i) => i + 1); let c = 0; while (left.length) { const a = left[0]; c++; for (let i = left.length - 1; i >= 0; i--) if ((left[i] ** 2 - a * a) % n === 0) left.splice(i, 1); } return c === Number(e.answer); } if (/ℝ/.test(e.ask.en)) { const a = num(/class of `(.*)`/.exec(e.ask.en)[1]), k = /= (−?\d*)\(x − y\)/.exec(e.show[0])[1], s = k === '' ? 1 : k === '−' ? -1 : num(k), out = []; for (let x = -30; x <= 30; x += 0.5) if (x * x - a * a === s * (x - a)) out.push(x); return out.join(' ') === e.answer; } const [, top, n, a] = /…, (\d+)\}.*⇔ (\d+) \|.*class of `(\d+)`/.exec(e.ask.en).map(Number); return [...Array(top + 1).keys()].filter((x) => (x - a) % n === 0).join(' ') === e.answer; },
  law: (e) => { const f = body(e.show[0].split(' = ')[1]), op = (x, y) => f({ x, y }), [n, i] = e.answer.split(' ').map(value), x = Number(/inverse of `(.*)`/.exec(e.ask.en)[1].replace('−', '-')); return [2, -3, 0.5, 7].every((v) => near(op(v, n), v, 1e-9) && near(op(n, v), v, 1e-9)) && near(op(x, i), n, 1e-9); },
  modular: (e) => { const n = Number(/ℤ\/(\d+)ℤ/.exec(e.ask.en)[1]), a = e.answer.split(' ').map(Number), all = [...Array(n).keys()].slice(1); if (e.ring) return all.filter((x) => (/zero/.test(e.ask.en) ? all.some((y) => (x * y) % n === 0) : all.some((y) => (x * y) % n === 1))).join() === a.join(); const v = e.show[0].match(/\d+/g).map(Number); return a[0] < n && (e.modulo ? (v[0] * a[0]) % n === 1 && v[2] === n : (v[0] * v[1] + v[2]) % n === a[0]); },
  permutation: (e) => { const [s, t] = e.show.map((x) => (i) => x.m[1][x.m[0].indexOf(i)]), E = e.show[0].m[0]; if (e.kind === 'number') { let k = 1, now = E.map(s); while (now.join() !== E.join()) { now = now.map(s); k++; } return k === Number(e.answer); } const a = e.answer.split(' ').map(Number); return /∘/.test(e.ask.en) ? E.every((i, k) => a[k] === s(t(i))) : E.every((i, k) => s(a[k]) === i); },
  polynomialGcd: (e) => { const [P, Q] = e.pq, g = e.answer.split(' ').map(Number), mod = (a, b) => { a = [...a]; while (a.length >= b.length) { const f = a[0] / b[0]; b.forEach((v, i) => { a[i] -= f * v; }); a.shift(); } while (a.length && Math.abs(a[0]) < 1e-7) a.shift(); return a; }; let a = P, b = Q; while (b.length) [a, b] = [b, mod(a, b)]; return e.pq.every((p, i) => [1.3, -2.2].every((x) => near(evaluate(e.show[i].split(' = ')[1], x), p.reduce((s, c) => s * x + c, 0), 1e-9))) && a.length === g.length && a.every((v, i) => near(v / a[0], g[i], 1e-6)); },
  multiplicity: (e) => { let [p, a] = e.mult, k = 0; if (!near(evaluate(e.show[0].split(' = ')[1], 1.7), p.reduce((s, c) => s * 1.7 + c, 0), 1e-9)) return false; for (;;) { const q = []; let s = 0; for (const c of p) q.push((s = s * a + c)); if (q.pop() !== 0) return k === Number(e.answer) && a === Number(/root `(.*)`/.exec(e.ask.en)[1].replace('−', '-')); p = q; k++; } },
  dependent: (e) => { const m = Number(e.answer), v = e.show.map((s) => /\((.*)\)/.exec(s)[1].split(', ').map((x) => (x === 'm' ? m : Number(x.replace('−', '-'))))); return e.span ? rankOf(v) === m : determinantOf(v) === 0 && determinantOf(v.map((r) => r.map((x, j) => (e.show[v.indexOf(r)].includes('m') && j === r.length - 1 ? x + 1 : x)))) !== 0; },
  coordinates: (e) => { const v = e.show.map((s) => /= \((.*)\)/.exec(s)[1].split(', ').map((x) => Number(x.replace('−', '-')))), t = v.pop(), c = e.answer.split(' ').map(Number); return determinantOf(v) !== 0 && c.length === v.length && t.every((x, j) => v.reduce((s, b, i) => s + c[i] * b[j], 0) === x); },
  linearMap: (e) => { const forms = /= \((.*)\)$/.exec(e.show.at(-1))[1].split(', ').map(body), m = forms.map((f) => [f({ x: 1, y: 0, z: 0 }), f({ x: 0, y: 1, z: 0 }), f({ x: 0, y: 0, z: 1 })]), a = e.answer.split(' ').map(Number); return e.kernel ? rankOf(m) === 2 && forms.every((f) => f({ x: 1, y: a[0], z: a[1] }) === 0) : a[0] === rankOf(m) && a[1] === 3 - a[0]; },
  inverse: (e) => { const m = matrixOf(e.show[0]), n = m.length, a = e.answer.split(' ').map(value); return a.length === n * n && m.every((row, i) => row.every((_, j) => near(row.reduce((s, v, k) => s + v * a[k * n + j], 0), i === j ? 1 : 0, 1e-9))); },
  changeBasis: (e) => { const a = e.answer.split(' ').map(Number), [x, y] = e.show, mul = (p, q) => p.map((r) => q[0].map((_, j) => r.reduce((s, v, i) => s + v * q[i][j], 0))); if (y.m) { const [A, P] = [matrixOf(x), matrixOf(y)]; return determinantOf(P) !== 0 && mul(A, P).join() === mul(P, [a.slice(0, 2), a.slice(2)]).join(); } const v = /\((.*?)\)/.exec(y)[1].split(', ').map((s) => Number(s.replace('−', '-'))); return mul(matrixOf(x), a.map((t) => [t])).join() === v.join(); },
  rouche: (e) => { const sides = e.show.map((s) => s.split(' = ')), n = sides.length, m = sides.map(([l, r]) => { const f = body(l), at = (i) => f(Object.fromEntries(['x', 'y', 'z'].map((k, j) => [k, i === j ? 1 : 0]))); return [...Array(n).keys()].map(at).concat(Number(r.replace('−', '-'))); }), a = rankOf(m.map((r) => r.slice(0, -1))), b = rankOf(m); return (a < b ? 1 : a === n ? 0 : 2) === e.answer; },
};
for (const subject of SUBJECTS) test(`raji: every ${subject.id} exercise has the right answer`, () => {
  let seed = Number(process.env.SEED ?? 7); const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (const [type] of subject.types) for (const level of [1, 2, 3]) for (let i = 0; i < 150; i++) {
    const [e] = makeSet(subject.id, type, level, 1, rand), seen = `${type} ${level} ${JSON.stringify([e.show, e.answer])}`;
    assert.equal(PROOF[type](e), true, seen); assert.equal(check(e, e.answer), true, seen);
    assert.ok(e.ask.ar && e.ask.en && e.steps.length && !/NaN|undefined|Infinity|\[object/.test(JSON.stringify(e)), seen);
  }
});
/** The problem is solved again from its drawing: the four blocks and the given values. */
const BLOCK = { and: 'AB', or: 'A+B', notb: "B'", nota: "A'", nand: "(AB)'", nor: "(A+B)'", add: 'A⊕B' };
test('raji: every question of the ALU problem has the right answer', () => {
  const [machine] = SUBJECTS;
  for (const level of [1, 2, 3]) for (let n = 0; n < 200; n++) {
    const list = makeSet('machine', 'ual', level, 5), ops = list[0].show[0].circuit, block = ops.map((o) => logicOf(BLOCK[o]));
    assert.equal(list.length, 6 + level); assert.equal(new Set(ops).size, 4); assert.ok(list.every((e) => e.show[0].circuit === ops && e.type === 'ual'));
    const command = (e) => parseInt(/c₁c₀ = ([01]{2})/.exec(e.show[1])[1], 2), [, a, b] = /a = (\d),\s+b = (\d)/.exec(list[2].show[2]).map(Number), k = command(list[0]);
    const X = block.map((f) => f({ A: a, B: b }));
    assert.equal(list[0].answer, [0, 1, 2, 3].map((i) => Number(i === k)).join(''));
    assert.equal(list[1].options[list[1].answer].en.split(':')[0], { and: 'AND', or: 'OR', notb: 'NOT b', nota: 'NOT a', nand: 'NAND', nor: 'NOR', add: 'Sum' }[ops[k]]);
    assert.equal(list[2].answer, X.join(''));
    assert.equal(list[3].answer, X.map((v, i) => (i === k ? v : 0)).join(''));
    const column = (i) => [0, 1, 2, 3].map((m) => block[i]({ A: m >> 1, B: m & 1 })).join('');
    assert.equal(list[4].answer, column(command(list[4])));
    const wanted = /`S = (.*?)`/.exec(list[5].ask.en)[1].toUpperCase();
    assert.equal(truth(wanted, ['A', 'B']), column(parseInt(list[5].answer, 2)));
    // only the right expression agrees with the circuit on all sixteen inputs
    const whole = [...Array(16).keys()].map((m) => block[m >> 2]({ A: (m >> 1) & 1, B: m & 1 })).join('');
    list[6].options.forEach((o, i) => assert.equal(truth(o.replace(/c₁/g, 'C').replace(/c₀/g, 'D').toUpperCase(), ['C', 'D', 'A', 'B']) === whole, i === list[6].answer, o));
    if (level > 1) { const [, A, B] = /A = (\d{4}),\s+B = (\d{4})/.exec(list[7].show[1]), j = parseInt(/c₁c₀ = ([01]{2})/.exec(list[7].ask.en)[1], 2); assert.equal(list[7].answer, [0, 1, 2, 3].map((i) => block[j]({ A: Number(A[i]), B: Number(B[i]) })).join('')); }
    if (level > 2) { const lines = Number(list[8].answer); assert.ok(2 ** lines >= list[8].operations && 2 ** (lines - 1) < list[8].operations); }
    for (const e of list) assert.equal(check(e, e.answer), true);
  }
  assert.equal(machine.problems.length, 2);
});
/** The long problems are solved again from what they show: by running the rule, by slopes measured close to the point, and on every row. */
const plain = (s) => Number(String(s).replace(/−/g, '-'));
const all = (s) => String(s).split(' ').map(value);
const picked = (e) => (typeof e.options[e.answer] === 'string' ? e.options[e.answer] : e.options[e.answer].en);
const AGAIN = {
  sequenceStudy: (q) => {
    const u0 = plain(q[0].show[0].split('= ')[1]), rule = body(q[0].show[1].split('= ')[1].replace('uₙ', '*U').replace(/^(\d+)\*/, '$1*')), next = (u) => rule({ U: u });
    const terms = [u0]; for (let i = 0; i < 80; i++) terms.push(next(terms.at(-1)));
    const l = value(q[1].answer), [ratio, v0] = all(q[2].answer);
    assert.deepEqual(all(q[0].answer), terms.slice(1, 3).map((v) => Math.round(v * 1e6) / 1e6));
    assert.ok(near(next(l), l) && near(v0, u0 - l) && near((terms[2] - l) / (terms[1] - l), ratio));
    const general = body(picked(q[3]).split('= ')[1].replace(/\)ⁿ⁻¹/, ')**(n-1)').replace(/\)ⁿ/, ')**n'));
    for (const n of [0, 1, 2, 5]) assert.ok(near(general({ n }), terms[n]), picked(q[3]));
    const steps = terms.slice(1, 12).map((v, i) => Math.sign(v - terms[i]));
    assert.equal(picked(q[4]), steps.every((s) => s > 0) ? 'Increasing' : steps.every((s) => s < 0) ? 'Decreasing' : 'Not monotonic');
    const converges = Math.abs(terms[80] - l) < 1e-6;
    if (converges) { const [lo, hi] = all(q[5].answer); assert.ok(near(lo, Math.min(...terms)) && near(hi, Math.max(...terms))); } else assert.equal(picked(q[5]), terms[80] > 0 ? 'Bounded below only' : 'Bounded above only');
    assert.equal(picked(q[6]), converges ? 'Convergent' : terms[80] > 0 ? 'Diverges to +∞' : 'Diverges to −∞');
    const sum = terms.slice(0, converges ? 81 : 4).reduce((s, u) => s + u - l, 0); assert.ok(near(sum, value(q[7].answer)));
  },
  joinStudy: (q) => {
    const [, poly, a] = /= (.*?)\s+\(x ≤ (.*?)\)/.exec(q[0].show[0]), f = body(poly), at0 = plain(a), F = (x) => f({ x }), slope = (F(at0) - F(at0 - 1e-6)) / 1e-6, m = plain(q[1].show[2].split('= ')[1]);
    assert.ok(near(value(q[0].answer), F(at0)) && near(m * at0 + value(q[1].answer), F(at0)) && near(value(q[2].answer), slope) && !near(m, slope));
    assert.equal(picked(q[3]).slice(0, 2), 'No');
    const [M, K] = all(q[4].answer); assert.ok(near(M, slope) && near(M * at0 + K, F(at0)));
    const x1 = plain(/f\((.*?)\)/.exec(q[5].ask.en)[1]); assert.ok(x1 > at0 && near(value(q[5].answer), M * x1 + K));
  },
  functionStudy: (q) => {
    const [, top, bottom] = /= \((.*?)\) \/ \((.*?)\)/.exec(q[0].show[0]), N = body(top), D = body(bottom), f = (x) => N({ x }) / D({ x }), c = value(q[0].answer), slope = (x) => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
    assert.ok(near(D({ x: c }), 0) && Math.abs(N({ x: c })) > 0.5);
    assert.equal(picked(q[2]), f(c + 1e-7) > 0 ? '+∞' : '−∞');
    const [a, b] = all(q[3].answer); assert.ok(Math.abs(f(1e6) - (a * 1e6 + b)) < 1e-3);
    const derivative = body(picked(q[4])); for (const x of [c + 0.5, c - 2, c + 7]) assert.ok(near(derivative({ x }), slope(x)), picked(q[4]));
    if (f(c + 1e-7) > 0) for (const [e, sign] of [[q[5], 1], [q[6], -1]]) { const [x, y] = all(e.answer); assert.ok(near(f(x), y) && Math.abs(slope(x)) < 1e-4 && (f(x) - f(x + 0.1)) * sign > 0 && (f(x) - f(x - 0.1)) * sign > 0); } else {
      assert.equal(picked(q[5]).slice(0, 19), 'Strictly increasing');
      let roots = 0; for (let x = -100.003; x < 100; x += 0.01) if (f(x) < 0 && f(x + 0.01) >= 0) roots++;
      assert.equal(Number(q[6].answer), roots);
    }
    const x0 = plain(/x = (.*?)`/.exec(q[7].ask.en)[1]), [m, p] = all(q[7].answer); assert.ok(near(m, slope(x0)) && near(m * x0 + p, f(x0)));
    const [cx, cy] = all(q[8].answer); for (const h of [0.5, 2, 5]) assert.ok(near(f(cx + h) + f(cx - h), 2 * cy));
  },
  matrixStudy: (q) => {
    const A = matrixOf(q[0].show[0]), [tr, det] = all(q[0].answer), times = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((s, v, i) => s + v * Y[i][j], 0)));
    assert.ok(tr === A[0][0] + A[1][1] && det === determinantOf(A) && det !== 0 && picked(q[1]) === 'Yes');
    assert.deepEqual(all(q[2].answer), times(A, A).flat().map((v) => v || 0));
    const eigen = all(q[4].answer); assert.equal(new Set(eigen).size, 2);
    for (const l of eigen) { assert.equal(determinantOf([[A[0][0] - l, A[0][1]], [A[1][0], A[1][1] - l]]), 0); assert.equal(body(picked(q[3]).replace(/λ/g, 'x'))({ x: l }), 0); }
    assert.equal(Number(q[5].answer), determinantOf(times(times(A, A), A)));
    const v = all(q[6].answer); times(A, [v.slice(0, 2), v.slice(2)]).forEach((row, i) => row.forEach((x, j) => assert.ok(near(x, Number(i === j)) || Math.abs(x - Number(i === j)) < 1e-9)));
    assert.deepEqual(times(A, all(q[7].answer).map((x) => [x])), matrixOf(q[7].show[1]));
  },
  formulaStudy: (q) => {
    const ones = /Σ\((.*?)\)/.exec(q[0].show[0])[1].split(', ').map(Number), column = [0, 1, 2, 3, 4, 5, 6, 7].map((n) => Number(ones.includes(n))).join('');
    assert.equal(q[0].answer, column); assert.deepEqual(q[1].answer.split(' ').map(Number), [0, 1, 2, 3, 4, 5, 6, 7].filter((n) => !ones.includes(n)));
    assert.equal(truth(q[2].answer, ['A', 'B', 'C']), column); assert.equal(truth(q[3].answer, ['A', 'B', 'C']), [...column].map((v) => 1 - v).join(''));
    const D = q[4].answer.split(' '); assert.equal(D.map((d) => ({ 0: '00', 1: '11', C: '01', "C'": '10' })[d]).join(''), column);
    assert.deepEqual(q[5].answer.split(' ').map(Number), ones);
    q[6].options.forEach((o, i) => assert.equal(truth(o, ['A', 'B', 'C']) === column, i === q[6].answer, o));
  },
  arrayStudy: (q) => {
    const read = (s) => /\[(.*?)\]/.exec(s)[1].split(', ').map(Number), T = read(q[0].show[0]), sorted = read(q[6].show[0]);
    assert.deepEqual(sorted, [...T].sort((a, b) => a - b));
    assert.equal(Number(q[0].answer), T.reduce((a, b) => a + b, 0)); assert.deepEqual(all(q[1].answer), [Math.max(...T), T.indexOf(Math.max(...T)) + 1]); assert.equal(Number(q[2].answer), T.filter((v) => !(v % 2)).length);
    const bubble = all(q[3].answer); assert.equal(bubble.at(-1), Math.max(...T)); assert.deepEqual([...bubble].sort((a, b) => a - b), sorted); assert.deepEqual(bubble.slice(0, -1), T.slice(1).map((v, i) => Math.min(v, Math.max(...T.slice(0, i + 1)))));
    const select = all(q[4].answer); assert.deepEqual(select.slice(0, 2), sorted.slice(0, 2)); assert.deepEqual([...select].sort((a, b) => a - b), sorted);
    assert.deepEqual(all(q[5].answer), T.map((_, i) => T[(i + 1) % T.length]));
    const x = Number(/find (\d+)/.exec(q[6].ask.en)[1]), search = (list, at, count) => { const mid = Math.floor((list.length - 1) / 2); return list[mid] === x ? count : list[mid] < x ? search(list.slice(mid + 1), at, count + 1) : search(list.slice(0, mid), at, count + 1); };
    assert.equal(Number(q[6].answer), search(sorted, 0, 1));
  },
};
for (const [id, again] of Object.entries(AGAIN)) test(`raji: every question of ${id} has the right answer`, () => {
  const subject = SUBJECTS.find((s) => s.problems.some(([p]) => p === id));
  for (const level of [1, 2, 3]) for (let n = 0; n < 150; n++) {
    const list = makeSet(subject.id, id, level, 5);
    assert.ok(list.length >= 7);
    try { again(list); for (const e of list) { assert.equal(check(e, e.answer), true, e.ask.en); if (e.options) assert.equal(new Set(e.options.map((o) => JSON.stringify(o))).size, e.options.length, e.ask.en); } } catch (error) { error.message += ` (level ${level}) ${JSON.stringify(list[0].show)}`; throw error; }
  }
});
test('raji: an exam asks about every chapter', () => {
  for (const s of SUBJECTS) for (const scope of ['', ...s.parts.map((p) => p.name)]) {
    const list = makeExam(s.id, scope, 2), chapters = s.parts.filter((p) => !scope || p.name === scope).flatMap((p) => p.chapters);
    assert.ok(list.length >= Math.min(10, chapters.flatMap((c) => c.types).length) && list.length >= chapters.length);
    for (const c of chapters) assert.ok(list.some((e) => c.types.some(([id]) => id === e.type)), `${s.id} ${c.fr}`);
    assert.equal(new Set(list.map((e) => e.type)).size, list.length);
  }
});
test('raji: the C programs print the answers', { skip: spawnSync('gcc', ['--version']).status !== 0 && 'needs gcc' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'raji-')), some = programs.filter((_, i) => i % 5 === 0); assert.ok(some.length > 300);
  const make = (e, i) => `static void p${i}(void) {\n${e.file ? `{ FILE *w = fopen("data.txt", "w"), *b = fopen("data.bin", "wb"); int v[] = {${e.file}}; for (int i = 0; i < ${e.file.length}; i++) fprintf(w, "%d ", v[i]); fwrite(v, sizeof(int), ${e.file.length}, b); fclose(w); fclose(b); }\n` : ''}${e.list ? `Noeud *L = NULL; { int v[] = {${e.list}}; for (int i = ${e.list.length - 1}; i >= 0; i--) { Noeud *t = malloc(sizeof(Noeud)); t->val = v[i]; t->suiv = L; L = t; } }\n` : ''}${e.c}\n}\n`;
  try {
    writeFileSync(join(dir, 'all.c'), `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n${NODE_TYPE}\n${some.map(make).join('')}int main(void) {\n${some.map((_, i) => `p${i}(); printf("\\n");`).join('\n')}\nreturn 0; }\n`);
    const built = spawnSync('gcc', ['-w', '-O0', '-o', 'all', 'all.c'], { cwd: dir, encoding: 'utf8' }); assert.equal(built.status, 0, built.stderr.slice(0, 900));
    const out = spawnSync(join(dir, 'all'), { cwd: dir, encoding: 'utf8' }).stdout.split('\n');
    some.forEach((e, i) => assert.equal(out[i].trim(), String(e.answer), `${e.type}\n${e.c}`));
  } finally { rmSync(dir, { recursive: true }); }
});
test('raji: sets of exercises do not repeat and cover the subject', () => {
  assert.equal(new Set(makeSet('algebra', '', 2, 22).map((e) => e.type)).size, 22);
  for (const s of SUBJECTS) for (const p of s.parts) { const ids = p.chapters.flatMap((c) => c.types.map(([id]) => id)), got = new Set(makeSet(s.id, p.name, 1, ids.length).map((e) => e.type)); assert.deepEqual([...got].sort(), ids.sort()); }
  assert.equal(new Set(makeSet('machine', 'toBase', 1, 5).map((e) => e.show[0])).size, 5);
  assert.equal(makeSet('algebra', 'logic', 1, 9).length, 9); // only four exist, so some come back
});
test('raji: exercise answers can be written in several ways', () => {
  const as = (kind, answer, more) => (given) => check({ kind, answer, ...more }, given), n = as('number', '-3/4'), bits = as('bits', '00001010'), digits = as('digits', '2F'), list = as('list', '3 -2'), set = as('set', '-1 5'), z = as('complex', '3 − i');
  assert.deepEqual(['-3/4', '−0,75', '-6/8', ' - 3 / 4 ', '-(3/4)', '3/4', 'abc', '', '1/0'].map(n), [true, true, true, true, true, false, null, null, null]);
  assert.deepEqual(['0000 1010', '1010', '00001011', 'x'].map(bits), [true, false, false, null]);
  assert.deepEqual(['2f', '0x2F', '02F', '(2F)₁₆', '2G'].map(digits), [true, true, true, true, null]);
  assert.deepEqual(['3 -2', '(3; −2)', 'x = 3, y = -2', '-2 3', '3', '3 -2 1'].map(list), [true, true, true, false, false, false]);
  assert.deepEqual(['5 -1', 'λ1 = -1, λ2 = 5'].map(set), [true, true]);
  assert.deepEqual(['3-i', '3 − 1i', '-i+3', '3', '3-j'].map(z), [true, true, true, false, null]);
  assert.equal(as('number', '12')('١٢'), true);
  assert.deepEqual(['1000.11', '1000,110', '01000.11', '1000.1', '100011', '1000.'].map(as('digits', '1000.11')), [true, true, true, false, false, null]);
  assert.deepEqual(['100', '100.0', '1'].map(as('digits', '100')), [true, true, false]);
  assert.deepEqual(['nEnOj', ' "nEnOj" ', 'nenoj', ''].map(as('text', 'nEnOj')), [true, true, false, null]);
  assert.deepEqual(['1X x0 X1', '1x,x0,x1', '10 X0 X1', ' '].map(as('words', '1X X0 X1')), [true, true, false, null]); assert.equal(as('words', "0 1 C C'")('0 1 c c’'), true);
});
test('raji: boolean answers are compared by meaning and length', () => {
  const e = { kind: 'boolean', names: ['A', 'B', 'C'], ones: [2, 3, 6, 7, 4], size: 4, answer: "B + AC'" }; // B + AC'
  assert.equal(simplest(e.ones, 3).size, 3); e.size = 3;
  assert.deepEqual(["B + AC'", 'F = !C.A + b', "(B + A)(B + C')", "A'B + AB + AC'", 'B', 'B + ', 'X'].map((s) => check(e, s)), [true, true, false, false, false, null, null]);
  assert.deepEqual([tooLong(e, "A'B + AB + AC'"), tooLong(e, 'A + B + C + A')], [true, false]);
  assert.equal(readBoolean('A B)', ['A', 'B']), null);
});
