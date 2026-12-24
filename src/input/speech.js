// Writes what a person reads aloud, with the speech recognition built into the browser. No account and no key.
const LOCALE = { ara: 'ar-DZ', fra: 'fr-FR', eng: 'en-US' };
const PROBLEM = { 'not-allowed': 'denied', 'service-not-allowed': 'denied', 'audio-capture': 'denied', network: 'network', 'language-not-supported': 'language' };

/** 'الخلية نقطتان أصغر وحدة' becomes 'الخلية: أصغر وحدة', so the line can become a card. */
export const punctuate = (s) => s.trim().replace(/\s+/g, ' ').replace(/\s*(?<![\p{L}\p{N}])(?:نقطتان|نقطتين|deux[ -]points|colon)(?![\p{L}\p{N}])[\s:]*/giu, ': ').replace(/^: /, '').trim();

/** Starts listening. on.text(line) gets each sentence, on.end(problem) runs once. Returns a function that stops, or null when the browser cannot listen. */
export function listen(language, on, Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition) {
  if (!Recognition) return null;
  const ear = new Recognition();
  ear.lang = LOCALE[language.split('+')[0]] ?? 'ar-DZ';
  // Phones stop after each sentence whatever we ask, so listening is started again by hand. Partial results repeat words on Android.
  ear.continuous = false; ear.interimResults = false;
  let over = false, problem = '', empty = 0, spoken = false, said = 0;
  const finish = () => { if (over) return; over = true; on.end(problem); };
  ear.onstart = () => { said = 0; spoken = false; };
  ear.onresult = (e) => { for (; said < e.results.length; said++) { if (!e.results[said].isFinal) break; const line = punctuate(e.results[said][0].transcript); if (line && !over) { spoken = true; on.text(line); } } };
  ear.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') problem = PROBLEM[e.error] ?? 'failed'; };
  ear.onend = () => {
    empty = spoken ? 0 : empty + 1;
    if (!problem && empty >= 3) problem = 'silent';
    if (over || problem) { finish(); return; }
    try { ear.start(); } catch { problem = 'failed'; finish(); }
  };
  try { ear.start(); } catch { return null; }
  return () => { problem = ''; try { ear.stop(); } catch { /* already stopped */ } setTimeout(finish, 700); }; // the last sentence may still arrive
}
