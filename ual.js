// The decoder: one short exercise, and one complete problem where it drives a one-bit ALU.
import { int, pick, shuffle } from './maths.js';
import { T, pad, range, table } from './kit.js';

const SUB = '₀₁₂₃₄₅₆₇';
const d = (i) => `d${SUB[i]}`;

export function decoder(r, level) {
  if (level === 3) {
    let ones; do ones = range(0, 7).filter(() => r() < 0.5); while (ones.length < 2 || ones.length > 5);
    return { ask: T(`مفكّك (décodeur) 3 إلى 8 مداخله \`A\` (الأعلى وزنًا) و\`B\` و\`C\`، ومخارجه \`d₀…d₇\`. أي مخارج نوصلها ببوابة OR لننجز \`F\`؟ أعط أرقامها.`, `A 3-to-8 decoder has inputs \`A\` (most significant), \`B\`, \`C\` and outputs \`d₀…d₇\`. Which outputs go into an OR gate to make \`F\`? Give their numbers.`), show: [`F(A, B, C) = ${ones.map((n) => pad(n, 3).split('').map((b, i) => (b === '1' ? 'ABC'[i] : `${'ABC'[i]}'`)).join('')).join(' + ')}`], decoder: 'sum', kind: 'set', answer: ones.join(' '),
      steps: [[T('المخرج `dᵢ` يساوي 1 فقط عندما يكون `(ABC)₂ = i`، فكل مخرج هو حد أدنى (minterme).', 'Output `dᵢ` is 1 only when `(ABC)₂ = i`, so each output is a minterm.'), ...ones.map((n) => `${pad(n, 3)} → ${d(n)}`), `F = ${ones.map(d).join(' + ')}`]] };
  }
  const k = level === 1 ? 2 : 3, n = 2 ** k, on = level === 1 ? 1 : int(r, 0, 1), i = int(r, 0, n - 1), names = k === 2 ? 'A₁A₀' : 'A₂A₁A₀', out = range(0, n - 1).map((j) => Number(on && j === i)).join('');
  return { ask: T(`مفكّك (décodeur) ${k} إلى ${n}${level === 2 ? ' له مدخل تفعيل `E` (يعمل عندما `E = 1`)' : ''}. أعط المخارج من \`d₀\` إلى \`${d(n - 1)}\` بالترتيب.`, `A ${k}-to-${n} decoder${level === 2 ? ' with an enable input `E` (it works when `E = 1`)' : ''}. Give the outputs from \`d₀\` to \`${d(n - 1)}\`, in order.`), show: [`${names} = ${pad(i, k)}${level === 2 ? `,   E = ${on}` : ''}`], decoder: 'out', kind: 'bits', answer: out,
    steps: [[on ? T('مخرج واحد فقط يساوي 1: الذي رقمه هو قيمة العنوان في الأساس 10. الباقي 0.', 'Only one output is 1: the one whose number is the value of the address. The others are 0.') : T('`E = 0`، فالمفكّك متوقف وكل المخارج 0.', '`E = 0`, so the decoder is off and every output is 0.'), ...(on ? [`(${pad(i, k)})₂ = ${i} → ${d(i)} = 1`] : []), out]] };
}

const OPS = {
  and: { expr: 'a·b', f: (a, b) => a & b }, or: { expr: '(a + b)', f: (a, b) => a | b }, notb: { expr: "b'", f: (a, b) => 1 - b }, nota: { expr: "a'", f: (a) => 1 - a },
  nand: { expr: "(a·b)'", f: (a, b) => 1 - (a & b) }, nor: { expr: "(a + b)'", f: (a, b) => 1 - (a | b) }, add: { expr: '(a ⊕ b)', f: (a, b) => a ^ b },
};
const NAME = {
  and: T('AND:  a·b', 'AND:  a·b'), or: T('OR:  a + b', 'OR:  a + b'), notb: T("NOT b:  b'", "NOT b:  b'"), nota: T("NOT a:  a'", "NOT a:  a'"),
  nand: T("NAND:  (a·b)'", "NAND:  (a·b)'"), nor: T("NOR:  (a + b)'", "NOR:  (a + b)'"), add: T('الجمع (somme):  a ⊕ b', 'Sum:  a ⊕ b'),
};
const minterm = (i) => `${i & 2 ? 'c₁' : "c₁'"}·${i & 1 ? 'c₀' : "c₀'"}`;

/** The questions of one problem, in order. Level 1 is the circuit of the course; after it the blocks move and change. */
export function ual(r, level) {
  const ops = level === 1 ? ['and', 'or', 'notb', 'add'] : level === 2 ? shuffle(r, ['and', 'or', 'notb', 'add']) : shuffle(r, [...shuffle(r, ['and', 'or', 'notb', 'nota', 'nand', 'nor']).slice(0, 3), 'add']);
  const figure = { circuit: ops }, X = (a, b) => ops.map((o) => OPS[o].f(a, b));
  const intro = T('المفكّك يختار العملية التي تصل إلى `S`. `c₁` هو البت الأعلى وزنًا، و`a` و`b` بتّان.', 'The decoder chooses the operation that reaches `S`. `c₁` is the most significant bit, and `a` and `b` are single bits.');
  const q = (ar, en, given, rest) => ({ ask: T(ar, en), show: [figure, ...given], ...rest });
  const [k, other, target] = shuffle(r, range(0, 3)), [a, b] = pick(r, [[0, 1], [1, 0], [1, 1]]), x = X(a, b), dk = range(0, 3).map((i) => Number(i === k)), y = x.map((v, i) => v & dk[i]), S = y[k];
  const c = `c₁c₀ = ${pad(k, 2)}`, ab = `a = ${a},   b = ${b}`;
  const choice = (right, wrong) => { const options = shuffle(r, [right, ...wrong]); return { kind: 'choice', options, answer: options.indexOf(right) }; };
  const column = range(0, 3).map((n) => OPS[ops[other]].f(n >> 1, n & 1));
  const full = (order) => order.map((o, i) => `${minterm(i)}·${OPS[o].expr}`).join(' + ');
  const questions = [
    q(`${intro.ar} أعط مخارج المفكّك \`d₀ d₁ d₂ d₃\`.`, `${intro.en} Give the decoder outputs \`d₀ d₁ d₂ d₃\`.`, [c], { kind: 'bits', answer: dk.join(''),
      steps: [[T('مخرج واحد فقط يساوي 1: الذي رقمه `(c₁c₀)₂`.', 'Only one output is 1: the one numbered `(c₁c₀)₂`.'), `(${pad(k, 2)})₂ = ${k} → ${d(k)} = 1`]] }),
    q('ما العملية التي تنفذها الوحدة في هذه الحالة؟', 'Which operation does the unit carry out now?', [c], { ...choice(NAME[ops[k]], ops.filter((_, i) => i !== k).map((o) => NAME[o])),
      steps: [[T('المخرج الفعّال يفتح بوابة AND واحدة، فلا تمر إلا نتيجة كتلتها.', 'The active output opens one AND gate, so only the result of its block passes.'), `${d(k)} = 1 → Y${SUB[k]} = X${SUB[k]} = ${OPS[ops[k]].expr}`]] }),
    q('أعط مخارج الكتل الأربع `X₀ X₁ X₂ X₃`.', 'Give the outputs of the four blocks, `X₀ X₁ X₂ X₃`.', [c, ab], { kind: 'bits', answer: x.join(''),
      steps: [[T('الكتل تحسب كلها في الوقت نفسه، مهما كان الأمر `c₁c₀`. والجامع يعطي المجموع `a ⊕ b`.', 'All blocks work at the same time, whatever `c₁c₀` is. The adder gives the sum `a ⊕ b`.'), ...ops.map((o, i) => `X${SUB[i]} = ${OPS[o].expr} = ${x[i]}`)]] }),
    q('أعط ما يخرج من بوابات AND: `Y₀ Y₁ Y₂ Y₃`.', 'Give what leaves the AND gates: `Y₀ Y₁ Y₂ Y₃`.', [c, ab], { kind: 'bits', answer: y.join(''),
      steps: [[T('`Yᵢ = Xᵢ · dᵢ`، فكل بوابة مغلقة تعطي 0.', '`Yᵢ = Xᵢ · dᵢ`, so every closed gate gives 0.'), ...range(0, 3).map((i) => `Y${SUB[i]} = ${x[i]}·${dk[i]} = ${y[i]}`), `S = Y₀ + Y₁ + Y₂ + Y₃ = ${S}`]] }),
    q(`الأمر الآن \`c₁c₀ = ${pad(other, 2)}\`. أعط \`S\` من أجل \`ab = 00, 01, 10, 11\` بالترتيب.`, `The command is now \`c₁c₀ = ${pad(other, 2)}\`. Give \`S\` for \`ab = 00, 01, 10, 11\`, in order.`, [`c₁c₀ = ${pad(other, 2)}`], { kind: 'bits', answer: column.join(''),
      steps: [[T('حدّد العملية المختارة، ثم احسب جدول حقيقتها.', 'Find the chosen operation, then make its truth table.'), `${d(other)} = 1 → S = ${OPS[ops[other]].expr}`, table([['ab', '00', '01', '10', '11'], ['S', ...column]])]] }),
    q(`ما قيمة \`c₁c₀\` حتى يكون \`S = ${OPS[ops[target]].expr}\`؟`, `Which value of \`c₁c₀\` gives \`S = ${OPS[ops[target]].expr}\`?`, [], { kind: 'bits', answer: pad(target, 2),
      steps: [[T('ابحث في الرسم عن الكتلة التي تعطي هذه العملية، ثم اكتب رقم مخرج المفكّك الموصول بها في الأساس 2.', 'Find the block that makes this operation, then write the number of its decoder output in base 2.'), `${d(target)} → (${pad(target, 2)})₂`]] }),
    q('أي عبارة تعطي `S` بدلالة `a` و`b` و`c₁` و`c₀`؟', 'Which expression gives `S` in terms of `a`, `b`, `c₁` and `c₀`?', [], { ...choice(full(ops), [full([ops[0], ops[2], ops[1], ops[3]]), full([...ops].reverse()), ops.map((o) => OPS[o].expr).join(' + ')]),
      steps: [[T('كل مخرج للمفكّك هو حد أدنى للأمر:', 'Each decoder output is a minterm of the command:'), ...range(0, 3).map((i) => `${d(i)} = ${minterm(i)}`)], [T('`S` هو مجموع (OR) نتيجة كل كتلة مضروبة في مخرجها.', '`S` is the OR of every block result ANDed with its output.'), `S = ${full(ops)}`]] }),
  ];
  if (level > 1) {
    const j = pick(r, range(0, 3).filter((i) => ops[i] !== 'add')), A = int(r, 1, 14), B = int(r, 1, 14), word = range(0, 3).map((i) => OPS[ops[j]].f((A >> (3 - i)) & 1, (B >> (3 - i)) & 1)).join('');
    questions.push(q(`نضع 4 وحدات مثل هذه جنبًا إلى جنب بأمر واحد \`c₁c₀ = ${pad(j, 2)}\`، وكل وحدة تأخذ بتًا من \`A\` وبتًا من \`B\`. ما الكلمة \`S\` (4 بتات)؟`, `Four such units stand side by side with one command \`c₁c₀ = ${pad(j, 2)}\`, each taking one bit of \`A\` and one of \`B\`. What is the 4-bit word \`S\`?`, [`A = ${pad(A, 4)},   B = ${pad(B, 4)}`], { kind: 'bits', answer: word,
      steps: [[T('طبّق العملية المختارة على كل رتبة وحدها.', 'Apply the chosen operation to each place on its own.'), `S = ${OPS[ops[j]].expr}`, table([['A', ...pad(A, 4)], ['B', ...pad(B, 4)], ['S', ...word]])]] }));
  }
  if (level > 2) {
    const n = int(r, 5, 30), lines = Math.ceil(Math.log2(n));
    questions.push(q(`نريد وحدة فيها ${n} عملية مختلفة. كم خط أمر يحتاج المفكّك على الأقل؟`, `We want a unit with ${n} different operations. How many command lines does the decoder need, at least?`, [], { kind: 'number', answer: String(lines), operations: n,
      steps: [[T('المفكّك بـ `n` مداخل له `2ⁿ` مخرجًا، ونحتاج مخرجًا لكل عملية.', 'A decoder with `n` inputs has `2ⁿ` outputs, and each operation needs one.'), `2${'⁰¹²³⁴⁵'[lines - 1]} = ${2 ** (lines - 1)} < ${n} ≤ 2${'⁰¹²³⁴⁵'[lines]} = ${2 ** lines}`]] }));
  }
  return questions;
}
