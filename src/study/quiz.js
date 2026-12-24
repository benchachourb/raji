// Turns cards into a quiz. No page code here, so it can be tested with Node.
import { language, plainDigits } from './study.js';

const count = (s) => s.trim().split(/\s+/).length;
const isNumber = (s) => /^\d+(?:[.,]\d+)*$/.test(s.trim());
const kind = (s) => (isNumber(s) ? 'number' : count(s) <= 3 ? 'short' : 'long');

/** A form for comparing answers: no case, accents, vowel marks, punctuation or Arabic article, and one form for each letter. */
export const plain = (s) => plainDigits(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map((w) => w.replace(/^ال(?=\p{L}{3})/u, '')).join(' ').replace(/^(the|a|an|le|la|les|l|un|une) /, '');

const shuffle = (list, rand) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Wrong answers of the same kind and the same language, the closest in length first. */
function wrongAnswers(card, cards, rand) {
  const right = plain(card.back), type = kind(card.back), seen = new Set([right]), out = [];
  const add = (s) => { const p = plain(s); if (!seen.has(p)) { seen.add(p); out.push(s); } };
  const others = shuffle(cards, rand).filter((c) => kind(c.back) === type && (type === 'number' || language(c.back) === language(card.back)));
  if (type !== 'number') others.sort((a, b) => Math.abs(a.back.length - card.back.length) - Math.abs(b.back.length - card.back.length));
  else others.splice(0, others.length, ...others.filter((c) => c.back.length === card.back.length));
  others.forEach((c) => add(c.back));
  if (type === 'number' && /^\d{1,9}$/.test(card.back)) { // invent close numbers when the lesson has too few
    const n = Number(card.back), step = card.back.length === 4 ? [1, 2, 3, 5, 8, 10] : [1, 2, 3, 5].map((x) => x * Math.max(1, Math.round(n / 10)));
    for (const s of shuffle(step.flatMap((x) => [n + x, n - x]), rand)) if (s >= 0 && out.length < 3) add(String(s));
  }
  return out.slice(0, 3);
}

/** Questions: { at, type: 'choice' | 'truefalse' | 'type', front, back, options?, shown?, answer }. `at` is the card's place in the list. */
export function makeQuiz(cards, size = 10, rand = Math.random) {
  // Cards the person forgets most come first.
  const order = shuffle(cards.map((card, at) => ({ card, at })), rand).sort((a, b) => (b.card.lapses ?? 0) - (a.card.lapses ?? 0));
  const out = [];
  for (const { card, at } of order) {
    if (out.length === size) break;
    const wrong = wrongAnswers(card, cards, rand), can = [wrong.length > 1 && 'choice', wrong.length > 0 && 'truefalse', kind(card.back) !== 'long' && 'type'].filter(Boolean);
    if (!can.length) continue;
    const wanted = ['choice', 'type', 'choice', 'truefalse'][out.length % 4], type = can.includes(wanted) ? wanted : can[0], base = { at, type, front: card.front, back: card.back };
    if (type === 'choice') { const options = shuffle([card.back, ...wrong], rand); out.push({ ...base, options, answer: options.indexOf(card.back) }); }
    else if (type === 'truefalse') { const answer = rand() < 0.5; out.push({ ...base, shown: answer ? card.back : wrong[0], answer }); }
    else out.push({ ...base, answer: card.back });
  }
  return out;
}

export function isRight(question, given) {
  if (question.type !== 'type') return given === question.answer;
  const a = plain(given), b = plain(question.answer);
  if (!a) return false;
  // One wrong letter is accepted in a long word, never in a number.
  return a === b || (b.length >= 6 && !/\d/.test(b) && oneEdit(a, b));
}
function oneEdit(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}
