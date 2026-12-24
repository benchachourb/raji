// The exercise screens: choose a subject and a level, answer, then see the solution step by step.
import { el, icon, store } from '../assets/base.js';
import { circuit } from './exercises/circuit.js';
import { SUBJECTS, check, makeExam, makeSet, tooLong } from './exercises/exercises.js';

const TEXTS = {
  ar: { title: 'تمارين الإعلام الآلي', intro: 'للسنة الأولى جامعي، فصلًا بفصل حسب البرنامج الوطني (Licence Informatique). الأعداد تتغير كل مرة، والحل مشروح خطوة بخطوة. تعمل دون إنترنت.', count: (n) => `${n} نوعًا من التمارين`, full: 'تمرين كامل:', exam: 'اختبار السداسي: كل المحاور', finalExam: 'اختبار السنة: كل محاور السداسيين', examNote: 'سؤال من كل محور على الأقل. لا يظهر التصحيح حتى النهاية.', examName: 'اختبار', sendNext: 'سجّل وتابع', skip: 'تجاوز السؤال', mark: 'علامتك', yours: 'جوابك:', none: 'دون جواب', review: 'التصحيح', level: 'المستوى', levels: ['سهل', 'متوسط', 'صعب'], mix: 'تمارين مختلطة من هذا السداسي', semester: ['السداسي الأول', 'السداسي الثاني'], follow: 'حسب محاور البرنامج الوطني المعتمد في USTO وبقية الجامعات.', done: (a, b) => `${a} من ${b} صحيح`, back: 'كل المحاور', home: 'الرئيسية', answer: 'جوابك', check: 'تحقق', reveal: 'أظهر الحل', right: 'صحيح!', wrong: 'ليس صحيحًا. راجع حسابك وحاول مرة أخرى، أو أظهر الحل.', long: 'الدالة صحيحة، لكن يمكن اختصارها أكثر.', unread: 'لم أفهم طريقة الكتابة.', solution: 'الحل', result: 'الجواب:', next: 'التالي', finish: 'النتيجة', score: 'نتيجتك', scoreHelp: 'يُحسب الجواب الصحيح من أول محاولة.', again: 'تمارين جديدة', retry: 'تمرّن على ما أخطأت فيه', perfect: 'ممتاز، كل الأجوبة صحيحة من أول مرة!', weak: 'محاور تحتاج مراجعة',
    how: { digits: 'اكتب الأرقام فقط، دون ذكر الأساس.', bits: 'اكتب كل البتات، مع الأصفار التي على اليسار.', number: 'عدد صحيح أو كسر، مثل 3/4 أو ‎-2.', list: 'افصل بين الأعداد بمسافة، مثل ⁦3 5 -2⁩.', set: 'افصل بين الأعداد بمسافة. الترتيب لا يهم.', text: 'اكتب النص كما يظهر على الشاشة تمامًا. الحروف الكبيرة والصغيرة مهمة.', words: 'اكتب القيم بالترتيب، وبينها مسافة.', complex: 'اكتب مثل 3 - 2i.', boolean: "اكتب النفي بفاصلة علوية: A' يعني ليس A. مثال: A'B + C." } },
  en: { title: 'Computer science exercises', intro: 'For first-year university, chapter by chapter, following the Algerian national programme (Licence Informatique). The numbers change each time, and the solution is explained step by step. Works offline.', count: (n) => `${n} kinds of exercises`, full: 'Complete problem:', exam: 'Semester exam: every chapter', finalExam: 'Year exam: both semesters', examNote: 'At least one question from every chapter. Corrections come at the end.', examName: 'Exam', sendNext: 'Save and go on', skip: 'Skip', mark: 'Your mark', yours: 'Your answer:', none: 'No answer', review: 'Corrections', level: 'Level', levels: ['Easy', 'Medium', 'Hard'], mix: 'A mix from this semester', semester: ['First semester', 'Second semester'], follow: 'Following the chapters of the national programme, used at USTO and other Algerian universities.', done: (a, b) => `${a} of ${b} right`, back: 'All topics', home: 'Home', answer: 'Your answer', check: 'Check', reveal: 'Show the solution', right: 'Correct!', wrong: 'Not correct. Check your work and try again, or show the solution.', long: 'The function is right, but it can be shorter.', unread: 'The answer could not be read.', solution: 'Solution', result: 'Answer:', next: 'Next', finish: 'Result', score: 'Your score', scoreHelp: 'Answers that are right the first time count.', again: 'New exercises', retry: 'Practise what you missed', perfect: 'Excellent, every answer was right the first time!', weak: 'Topics to review',
    how: { digits: 'Write the digits only, without the base.', bits: 'Write every bit, with the zeros on the left.', number: 'A whole number or a fraction, such as 3/4 or -2.', list: 'Put a space between the numbers, such as 3 5 -2.', set: 'Put a space between the numbers, in any order.', text: 'Write the text exactly as it appears on the screen, with the same capital letters.', words: 'Write the values in order, with a space between them.', complex: 'Write it like 3 - 2i.', boolean: "Write NOT with an apostrophe: A' means not A. For example: A'B + C." } },
};
const ICON = { machine: 'cpu', algo: 'flow', analysis: 'curve', algebra: 'matrix' };

export function practice({ view, go, render, lang, count }) {
  const t = () => TEXTS[lang()], say = (text) => (typeof text === 'object' ? text[lang()] : String(text));
  const button = (text, onclick, className = '') => el('button', { type: 'button', className, onclick }, text);
  /** Text with its formulas: `x` keeps its left-to-right order inside Arabic. */
  const rich = (tag, text, className = '') => el(tag, { className }, say(text).split('`').map((part, i) => (i % 2 ? el('bdi', { className: 'f', dir: 'ltr', textContent: part }) : part)));
  const line = (l) => {
    if (typeof l === 'string') return el('div', { className: 'maths', dir: 'ltr', textContent: l });
    if (l.en) return rich('p', l);
    if (l.circuit) return el('div', { className: 'figure', dir: 'ltr', innerHTML: circuit(l.circuit) }); // drawn here from fixed names, never from what a person wrote
    if (l.code) return el('div', { className: 'maths', dir: 'ltr' }, el('pre', { textContent: say(l.code) }));
    return el('div', { className: 'maths', dir: 'ltr' }, el('div', { className: `grid${l.table ? ' plain' : ''}` }, l.pre ?? '', el('table', {}, el('tbody', {}, l.m.map((row) => el('tr', {}, row.map((c) => el('td', { textContent: c }))))))));
  };
  const results = () => store.get('raji-exercises', {}), level = () => { const n = store.get('raji-level', 1); return [1, 2, 3].includes(n) ? n : 1; };
  const begin = (subject, type, list) => go({ page: 'exercise', subject, type, list: list ?? makeSet(subject, type, level(), SUBJECTS.some((s) => s.types.some(([id]) => id === type)) ? 5 : 10), now: 0, tried: false, over: false, text: '', message: '', missed: [] });

  const beginExam = (subject, scope) => go({ page: 'exercise', subject, type: scope, exam: true, list: makeExam(subject, scope, level()), now: 0, tried: false, over: false, text: '', message: '', missed: [], given: [] });

  const home = () => el('section', { className: 'stack' }, el('div', {}, el('h2', { textContent: t().title }), el('p', { className: 'muted small', textContent: t().intro })),
    el('div', { className: 'subjects' }, SUBJECTS.map((s) => el('button', { type: 'button', onclick: () => go({ page: 'exercises', subject: s.id }) }, icon(ICON[s.id]), say(s.name), lang() === 'ar' && el('small', { dir: 'ltr', textContent: s.fr }), el('small', { textContent: t().count(s.types.length) })))));

  function pick() {
    const subject = SUBJECTS.find((s) => s.id === view().subject), done = results();
    return [el('div', { className: 'row between' }, el('div', {}, el('h1', { textContent: say(subject.name) }), lang() === 'ar' && el('p', { className: 'muted', dir: 'ltr', style: 'text-align:start', textContent: subject.fr })), button(t().home, () => go({ page: 'home' }))),
      el('div', { className: 'row', role: 'group', 'aria-label': t().level }, el('span', { className: 'muted', textContent: t().level }), t().levels.map((name, i) => el('button', { type: 'button', 'aria-pressed': String(level() === i + 1), onclick: () => { store.set('raji-level', i + 1); render(); document.querySelector('#app [aria-pressed=true]').focus(); } }, name))),
      el('p', { className: 'muted small', textContent: t().follow }),
      button(t().finalExam, () => beginExam(subject.id, ''), 'primary'),
      subject.parts.map((part, i) => el('section', { className: 'stack part' }, el('div', { className: 'row between' }, el('h2', {}, `${t().semester[i]} `, el('small', { dir: 'ltr', textContent: part.name })), button(t().mix, () => begin(subject.id, part.name), i ? '' : 'primary')),
        el('div', { className: 'row' }, button(t().exam, () => beginExam(subject.id, part.name), 'primary'), el('span', { className: 'muted small', textContent: t().examNote })),
        part.chapters.map((c, n) => el('div', { className: 'chapter' }, el('h3', {}, `${n + 1}. ${say(c.name)}`, lang() === 'ar' && el('small', { dir: 'ltr', lang: 'fr', textContent: c.fr })),
          el('div', { className: 'kinds' }, c.types.map(([id, name]) => el('button', { type: 'button', onclick: () => begin(subject.id, id) }, say(name), Array.isArray(done[id]) && el('small', { textContent: t().done(...done[id]) })))),
          c.problems?.map(([id, name]) => button(`${t().full} ${say(name)}`, () => begin(subject.id, id), 'primary')))))) ];
  }

  function record(ex, right) {
    const v = view(), all = results(), [a, b] = Array.isArray(all[ex.type]) ? all[ex.type] : [0, 0];
    store.set('raji-exercises', { ...all, [ex.type]: [a + (right ? 1 : 0), b + 1] });
    if (!right) v.missed.push(ex);
    count();
  }
  function submit(given) {
    const v = view(), ex = v.list[v.now], right = check(ex, given);
    v.text = ex.kind === 'choice' ? v.text : given;
    if (right === null) v.message = `${t().unread} ${t().how[ex.kind]}`;
    else if (!right && tooLong(ex, given)) v.message = t().long;
    else {
      if (!v.tried) record(ex, right);
      v.tried = true; v.over = right || ex.kind === 'choice'; v.good = right; v.given = given; v.message = right || v.over ? '' : t().wrong;
    }
    render();
    (v.over ? document.querySelector('#next') : document.querySelector('.task input'))?.focus({ preventScroll: v.over });
  }
  const reveal = () => { const v = view(); if (!v.tried) record(v.list[v.now], false); Object.assign(v, { tried: true, over: true, good: false, message: '' }); render(); document.querySelector('#next').focus({ preventScroll: true }); };
  const next = () => { Object.assign(view(), { now: view().now + 1, tried: false, over: false, good: false, text: '', message: '' }, view().exam ? {} : { given: undefined }); render(); scrollTo({ top: 0, behavior: 'instant' }); document.querySelector('.task input')?.focus(); };

  /** In an exam an answer is kept without a word, and everything is corrected at the end. */
  function answer(given) {
    const v = view(), ex = v.list[v.now], right = given === null ? false : check(ex, given);
    if (right === null) { v.message = `${t().unread} ${t().how[ex.kind]}`; render(); document.querySelector('.task input')?.focus(); return; }
    v.given[v.now] = given;
    record(ex, right);
    next();
  }
  const solution = (ex) => [el('ol', { className: 'solution' }, ex.steps.map(([text, ...lines]) => el('li', {}, rich('p', text), lines.map(line)))), el('p', {}, `${t().result} `, el('b', { dir: 'auto', style: 'unicode-bidi:isolate;overflow-wrap:anywhere', textContent: ex.kind === 'choice' ? say(ex.options[ex.answer]) : ex.answer.replace(/-/g, '−') }))];

  function examRun(v, subject, leave) {
    const ex = v.list[v.now];
    if (!ex) {
      const right = v.list.length - v.missed.length, mark = Math.round((right / v.list.length) * 40) / 2;
      return [el('section', { className: 'card study' }, el('h1', { textContent: t().mark }), el('p', { className: 'score', dir: 'ltr', textContent: `${mark} / 20` }), el('p', { className: 'muted', textContent: t().done(right, v.list.length) })),
        el('section', { className: 'stack' }, el('h2', { textContent: t().review }), v.list.map((e, i) => {
          const given = v.given[i], good = !v.missed.includes(e);
          return el('details', { className: 'card' }, el('summary', { className: good ? 'good' : 'bad', textContent: `${good ? '✓' : '✗'} ${i + 1}. ${say(e.name)}` }),
            el('div', { className: 'task' }, rich('p', e.ask, 'ask'), e.show.map(line), el('p', {}, `${t().yours} `, el('b', { dir: 'auto', textContent: given === null ? t().none : e.kind === 'choice' ? say(e.options[given]) : given })), solution(e)));
        })),
        el('div', { className: 'row' }, button(t().again, () => beginExam(v.subject, v.type), 'primary'), leave)];
    }
    const input = ex.kind !== 'choice' && el('input', { 'aria-label': t().answer, placeholder: t().answer, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, required: true, value: v.text, oninput: (e) => { v.text = e.target.value; } });
    return [el('div', { className: 'row between' }, el('span', { className: 'muted', textContent: `${say(subject.name)} · ${t().examName}` }), el('b', { dir: 'ltr', textContent: `${v.now + 1} / ${v.list.length}` })), el('div', { className: 'meter' }, el('i', { style: `width:${(100 * v.now) / v.list.length}%` })),
      el('section', { className: 'card task' }, rich('p', ex.ask, 'ask'), ex.show.map(line),
        ex.kind === 'choice' ? el('div', { className: 'options' }, ex.options.map((o, i) => el('button', { type: 'button', dir: 'auto', onclick: () => answer(i) }, say(o))))
          : el('form', { onsubmit: (e) => { e.preventDefault(); answer(input.value); } }, input, el('button', { className: 'primary', textContent: t().sendNext })),
        t().how[ex.kind] && el('p', { className: 'muted small', textContent: t().how[ex.kind] }), el('p', { className: 'bad', role: 'status' }, v.message)),
      el('div', { className: 'row' }, button(t().skip, () => answer(null)), leave)];
  }

  function run() {
    const v = view(), ex = v.list[v.now], subject = SUBJECTS.find((s) => s.id === v.subject), leave = button(t().back, () => go({ page: 'exercises', subject: v.subject }));
    if (v.exam) return examRun(v, subject, leave);
    if (!ex) {
      const names = new Map(v.missed.map((e) => [e.type, e.name]));
      return [el('section', { className: 'card study' }, el('h1', { textContent: t().score }), el('p', { className: 'score', dir: 'ltr', textContent: `${v.list.length - v.missed.length} / ${v.list.length}` }), el('p', { className: names.size ? 'muted' : '', textContent: names.size ? t().scoreHelp : t().perfect })),
        names.size > 0 && el('section', { className: 'card stack' }, el('h2', { textContent: t().weak }), el('ul', {}, [...names.values()].map((n) => el('li', { textContent: say(n) })))),
        el('div', { className: 'row' }, names.size > 0 && button(t().retry, () => begin(v.subject, v.type, subject.problems.some(([id]) => id === v.type) ? v.missed : [...names.keys()].flatMap((type) => makeSet(v.subject, type, level(), 3))), 'primary'), button(t().again, () => begin(v.subject, v.type), names.size ? '' : 'primary'), leave)];
    }
    const input = ex.kind !== 'choice' && el('input', { 'aria-label': t().answer, placeholder: t().answer, dir: 'ltr', autocomplete: 'off', autocapitalize: 'off', spellcheck: false, required: true, value: v.text, oninput: (e) => { v.text = e.target.value; } });
    const answer = ex.kind === 'choice' ? say(ex.options[ex.answer]) : ex.answer.replace(/-/g, '−');
    return [el('div', { className: 'row between' }, el('span', { className: 'muted', textContent: `${say(subject.name)} · ${say(ex.name)}` }), el('b', { dir: 'ltr', textContent: `${v.now + 1} / ${v.list.length}` })), el('div', { className: 'meter' }, el('i', { style: `width:${(100 * v.now) / v.list.length}%` })),
      el('section', { className: 'card task' }, rich('p', ex.ask, 'ask'), ex.show.map(line),
        ex.kind === 'choice' ? el('div', { className: 'options' }, ex.options.map((o, i) => el('button', { type: 'button', disabled: v.over, dir: 'auto', className: v.over && i === ex.answer ? 'right' : v.over && i === v.given ? 'wrong' : '', onclick: () => submit(i) }, v.over && i === ex.answer && icon('check'), say(o))))
          : !v.over && el('form', { onsubmit: (e) => { e.preventDefault(); submit(input.value); } }, input, el('button', { className: 'primary', textContent: t().check })),
        !v.over && t().how[ex.kind] && el('p', { className: 'muted small', textContent: t().how[ex.kind] }),
        el('p', { className: v.over && v.good ? 'good' : 'bad', role: 'status' }, v.over && v.good ? el('b', { textContent: t().right }) : v.message)),
      v.over && el('section', { className: 'card stack' }, el('h2', { textContent: t().solution }), el('ol', { className: 'solution' }, ex.steps.map(([text, ...lines]) => el('li', {}, rich('p', text), lines.map(line)))), el('p', {}, `${t().result} `, el('b', { dir: ex.kind === 'choice' ? 'auto' : 'ltr', style: 'unicode-bidi:isolate;overflow-wrap:anywhere', textContent: answer }))),
      el('div', { className: 'row' }, v.over ? el('button', { type: 'button', id: 'next', className: 'primary', textContent: v.now + 1 < v.list.length ? t().next : t().finish, onclick: next }) : button(t().reveal, reveal), leave)];
  }
  return { home, pick, run };
}
