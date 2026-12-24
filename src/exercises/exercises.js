// The exercises of the first year of the national computer science degree (Licence Informatique), chapter by chapter, with new numbers each time.
// No page code here, so it can be tested with Node. An exercise: { ask, show, kind, answer, options?, steps: [[text, ...lines]] }.
import { bitsOf, pick, readBoolean, shuffle } from './maths.js';
import { T, range } from './kit.js';
import { plainDigits } from '../study/study.js';
import { machine } from './machine.js';
import { algo } from './algo.js';
import { analysis } from './analysis.js';
import { algebra } from './algebra.js';

/** parts are the two semesters: [{ name, chapters: [{ name, fr, types: [[id, name, make]], problems? }] }].
 *  A problem is made like a type, but make gives the list of its questions, which follow one another. */
export const SUBJECTS = [
  { id: 'machine', name: T('بنية الآلة', 'Computer structure'), fr: 'Structure machine', parts: machine },
  { id: 'algo', name: T('الخوارزميات وبنى المعطيات', 'Algorithms and data structures'), fr: 'Algorithmique et structures de données', parts: algo },
  { id: 'analysis', name: T('التحليل', 'Analysis'), fr: 'Analyse', parts: analysis },
  { id: 'algebra', name: T('الجبر', 'Algebra'), fr: 'Algèbre', parts: algebra },
].map((s) => ({ ...s, types: s.parts.flatMap((p) => p.chapters.flatMap((c) => c.types)), problems: s.parts.flatMap((p) => p.chapters.flatMap((c) => c.problems ?? [])) }));

/** size exercises of one type, of one semester (its name), or of the whole subject when scope is empty. level: 1 to 3.
 *  When scope is a problem, all its questions, whatever the size. */
export function makeSet(subject, scope, level, size, r = Math.random) {
  const found = SUBJECTS.find((s) => s.id === subject), part = found.parts.find((p) => p.name === scope), all = part ? part.chapters.flatMap((c) => c.types) : found.types;
  const problem = found.problems.find(([id]) => id === scope);
  if (problem) return problem[2](r, level).map((q) => ({ ...q, type: scope, name: problem[1] }));
  const order = part || !scope ? shuffle(r, all) : all.filter(([id]) => id === scope), seen = new Set(), out = [];
  for (let tries = 0; out.length < size; tries++) {
    const [id, name, make] = order[out.length % order.length], ex = make(r, level), key = JSON.stringify([ex.show, ex.ask.en]);
    if (seen.has(key) && tries < 60) continue; // the easiest levels can repeat themselves
    seen.add(key); out.push({ ...ex, type: id, name });
  }
  return out;
}

/** An exam: every chapter of one semester, or of both when scope is empty, and at least size questions. */
export function makeExam(subject, scope, level, r = Math.random, size = 10) {
  const found = SUBJECTS.find((s) => s.id === subject), chapters = found.parts.filter((p) => !scope || p.name === scope).flatMap((p) => p.chapters);
  const chosen = chapters.map((c) => pick(r, c.types)), rest = shuffle(r, chapters.flatMap((c) => c.types).filter((t) => !chosen.includes(t)));
  return [...chosen, ...rest.slice(0, Math.max(0, size - chosen.length))].map(([id, name, make]) => ({ ...make(r, level), type: id, name }));
}

const tidy = (s) => plainDigits(String(s)).trim().replace(/[−–—]/g, '-').replace(/٫/g, '.').replace(/،/g, ',');
function number(s) {
  const m = /^([+-]?\d+(?:[.,]\d+)?)(?:\/([+-]?\d+(?:[.,]\d+)?))?$/.exec(tidy(s).replace(/\s+/g, '').replace(/^\((.*)\)$/, '$1').replace(/^-\((.*)\)$/, '-$1'));
  if (!m) return NaN;
  return Number(m[1].replace(',', '.')) / (m[2] ? Number(m[2].replace(',', '.')) : 1);
}
const numbers = (s) => tidy(s).replace(/-\s+/g, '-').replace(/[a-zA-Zλ]\d?\s*=/g, ' ').split(/[^\d.\-/+]+/).filter(Boolean).map(number);
function parts(s) {
  const text = tidy(s).toLowerCase().replace(/[\s()*]/g, '').replace(/−/g, '-');
  if (!/^[+-]?(\d+|\d*i)([+-](\d+|\d*i))?$/.test(text)) return null;
  let a = 0, b = 0;
  for (const [t] of text.matchAll(/[+-]?(?:\d*i|\d+)/g)) { if (t.endsWith('i')) { const v = t.slice(0, -1); b += v === '' || v === '+' ? 1 : v === '-' ? -1 : Number(v); } else a += Number(t); }
  return [a, b];
}
/** true, false, or null when the answer cannot be read, so the person can write it again. */
export function check(ex, given) {
  if (ex.kind === 'choice') return given === ex.answer;
  const text = tidy(given);
  if (!text) return null;
  if (ex.kind === 'text') return String(given).trim().replace(/^["'«\s]+|["'»\s]+$/g, '') === ex.answer; // C prints capitals and small letters as they are
  if (ex.kind === 'words') { const clean = (s) => s.toUpperCase().replace(/[’′`]/g, "'").replace(/[×*Φ-]/g, 'X').replace(/[\s,;|()]+/g, ''); return clean(text) === clean(ex.answer); }
  if (ex.kind === 'digits' || ex.kind === 'bits') {
    const clean = (s) => s.toUpperCase().replace(/[\s_]/g, '').replace(',', '.').replace(/^0X/, '').replace(/^\((.*)\)[₀-₉]*$/, '$1'), short = (s) => s.replace(/^0+(?=[^.])/, '').replace(/\.0*$|(\..*?)0+$/, '$1'), g = clean(text), a = clean(ex.answer);
    if (!/^[0-9A-F]+(\.[0-9A-F]+)?$/.test(g)) return null;
    return ex.kind === 'bits' ? g === a : short(g) === short(a);
  }
  if (ex.kind === 'number') { const g = number(text); return Number.isFinite(g) ? Math.abs(g - number(ex.answer)) < 1e-9 : null; }
  if (ex.kind === 'list' || ex.kind === 'set') {
    const g = numbers(text), a = numbers(ex.answer);
    if (!g.length || g.some((n) => !Number.isFinite(n))) return null;
    if (ex.kind === 'set') { g.sort((x, y) => x - y); a.sort((x, y) => x - y); }
    return g.length === a.length && g.every((n, i) => Math.abs(n - a[i]) < 1e-9);
  }
  if (ex.kind === 'complex') { const g = parts(text), a = parts(ex.answer); return g && g[0] === a[0] && g[1] === a[1]; }
  const f = readBoolean(given, ex.names);
  return f && range(0, 2 ** ex.names.length - 1).every((n) => f.run(bitsOf(n, ex.names.length)) === Number(ex.ones.includes(n))) && f.size <= ex.size;
}
/** The function given is right but longer than the shortest one. */
export const tooLong = (ex, given) => { const f = ex.kind === 'boolean' && readBoolean(given, ex.names); return Boolean(f) && f.size > ex.size && range(0, 2 ** ex.names.length - 1).every((n) => f.run(bitsOf(n, ex.names.length)) === Number(ex.ones.includes(n))); };
