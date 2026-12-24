import { tiltOf } from '../assets/image.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isRight, makeQuiz, plain } from '../src/study/quiz.js';
import { addDays, cleanDeck, forecast, joinLines, makeCards, newCard, review, streak } from '../src/study/study.js';
import { cutLines, lettersOf, lineInput, sureOf } from '../src/input/hand.js';
import { listen, punctuate } from '../src/input/speech.js';

test('raji: makes cards from each kind of line', () => {
  const cards = makeCards(['س: ما عاصمة الجزائر؟', 'ج: مدينة الجزائر', 'التركيب الضوئي: عملية تصنع بها النباتات غذاءها', 'الخلية هي أصغر وحدة في الكائن الحي.', '1. استقلت الجزائر في 5 جويلية 1962.', 'Water boils at 99.5 degrees here', 'The cell is the smallest unit of life', 'La cellule est la plus petite unité', 'المصادر:', 'قصير'].join('\n'));
  assert.deepEqual(cards.map((c) => [c.front, c.back]), [
    ['ما عاصمة الجزائر؟', 'مدينة الجزائر'], ['ما المقصود بـ«التركيب الضوئي»؟', 'عملية تصنع بها النباتات غذاءها'], ['ما هي الخلية؟', 'أصغر وحدة في الكائن الحي'],
    ['استقلت الجزائر في 5 جويلية ____', '1962'], ['Water boils at ____ degrees here', '99.5'], ['What is the cell?', 'the smallest unit of life'], ["Qu'est-ce que : La cellule ?", 'la plus petite unité']]);
  assert.deepEqual(makeCards(''), []);
  assert.equal(makeCards('تؤثر الجاذبية على حركة الكواكب، والجاذبية تجعل الأجسام تسقط نحو الأرض دائمًا').length, 1);
});
test('raji: intervals grow, forgetting resets, and the exam is respected', () => {
  let c = newCard({ front: 'a', back: 'b' }, '2026-12-30');
  const seen = [];
  for (let i = 0; i < 5; i++) { c = review(c, 2, c.due); seen.push(c.interval); }
  assert.deepEqual(seen, [1, 3, 8, 20, 50]);
  const lost = review(c, 0, c.due);
  assert.deepEqual([lost.interval, lost.due, lost.reps, lost.lapses], [0, c.due, 0, 1]);
  assert.ok([1, 2, 3].map((g) => review(c, g, c.due).interval).every((v, i, a) => i === 0 || v > a[i - 1]));
  assert.equal(review(c, 3, '2027-05-01', '2027-06-07').due, '2027-06-06');
  assert.equal(review(c, 3, '2027-06-06', '2027-06-07').due, '2027-06-07');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
});
test('raji: forecast, streak and damaged files', () => {
  const cards = ['2026-12-01', '2026-12-24', '2026-12-26', '2027-03-01'].map((due) => ({ due }));
  assert.deepEqual(forecast(cards, '2026-12-24', 3).map((d) => d.count), [2, 0, 1]);
  assert.equal(streak({ '2026-12-23': 3, '2026-12-22': 1, '2026-12-20': 1 }, '2026-12-24'), 2);
  assert.equal(cleanDeck({ name: 'x', cards: [{ front: 1 }] }, '2026-12-24'), null);
  const deck = cleanDeck({ name: 'x', exam: 'no', cards: [null, { front: 'a', back: 'b', ease: 99, due: 'z', interval: -4, evil: 1 }] }, '2026-12-24');
  assert.deepEqual(deck, { name: 'x', exam: '', cards: [{ front: 'a', back: 'b', due: '2026-12-24', interval: 0, ease: 5, reps: 0, lapses: 0 }] });
});

test('raji: joins the lines of a photographed page', () => {
  const ar = [['الدرس الأول: الخلية', 400, 900], ['الخلية هي أصغر وحدة بنائية ووظيفية', 102, 900], ['في الكائن الحي.', 600, 900], ['النواة: مركز \u200fالتحكم في الخلية وفيها المادة', 100, 900], ['الوراثية', 700, 900], ['— —', 100, 200], ['سنة ١٩٦٢', 600, 900]].map(([text, x0, x1]) => ({ text, x0, x1 }));
  assert.equal(joinLines(ar), 'الدرس الأول: الخلية\nالخلية هي أصغر وحدة بنائية ووظيفية في الكائن الحي.\nالنواة: مركز التحكم في الخلية وفيها المادة الوراثية\nسنة 1962');
  assert.equal(joinLines([{ text: 'La cellule est la plus petite uni-', x0: 0, x1: 100 }, { text: 'té du vivant', x0: 0, x1: 40 }, { text: 'Titre', x0: 0, x1: 20 }]), 'La cellule est la plus petite unité du vivant\nTitre');
  const short = [{ text: 'Photosynthesis: how plants make food', x0: 100, x1: 700 }, { text: 'Water boils at 100 degrees.', x0: 100, x1: 500 }];
  assert.equal(joinLines(short, 1200).split('\n').length, 2); // a long line, not a cut one
  assert.equal(joinLines([short[0], { text: 'using sunlight', x0: 100, x1: 300 }], 800).split('\n').length, 1);
  assert.equal(joinLines([]), '');
  assert.deepEqual(makeCards(joinLines(ar)).map((c) => c.front), ['ما هي الخلية؟', 'ما المقصود بـ«النواة»؟']);
});
test('raji: quiz questions always have one right answer', () => {
  const cards = makeCards('اندلعت الثورة في أول نوفمبر 1954.\nاستقلت الجزائر في 5 جويلية 1962.\nالنواة: مركز التحكم في الخلية وفيها المادة الوراثية\nالميتوكوندريا: عضية تنتج الطاقة داخل الخلية\nالخلية هي أصغر وحدة في الكائن الحي.\nما عاصمة الجزائر؟\nمدينة الجزائر');
  const kinds = new Set();
  for (let i = 0; i < 300; i++) for (const q of makeQuiz(cards)) {
    kinds.add(q.type);
    if (q.type === 'choice') { assert.equal(q.options[q.answer], q.back); assert.equal(new Set(q.options.map(plain)).size, q.options.length); assert.ok(q.options.length >= 3); }
    if (q.type === 'truefalse') assert.equal(q.answer, plain(q.shown) === plain(q.back));
    assert.ok(isRight(q, q.answer) && cards[q.at].front === q.front);
  }
  assert.equal(kinds.size, 3);
  assert.equal(makeQuiz(cards, 3).length, 3);
  assert.equal(makeQuiz([{ front: 'a', back: 'a long answer that stands alone' }]).length, 0);
  assert.equal(makeQuiz(cards.map((c, i) => ({ ...c, lapses: i === 4 ? 3 : 0 })))[0].at, 4);
});
test('raji: typed answers forgive spelling, not facts', () => {
  const ok = (answer, given) => isRight({ type: 'type', answer }, given);
  assert.ok(ok('مدينة الجزائر', 'مدينه جزائر') && ok('الأوراس', 'الاوراس') && ok('Énergie', 'energie') && ok('1962', '١٩٦٢') && ok('Oxygen', 'oxigen') && ok('la cellule', 'Cellule'));
  assert.ok(!ok('1962', '1961') && !ok('1962', '') && !ok('نواة', 'خلية') && !ok('Oxygen', 'hydrogen'));
});

test('raji: measures how much the lines lean', () => {
  const page = (degrees) => { const w = 600, h = 500, d = new Uint8ClampedArray(w * h * 4).fill(235), k = Math.tan((degrees * Math.PI) / 180); for (let y = 0; y < h; y++) for (let x = 60; x < 540; x++) if ((((y - k * (x - 300)) % 30) + 30) % 30 < 5 && x % 11 < 7) d.set([30, 30, 30], (y * w + x) * 4); return tiltOf(d, w, h); };
  for (const a of [-10, -3, 0, 6, 12]) assert.ok(Math.abs(page(a) - a) < 0.6, `${a}: ${page(a)}`);
  assert.equal(tiltOf(new Uint8ClampedArray(400 * 400 * 4).fill(255), 400, 400), 0);
});

test('raji: dictation writes lines and explains why it stops', async () => {
  assert.equal(punctuate(' الخلية  نقطتان أصغر وحدة'), 'الخلية: أصغر وحدة');
  assert.equal(punctuate('la cellule deux points unité'), 'la cellule: unité'); assert.equal(punctuate('a colony lives'), 'a colony lives');
  const make = () => { const ears = []; return [ears, class { constructor() { ears.push(this); this.starts = 0; } start() { this.starts++; this.onstart?.(); } stop() { this.onend(); } }]; };
  const results = (...list) => ({ results: list.map((transcript) => Object.assign([{ transcript }], { isFinal: true })) });
  let [ears, Ear] = make(), lines = [], ends = []; const on = { text: (l) => lines.push(l), end: (p) => ends.push(p) };
  let stop = listen('ara+fra', on, Ear); assert.equal(ears[0].lang, 'ar-DZ');
  ears[0].onresult(results('one')); ears[0].onresult(results('one', 'two')); ears[0].onend(); ears[0].onresult(results('three')); assert.deepEqual([lines, ears[0].starts, ends], [['one', 'two', 'three'], 2, []]);
  stop(); await new Promise((done) => setTimeout(done, 750)); assert.deepEqual(ends, ['']);
  for (const [error, problem] of [['not-allowed', 'denied'], ['network', 'network'], ['language-not-supported', 'language'], ['other', 'failed']]) { [ears, Ear] = make(); ends = []; stop = listen('fra', on, Ear); ears[0].onerror({ error }); ears[0].onend(); assert.deepEqual(ends, [problem]); }
  [ears, Ear] = make(); ends = []; listen('eng', on, Ear); for (let i = 0; i < 3; i++) { ears[0].onerror({ error: 'no-speech' }); ears[0].onend(); } assert.deepEqual(ends, ['silent']);
  assert.equal(listen('ara', on, null), null);
});
test('raji: a handwritten page is cut into lines, without specks and ruled lines', () => {
  const w = 1000, h = 700, gray = new Uint8Array(w * h).fill(235), box = (x0, y0, x1, y1, v = 40) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) gray[y * w + x] = v; };
  // three full lines, then a short one lower down
  [120, 200, 280].forEach((y) => { for (let x = 150; x < 850; x += 40) box(x, y, x + 24, y + 22); }); for (let x = 600; x < 850; x += 40) box(x, 500, x + 24, 522);
  box(20, 160, 980, 163, 120); box(400, 620, 402, 622);
  const { ink, lines } = cutLines(gray, w, h); assert.equal(lines.length, 4);
  assert.deepEqual(lines.map((l) => [Math.round(l.y0 / 10) * 10, Math.round(l.y1 / 10) * 10]), [[120, 140], [200, 220], [280, 300], [500, 520]]); assert.ok(lines[3].x0 >= 595 && lines[0].x0 >= 145);
  assert.equal(ink[161 * w + 30], 0); assert.equal(ink[621 * w + 401], 0); assert.equal(cutLines(new Uint8Array(w * h).fill(235), w, h).lines.length, 0);
  const { data, dims } = lineInput(ink, w, lines[3]); assert.equal(dims[2], 96); assert.equal(dims[3] % 32, 0); assert.equal(data.length, 96 * dims[3]); assert.ok(data[48 * dims[3] + 10] < 0.2 && data.at(-1) === 1);
});
test('raji: handwriting scores become letters from right to left', () => {
  const classes = 74, at = (...picks) => { const s = new Float32Array(picks.length * classes); picks.forEach((c, i) => { s[i * classes + c] = 20; }); return s; }, code = (c) => [' ', ...'0123456789!.،؟؛"\'-:#(),%/ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهويى'].indexOf(c) + 4;
  assert.equal(lettersOf(at(code('ب'), code('ب'), 0, code('ا'), code('ب'), 0), classes), 'باب'); assert.equal(lettersOf(at(0, 1, 2), classes), '');
  assert.ok(sureOf(at(code('ب'), 0), classes) > 0.99); assert.ok(sureOf(new Float32Array(classes * 3).map((_, i) => (i % classes === 9 ? 0.1 : 0)), classes) < 0.05); assert.equal(sureOf(at(0), classes), 0);
});
