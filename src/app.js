import { swap } from '../assets/moves.js';
import { $, download, el, icon, start, store } from '../assets/base.js';
import { pack, unpack } from '../assets/pack.js';
import { isRight, makeQuiz } from './study/quiz.js';
import { practice } from './practice.js';
import { listen } from './input/speech.js';
import { cleanDeck, dayOf, daysBetween, dueCards, forecast, makeCards, newCard, review, streak } from './study/study.js';

const TEXTS = {
  ar: { title: 'راجع', heading: 'صوّر درسك، وراجعه قبل أن تنساه', intro: 'يحوّل راجع الدرس إلى بطاقات أسئلة وكويز، ثم يعرض كل بطاقة في اليوم المناسب: الصعبة تعود بسرعة، والسهلة تبتعد.', due: 'للمراجعة اليوم', total: 'كل البطاقات', streak: 'أيام متتالية',
    decks: 'دروسي', newDeck: 'درس جديد', name: 'اسم الدرس', lesson: 'نص الدرس', lessonHint: 'ألصق الدرس هنا. أفضل النتائج مع أسطر مثل «المصطلح: معناه» أو سؤال وتحته جوابه.', make: 'اصنع البطاقات', sample: 'درس تجريبي', noCards: 'لم أجد جملًا صالحة. جرّب نصًا أطول، أو اكتب «المصطلح: معناه» في كل سطر.',
    check: 'راجع البطاقات قبل حفظها', checkHelp: 'صُنعت بقواعد لغوية بسيطة وليس بذكاء اصطناعي، فصحّح أو احذف ما لا يناسبك.', front: 'السؤال', back: 'الجواب', remove: 'حذف', addCard: 'بطاقة جديدة', save: 'حفظ', cancel: 'إلغاء', open: 'فتح', studyNow: 'راجع الآن', done: 'لا شيء اليوم',
    exam: 'تاريخ الامتحان (اختياري)', examHelp: 'لن تتأخر أي بطاقة إلى ما بعد اليوم الذي يسبق الامتحان.', left: 'بقي للامتحان', week: 'الأيام السبعة القادمة', edit: 'تعديل البطاقات', share: 'مشاركة الدرس', shareHelp: 'الرابط يحمل البطاقات دون نتائجك.', copied: 'نُسخ الرابط', tooLong: 'الدرس طويل على رابط واحد. استعمل «حفظ ملف».', file: 'حفظ ملف', import: 'فتح ملف', deleteDeck: 'حذف الدرس', sure: 'هل تريد حذف هذا الدرس ونتائجه؟', bad: 'هذا الملف أو الرابط غير صالح.', full: 'تعذر الحفظ في هذا المتصفح. احفظ ملفًا الآن.',
    photos: 'من الصور أو الصوت', photosHelp: 'صوّر صفحة مطبوعة واضحة. تُقرأ الصور داخل هاتفك ولا تُرفع. أول مرة يُحمَّل القارئ (5 إلى 8 ميغابايت).', hand: 'خط يد عربي', handHelp: 'صوّر صفحة مكتوبة بخط اليد من الأعلى، وفي ضوء جيد. تُقرأ داخل هاتفك بنموذج KHATT ولا تُرفع. أول مرة يُحمَّل القارئ (نحو 30 ميغابايت، ويفضل Wi-Fi). النتيجة تقريبية: كثير من الكلمات يحتاج إلى تصحيح، خاصة مع الخط السريع.', handUnsure: 'هذا الخط صعب على القارئ. إن كثرت الأخطاء، فاقرأ الدرس بصوتك.', skipped: (n) => `أسطر لم تُقرأ وتُركت: ${n}.`, handDone: 'انتهت القراءة. قارن النص بدفترك وصحّح الكلمات قبل صنع البطاقات.', speak: 'اقرأ الدرس بصوتك', stopSpeak: 'توقف', speakHelp: 'درسك مكتوب بخط اليد؟ اقرأه بصوتك والهاتف يكتبه. قل «نقطتان» بين المصطلح ومعناه، وتوقف قليلًا بعد كل جملة. يحوّل المتصفح الصوت إلى نص، وقد يرسله إلى خدمته (Google أو Apple مثلًا).', noSpeak: 'هذا المتصفح لا يكتب ما تقوله. جرّب Chrome أو Safari، أو زر الميكروفون في لوحة المفاتيح.', hearing: 'أسمعك… اقرأ بهدوء.', heard: 'توقفت. راجع النص ثم اصنع البطاقات.', speakErrors: { denied: 'الميكروفون ممنوع. اسمح به لهذا الموقع من إعدادات المتصفح.', network: 'تعذر الوصول إلى خدمة الصوت. تحقق من الإنترنت، أو استعمل زر الميكروفون في لوحة المفاتيح.', language: 'هذا المتصفح لا يفهم هذه اللغة. جرّب Chrome.', silent: 'لم أسمع شيئًا. قرّب الهاتف وحاول مرة أخرى.', failed: 'توقف التسجيل. حاول مرة أخرى.' }, camera: 'تصوير', choose: 'اختيار صور', langs: 'لغة الدرس', ara: 'العربية', fra: 'الفرنسية', eng: 'الإنجليزية', 'ara+fra': 'العربية والفرنسية',
    loading: 'تحضير القارئ…', reading: (n, of, share) => `قراءة الصفحة ${n} من ${of}: ${share}%`, readDone: 'انتهت القراءة. صحّح النص إن لزم، ثم اصنع البطاقات.', unsure: 'لم أقرأ بعض الصور جيدًا. تأكد من اختيار لغة الدرس، وصوّر من الأعلى وعن قرب. إن كان الدرس بخط اليد، فاختر «خط يد عربي»، أو اقرأه بصوتك.', nothing: 'لم أجد نصًا في الصور. صوّر الصفحة من الأعلى وبإضاءة جيدة.', unreadable: 'تعذر فتح:', readFailed: 'تعذر تشغيل القارئ. تحقق من الإنترنت وحاول مرة أخرى.', photoLesson: 'درس من الصور',
    quiz: 'كويز', quizFew: 'أضف بطاقات أكثر لتصنع كويزًا.', isTrue: 'هل هذا الجواب صحيح؟', yes: 'صحيح', no: 'خطأ', yourAnswer: 'اكتب الجواب', checkAnswer: 'تحقق', next: 'التالي', result: 'النتيجة', right: 'إجابة صحيحة', wrong: 'إجابة خاطئة', answerIs: 'الجواب:', score: 'نتيجتك', mistakes: 'راجع هذه، وستعود إليك اليوم', perfect: 'ممتاز، كل الأجوبة صحيحة!', again2: 'كويز جديد', toLesson: 'العودة إلى الدرس',
    show: 'أظهر الجواب', grades: ['نسيت', 'صعب', 'جيد', 'سهل'], again: 'بعد قليل', keys: 'لوحة المفاتيح: مسافة لإظهار الجواب، ثم 1 إلى 4', finished: 'أحسنت، انتهت مراجعة اليوم', reviewed: 'بطاقات راجعتها', remembered: 'تذكرتها من أول مرة', home: 'الرئيسية', local: 'دروسك محفوظة في هذا المتصفح فقط. احفظ ملفًا إن أردت نقلها إلى جهاز آخر.',
    cards: (n) => (n === 1 ? 'بطاقة واحدة' : n === 2 ? 'بطاقتان' : n <= 10 ? `${n} بطاقات` : `${n} بطاقة`),
    days: (n) => (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`),
    sampleName: 'تاريخ وعلوم (مثال)', sampleText: 'اندلعت ثورة التحرير الجزائرية في أول نوفمبر 1954.\nانعقد مؤتمر الصومام في 20 أوت 1956 ونظّم الثورة سياسيًا وعسكريًا.\nاستقلت الجزائر في 5 جويلية 1962 بعد 132 سنة من الاستعمار.\nالخلية هي أصغر وحدة بنائية ووظيفية في الكائن الحي.\nالتركيب الضوئي: عملية تصنع بها النباتات غذاءها باستعمال ضوء الشمس\nما هي عاصمة الجزائر؟\nمدينة الجزائر' },
  en: { title: 'Raji', heading: 'Photograph your lesson, review it before you forget', intro: 'Raji turns a lesson into question cards and a quiz, then shows each card on the right day: hard ones come back soon, easy ones wait longer.', due: 'To review today', total: 'Cards', streak: 'Days in a row',
    decks: 'My lessons', newDeck: 'New lesson', name: 'Lesson name', lesson: 'Lesson text', lessonHint: 'Paste the lesson here. Lines like “term: meaning”, or a question with its answer below, work best.', make: 'Make the cards', sample: 'Sample lesson', noCards: 'No usable sentences found. Try a longer text, or write “term: meaning” on each line.',
    check: 'Check the cards before saving', checkHelp: 'They are made with simple language rules, not AI, so correct or remove what does not suit you.', front: 'Question', back: 'Answer', remove: 'Remove', addCard: 'New card', save: 'Save', cancel: 'Cancel', open: 'Open', studyNow: 'Review now', done: 'Nothing today',
    exam: 'Exam date (optional)', examHelp: 'No card will wait past the day before the exam.', left: 'Until the exam', week: 'The next seven days', edit: 'Edit the cards', share: 'Share the lesson', shareHelp: 'The link carries the cards, not your results.', copied: 'Link copied', tooLong: 'The lesson is too long for one link. Use “Save file”.', file: 'Save file', import: 'Open file', deleteDeck: 'Delete the lesson', sure: 'Delete this lesson and its results?', bad: 'This file or link is not valid.', full: 'This browser could not save. Save a file now.',
    photos: 'From photos or your voice', photosHelp: 'Take a clear photo of a printed page. Photos are read on your phone and never uploaded. The reader (5 to 8 MB) loads the first time.', hand: 'Arabic handwriting', handHelp: 'Photograph the handwritten page from above, in good light. It is read on your phone by the KHATT model and never uploaded. The reader (about 30 MB) loads the first time, so Wi-Fi is best. The result is approximate: many words need correcting, above all with fast writing.', handUnsure: 'This handwriting is hard for the reader. If there are many mistakes, read the lesson aloud.', skipped: (n) => `Lines that could not be read and were left out: ${n}.`, handDone: 'Finished reading. Compare the text with your notebook and correct it before making the cards.', speak: 'Read it aloud', stopSpeak: 'Stop', speakHelp: 'Is your lesson handwritten? Read it aloud and the phone writes it. Say “colon” between a term and its meaning, and pause after each sentence. The browser turns your voice into text and may send it to its own service, such as Google or Apple.', noSpeak: 'This browser cannot write what you say. Try Chrome or Safari, or the microphone on your keyboard.', hearing: 'Listening… read calmly.', heard: 'Stopped. Check the text, then make the cards.', speakErrors: { denied: 'The microphone is blocked. Allow it for this site in the browser settings.', network: 'The speech service could not be reached. Check your connection, or use the microphone on your keyboard.', language: 'This browser does not understand this language. Try Chrome.', silent: 'Nothing was heard. Hold the phone closer and try again.', failed: 'Listening stopped. Try again.' }, camera: 'Take a photo', choose: 'Choose photos', langs: 'Lesson language', ara: 'Arabic', fra: 'French', eng: 'English', 'ara+fra': 'Arabic and French',
    loading: 'Preparing the reader…', reading: (n, of, share) => `Reading page ${n} of ${of}: ${share}%`, readDone: 'Finished reading. Correct the text if needed, then make the cards.', unsure: 'Some photos were not read well. Check the lesson language, and take the photo from above and close up. If the lesson is handwritten in Arabic, choose “Arabic handwriting”, or read it aloud.', nothing: 'No text found. Take the photo from above, in good light.', unreadable: 'Could not open:', readFailed: 'The reader could not start. Check your connection and try again.', photoLesson: 'Lesson from photos',
    quiz: 'Quiz', quizFew: 'Add more cards to make a quiz.', isTrue: 'Is this answer correct?', yes: 'True', no: 'False', yourAnswer: 'Type the answer', checkAnswer: 'Check', next: 'Next', result: 'Result', right: 'Correct', wrong: 'Not correct', answerIs: 'Answer:', score: 'Your score', mistakes: 'Review these. They come back today', perfect: 'Excellent, every answer is correct!', again2: 'New quiz', toLesson: 'Back to the lesson',
    show: 'Show the answer', grades: ['Forgot', 'Hard', 'Good', 'Easy'], again: 'Soon', keys: 'Keyboard: space shows the answer, then 1 to 4', finished: 'Well done, today’s review is finished', reviewed: 'Cards reviewed', remembered: 'Remembered first time', home: 'Home', local: 'Your lessons are saved in this browser only. Save a file to move them to another device.',
    cards: (n) => (n === 1 ? '1 card' : `${n} cards`),
    days: (n) => (n === 1 ? '1 day' : `${n} days`),
    sampleName: 'Biology (sample)', sampleText: 'Photosynthesis: how plants make food using sunlight\nThe cell is the smallest living unit of an organism.\nWater boils at 100 degrees Celsius at sea level.\nWhich gas do plants release?\nOxygen' },
};
let t, lang, decks = {}, log = {}, view = { page: 'home' }, note = '', unsaved = false, reading = '', stopListening = null;
const draft = { name: '', text: '', langs: '' };

const today = () => dayOf(new Date());
const newId = () => [...crypto.getRandomValues(new Uint32Array(2))].map((n) => n.toString(36)).join('');
const save = () => { unsaved = !store.set('raji', { decks, log }); };
const go = (next) => { stopListening?.(); view = next; note = ''; render(); scrollTo({ top: 0, behavior: 'instant' }); };
const button = (text, onclick, className = '', name = '') => el('button', { type: 'button', className, onclick }, name && icon(name), text);
const field = (label, input) => el('label', { className: 'field' }, el('span', { textContent: label }), input);

function load() {
  const saved = store.get('raji', {});
  decks = Object.fromEntries(Object.entries(saved.decks ?? {}).map(([id, d]) => [id, cleanDeck(d, today())]).filter(([, d]) => d));
  log = Object.fromEntries(Object.entries(saved.log ?? {}).filter(([day, n]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(n)));
}
function receive(raw) {
  const deck = cleanDeck(raw, today());
  if (!deck) { note = t.bad; view = { page: 'home' }; return; }
  view = { page: 'edit', deck }; // the person sees the cards before anything is saved
}
async function openLink() {
  const data = /^#d=(.+)$/.exec(location.hash)?.[1];
  if (!data) return;
  history.replaceState(null, '', location.pathname);
  try { receive(await unpack(data)); } catch { receive(null); }
}

function home() {
  const all = Object.values(decks).flatMap((d) => d.cards), name = el('input', { required: true, maxLength: 80, value: draft.name, oninput: (e) => { draft.name = e.target.value; } });
  const text = el('textarea', { required: true, id: 'lesson', maxLength: 60000, value: draft.text, placeholder: t.lessonHint, dir: draft.text ? 'auto' : '', oninput: (e) => { draft.text = e.target.value; e.target.dir = draft.text ? 'auto' : ''; } });
  const make = (title, lesson) => { const cards = makeCards(lesson); if (cards.length) { Object.assign(draft, { name: '', text: '' }); reading = ''; go({ page: 'edit', deck: { name: title, exam: '', cards: cards.map((c) => newCard(c, today())) } }); } else { problem.textContent = t.noCards; } };
  const problem = el('p', { className: 'bad', role: 'alert' });
  return [
    el('div', { className: 'intro' }, el('h1', { textContent: t.heading }), el('p', { className: 'lead muted', textContent: t.intro })),
    note && el('p', { className: 'card bad', role: 'alert', textContent: note }),
    all.length > 0 && el('div', { className: 'tiles' }, [[t.due, all.filter((c) => c.due <= today()).length], [t.total, all.length], [t.streak, streak(log, today())]].map(([k, v]) => el('div', { className: 'card' }, el('strong', { textContent: v }), el('span', { className: 'muted small', textContent: k })))),
    all.length > 0 && el('section', { className: 'decks' }, el('h2', { textContent: t.decks }), Object.entries(decks).map(([id, d]) => { const due = dueCards(d, today()).length; return el('article', { className: 'card deck row between' }, el('div', {}, el('h3', { textContent: d.name, dir: 'auto' }), el('p', { className: 'muted small', textContent: `${t.cards(d.cards.length)}${d.exam > today() ? ` · ${t.left}: ${t.days(daysBetween(today(), d.exam))}` : ''}` })), el('div', { className: 'row' }, el('span', { className: 'pill', textContent: due ? `${t.due}: ${due}` : t.done }), due > 0 && button(t.studyNow, () => study(id), 'primary'), button(t.open, () => go({ page: 'deck', id })))); })),
    exercises.home(),
    el('form', { className: 'card stack', onsubmit: (e) => { e.preventDefault(); make(name.value.trim() || '—', text.value); } }, el('h2', { textContent: t.newDeck }), photoBox(), field(t.name, name), field(t.lesson, text), problem,
      el('div', { className: 'row' }, el('button', { className: 'primary', textContent: t.make }), button(t.sample, () => make(t.sampleName, t.sampleText)), el('label', { className: 'button' }, t.import, el('input', { type: 'file', accept: '.json,application/json', className: 'hidden-input', onchange: async (e) => { try { receive(JSON.parse(await e.target.files[0].text())); } catch { receive(null); } render(); } })))),
    el('p', { className: 'muted small', textContent: t.local }),
  ];
}

let busy = false;
// The service worker keeps the reader for offline use, but only once it controls this page. Wait for it, 5 seconds at most.
const saver = new Promise((done) => {
  const sw = navigator.serviceWorker;
  if (!sw || sw.controller) { done(); return; }
  sw.addEventListener('controllerchange', done, { once: true });
  setTimeout(done, 5000);
});
function photoBox() {
  const choice = draft.langs || (lang === 'ar' ? 'ara' : 'eng');
  const picker = (label, name, extra) => el('label', { className: 'button' }, icon(name), label, el('input', { type: 'file', accept: 'image/*', className: 'hidden-input', disabled: busy, ...extra, onchange: (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) void read(files, choice); } }));
  return el('fieldset', { className: 'photos stack' }, el('legend', { textContent: t.photos }),
    el('div', { className: 'row' }, picker(t.camera, 'camera', { capture: 'environment' }), picker(t.choose, 'image', { multiple: true }), el('select', { 'aria-label': t.langs, onchange: (e) => { draft.langs = e.target.value; render(); } }, ['ara', 'fra', 'eng', 'ara+fra', 'hand'].map((v) => el('option', { value: v, textContent: t[v], selected: v === choice })))),
    el('div', { className: 'row' }, button(stopListening ? t.stopSpeak : t.speak, () => (stopListening ? stopListening() : dictate(choice)), stopListening ? 'primary' : '', 'mic')),
    el('p', { className: 'small', id: 'reading', role: 'status', textContent: reading }), el('p', { className: 'muted small', textContent: choice === 'hand' ? t.handHelp : t.photosHelp }), el('p', { className: 'muted small', textContent: t.speakHelp }));
}
function dictate(language) {
  if (busy) return;
  const redraw = () => { if (view.page === 'home') render(); };
  const stop = listen(language, {
    text: (line) => { draft.text = `${draft.text}${draft.text && !draft.text.endsWith('\n') ? '\n' : ''}${line}`.slice(0, 60000); const box = $('#lesson'); if (box) { box.value = draft.text; box.dir = 'auto'; box.scrollTop = box.scrollHeight; } },
    end: (problem) => { stopListening = null; reading = problem ? t.speakErrors[problem] : t.heard; redraw(); },
  });
  if (stop) { stopListening = stop; reading = t.hearing; } else reading = t.noSpeak;
  redraw();
}
async function read(files, languages) {
  if (busy) return;
  const say = (text) => { reading = text; const box = $('#reading'); if (box) box.textContent = text; }; // the page is not drawn again while someone types
  const refresh = () => { if (view.page === 'home') render(); };
  busy = true; reading = t.loading; refresh();
  await saver;
  try {
    const { readPhotos } = await import('./input/read.js'), pages = await readPhotos(files, languages, (page, share) => say(t.reading(Math.min(page + 1, files.length), files.length, Math.round(share * 100))));
    const found = pages.filter((p) => p.confidence >= 55).map((p) => p.text).filter(Boolean), failed = pages.map((p) => p.failed).filter(Boolean);
    if (found.length) { draft.text = [draft.text.trim(), ...found].filter(Boolean).join('\n').slice(0, 60000); draft.name ||= t.photoLesson; }
    reading = [found.length ? (languages === 'hand' ? t.handDone : t.readDone) : t.nothing, pages.some((p) => p.confidence < 75) && (languages === 'hand' ? t.handUnsure : t.unsure), pages.some((p) => p.skipped) && t.skipped(pages.reduce((n, p) => n + (p.skipped ?? 0), 0)), failed.length > 0 && `${t.unreadable} ${failed.join('، ')}`].filter(Boolean).join(' ');
  } catch { reading = t.readFailed; }
  busy = false; refresh();
}

function edit() {
  const { deck, id } = view, name = el('input', { value: deck.name, maxLength: 80, required: true }), exam = el('input', { type: 'date', value: deck.exam, min: today() });
  const keep = () => { deck.name = name.value; deck.exam = exam.value; };
  const box = (card, key, label) => el('textarea', { value: card[key], 'aria-label': label, placeholder: label, dir: 'auto', maxLength: key === 'front' ? 500 : 1000, oninput: (e) => { card[key] = e.target.value; } });
  return [el('h1', { textContent: t.check }), !id && el('p', { className: 'muted', textContent: t.checkHelp }),
    el('form', { className: 'card stack', onsubmit: (e) => { e.preventDefault(); keep(); const clean = cleanDeck(deck, today()); if (!clean) return; const key = id ?? newId(); decks[key] = clean; void navigator.storage?.persist?.(); save(); go({ page: 'deck', id: key }); } },
      field(t.name, name), field(t.exam, exam), el('p', { className: 'muted small', textContent: t.examHelp }),
      el('div', {}, deck.cards.map((card, i) => el('div', { className: 'edit' }, box(card, 'front', t.front), box(card, 'back', t.back), el('button', { type: 'button', 'aria-label': `${t.remove} ${i + 1}`, title: t.remove, onclick: () => { keep(); deck.cards.splice(i, 1); render(); } }, icon('trash'))))),
      el('div', { className: 'row' }, el('button', { className: 'primary', textContent: t.save, disabled: !deck.cards.length }), button(t.addCard, () => { keep(); deck.cards.push(newCard({ front: '', back: '' }, today())); render(); $('.edit:last-child textarea').focus(); }), button(t.cancel, () => go(id ? { page: 'deck', id } : { page: 'home' }))))];
}

function deckPage() {
  const { id } = view, deck = decks[id], due = dueCards(deck, today()).length, week = forecast(deck.cards, today()), top = Math.max(1, ...week.map((d) => d.count));
  const weekday = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }), status = el('p', { className: 'muted small', role: 'status', textContent: t.shareHelp });
  const plain = { name: deck.name, cards: deck.cards.map(({ front, back }) => ({ front, back })) };
  return [
    el('div', { className: 'row between' }, el('div', {}, el('h1', { textContent: deck.name, dir: 'auto' }), el('p', { className: 'muted', textContent: `${t.cards(deck.cards.length)}${deck.exam > today() ? ` · ${t.left}: ${t.days(daysBetween(today(), deck.exam))}` : ''}` })), el('div', { className: 'row' }, due ? button(`${t.studyNow} (${due})`, () => study(id), 'primary') : el('span', { className: 'pill', textContent: t.done }), button(t.home, () => go({ page: 'home' })))),
    note && el('p', { className: 'card', role: 'status', textContent: note }),
    unsaved && el('p', { className: 'card bad', role: 'alert', textContent: t.full }),
    el('section', { className: 'card' }, el('h2', { textContent: t.week }), el('div', { className: 'week' }, week.map((d) => el('div', {}, el('b', { textContent: d.count }), el('i', { style: `height:${(90 * d.count) / top}px` }), el('span', { className: 'muted small', textContent: weekday.format(new Date(d.day)) }))))),
    el('div', { className: 'row' }, button(t.quiz, () => quiz(id), 'primary', 'check'), button(t.edit, () => go({ page: 'edit', id, deck: structuredClone(deck) })),
      button(t.share, async () => { const link = `${location.origin}${location.pathname}#d=${await pack(plain)}`; if (link.length > 16000) { status.textContent = t.tooLong; return; } if (navigator.share) navigator.share({ title: deck.name, url: link }).catch(() => {}); else try { await navigator.clipboard.writeText(link); status.textContent = t.copied; } catch { prompt(t.share, link); } }),
      button(t.file, () => download('raji.json', JSON.stringify(deck, null, 1), 'application/json')), button(t.deleteDeck, () => { if (confirm(t.sure)) { delete decks[id]; save(); go({ page: 'home' }); } })), status,
  ];
}

function study(id) {
  const queue = dueCards(decks[id], today());
  go({ page: 'study', id, queue, total: queue.length, shown: false, again: new Set(), done: 0 });
}
function answer(grade) {
  const { id, queue, again } = view, card = queue.shift(), next = review(card, grade, today(), decks[id].exam), at = decks[id].cards.indexOf(card);
  decks[id].cards[at] = next;
  if (grade === 0) { again.add(at); queue.splice(Math.min(3, queue.length), 0, next); } else view.done++;
  log[today()] = (log[today()] ?? 0) + 1;
  view.shown = false; save(); render();
}
function studyPage() {
  const { id, queue, total, shown, again, done } = view, card = queue[0];
  if (!card) return [el('section', { className: 'card study' }, el('h1', { textContent: t.finished }), el('p', { textContent: `${t.reviewed}: ${total}` }), el('p', { textContent: `${t.remembered}: ${total - again.size}` })), el('div', { className: 'row' }, button(t.open, () => go({ page: 'deck', id }), 'primary'), button(t.home, () => go({ page: 'home' })))];
  const when = (grade) => { const n = review(card, grade, today(), decks[id].exam).interval; return n ? t.days(n) : t.again; };
  return [el('div', { className: 'row between' }, el('span', { className: 'muted', dir: 'auto', textContent: decks[id].name }), el('b', { dir: 'ltr', textContent: `${done} / ${total}` })), el('div', { className: 'meter' }, el('i', { style: `width:${(100 * done) / total}%` })),
    el('section', { className: 'card study', 'aria-live': 'polite' }, el('p', { className: 'front', dir: 'auto', textContent: card.front }), shown && el('p', { className: 'back', dir: 'auto', textContent: card.back })),
    shown ? el('div', { className: 'grades' }, t.grades.map((g, i) => el('button', { type: 'button', onclick: () => answer(i) }, g, el('small', { textContent: when(i) })))) : button(t.show, () => { view.shown = true; render(); }, 'primary'),
    el('div', { className: 'row between' }, el('p', { className: 'muted small', textContent: t.keys }), button(t.home, () => go({ page: 'home' })))];
}

function quiz(id) {
  const questions = makeQuiz(decks[id].cards);
  if (!questions.length) { note = t.quizFew; render(); return; }
  go({ page: 'quiz', id, questions, now: 0, given: null, wrong: [] });
}
function reply(given) {
  if (view.given !== null) return;
  const { id, questions, now, wrong } = view, q = questions[now];
  view.given = given;
  log[today()] = (log[today()] ?? 0) + 1;
  if (!isRight(q, given)) { wrong.push(q); decks[id].cards[q.at] = review(decks[id].cards[q.at], 0, today(), decks[id].exam); } // comes back in today's review
  save(); render(); $('#next')?.focus();
}
function nextQuestion() { view.now++; view.given = null; render(); $('.study input')?.focus(); }
function quizPage() {
  const { id, questions, now, given, wrong } = view, q = questions[now], right = now - wrong.length;
  if (!q) return [el('section', { className: 'card study' }, el('h1', { textContent: t.score }), el('p', { className: 'score', dir: 'ltr', textContent: `${right} / ${questions.length}` }), !wrong.length && el('p', { textContent: t.perfect })),
    wrong.length > 0 && el('section', { className: 'card stack' }, el('h2', { textContent: t.mistakes }), wrong.map((w) => el('div', { className: 'mistake' }, el('p', { dir: 'auto', textContent: w.front }), el('b', { dir: 'auto', textContent: w.back })))),
    el('div', { className: 'row' }, wrong.length > 0 && button(t.studyNow, () => study(id), 'primary'), button(t.again2, () => quiz(id)), button(t.toLesson, () => go({ page: 'deck', id })))];
  const done = given !== null, good = done && isRight(q, given);
  const option = (text, value) => el('button', { type: 'button', dir: 'auto', disabled: done, className: done && value === q.answer ? 'right' : done && value === given ? 'wrong' : '', onclick: () => reply(value) }, done && value === q.answer && icon('check'), text);
  const input = el('input', { 'aria-label': t.yourAnswer, placeholder: t.yourAnswer, dir: 'auto', autocomplete: 'off', required: true, disabled: done, value: done && q.type === 'type' ? given : '' });
  return [el('div', { className: 'row between' }, el('span', { className: 'muted', dir: 'auto', textContent: decks[id].name }), el('b', { dir: 'ltr', textContent: `${now + 1} / ${questions.length}` })), el('div', { className: 'meter' }, el('i', { style: `width:${(100 * now) / questions.length}%` })),
    el('section', { className: 'card study' }, el('p', { className: 'front', dir: 'auto', textContent: q.front }), q.type === 'truefalse' && el('p', { className: 'back', dir: 'auto', textContent: q.shown }), q.type === 'truefalse' && el('p', { className: 'muted', textContent: t.isTrue }),
      q.type === 'type' && el('form', { className: 'row', onsubmit: (e) => { e.preventDefault(); reply(input.value); } }, input, !done && el('button', { className: 'primary', textContent: t.checkAnswer }))),
    q.type === 'choice' && el('div', { className: 'options' }, q.options.map((o, i) => option(o, i))), q.type === 'truefalse' && el('div', { className: 'options' }, option(t.yes, true), option(t.no, false)),
    done && el('div', { className: `card row between ${good ? 'good' : 'bad'}`, role: 'status' }, el('p', {}, el('b', { textContent: good ? t.right : t.wrong }), !good || q.type === 'type' ? el('span', { dir: 'auto', textContent: ` ${t.answerIs} ${q.back}` }) : ''), el('button', { type: 'button', id: 'next', className: 'primary', textContent: now + 1 < questions.length ? t.next : t.result, onclick: nextQuestion })),
    el('div', { className: 'row' }, button(t.toLesson, () => go({ page: 'deck', id })))];
}

addEventListener('keydown', (e) => {
  if (view.page === 'quiz' && view.questions[view.now] && view.given === null && /^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const q = view.questions[view.now], n = Number(e.key) - 1;
    if (q.type === 'choice' && n < q.options.length) reply(n); else if (q.type === 'truefalse' && n < 2) reply(n === 0);
    return;
  }
  if (view.page !== 'study' || !view.queue.length || e.ctrlKey || e.metaKey || e.altKey) return;
  if (!view.shown && e.key === ' ') { e.preventDefault(); view.shown = true; render(); } else if (view.shown && /^[1-4]$/.test(e.key)) answer(Number(e.key) - 1);
});
function render() {
  const pages = { home, edit, deck: deckPage, study: studyPage, quiz: quizPage, exercises: exercises.pick, exercise: exercises.run };
  swap($('#app'), pages[view.page]().flat().filter(Boolean), [view.page, view.id, view.now, view.queue?.length].join());
}
load();
try { localStorage.removeItem('raji-groq'); } catch { /* storage is blocked */ } // an earlier version kept a personal key here
const exercises = practice({ view: () => view, go, render: () => render(), lang: () => lang, count: () => { log[today()] = (log[today()] ?? 0) + 1; save(); } });
start(TEXTS, (texts, l) => { t = texts; lang = l; render(); });
addEventListener('hashchange', async () => { await openLink(); render(); });
addEventListener('storage', (e) => { if (e.key === 'raji' && !['study', 'edit', 'quiz', 'exercises', 'exercise'].includes(view.page)) { load(); if (view.id && !decks[view.id]) view = { page: 'home' }; render(); } });
await openLink();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
