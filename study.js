// Making cards from a lesson, and choosing when to show each card again. No page code here.

const STOP = new Set('التي الذي الذين هذه هذا ذلك تلك كانت كان على إلى من في عن مع بعد قبل عند حيث كما لكن ولكن أيضا أيضًا بين خلال which that this these those with from have been were their there into about between dans pour avec cette plus sont leur entre'.split(' '));
const ARABIC = /[\u0600-\u06FF]/;
const words = (s) => s.split(/\s+/).filter(Boolean);
export const language = (s) => (ARABIC.test(s) ? 'ar' : /[éèêàçùœ]|\b(le|la|les|des|est|une|du)\b/i.test(s) ? 'fr' : 'en');
const ask = (what) => ({ ar: `ما المقصود بـ«${what}»؟`, fr: `Que signifie « ${what} » ?`, en: `What does “${what}” mean?` })[language(what)];

/** Arabic-Indic digits as 0 to 9. */
export const plainDigits = (s) => s.replace(/[٠-٩۰-۹]/g, (d) => d.charCodeAt(0) & 15);

/** Lines read from a photo: puts back together sentences cut at the edge of the page. lines: [{ text, x0, x1 }], width: of the page. */
export function joinLines(lines, width = 0) {
  const list = lines.map((l) => ({ ...l, text: plainDigits(l.text.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')).replace(/\s+/g, ' ').trim() })).filter((l) => /[\p{L}\p{N}]/u.test(l.text));
  if (!list.length) return '';
  let left = Math.min(...list.map((l) => l.x0)), right = Math.max(...list.map((l) => l.x1));
  const rtl = ARABIC.test(list.map((l) => l.text).join('')), edge = (right - left) * 0.12, near = (l) => (rtl ? l.x0 - left < edge : right - l.x1 < edge);
  // When few lines end together, the longest one may simply be long. Then the text is expected to have equal margins.
  if (width && list.filter(near).length < Math.max(3, list.length / 3)) { if (rtl) left = Math.min(left, width - right); else right = Math.max(right, width - left); }
  let out = '';
  list.forEach((l, i) => {
    const before = list[i - 1], full = before && near(before);
    const goesOn = full && !/[.!?؟:؛]$/.test(before.text) && !/^\p{Lu}/u.test(l.text) && !/^(?:[-•*–▪]|\d{1,2}[.)-]\s)/.test(l.text) && !/^[^:]{2,40}\s*:\s/.test(l.text);
    if (goesOn && /\p{Ll}-$/u.test(out)) out = out.slice(0, -1) + l.text; // a word cut by a hyphen
    else out += (i ? (goesOn ? ' ' : '\n') : '') + l.text;
  });
  return out;
}

const HEADING = /^(?:ال)?(?:درس|وحدة|محور|فصل|باب|تمرين|نشاط)(?:\s|$)|^(?:leçon|chapitre|unité|exercice|lesson|chapter|unit|exercise)(?:\s|$)/i;

/** Rules, tried in order on each line: question and answer, "term: meaning", "X is Y", a missing number, a missing word. */
export function makeCards(text) {
  const cards = [], used = new Set();
  const add = (front, back) => {
    front = front.trim(); back = back.trim().replace(/[.،,؛;]+$/, '');
    if (front && back && !used.has(front) && cards.length < 200) { used.add(front); cards.push({ front: front.slice(0, 500), back: back.slice(0, 1000) }); }
  };
  text = plainDigits(text);
  const lines = text.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-•*–▪]|\d{1,2}[.)-])\s+/, '').trim()).filter(Boolean);
  const bare = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const seen = {};
  for (const w of words(text).map(bare)) seen[w] = (seen[w] ?? 0) + 1;

  for (let i = 0; i < lines.length; i++) {
    const question = /^(?:س|سؤال|Q|Question)\s*\d*\s*[:.)-]\s*(.+)$/i.exec(lines[i])?.[1] ?? (/[؟?]$/.test(lines[i]) ? lines[i] : null);
    if (question) {
      if (lines[i + 1] && !/[؟?]$/.test(lines[i + 1])) add(question, lines[++i].replace(/^(?:ج|جواب|A|R|Answer|Réponse)\s*\d*\s*[:.)-]\s*/i, ''));
      continue;
    }
    const term = /^([^:]{2,60}?)\s*:\s+(.{3,})$/.exec(lines[i]);
    if (term && HEADING.test(term[1])) continue; // a title, not a definition
    if (term && words(term[1]).length <= 6) { add(ask(term[1]), term[2]); continue; }

    for (const sentence of lines[i].split(/(?<=[.!؟?؛])\s+/)) {
      const s = sentence.trim().replace(/[.؛]$/, ''), count = words(s).length;
      if (count < 4 || count > 45) continue;
      const is = /^(.{2,50}?)\s+(هو|هي|is|are|est|sont)\s+(.{8,})$/i.exec(s);
      if (is && words(is[1]).length <= 5 && !/^(هذا|هذه|ذلك|تلك|و?كان|this|that|it|there|these|he|she|they|we|ce|cela|il|elle|c')(\s|$)/i.test(is[1])) {
        const [, what, verb, meaning] = is, l = language(s);
        add(l === 'ar' ? `ما ${verb} ${what}؟` : l === 'fr' ? `Qu'est-ce que : ${what} ?` : `What ${verb.toLowerCase()} ${what[0].toLowerCase() === what[0] || /^[A-Z]{2}/.test(what) ? what : what[0].toLowerCase() + what.slice(1)}?`, meaning);
        continue;
      }
      const numbers = s.match(/(?<![\p{L}\d])\d+(?:[.,]\d+)*(?![\p{L}\d])/gu) ?? [], number = numbers.find((n) => /^\d{4}$/.test(n)) ?? numbers[0];
      if (number) { add(s.replace(new RegExp(`(?<![\\d.,])${number.replace('.', '\\.')}(?![\\d])`), '____'), number); continue; }
      if (count < 6) continue;
      const key = words(s).map(bare).filter((w) => w.length >= 5 && !STOP.has(w)).sort((a, b) => seen[b] - seen[a] || b.length - a.length)[0];
      if (key) add(s.replace(key, '____'), key);
    }
  }
  return cards;
}

// ---- Days are written YYYY-MM-DD in the user's own time zone.
export const dayOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00Z`) - Date.parse(`${a}T00:00Z`)) / 864e5);

export const newCard = ({ front, back }, today) => ({ front, back, due: today, interval: 0, ease: 2.5, reps: 0, lapses: 0 });

/**
 * SM-2 with four answers: 0 forgot, 1 hard, 2 good, 3 easy. A forgotten card stays due today.
 * With an exam date, no card waits past the day before the exam.
 */
export function review(card, grade, today, exam = '') {
  const ease = Math.max(1.3, card.ease + [-0.2, -0.15, 0, 0.15][grade]);
  if (grade === 0) return { ...card, ease, reps: 0, lapses: card.lapses + 1, interval: 0, due: today };
  let interval = card.reps === 0 ? [0, 1, 1, 3][grade]
    : card.reps === 1 ? [0, 2, 3, 6][grade]
      : Math.max(card.interval + 1, Math.round(card.interval * [0, 1.2, ease, ease * 1.3][grade]));
  interval = Math.min(interval, 365);
  if (exam > today) interval = Math.max(1, Math.min(interval, daysBetween(today, exam) - 1));
  return { ...card, ease, reps: card.reps + 1, interval, due: addDays(today, interval) };
}

export const dueCards = (deck, today) => deck.cards.filter((c) => c.due <= today).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));

/** How many cards come up on each of the next days. Late cards count for today. */
export function forecast(cards, today, days = 7) {
  const out = Array.from({ length: days }, (_, i) => ({ day: addDays(today, i), count: 0 }));
  for (const c of cards) { const slot = out[Math.max(0, daysBetween(today, c.due))]; if (slot) slot.count++; }
  return out;
}

const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const number = (v, low, high, fallback) => (Number.isFinite(v) ? Math.min(high, Math.max(low, v)) : fallback);

/** Reads a deck from a file, a link or storage, whatever it contains. Returns null if there is nothing usable. */
export function cleanDeck(raw, today) {
  if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string' || !Array.isArray(raw.cards)) return null;
  const cards = raw.cards.slice(0, 2000).filter((c) => c && typeof c.front === 'string' && c.front.trim() && typeof c.back === 'string' && c.back.trim()).map((c) => ({
    front: c.front.slice(0, 500), back: c.back.slice(0, 1000), due: isDay(c.due) ? c.due : today, interval: number(c.interval, 0, 365, 0), ease: number(c.ease, 1.3, 5, 2.5), reps: number(c.reps, 0, 1e5, 0), lapses: number(c.lapses, 0, 1e5, 0),
  }));
  return cards.length ? { name: raw.name.trim().slice(0, 80) || '—', exam: isDay(raw.exam) ? raw.exam : '', cards } : null;
}

/** Days in a row with at least one review, ending today or yesterday. */
export function streak(log, today) {
  let day = log[today] ? today : addDays(today, -1), n = 0;
  while (log[day]) { n++; day = addDays(day, -1); }
  return n;
}
