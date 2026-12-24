// Algorithmique et structure de données 1 and 2. Algorithms are written as in the course; the programs are in C.
import { int, pick, show, shuffle } from './maths.js';
import { T, code, range, table } from './kit.js';
import { arrayStudy } from './problems.js';

function loop(r, level) {
  const n = int(r, 3, level === 1 ? 5 : 6), a = int(r, 0, 5), k = int(r, 2, 4), odd = level === 3, rows = [];
  let s = a;
  const mul = level > 1;
  for (let i = 1; i <= n; i++) { if (odd && i % 2 === 0) s -= i; else s += mul ? k * i : i; rows.push([i, show(s)]); }
  const body = mul ? `s ← s + ${k} * i` : 's ← s + i';
  return { ask: T('ما قيمة `s` بعد تنفيذ هذه الخوارزمية؟', 'What is the value of `s` after this algorithm runs?'), kind: 'number', answer: String(s),
    show: [odd ? code([`s ← ${a}`, `pour i de 1 à ${n} faire`, '  si i mod 2 = 0 alors', '    s ← s − i', '  sinon', `    ${body}`, '  fin si', 'fin pour'], [`s ← ${a}`, `for i from 1 to ${n} do`, '  if i mod 2 = 0 then', '    s ← s − i', '  else', `    ${body}`, '  end if', 'end for']) : code([`s ← ${a}`, `pour i de 1 à ${n} faire`, `  ${body}`, 'fin pour'], [`s ← ${a}`, `for i from 1 to ${n} do`, `  ${body}`, 'end for'])],
    steps: [[T(`نفّذ باليد. قبل الحلقة \`s = ${a}\`، ثم بعد كل دورة:`, `Run it by hand. Before the loop \`s = ${a}\`, then after each turn:`), { m: [['i', 's'], ...rows], table: true }]] };
}
function whileLoop(r, level) {
  const rows = [];
  if (level === 1) {
    const x = int(r, 20, 60), d = int(r, 3, 9); let a = x, q = 0; while (a >= d) { a -= d; q++; rows.push([a, q]); }
    return { ask: T('ما قيمة `q` في النهاية؟', 'What is the final value of `q`?'), show: [code([`a ← ${x}`, 'q ← 0', `tant que a ≥ ${d} faire`, `  a ← a − ${d}`, '  q ← q + 1', 'fin tant que'], [`a ← ${x}`, 'q ← 0', `while a ≥ ${d} do`, `  a ← a − ${d}`, '  q ← q + 1', 'end while'])], kind: 'number', answer: String(q), steps: [[T('تتبّع القيم بعد كل دورة.', 'Follow the values after each turn.'), { m: [['a', 'q'], ...rows], table: true }], [T('الخوارزمية تحسب حاصل القسمة الصحيحة.', 'The algorithm computes the integer quotient.'), `${x} div ${d} = ${q}`]] };
  }
  if (level === 2) {
    const x = int(r, 123, 9876); let n = x, s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); rows.push([n, s]); }
    return { ask: T('ما قيمة `s` في النهاية؟', 'What is the final value of `s`?'), show: [code([`n ← ${x}`, 's ← 0', 'tant que n > 0 faire', '  s ← s + (n mod 10)', '  n ← n div 10', 'fin tant que'], [`n ← ${x}`, 's ← 0', 'while n > 0 do', '  s ← s + (n mod 10)', '  n ← n div 10', 'end while'])], kind: 'number', answer: String(s), steps: [[T('`n mod 10` هو رقم الآحاد، و`n div 10` يحذفه.', '`n mod 10` is the last digit, and `n div 10` removes it.'), { m: [['n', 's'], ...rows], table: true }]] };
  }
  const g = int(r, 2, 9), k = int(r, 5, 12), x = g * k, y = g * int(r, 2, k - 1); let a = x, b = y; while (b) { [a, b] = [b, a % b]; rows.push([a, b]); }
  return { ask: T('ما قيمة `a` في النهاية؟', 'What is the final value of `a`?'), show: [code([`a ← ${x}`, `b ← ${y}`, 'tant que b ≠ 0 faire', '  t ← a mod b', '  a ← b', '  b ← t', 'fin tant que'], [`a ← ${x}`, `b ← ${y}`, 'while b ≠ 0 do', '  t ← a mod b', '  a ← b', '  b ← t', 'end while'])], kind: 'number', answer: String(a), steps: [[T('تتبّع القيم بعد كل دورة.', 'Follow the values after each turn.'), { m: [['a', 'b'], ...rows], table: true }], [T('هذه خوارزمية إقليدس، فالنتيجة هي القاسم المشترك الأكبر.', 'This is Euclid’s algorithm, so the result is the greatest common divisor.'), `PGCD(${x}, ${y}) = ${a}`]] };
}
function nested(r, level) {
  const n = int(r, 4, 9), m = int(r, 3, 8), triangle = level > 1, strict = level === 3 && r() < 0.5, from = triangle ? (strict ? 'i + 1' : 'i') : '1', end = triangle ? n : m, count = !triangle ? n * m : strict ? (n * (n - 1)) / 2 : (n * (n + 1)) / 2;
  const each = range(1, n).map((i) => (triangle ? n - i + (strict ? 0 : 1) : m));
  return { ask: T('كم مرة يُنفَّذ السطر `c ← c + 1`؟', 'How many times does `c ← c + 1` run?'), show: [code(['c ← 0', `pour i de 1 à ${n} faire`, `  pour j de ${from} à ${end} faire`, '    c ← c + 1', '  fin pour', 'fin pour'], ['c ← 0', `for i from 1 to ${n} do`, `  for j from ${from} to ${end} do`, '    c ← c + 1', '  end for', 'end for'])], kind: 'number', answer: String(count),
    steps: [[T('احسب عدد دورات الحلقة الداخلية لكل قيمة من `i`، ثم اجمع.', 'Count the turns of the inner loop for each `i`, then add.'), `${each.join(' + ')} = ${count}`]] };
}
function recursion(r, level) {
  const n = int(r, 4, level === 3 ? 7 : 6), a = int(r, 1, 4), b = int(r, 2, 3), two = level === 3, f = [];
  if (two) { f[0] = a; f[1] = b; for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2]; } else { f[0] = a; for (let i = 1; i <= n; i++) f[i] = level === 1 ? f[i - 1] + b : b * f[i - 1] + i; }
  const rule = two ? 'f(n − 1) + f(n − 2)' : level === 1 ? `f(n − 1) + ${b}` : `${b} * f(n − 1) + n`;
  const stop = two ? [[`  si n = 0 alors retourner ${a}`, `  si n = 1 alors retourner ${b}`], [`  if n = 0 then return ${a}`, `  if n = 1 then return ${b}`]] : [[`  si n = 0 alors retourner ${a}`], [`  if n = 0 then return ${a}`]];
  return { ask: T(`ما نتيجة النداء \`f(${n})\`؟`, `What does the call \`f(${n})\` return?`), show: [code(['fonction f(n : entier) : entier', ...stop[0], `  retourner ${rule}`, 'fin'], ['function f(n : integer) : integer', ...stop[1], `  return ${rule}`, 'end'])], kind: 'number', answer: String(f[n]),
    steps: [[T('انزل حتى شرط التوقف، ثم اصعد من القيم الصغيرة.', 'Go down to the stopping case, then climb from the small values.'), { m: [['n', ...f.keys()], ['f(n)', ...f]], table: true }]] };
}
function sorting(r, level) {
  const type = level === 1 ? 'bubble' : pick(r, ['bubble', 'select', 'insert']), size = [4, 5, 6][level - 1], passes = level === 1 ? 1 : 2, a = shuffle(r, range(1, 20)).slice(0, size), first = [...a], rows = [[...a]];
  for (let p = 0; p < passes; p++) {
    if (type === 'bubble') for (let i = 0; i < size - 1 - p; i++) { if (a[i] > a[i + 1]) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
    if (type === 'select') { const m = a.indexOf(Math.min(...a.slice(p)), p); [a[p], a[m]] = [a[m], a[p]]; }
    if (type === 'insert') { const [x] = a.splice(p + 1, 1); let i = p + 1; while (i > 0 && a[i - 1] > x) i--; a.splice(i, 0, x); }
    rows.push([...a]);
  }
  const name = { bubble: T('الفقاعي (tri à bulles)', 'bubble sort'), select: T('بالاختيار (tri par sélection)', 'selection sort'), insert: T('بالإدراج (tri par insertion)', 'insertion sort') }[type];
  const how = { bubble: T('في كل مرور قارن كل عنصرين متجاورين من اليسار، وبدّلهما إن كان الأول أكبر. الأكبر يصل إلى النهاية.', 'In each pass compare neighbours from the left and swap them if the first is larger. The largest reaches the end.'), select: T('في كل مرور ابحث عن الأصغر في الجزء غير المرتب، وبدّله مع أول عنصر فيه.', 'In each pass find the smallest of the unsorted part and swap it with the first one there.'), insert: T('في كل مرور خذ العنصر التالي وأدرجه في مكانه بين العناصر التي قبله.', 'In each pass take the next element and insert it in its place among those before it.') }[type];
  return { ask: T(`نرتب الجدول تصاعديًا بالترتيب ${name.ar}. ما حال الجدول بعد ${passes === 1 ? 'المرور الأول' : 'مرورين'}؟`, `We sort the array in ascending order with ${name.en}. What does it look like after ${passes === 1 ? 'the first pass' : 'two passes'}?`), show: [{ pre: 'T = ', m: [first], table: true }], kind: 'list', answer: a.join(' '), steps: [[how, { m: rows, table: true }]] };
}
function stack(r, level) {
  const queue = level > 1 && r() < 0.5, turns = [6, 8, 10][level - 1], ops = [], held = [], out = [], rows = [];
  for (let i = 0; i < turns; i++) {
    if (held.length && (r() < 0.45 || i === turns - 1)) { const x = queue ? held.shift() : held.pop(); out.push(x); ops.push([queue ? 'écrire(Défiler(F))' : 'écrire(Dépiler(P))', queue ? 'write(dequeue(F))' : 'write(pop(P))']); } else { const x = int(r, 1, 30); held.push(x); ops.push([queue ? `Enfiler(F, ${x})` : `Empiler(P, ${x})`, queue ? `enqueue(F, ${x})` : `push(P, ${x})`]); }
    rows.push([ops.at(-1), held.join(' ') || '∅', '']);
  }
  const table = (k) => rows.map(([o, h]) => `${o[k].padEnd(20)} ${h}`).join('\n');
  return { ask: queue ? T('طابور (file) فارغ. ما الأعداد المكتوبة، بالترتيب؟', 'An empty queue. Which numbers are written, in order?') : T('مكدس (pile) فارغ. ما الأعداد المكتوبة، بالترتيب؟', 'An empty stack. Which numbers are written, in order?'), show: [code(ops.map((o) => o[0]), ops.map((o) => o[1]))], kind: 'list', answer: out.join(' '),
    steps: [[queue ? T('الطابور FIFO: أول من يدخل أول من يخرج. المحتوى بعد كل عملية:', 'A queue is FIFO: first in, first out. Content after each operation:') : T('المكدس LIFO: آخر من يدخل أول من يخرج. المحتوى بعد كل عملية (القمة على اليمين):', 'A stack is LIFO: last in, first out. Content after each operation (top on the right):'), { code: T(table(0), table(1)) }]] };
}
function assign(r, level) {
  const names = level === 1 ? ['a', 'b'] : ['a', 'b', 'c'], v = {}, lines = [], rows = [];
  names.forEach((x) => { v[x] = int(r, 2, 12); lines.push(`${x} ← ${v[x]}`); });
  rows.push(['', ...names.map((x) => v[x])]);
  for (let i = 0; i < level + 2; i++) {
    const x = names[i % names.length], y = pick(r, names), z = pick(r, names.filter((n) => n !== y)), k = int(r, 2, 5);
    const [text, value] = pick(r, [[`${y} + ${z}`, v[y] + v[z]], [`${y} − ${z}`, v[y] - v[z]], [`${y} * ${k}`, v[y] * k], ...(level > 1 && v[y] > 0 ? [[`${y} div ${k}`, Math.floor(v[y] / k)], [`${y} mod ${k}`, v[y] % k]] : [])]);
    v[x] = value; lines.push(`${x} ← ${text}`); rows.push([lines.at(-1), ...names.map((n) => show(v[n]))]);
  }
  return { ask: T(`ما القيم النهائية؟ أعط \`${names.join('`، ثم `')}\`.`, `What are the final values? Give \`${names.join('`, then `')}\`.`), show: [code(lines)], names, kind: 'list', answer: names.map((x) => v[x]).join(' '), steps: [[T('نفّذ سطرًا بعد سطر. الإسناد (affectation) يحسب الطرف الأيمن أولًا ثم يمحو القيمة القديمة.', 'Run line by line. An assignment works out the right side first, then replaces the old value.'), table([['', ...names], ...rows])]] };
}
/** A C exercise. c is a whole main body whose output is the answer, so the tests can compile it. */
const C = (ask, lines, answer, steps, more = {}) => ({ ask, show: [code(lines)], c: lines.join('\n'), kind: 'number', answer: String(answer), steps, ...more });
const SCREEN = T('ماذا يطبع هذا البرنامج بلغة C؟', 'What does this C program print?'), SCREENS = T('ماذا يطبع هذا البرنامج بلغة C؟ أعط الأعداد بالترتيب.', 'What does this C program print? Give the numbers in order.');
function expression(r, level) {
  const a = int(r, 11, 60), b = int(r, 2, 9), c = int(r, 2, 6), q = Math.floor(a / b);
  if (level === 1) { const [e, v, how] = pick(r, [['a / b', q, `${a} / ${b} = ${q}`], ['a % b', a % b, `${a} = ${b} × ${q} + ${a % b}`], ['a / b * b', q * b, `${q} × ${b} = ${q * b}`]]); return C(SCREEN, [`int a = ${a}, b = ${b};`, `printf("%d", ${e});`], v, [[T('قسمة عددين صحيحين في C تعطي الحاصل دون الفاصلة، و`%` يعطي الباقي.', 'Dividing two integers in C drops the fraction, and `%` gives the remainder.'), how]]); }
  if (level === 2) { const [e, v, how] = pick(r, [['a + b * c % 4', a + ((b * c) % 4), `${a} + (${b * c} % 4)`], ['a - b / c * 2', a - Math.floor(b / c) * 2, `${a} − (${Math.floor(b / c)} × 2)`], ['(a > b) + (b == c) * 10', (a > b ? 1 : 0) + (b === c ? 10 : 0), `${a > b ? 1 : 0} + ${b === c ? 1 : 0} × 10`], ['a % c + b / c', (a % c) + Math.floor(b / c), `${a % c} + ${Math.floor(b / c)}`]]); return C(SCREEN, [`int a = ${a}, b = ${b}, c = ${c};`, `printf("%d", ${e});`], v, [[T('الأولوية لـ `*` و`/` و`%` من اليسار، ثم `+` و`-`، ثم المقارنات. والمقارنة تعطي 1 أو 0.', '`*`, `/` and `%` come first from the left, then `+` and `-`, then comparisons. A comparison gives 1 or 0.'), `${how} = ${v}`]]); }
  const pre = r() < 0.5, sign = r() < 0.5 ? '++' : '--', d = sign === '++' ? 1 : -1, x = pre ? (b + d) * c : b * c, y = b + d;
  return C(SCREENS, [`int i = ${b}, x;`, `x = ${pre ? `${sign}i` : `i${sign}`} * ${c};`, 'printf("%d %d", i, x);'], `${y} ${x}`, [[pre ? T(`\`${sign}i\` يغيّر \`i\` أولًا ثم يستعمل القيمة الجديدة.`, `\`${sign}i\` changes \`i\` first, then uses the new value.`) : T(`\`i${sign}\` يستعمل القيمة القديمة ثم يغيّر \`i\`.`, `\`i${sign}\` uses the old value, then changes \`i\`.`), `x = ${pre ? y : b} × ${c} = ${x}`, `i = ${y}`]], { kind: 'list' });
}
function condition(r, level) {
  const x = int(r, 1, 40), k = int(r, 10, 30), m = int(r, 2, 5), p = int(r, 2, 9), ask = T('ما قيمة `y` في النهاية؟', 'What is the final value of `y`?');
  if (level === 1) { const yes = x > k, y = yes ? x - k : x * m; return { ask, show: [code([`x ← ${x}`, `si x > ${k} alors`, `  y ← x − ${k}`, 'sinon', `  y ← x * ${m}`, 'fin si'], [`x ← ${x}`, `if x > ${k} then`, `  y ← x − ${k}`, 'else', `  y ← x * ${m}`, 'end if'])], kind: 'number', answer: String(y), steps: [[T(`الشرط \`${x} > ${k}\` ${yes ? 'صحيح، فينفَّذ alors' : 'خاطئ، فينفَّذ sinon'}.`, `The condition \`${x} > ${k}\` is ${yes ? 'true, so the first branch runs' : 'false, so the else branch runs'}.`), `y = ${y}`]] }; }
  if (level === 2) { const even = x % 2 === 0, big = x > k, y = even ? (big ? Math.floor(x / 2) : x + p) : x * m; return { ask, show: [code([`x ← ${x}`, 'si x mod 2 = 0 alors', `  si x > ${k} alors`, '    y ← x div 2', '  sinon', `    y ← x + ${p}`, '  fin si', 'sinon', `  y ← x * ${m}`, 'fin si'], [`x ← ${x}`, 'if x mod 2 = 0 then', `  if x > ${k} then`, '    y ← x div 2', '  else', `    y ← x + ${p}`, '  end if', 'else', `  y ← x * ${m}`, 'end if'])], kind: 'number', answer: String(y), steps: [[T(`\`x mod 2 = ${x % 2}\`، فالعدد ${even ? `زوجي، ثم نقارن: \`${x} > ${k}\` ${big ? 'صحيح' : 'خاطئ'}` : 'فردي وينفَّذ sinon الخارجي'}.`, `\`x mod 2 = ${x % 2}\`, so the number is ${even ? `even. Then \`${x} > ${k}\` is ${big ? 'true' : 'false'}` : 'odd and the outer else runs'}.`), `y = ${y}`]] }; }
  const n = int(r, 1, 4), adds = [p, m * 10, k, 1], breaks = [r() < 0.4, r() < 0.5, true]; let y = 0;
  if (n < 4) for (let i = n - 1; i < 3; i++) { y += adds[i]; if (breaks[i]) break; } else y += adds[3];
  return C(SCREEN, [`int n = ${n}, y = 0;`, 'switch (n) {', ...[0, 1, 2].map((i) => `  case ${i + 1}: y += ${adds[i]};${breaks[i] ? ' break;' : ''}`), `  default: y += ${adds[3]};`, '}', 'printf("%d", y);'], y, [[T('التنفيذ يبدأ من `case` المطابق، ويستمر إلى الحالات التالية حتى يجد `break`.', 'It starts at the matching `case` and goes on through the next ones until a `break`.'), `y = ${y}`]]);
}
function repeat(r, level) {
  const a = int(r, 1, 6), k = int(r, 2, 3), lim = int(r, 20, 90), plus = level === 1 ? 0 : int(r, 1, 4), rows = []; let x = a, n = 0;
  if (level === 3) { let u = int(r, 6, 20); const u0 = u; do { u = u % 2 ? 3 * u + 1 : u / 2; n++; rows.push([u, n]); } while (u !== 1 && n < 60); return { ask: T('ما قيمة `n` في النهاية؟', 'What is the final value of `n`?'), show: [code([`x ← ${u0}`, 'n ← 0', 'répéter', '  si x mod 2 = 0 alors', '    x ← x div 2', '  sinon', '    x ← 3 * x + 1', '  fin si', '  n ← n + 1', 'jusqu’à x = 1'], [`x ← ${u0}`, 'n ← 0', 'repeat', '  if x mod 2 = 0 then', '    x ← x div 2', '  else', '    x ← 3 * x + 1', '  end if', '  n ← n + 1', 'until x = 1'])], kind: 'number', answer: String(n), steps: [[T('تتبّع القيم بعد كل دورة.', 'Follow the values after each turn.'), table([['x', ...rows.map((v) => v[0])], ['n', ...rows.map((v) => v[1])]])]] }; }
  do { x = x * k + plus; n++; rows.push([x, n]); } while (x < lim);
  const line = `  x ← x * ${k}${plus ? ` + ${plus}` : ''}`;
  return { ask: T('ما قيمتا `x` ثم `n` في النهاية؟', 'What are the final values of `x`, then `n`?'), show: [code([`x ← ${a}`, 'n ← 0', 'répéter', line, '  n ← n + 1', `jusqu’à x ≥ ${lim}`], [`x ← ${a}`, 'n ← 0', 'repeat', line, '  n ← n + 1', `until x ≥ ${lim}`])], names: ['x', 'n'], kind: 'list', answer: `${x} ${n}`, steps: [[T('الحلقة répéter تنفَّذ مرة على الأقل، وتتوقف عندما يصبح الشرط صحيحًا.', 'A repeat loop runs at least once, and stops when the condition becomes true.'), table([['x', 'n'], ...rows])]] };
}
const list = (r, n, a, b) => range(1, n).map(() => int(r, a, b));
function array(r, level) {
  const n = level === 3 ? 6 : 5, t0 = list(r, n, 1, 20), t = [...t0], head = `int T[${n}] = {${t0.join(', ')}}, i`, print = [`for (i = 0; i < ${n}; i++)`, '  printf("%d ", T[i]);'];
  if (level === 1) { const k = int(r, 5, 14), [cond, test] = pick(r, [[`T[i] > ${k}`, (v) => v > k], ['T[i] % 2 == 0', (v) => v % 2 === 0], ['i % 2 == 0', (v, i) => i % 2 === 0]]), s = t.filter(test).reduce((a, v) => a + v, 0); return C(SCREEN, [`${head}, s = 0;`, `for (i = 0; i < ${n}; i++)`, `  if (${cond})`, '    s = s + T[i];', 'printf("%d", s);'], s, [[T('الفهارس تبدأ من 0. اجمع العناصر التي تحقق الشرط.', 'Indexes start at 0. Add the elements that meet the condition.'), `${t.filter(test).join(' + ') || 0}${t.filter(test).length > 1 ? ` = ${s}` : ''}`]]); }
  if (level === 2) {
    if (r() < 0.5) { let x = t[n - 1]; for (let i = n - 1; i > 0; i--) t[i] = t[i - 1]; t[0] = x; return C(SCREENS, [`${head}, x;`, `x = T[${n - 1}];`, `for (i = ${n - 1}; i > 0; i--)`, '  T[i] = T[i - 1];', 'T[0] = x;', ...print], t.join(' '), [[T('كل عنصر ينتقل خطوة إلى اليمين، والأخير يعود إلى البداية (décalage circulaire).', 'Each element moves one place right, and the last one goes to the start (rotation).'), table([t0, t])]], { kind: 'list' }); }
    t.reverse(); return C(SCREENS, [`${head}, x;`, `for (i = 0; i < ${n} / 2; i++) {`, '  x = T[i];', `  T[i] = T[${n - 1} - i];`, `  T[${n - 1} - i] = x;`, '}', ...print], t.join(' '), [[T('يتبادل كل عنصر مع نظيره من الجهة الأخرى، فينقلب الجدول.', 'Each element is swapped with its mirror, so the array is reversed.'), table([t0, t])]], { kind: 'list' });
  }
  const minus = r() < 0.5, rows = [[...t]]; for (let i = 1; i < n; i++) { t[i] = minus ? t[i] - t[i - 1] : t[i] + t[i - 1]; rows.push([...t]); }
  return C(SCREENS, [`${head};`, `for (i = 1; i < ${n}; i++)`, `  T[i] = T[i] ${minus ? '-' : '+'} T[i - 1];`, ...print], t.join(' '), [[T('انتبه: `T[i - 1]` تغيّر في الدورة السابقة. الجدول بعد كل دورة:', 'Careful: `T[i - 1]` was changed in the turn before. The array after each turn:'), table(rows.map((v) => v.map(show)))]], { kind: 'list' });
}
function matrix(r, level) {
  const n = level === 1 ? 2 : 3, m = level === 3 ? 4 : 3, k = level === 1 ? [2, 3] : level === 2 ? [3, 3] : [3, m], M = range(1, k[0]).map(() => list(r, k[1], 0, 9)), row = int(r, 0, k[0] - 1), col = int(r, 0, k[1] - 1);
  const [cond, test, why] = pick(r, level === 1 ? [[`i == ${row}`, (i) => i === row, T(`عناصر السطر ${row}.`, `The elements of row ${row}.`)], [`j == ${col}`, (i, j) => j === col, T(`عناصر العمود ${col}.`, `The elements of column ${col}.`)]] : level === 2 ? [['i == j', (i, j) => i === j, T('القطر الرئيسي (diagonale principale).', 'The main diagonal.')], ['i + j == 2', (i, j) => i + j === 2, T('القطر الثانوي (diagonale secondaire).', 'The other diagonal.')], ['i < j', (i, j) => i < j, T('العناصر فوق القطر الرئيسي.', 'The elements above the main diagonal.')]] : [['(i + j) % 2 == 0', (i, j) => (i + j) % 2 === 0, T('الخانات التي مجموع فهرسيها زوجي.', 'The cells whose indexes have an even sum.')], ['j > i && M[i][j] > 3', (i, j, v) => j > i && v > 3, T('العناصر فوق القطر، والأكبر من 3.', 'The elements above the diagonal and greater than 3.')]]);
  const kept = M.flatMap((line, i) => line.filter((v, j) => test(i, j, v))), s = kept.reduce((a, v) => a + v, 0);
  return C(SCREEN, [`int M[${k[0]}][${k[1]}] = {${M.map((l) => `{${l.join(', ')}}`).join(', ')}};`, 'int i, j, s = 0;', `for (i = 0; i < ${k[0]}; i++)`, `  for (j = 0; j < ${k[1]}; j++)`, `    if (${cond})`, '      s = s + M[i][j];', 'printf("%d", s);'], s, [[why, { m: M }, `${kept.join(' + ') || 0} = ${s}`]], { size: n });
}
function strings(r, level) {
  const w = pick(r, ['oran', 'pile', 'tableau', 'fonction', 'boucle', 'chaine', 'binaire', 'memoire', 'licence']), n = w.length;
  if (level === 1) { const c = pick(r, [...w]), k = [...w].filter((x) => x === c).length; return C(SCREEN, [`char s[20] = "${w}";`, 'int i = 0, n = 0;', "while (s[i] != '\\0') {", `  if (s[i] == '${c}')`, '    n++;', '  i++;', '}', 'printf("%d", n * 10 + i);'], k * 10 + n, [[T("الحلقة تتوقف عند `'\\0'`، فيصبح `i` طول الكلمة، و`n` عدد مرات ظهور الحرف.", "The loop stops at `'\\0'`, so `i` is the length and `n` counts the letter."), `n = ${k},  i = ${n}`, `${k} × 10 + ${n} = ${k * 10 + n}`]]); }
  if (level === 2) { const out = [...w].reverse().join(''); return C(T('ماذا يطبع هذا البرنامج بلغة C؟', 'What does this C program print?'), [`char s[20] = "${w}";`, 'int i;', 'for (i = strlen(s) - 1; i >= 0; i--)', '  printf("%c", s[i]);'], out, [[T('آخر حرف فهرسه `strlen(s) - 1`. الحلقة تطبع من الأخير إلى الأول.', 'The last letter has the index `strlen(s) - 1`. The loop prints from last to first.'), out]], { kind: 'text' }); }
  const k = int(r, 1, 3), safe = [...w].slice(0, 5), out = safe.map((c, i) => (i % 2 ? c.toUpperCase() : String.fromCharCode(97 + ((c.charCodeAt(0) - 97 + k) % 26)))).join('');
  return C(T('ماذا يطبع هذا البرنامج بلغة C؟', 'What does this C program print?'), [`char s[20] = "${safe.join('')}";`, 'int i;', "for (i = 0; s[i] != '\\0'; i++)", '  if (i % 2 == 0)', `    s[i] = 'a' + (s[i] - 'a' + ${k}) % 26;`, '  else', "    s[i] = s[i] - 'a' + 'A';", 'printf("%s", s);'], out, [[T(`في الفهارس الزوجية ينزاح الحرف ${k} في الأبجدية. في الفردية يصبح حرفًا كبيرًا.`, `At even indexes the letter moves ${k} places in the alphabet. At odd indexes it becomes a capital.`), table([[...safe], [...out]])]], { kind: 'text' });
}
const NAMES = ['Ali', 'Sara', 'Amine', 'Lina', 'Omar', 'Nour'];
function record(r, level) {
  if (level === 1) { const k = int(r, 3, 9), names = shuffle(r, ['LUN', 'MAR', 'MER', 'JEU', 'VEN']).slice(0, 4), at0 = int(r, 1, 2), values = names.map((x, i) => (i < at0 ? i : k + i - at0)), a = 3, b = int(r, 0, 2); return C(SCREENS, [`enum Jour {${names.map((x, i) => (i === at0 ? `${x} = ${k}` : x)).join(', ')}};`, `printf("%d %d", ${names[b]}, ${names[a]});`], `${values[b]} ${values[a]}`, [[T('في enum يبدأ العد من 0، وكل اسم يساوي السابق زائد 1، إلا إذا حُددت له قيمة.', 'An enum starts at 0 and each name is the one before plus 1, unless a value is given.'), names.map((x, i) => `${x} = ${values[i]}`).join(',  ')]], { kind: 'list' }); }
  const n = level === 2 ? 3 : 4, who = shuffle(r, NAMES).slice(0, n), marks = shuffle(r, range(6, 18)).slice(0, n), head = ['struct Etudiant { char nom[20]; int note; };', `struct Etudiant T[${n}] = {${who.map((x, i) => `{"${x}", ${marks[i]}}`).join(', ')}};`];
  if (level === 2) { const best = marks.indexOf(Math.max(...marks)); return C(SCREEN, [...head, 'int i, m = 0;', `for (i = 1; i < ${n}; i++)`, '  if (T[i].note > T[m].note)', '    m = i;', 'printf("%s", T[m].nom);'], who[best], [[T('`m` هو فهرس أكبر علامة حتى الآن.', '`m` is the index of the best mark so far.'), table([['i', ...range(0, n - 1)], ['nom', ...who], ['note', ...marks]]), `m = ${best}`]], { kind: 'text' }); }
  const bonus = int(r, 1, 4), after = marks.map((v) => (v < 10 ? v + bonus : v)), ok = after.filter((v) => v >= 10), s = after.reduce((a, v) => a + v, 0);
  return C(SCREENS, [...head, 'int i, s = 0, n = 0;', `for (i = 0; i < ${n}; i++) {`, `  if (T[i].note < 10) T[i].note += ${bonus};`, '  if (T[i].note >= 10) n++;', '  s += T[i].note;', '}', 'printf("%d %d", n, s);'], `${ok.length} ${s}`, [[T('العلامات بعد الزيادة:', 'The marks after the bonus:'), table([['nom', ...who], ['note', ...after]]), `n = ${ok.length},  s = ${s}`]], { kind: 'list' });
}

/* ---------- Algorithmique et structure de données 2 ---------- */
function parameters(r, level) {
  const x = int(r, 2, 9), y = int(r, 2, 9), k = int(r, 2, 4), p = int(r, 1, 6);
  if (level === 1) return C(SCREENS, ['void f(int a, int *b) {', `  a = a + ${p};`, `  *b = a * ${k};`, '}', '', `int x = ${x}, y = ${y};`, 'f(x, &y);', 'printf("%d %d", x, y);'], `${x} ${(x + p) * k}`, [[T('`a` يُمرَّر بالقيمة (passage par valeur): هو نسخة، و`x` لا يتغير.', '`a` is passed by value: it is a copy, so `x` does not change.'), `x = ${x}`], [T('`b` يُمرَّر بالعنوان (passage par adresse): `*b` هو `y` نفسه.', '`b` is passed by address: `*b` is `y` itself.'), `y = (${x} + ${p}) × ${k} = ${(x + p) * k}`]], { kind: 'list' });
  if (level === 2) { const good = r() < 0.5; return C(SCREENS, [good ? 'void echange(int *a, int *b) {' : 'void echange(int a, int b) {', ...(good ? ['  int t = *a;', '  *a = *b;', '  *b = t;'] : ['  int t = a;', '  a = b;', '  b = t;']), '}', '', `int x = ${x}, y = ${y + 10};`, good ? 'echange(&x, &y);' : 'echange(x, y);', `x = x + ${p};`, 'printf("%d %d", x, y);'], good ? `${y + 10 + p} ${x}` : `${x + p} ${y + 10}`, [[good ? T('الدالة تستقبل العنوانين، فتتبادل قيمتا `x` و`y` فعلًا.', 'The function gets the addresses, so `x` and `y` really are swapped.') : T('الدالة تستقبل نسختين فقط، فلا يتغير `x` ولا `y`.', 'The function only gets copies, so `x` and `y` do not change.'), good ? `x = ${y + 10},  y = ${x}` : `x = ${x},  y = ${y + 10}`], [T('ثم نضيف إلى `x`.', 'Then add to `x`.'), `x = ${good ? y + 10 + p : x + p}`]], { kind: 'list' }); }
  const g = int(r, 1, 5), g1 = g + x, v1 = g1 * k, g2 = g1 + v1, v2 = g2 * k;
  return C(SCREENS, ['/* n : variable globale */', `int n = ${g};`, 'int f(int a) {', '  int s;', '  n = n + a;', `  s = n * ${k};`, '  return s;', '}', '', 'int s = 1;', `s = f(${x});`, 's = f(s);', 'printf("%d %d", n, s);'], `${g2} ${v2}`, [[T('`n` عامة (globale)، فتحتفظ بقيمتها بين النداءين. `s` داخل `f` محلية (locale) ولا علاقة لها بـ `s` الخارجية.', '`n` is global, so it keeps its value between calls. The `s` inside `f` is local and is not the outer `s`.'), `f(${x}) :  n = ${g1},  s = ${v1}`, `f(${v1}) :  n = ${g2},  s = ${v2}`]], { kind: 'list' });
}
function files(r, level) {
  const n = level === 1 ? 5 : 6, v = list(r, n, 1, 30), line = v.join('  '), ask = T('الملف النصي `data.txt` يحتوي على هذه الأعداد. ماذا يطبع البرنامج؟', 'The text file `data.txt` holds these numbers. What does the program print?');
  const make = (lines, answer, steps, more) => ({ ...C(ask, lines, answer, steps, more), file: v });
  const wrap = (ex) => ({ ...ex, show: [`data.txt :  ${line}`, ...ex.show] });
  if (level === 1) { const k = int(r, 8, 20), kept = v.filter((x) => x > k); return wrap(make(['FILE *f = fopen("data.txt", "r");', 'int x, n = 0;', 'while (fscanf(f, "%d", &x) == 1)', `  if (x > ${k})`, '    n++;', 'fclose(f);', 'printf("%d", n);'], kept.length, [[T('`fscanf` تقرأ عددًا بعد عدد وتعطي 1، حتى نهاية الملف.', '`fscanf` reads one number at a time and returns 1 until the end of the file.'), T(`الأعداد الأكبر من ${k}: ${kept.join('، ') || 'لا شيء'}.`, `Numbers above ${k}: ${kept.join(', ') || 'none'}.`), String(kept.length)]])); }
  if (level === 2) { const m = Math.max(...v), s = v.reduce((a, x) => a + x, 0); return wrap(make(['FILE *f = fopen("data.txt", "r");', 'int x, s = 0, m = 0;', 'while (fscanf(f, "%d", &x) == 1) {', '  s = s + x;', '  if (x > m) m = x;', '}', 'fclose(f);', 'printf("%d %d", s, m);'], `${s} ${m}`, [[T('`s` هو المجموع، و`m` أكبر عدد.', '`s` is the sum and `m` the largest number.'), `s = ${v.join(' + ')} = ${s}`, `m = ${m}`]], { kind: 'list' })); }
  const a = int(r, 1, 4), b = int(r, 1, 2), lines = ['FILE *f = fopen("data.bin", "rb");', 'int x, y;', `fseek(f, ${a} * sizeof(int), SEEK_SET);`, 'fread(&x, sizeof(int), 1, f);', `fseek(f, -${b} * (long)sizeof(int), SEEK_END);`, 'fread(&y, sizeof(int), 1, f);', 'fclose(f);', 'printf("%d %d", x, y);'];
  return { ...C(T('الملف الثنائي `data.bin` يحتوي على هذه الأعداد من نوع int. ماذا يطبع البرنامج؟', 'The binary file `data.bin` holds these int values. What does the program print?'), lines, `${v[a]} ${v[n - b]}`, [[T(`\`SEEK_SET\` من بداية الملف. الموضع ${a} هو العدد رقم ${a + 1}.`, `\`SEEK_SET\` counts from the start. Position ${a} is number ${a + 1} in the file.`), `x = ${v[a]}`], [T(`\`SEEK_END\` من نهاية الملف، ونرجع منها ${b}.`, `\`SEEK_END\` counts from the end, and we go back ${b}.`), `y = ${v[n - b]}`]], { kind: 'list' }), file: v, show: [`data.bin :  ${line}`, code(lines)] };
}
function pointers(r, level) {
  if (level === 3) {
    const v = list(r, 5, 1, 20), i = int(r, 1, 2), k = int(r, 1, 2), t = [...v]; let p = i; const a = t[p + k]; t[p] += 10; p++; const b = t[p];
    return C(SCREENS, [`int T[5] = {${v.join(', ')}};`, `int *p = T + ${i};`, `printf("%d ", *(p + ${k}));`, '*p = *p + 10;', 'p++;', `printf("%d %d", *p, T[${i}]);`], `${a} ${b} ${t[i]}`, [[T(`\`p = T + ${i}\` يشير إلى \`T[${i}]\`، و\`*(p + ${k})\` هو \`T[${i + k}]\`.`, `\`p = T + ${i}\` points to \`T[${i}]\`, and \`*(p + ${k})\` is \`T[${i + k}]\`.`), String(a)], [T(`\`*p = *p + 10\` يغيّر \`T[${i}]\`، ثم \`p++\` ينتقل إلى \`T[${i + 1}]\`.`, `\`*p = *p + 10\` changes \`T[${i}]\`, then \`p++\` moves to \`T[${i + 1}]\`.`), `*p = ${b},  T[${i}] = ${t[i]}`]], { kind: 'list' });
  }
  const v = { a: int(r, 1, 9), b: int(r, 11, 20) }, at = { p: 'a', q: 'b' }, lines = [`int a = ${v.a}, b = ${v.b};`, 'int *p = &a, *q = &b;'], rows = [['', 'a', 'b', 'p', 'q'], ['', v.a, v.b, '&a', '&b']];
  const ops = [() => { const k = int(r, 1, 5); v[at.p] = v[at.q] + k; return `*p = *q + ${k};`; }, () => { at.p = at.q; return 'p = q;'; }, () => { const k = int(r, 2, 3); v[at.q] *= k; return `*q = *q * ${k};`; }, () => { at.q = 'a'; return 'q = &a;'; }, () => { v[at.p] -= v[at.q]; return '*p = *p - *q;'; }];
  for (const i of shuffle(r, range(0, 4)).slice(0, level === 1 ? 2 : 4)) { const l = ops[i](); lines.push(l); rows.push([l, show(v.a), show(v.b), `&${at.p}`, `&${at.q}`]); }
  return C(SCREENS, [...lines, 'printf("%d %d", a, b);'], `${v.a} ${v.b}`, [[T('`*p` هي القيمة التي يشير إليها `p`. أما `p = q` فيغيّر العنوان فقط.', '`*p` is the value that `p` points to. `p = q` only changes the address.'), table(rows)]], { kind: 'list' });
}
const NODE = ['typedef struct Noeud {', '  int val;', '  struct Noeud *suiv;', '} Noeud;'], arrow = (l) => [...l, 'NULL'].join(' → ');
function linkedList(r, level) {
  const v = shuffle(r, range(1, 20)).slice(0, level === 1 ? 5 : 4), L = `L → ${arrow(v)}`;
  if (level === 1) { const k = int(r, 5, 14), kept = v.filter((x) => x > k), s = kept.reduce((a, x) => a + x, 0), lines = ['Noeud *p = L;', 'int s = 0;', 'while (p != NULL) {', `  if (p->val > ${k})`, '    s = s + p->val;', '  p = p->suiv;', '}', 'printf("%d", s);']; return { ...C(T('`L` تشير إلى رأس هذه القائمة. ماذا يطبع البرنامج؟', '`L` points to the head of this list. What does the program print?'), lines, s, [[T('`p` يمر على كل عقدة حتى NULL.', '`p` visits each node until NULL.'), `${kept.join(' + ') || 0} = ${s}`]]), list: v, show: [L, code(lines)] }; }
  if (level === 2) {
    const l = [...v], ops = [], rows = [];
    for (let i = 0; i < 4; i++) { const x = 21 + i * 5 + int(r, 0, 4), kind = int(r, 0, l.length > 2 ? 2 : 1); if (kind === 0) { l.unshift(x); ops.push([`insérer ${x} en tête`, `insert ${x} at the head`]); } else if (kind === 1) { l.push(x); ops.push([`insérer ${x} en queue`, `insert ${x} at the tail`]); } else { const d = pick(r, l); l.splice(l.indexOf(d), 1); ops.push([`supprimer ${d}`, `delete ${d}`]); } rows.push([ops.at(-1), arrow(l)]); }
    return { ask: T('ننفذ هذه العمليات على القائمة. أعط القيم في النهاية من الرأس إلى الذيل.', 'These operations run on the list. Give the final values from head to tail.'), show: [L, code(ops.map((o) => o[0]), ops.map((o) => o[1]))], list: v, kind: 'list', answer: l.join(' '), steps: rows.map(([o, s]) => [T(`\`${o[0]}\``, `\`${o[1]}\``), s]) };
  }
  const x = int(r, 21, 40), i = int(r, 0, 1), back = r() < 0.4, hops = i ? ['p = p->suiv;'] : [], l = [...v]; let lines, steps;
  if (back) { l.reverse(); lines = ['Noeud *p = L, *q = NULL, *t;', 'while (p != NULL) {', '  t = p->suiv;', '  p->suiv = q;', '  q = p;', '  p = t;', '}', 'L = q;']; steps = [[T('في كل دورة يعود سهم العقدة إلى العقدة السابقة، فتنقلب القائمة.', 'At each turn the node’s arrow goes back to the node before, so the list is reversed.'), `L → ${arrow(l)}`]]; } else if (r() < 0.5) { l.splice(i + 1, 1); lines = ['Noeud *p = L, *t;', ...hops, 't = p->suiv;', 'p->suiv = t->suiv;', 'free(t);']; steps = [[T(`\`p\` يشير إلى ${v[i]}، و\`t\` إلى ${v[i + 1]}.`, `\`p\` points to ${v[i]} and \`t\` to ${v[i + 1]}.`)], [T('السهم يتجاوز `t`، فتُحذف من القائمة.', 'The arrow skips `t`, so it leaves the list.'), `L → ${arrow(l)}`]]; } else { l.splice(i + 1, 0, x); lines = ['Noeud *p = L, *n = malloc(sizeof(Noeud));', ...hops, `n->val = ${x};`, 'n->suiv = p->suiv;', 'p->suiv = n;']; steps = [[T(`\`p\` يشير إلى ${v[i]}. العقدة الجديدة تشير إلى ${v[i + 1]}، ثم \`p\` يشير إليها.`, `\`p\` points to ${v[i]}. The new node points to ${v[i + 1]}, then \`p\` points to it.`), `L → ${arrow(l)}`]]; }
  return { ask: T('كيف تصبح القائمة بعد هذه التعليمات؟ أعط القيم من الرأس إلى الذيل.', 'What does the list become after this code? Give the values from head to tail.'), show: [L, code(lines)], c: [...lines, 'for (p = L; p != NULL; p = p->suiv) printf("%d ", p->val);'].join('\n'), list: v, kind: 'list', answer: l.join(' '), steps };
}
export const NODE_TYPE = NODE.join('\n');

const t = (id, ar, en, make) => [id, T(ar, en), make];
export const algo = [
  { name: 'Algorithmique et structure de données 1', chapters: [
    { name: T('الخوارزمية التسلسلية البسيطة', 'Simple sequential algorithms'), fr: 'Algorithme séquentiel simple', types: [t('assign', 'الإسناد وتتبّع المتغيرات', 'Assignments and variables', assign), t('expression', 'العبارات في لغة C', 'Expressions in C', expression)] },
    { name: T('البنى الشرطية', 'Conditions'), fr: 'Les structures conditionnelles', types: [t('condition', 'si … sinon وswitch', 'if, else and switch', condition)] },
    { name: T('البنى التكرارية', 'Loops'), fr: 'Les structures répétitives', types: [t('loop', 'الحلقة pour', 'The for loop', loop), t('while', 'الحلقة tant que', 'The while loop', whileLoop), t('repeat', 'الحلقة répéter … jusqu’à', 'The repeat loop', repeat), t('nested', 'الحلقات المتداخلة', 'Nested loops', nested)] },
    { name: T('الجداول وسلاسل الأحرف', 'Arrays and strings'), fr: 'Les tableaux et les chaînes de caractères', types: [t('array', 'جدول ببعد واحد', 'One-dimensional arrays', array), t('matrix', 'جدول ببعدين (مصفوفة)', 'Two-dimensional arrays', matrix), t('strings', 'سلاسل الأحرف', 'Strings', strings), t('sorting', 'تطبيق: ترتيب جدول', 'Application: sorting', sorting)], problems: [t('arrayStudy', 'دراسة جدول', 'An array', arrayStudy)] },
    { name: T('الأنواع المخصصة', 'Custom types'), fr: 'Les types personnalisés', types: [t('record', 'enum وstruct', 'enum and struct', record)] }] },
  { name: 'Algorithmique et structure de données 2', chapters: [
    { name: T('الدوال والإجراءات', 'Functions and procedures'), fr: 'Les sous-programmes', types: [t('parameters', 'تمرير المعاملات والمتغيرات العامة', 'Parameters and global variables', parameters), t('recursion', 'التراجعية (récursivité)', 'Recursion', recursion)] },
    { name: T('الملفات', 'Files'), fr: 'Les fichiers', types: [t('files', 'قراءة ملف', 'Reading a file', files)] },
    { name: T('القوائم المتسلسلة', 'Linked lists'), fr: 'Les listes chaînées', types: [t('pointers', 'المؤشرات', 'Pointers', pointers), t('linkedList', 'العمليات على القوائم', 'Operations on lists', linkedList), t('stack', 'المكدس والطابور (pile, file)', 'Stacks and queues', stack)] }] },
];
