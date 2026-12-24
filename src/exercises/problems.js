// Complete problems: many questions, one after another, about the same sequence, function, matrix, formula or array.
// Each returns the list of its questions. (The ALU problem is in ual.js.)
import { at, bitsOf, complex, frac, int, nonzero, pick, poly, readBoolean, show, shuffle, simplest, termText, up } from './maths.js';
import { T, code, range, table } from './kit.js';

const question = (ar, en, lines, rest) => ({ ask: T(ar, en), show: lines, ...rest });
const choice = (r, right, wrong) => { const options = shuffle(r, [right, ...wrong]); return { kind: 'choice', options, answer: options.indexOf(right) }; };
const number = (v, steps) => ({ kind: 'number', answer: String(v), steps });
const list = (v, steps) => ({ kind: 'list', answer: v.join(' '), steps });
const signed = (v) => (v < 0 ? `− ${show(Math.abs(v))}` : `+ ${v}`);
const value = (s) => { const [n, d = 1] = String(s).split('/').map(Number); return n / d; };

/** uₙ₊₁ = q·uₙ + b, with q = p/k. */
export function sequenceStudy(r, level) {
  let p, k, l, v0;
  if (level === 3 && r() < 0.5) { p = pick(r, [2, 3]); k = 1; l = nonzero(r, -5, 5); v0 = nonzero(r, -4, 4); } else {
    k = pick(r, [2, 3, 4]); p = level === 1 ? 1 : pick(r, k === 2 ? [-1] : k === 3 ? [-1, -2, 2] : [-1, -3, 3]);
    l = k * nonzero(r, -3, 3); v0 = nonzero(r, -3, 3) * k * k;
  }
  const b = (l * (k - p)) / k, u0 = l + v0, q = frac(p, k), Q = p / k, converges = Math.abs(Q) < 1, u1 = l + v0 * Q, u2 = l + v0 * Q * Q;
  const times = k === 1 ? String(p) : `(${show(q)})`, given = [`u₀ = ${show(u0)}`, `uₙ₊₁ = ${times}uₙ ${signed(b)}`], vn = [...given, `vₙ = uₙ − ℓ`];
  const power = `(${show(q)})ⁿ`, general = (c, a, e = power) => `uₙ = ${show(c)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}·${e}`;
  const trend = Q < 0 ? 2 : (Q < 1) === (v0 > 0) ? 1 : 0;
  const TRENDS = [T('متزايدة', 'Increasing'), T('متناقصة', 'Decreasing'), T('ليست رتيبة', 'Not monotonic')];
  const out = [
    question('ندرس هذه المتتالية في كل الأسئلة. احسب `u₁` ثم `u₂`.', 'Every question is about this sequence. Find `u₁`, then `u₂`.', given, list([u1, u2], [[T('طبّق العلاقة مرتين.', 'Apply the rule twice.'), `u₁ = ${show(u1)}`, `u₂ = ${show(u2)}`]])),
    question('إن كانت لها نهاية منتهية `ℓ` فهي تحقق `ℓ = f(ℓ)`. احسب `ℓ`.', 'A finite limit `ℓ` would satisfy `ℓ = f(ℓ)`. Find `ℓ`.', given, number(l, [[T('حل المعادلة.', 'Solve the equation.'), `ℓ = ${times}ℓ ${signed(b)}`, `ℓ = ${show(l)}`]])),
    question(`نضع \`vₙ = uₙ − ℓ\` مع \`ℓ = ${show(l)}\`. المتتالية \`vₙ\` هندسية. أعط أساسها \`q\` ثم \`v₀\`.`, `Let \`vₙ = uₙ − ℓ\` with \`ℓ = ${show(l)}\`. The sequence \`vₙ\` is geometric. Give its ratio \`q\`, then \`v₀\`.`, vn, list([q, v0], [[T('احسب `vₙ₊₁` بدلالة `vₙ`.', 'Write `vₙ₊₁` with `vₙ`.'), `vₙ₊₁ = uₙ₊₁ − ℓ = ${times}(uₙ − ℓ)`, `q = ${show(q)},  v₀ = ${show(u0)} − ${l < 0 ? `(${show(l)})` : l} = ${show(v0)}`]])),
    question('ما عبارة الحد العام `uₙ`؟', 'Which is the general term `uₙ`?', given, { ...choice(r, general(l, v0), [general(l, v0, `(${show(q)})ⁿ⁻¹`), general(l, -v0), general(u0, v0)]), steps: [[T('`vₙ = v₀·qⁿ` ثم `uₙ = vₙ + ℓ`.', '`vₙ = v₀·qⁿ`, then `uₙ = vₙ + ℓ`.'), general(l, v0)]] }),
    question('ما اتجاه تغير المتتالية؟', 'Is the sequence increasing or decreasing?', given, { kind: 'choice', options: TRENDS, answer: trend, steps: [[T('ادرس `uₙ₊₁ − uₙ = v₀(q − 1)qⁿ`. إذا كان `q < 0` فالإشارة تتناوب.', 'Study `uₙ₊₁ − uₙ = v₀(q − 1)qⁿ`. When `q < 0` the sign alternates.'), `v₀(q − 1) = ${show(frac(v0 * (p - k), k))},  q = ${show(q)}`]] }),
  ];
  if (converges) {
    const ends = (Q > 0 ? [u0, l] : [u0, u1]).sort((x, y) => x - y);
    out.push(
      question('أعط `inf` ثم `sup` لمجموعة حدود المتتالية.', 'Give the `inf`, then the `sup`, of the terms.', given, list(ends, [[Q > 0 ? T('المتتالية رتيبة: الطرفان هما `u₀` والنهاية.', 'The sequence is monotonic: the ends are `u₀` and the limit.') : T('الحدود تتناوب حول `ℓ` وتقترب منه، فالطرفان هما `u₀` و`u₁`.', 'The terms alternate around `ℓ` and close in, so the ends are `u₀` and `u₁`.'), `inf = ${show(ends[0])},  sup = ${show(ends[1])}`]])),
    );
  } else {
    const BOUNDS = [T('محدودة من الأسفل فقط', 'Bounded below only'), T('محدودة من الأعلى فقط', 'Bounded above only'), T('محدودة', 'Bounded'), T('غير محدودة من الجهتين', 'Bounded on neither side')];
    out.push(question('هل المتتالية محدودة؟', 'Is the sequence bounded?', given, { kind: 'choice', options: BOUNDS, answer: v0 > 0 ? 0 : 1, steps: [[T('`q > 1` فالمقدار `v₀·qⁿ` يكبر دون حد، بإشارة `v₀`.', '`q > 1`, so `v₀·qⁿ` grows without bound, with the sign of `v₀`.'), `v₀ = ${show(v0)}`]] }));
  }
  const ENDS = [T('متقاربة', 'Convergent'), T('متباعدة نحو +∞', 'Diverges to +∞'), T('متباعدة نحو −∞', 'Diverges to −∞')];
  out.push(question('هل المتتالية متقاربة؟', 'Does the sequence converge?', given, { kind: 'choice', options: ENDS, answer: converges ? 0 : v0 > 0 ? 1 : 2, steps: [[converges ? T('`|q| < 1` إذن `qⁿ → 0` و`uₙ → ℓ`.', '`|q| < 1`, so `qⁿ → 0` and `uₙ → ℓ`.') : T('`q > 1` إذن `qⁿ → +∞`، والإشارة إشارة `v₀`.', '`q > 1`, so `qⁿ → +∞`, with the sign of `v₀`.'), `q = ${show(q)}`]] }));
  if (converges) {
    const sum = frac(v0 * k, k - p);
    out.push(question('نضع `Sₙ = v₀ + v₁ + … + vₙ`. احسب `lim Sₙ`.', 'Let `Sₙ = v₀ + v₁ + … + vₙ`. Find `lim Sₙ`.', vn, number(sum, [[T('مجموع هندسي: `Sₙ = v₀(1 − qⁿ⁺¹)/(1 − q)`.', 'A geometric sum: `Sₙ = v₀(1 − qⁿ⁺¹)/(1 − q)`.'), `lim Sₙ = v₀/(1 − q) = ${show(sum)}`]])));
  } else {
    const sum = v0 * (1 + p + p * p + p ** 3);
    out.push(question('احسب المجموع `S₃ = v₀ + v₁ + v₂ + v₃`.', 'Find the sum `S₃ = v₀ + v₁ + v₂ + v₃`.', vn, number(sum, [[T('مجموع هندسي.', 'A geometric sum.'), `S₃ = ${show(v0)}(1 + ${p} + ${p * p} + ${p ** 3}) = ${show(sum)}`]])));
  }
  return out;
}

/** A polynomial up to x = a, then the line mx + k. */
export function joinStudy(r, level) {
  const a = nonzero(r, -3, 3), c = [...(level === 1 ? [] : [nonzero(r, -2, 2)]), ...(level === 1 ? [nonzero(r, -3, 3)] : [int(r, -3, 3)]), nonzero(r, -5, 5), int(r, -6, 6)];
  const d = c.slice(0, -1).map((v, i) => v * (c.length - 1 - i)), fa = at(c, a), slope = at(d, a);
  let other; do other = int(r, -6, 6); while (other === slope);
  const k = fa - other * a, given = [`f(x) = ${poly(c)}   (x ≤ ${show(a)})`, `f(x) = mx + k   (x > ${show(a)})`], withM = [...given, `m = ${show(other)}`];
  const x1 = a + int(r, 1, 3), p = fa - slope * a;
  const yes = T('نعم', 'Yes'), no = T('لا: المشتقة من اليسار تخالف المشتقة من اليمين', 'No: the left and right derivatives differ'), jump = T('لا: لأنها غير مستمرة', 'No: it is not continuous');
  return [
    question(`كل الأسئلة على هذه الدالة. احسب \`f(${show(a)})\`.`, `Every question is about this function. Find \`f(${show(a)})\`.`, given, number(fa, [[T('القيمة عند النقطة تعطيها العبارة الأولى.', 'The first expression gives the value at the point.'), `f(${show(a)}) = ${show(fa)}`]])),
    question(`إذا كان \`m = ${show(other)}\`، ما قيمة \`k\` حتى تكون \`f\` مستمرة عند \`${show(a)}\`؟`, `If \`m = ${show(other)}\`, which \`k\` makes \`f\` continuous at \`${show(a)}\`?`, withM, number(k, [[T('النهاية من اليمين تساوي `f(a)`.', 'The right limit equals `f(a)`.'), `${show(other)}×(${show(a)}) + k = ${show(fa)}`, `k = ${show(k)}`]])),
    question(`احسب المشتقة من اليسار \`f′g(${show(a)})\`.`, `Find the left derivative at \`${show(a)}\`.`, given, number(slope, [[T('اشتق العبارة الأولى وعوّض.', 'Derive the first expression and substitute.'), `f′(x) = ${poly(d)}`, `f′g(${show(a)}) = ${show(slope)}`]])),
    question(`مع \`m = ${show(other)}\` و\`k = ${show(k)}\`، هل \`f\` قابلة للاشتقاق عند \`${show(a)}\`؟`, `With \`m = ${show(other)}\` and \`k = ${show(k)}\`, is \`f\` differentiable at \`${show(a)}\`?`, withM, { kind: 'choice', options: [yes, no, jump], answer: 1, steps: [[T('المشتقة من اليمين هي `m`.', 'The right derivative is `m`.'), `${show(slope)} ≠ ${show(other)}`]] }),
    question(`جد \`m\` ثم \`k\` حتى تكون \`f\` قابلة للاشتقاق عند \`${show(a)}\`.`, `Find \`m\`, then \`k\`, so that \`f\` is differentiable at \`${show(a)}\`.`, given, list([slope, p], [[T('الشرطان: الاستمرارية، وتساوي المشتقتين.', 'Two conditions: continuity, and equal derivatives.'), `m = ${show(slope)}`, `k = f(a) − m·a = ${show(p)}`]])),
    question(`بهذه القيم، احسب \`f(${show(x1)})\`.`, `With these values, find \`f(${show(x1)})\`.`, [...given, `m = ${show(slope)},   k = ${show(p)}`], number(slope * x1 + p, [[T('`x` أكبر من نقطة الوصل، فنستعمل المستقيم.', '`x` is past the joining point, so use the line.'), `${show(slope)}×${x1 < 0 ? `(${show(x1)})` : x1} ${signed(p)} = ${show(slope * x1 + p)}`]])),
    question('أي جملة صحيحة دائمًا؟', 'Which statement is always true?', [], { ...choice(r, T('كل دالة قابلة للاشتقاق في نقطة مستمرة فيها', 'A function differentiable at a point is continuous there'), [T('كل دالة مستمرة في نقطة قابلة للاشتقاق فيها', 'A function continuous at a point is differentiable there'), T('إذا وُجدت النهاية في نقطة فالدالة مستمرة فيها', 'If the limit at a point exists, the function is continuous there'), T('إذا وُجدت المشتقتان من اليسار واليمين فالدالة قابلة للاشتقاق', 'If both one-sided derivatives exist, the function is differentiable')]), steps: [[T('الاشتقاق يستلزم الاستمرارية، والعكس غير صحيح: مثال `|x|` عند 0.', 'Differentiability implies continuity, not the other way: take `|x|` at 0.')]] }),
  ];
}

/** f(x) = x + m + K/(x − c), written as one fraction. */
export function functionStudy(r, level) {
  const c = int(r, -3, 3), m = int(r, -4, 4), t = int(r, 1, 3), K = level === 3 && r() < 0.6 ? -t * t : t * t, top = [1, m - c, K - m * c];
  const given = [`f(x) = (${poly(top)}) / (${poly([1, -c])})`], f = (x) => x + m + K / (x - c);
  const plus = T('+∞', '+∞'), minus = T('−∞', '−∞'), over = `(${poly([1, -c])})²`, part = `${Math.abs(K)}/${over}`;
  const x0 = c + pick(r, [-1, 1]), slope = 1 - K / (x0 - c) ** 2, p = f(x0) - slope * x0;
  const out = [
    question('كل الأسئلة على هذه الدالة. ما القيمة التي لا تنتمي إلى مجموعة تعريفها؟', 'Every question is about this function. Which value is outside its domain?', given, number(c, [[T('المقام لا ينعدم.', 'The denominator must not be 0.'), `${poly([1, -c])} ≠ 0`]])),
    question(`ماذا عن الاستمرارية؟`, 'What about continuity?', given, { ...choice(r, T('مستمرة على مجموعة تعريفها، ولا تُمدَّد بالاستمرارية', 'Continuous on its domain, with no continuous extension'), [T('مستمرة على ℝ كله', 'Continuous on all of ℝ'), T('مستمرة على مجموعة تعريفها، ويمكن تمديدها بالاستمرارية', 'Continuous on its domain, and it can be extended continuously'), T('غير مستمرة في أي نقطة', 'Continuous nowhere')]), steps: [[T('الدالة الناطقة مستمرة على مجموعة تعريفها. والنهاية عند القيمة الممنوعة لا نهائية.', 'A rational function is continuous on its domain. The limit at the missing value is infinite.')]] }),
    question(`ما نهاية \`f\` عندما \`x\` يؤول إلى \`${show(c)}\` من اليمين؟`, `What is the limit of \`f\` as \`x\` tends to \`${show(c)}\` from the right?`, given, { kind: 'choice', options: [plus, minus], answer: K > 0 ? 0 : 1, steps: [[T('المقام يؤول إلى `0⁺`، والإشارة إشارة البسط.', 'The denominator tends to `0⁺`, and the sign is that of the numerator.'), `f(x) = ${poly([1, m])} ${K < 0 ? '−' : '+'} ${Math.abs(K)}/(${poly([1, -c])})`]] }),
    question('المستقيم المقارب المائل هو `y = ax + b`. أعط `a` ثم `b`.', 'The slant asymptote is `y = ax + b`. Give `a`, then `b`.', given, list([1, m], [[T('اقسم البسط على المقام.', 'Divide the numerator by the denominator.'), `f(x) = ${poly([1, m])} ${K < 0 ? '−' : '+'} ${Math.abs(K)}/(${poly([1, -c])})`]])),
    question('ما عبارة المشتقة `f′(x)`؟', 'Which is the derivative `f′(x)`?', given, { ...choice(r, `1 ${K < 0 ? '+' : '−'} ${part}`, [`1 ${K < 0 ? '−' : '+'} ${part}`, `1 ${K < 0 ? '+' : '−'} ${Math.abs(K)}/(${poly([1, -c])})`, `${K < 0 ? '' : '−'}${part}`]), steps: [[T('اشتق الشكل `x + m + K/(x − c)`.', 'Derive the form `x + m + K/(x − c)`.'), `f′(x) = 1 ${K < 0 ? '+' : '−'} ${part}`]] }),
  ];
  if (K > 0) {
    for (const [ar, en, x] of [['الحدية العظمى', 'maximum', c - t], ['الحدية الصغرى', 'minimum', c + t]]) out.push(question(`أعط القيمة ${ar} المحلية: \`x\` ثم \`f(x)\`.`, `Give the local ${en}: \`x\`, then \`f(x)\`.`, given, list([x, f(x)], [[T('المشتقة تنعدم وتغيّر إشارتها.', 'The derivative is 0 and changes sign.'), `(${poly([1, -c])})² = ${K}`, `x = ${show(x)},  f(x) = ${show(f(x))}`]])));
  } else {
    out.push(
      question('كيف تتغير الدالة؟', 'How does the function change?', given, { ...choice(r, T('متزايدة تمامًا على كل مجال من مجموعة تعريفها', 'Strictly increasing on each interval of its domain'), [T('متناقصة تمامًا على كل مجال من مجموعة تعريفها', 'Strictly decreasing on each interval of its domain'), T('لها قيمة عظمى وقيمة صغرى', 'It has a maximum and a minimum')]), steps: [[T('`f′(x) > 0` دائمًا.', '`f′(x) > 0` everywhere.')]] }),
      question('كم حلًا للمعادلة `f(x) = 0`؟', 'How many solutions has `f(x) = 0`?', given, number(2, [[T('على كل مجال تصعد `f` من `−∞` إلى `+∞`، فتقطع المحور مرة واحدة.', 'On each interval `f` climbs from `−∞` to `+∞`, so it crosses the axis once.')]])),
    );
  }
  out.push(
    question(`معادلة المماس عند \`x = ${show(x0)}\` هي \`y = mx + p\`. أعط \`m\` ثم \`p\`.`, `The tangent at \`x = ${show(x0)}\` is \`y = mx + p\`. Give \`m\`, then \`p\`.`, given, list([slope, p], [[T('`y = f′(a)(x − a) + f(a)`.', '`y = f′(a)(x − a) + f(a)`.'), `f′(${show(x0)}) = ${show(slope)},  f(${show(x0)}) = ${show(f(x0))}`, `p = ${show(p)}`]])),
    question('المنحنى له مركز تناظر. أعط إحداثيتيه.', 'The curve has a centre of symmetry. Give its coordinates.', given, list([c, c + m], [[T('هو تقاطع المستقيمين المقاربين `x = c` و`y = x + m`.', 'It is where the two asymptotes `x = c` and `y = x + m` meet.'), `(${show(c)} ; ${show(c + m)})`]])),
  );
  return out;
}

export function matrixStudy(r, level) {
  const s = level === 1 ? pick(r, [1, -1]) : nonzero(r, -2, 2), t = level === 3 ? nonzero(r, -2, 2) : pick(r, [1, -1]);
  let l1, l2; do { l1 = nonzero(r, -3, level === 1 ? 3 : 5); l2 = nonzero(r, -3, level === 1 ? 3 : 5); } while (l1 === l2 || l1 === -l2);
  const P = [[1, s], [t, s * t + 1]], Pi = [[s * t + 1, -s], [-t, 1]], mul = (X, Y) => X.map((row) => Y[0].map((_, j) => row.reduce((sum, v, i) => sum + v * Y[i][j], 0) || 0));
  const A = mul(mul(P, [[l1, 0], [0, l2]]), Pi), [[a, b], [c, d]] = A, det = l1 * l2, trace = l1 + l2, A2 = mul(A, A), inverse = [frac(d, det), frac(-b, det), frac(-c, det), frac(a, det)];
  const X = [int(r, -4, 4), int(r, -4, 4)], B = [a * X[0] + b * X[1], c * X[0] + d * X[1]];
  const matrix = (m, pre) => ({ m: m.map((row) => row.map(show)), pre }), given = [matrix(A, 'A = ')], lambda = (tr, dt) => poly([1, -tr, dt], 'λ');
  const yes = T('نعم', 'Yes'), no = T('لا', 'No');
  return [
    question('كل الأسئلة على المصفوفة `A`. أعط الأثر `tr(A)` ثم المحدد `det(A)`.', 'Every question is about the matrix `A`. Give the trace, then the determinant.', given, list([trace, det], [[T('الأثر مجموع القطر، و`det = ad − bc`.', 'The trace is the sum of the diagonal, and `det = ad − bc`.'), `tr = ${show(trace)},  det = ${show(det)}`]])),
    question('هل `A` قابلة للقلب؟', 'Is `A` invertible?', given, { kind: 'choice', options: [yes, no], answer: 0, steps: [[T('المحدد لا يساوي 0.', 'The determinant is not 0.'), `det(A) = ${show(det)}`]] }),
    question('احسب `A²`. اكتب العناصر الأربعة سطرًا بعد سطر.', 'Find `A²`. Write the four entries row by row.', given, list(A2.flat(), [[T('سطر × عمود.', 'Row by column.'), matrix(A2, 'A² = ')]])),
    question('ما كثير الحدود المميز `det(A − λI)`؟', 'Which is the characteristic polynomial `det(A − λI)`?', given, { ...choice(r, lambda(trace, det), [lambda(-trace, det), lambda(trace, -det), lambda(det, trace) === lambda(trace, det) ? lambda(-trace, -det) : lambda(det, trace)]), steps: [[T('`λ² − tr(A)·λ + det(A)`.', '`λ² − tr(A)·λ + det(A)`.'), lambda(trace, det)]] }),
    question('أعط القيمتين الذاتيتين.', 'Give the two eigenvalues.', given, { kind: 'set', answer: `${l1} ${l2}`, steps: [[T('جذرا كثير الحدود المميز.', 'The roots of the characteristic polynomial.'), `${lambda(trace, det)} = 0`, `λ = ${show(l1)}  ∨  λ = ${show(l2)}`]] }),
    question('احسب `det(A³)`.', 'Find `det(A³)`.', given, number(det ** 3, [[T('`det(Aⁿ) = (det A)ⁿ`.', '`det(Aⁿ) = (det A)ⁿ`.'), `(${show(det)})³ = ${show(det ** 3)}`]])),
    question('احسب `A⁻¹`. اكتب العناصر الأربعة سطرًا بعد سطر.', 'Find `A⁻¹`. Write the four entries row by row.', given, list(inverse, [[T('بدّل `a` و`d`، وغيّر إشارة `b` و`c`، واقسم على المحدد.', 'Swap `a` and `d`, change the sign of `b` and `c`, and divide by the determinant.'), `A⁻¹ = (1/${show(det)}) × [${show(d)}, ${show(-b)} ; ${show(-c)}, ${show(a)}]`]])),
    question('حل الجملة `AX = B`. أعط `x` ثم `y`.', 'Solve `AX = B`. Give `x`, then `y`.', [...given, matrix([[B[0]], [B[1]]], 'B = ')], list(X, [[T('`X = A⁻¹B`، أو بطريقة كرامر.', '`X = A⁻¹B`, or by Cramer’s rule.'), `x = ${show(X[0])},  y = ${show(X[1])}`]])),
  ];
}

const same = (x, y, names) => range(0, 2 ** names.length - 1).every((n) => x.run(bitsOf(n, names.length)) === y.run(bitsOf(n, names.length)));
export function formulaStudy(r, level) {
  const names = ['A', 'B', 'C'];
  let ones, zeros, best, other, nand, wrong;
  for (;;) {
    ones = range(0, 7).filter(() => r() < 0.5);
    if (ones.length < 3 || ones.length > 5) continue;
    zeros = range(0, 7).filter((n) => !ones.includes(n)); best = simplest(ones, 3); other = simplest(zeros, 3);
    if (best.terms.length < 2 || best.size < 3 || (level > 1 && best.size < 4)) continue;
    const inner = best.terms.map((x) => `(${termText(x, names)})'`);
    nand = `(${inner.join(' · ')})'`;
    const F = readBoolean(nand, names);
    wrong = [inner.join(' · '), inner.join(' + '), `(${best.terms.map((x) => `(${termText(x, names)})`).join(' · ')})'`].filter((w) => !same(readBoolean(w, names), F, names));
    if (new Set(wrong).size === 3) break;
  }
  const column = range(0, 7).map((n) => Number(ones.includes(n))).join(''), given = [`F(A, B, C) = Σ(${ones.join(', ')})`];
  const sum = (cover) => cover.terms.map((x) => termText(x, names)).join(' + ');
  const simplify = (cover, rows) => ({ kind: 'boolean', names, ones: rows, size: cover.size, answer: sum(cover), steps: [[T('جدول كارنو: جمّع الواحدات المتجاورة في أكبر مجموعات.', 'Karnaugh map: group neighbouring ones in the largest blocks.'), ...cover.terms.map((x) => `${termText(x, names)} → ${rows.filter((n) => bitsOf(n, 3).every((v, i) => x[i] === '-' || Number(x[i]) === v)).join(', ')}`), sum(cover)]] });
  const data = range(0, 3).map((i) => { const [x, y] = [column[2 * i], column[2 * i + 1]]; return x === y ? x : x === '0' ? 'C' : "C'"; });
  return [
    question('كل الأسئلة على هذه الدالة (`A` هو البت الأعلى وزنًا). أعط عمود `F` من السطر `000` إلى `111`.', 'Every question is about this function (`A` is the most significant bit). Give the column of `F`, from row `000` to `111`.', given, { kind: 'bits', answer: column, steps: [[T('`F = 1` في الأسطر المذكورة في `Σ`.', '`F = 1` on the rows listed in `Σ`.'), column]] }),
    question('الشكل القانوني الثاني هو `F = Π(…)`. أعط أرقام أسطره.', 'The second canonical form is `F = Π(…)`. Give its row numbers.', given, { kind: 'set', answer: zeros.join(' '), steps: [[T('الأسطر التي فيها `F = 0`.', 'The rows where `F = 0`.'), `Π(${zeros.join(', ')})`]] }),
    question('بسّط `F` إلى أقصر مجموع جداءات.', 'Simplify `F` to the shortest sum of products.', given, simplify(best, ones)),
    question("بسّط نفي الدالة `F'` إلى أقصر مجموع جداءات.", "Simplify the complement `F'` to the shortest sum of products.", given, simplify(other, zeros)),
    question('ننجز `F` بمنتقٍ 4 إلى 1 عنوانه `S₁ = A` و`S₀ = B`. أعط `D₀ D₁ D₂ D₃`، وكل واحد `0` أو `1` أو `C` أو `C\'`.', "Make `F` with a 4-to-1 multiplexer addressed by `S₁ = A`, `S₀ = B`. Give `D₀ D₁ D₂ D₃`, each `0`, `1`, `C` or `C'`.", given, { kind: 'words', answer: data.join(' '), steps: [[T('لكل قيمة من `AB` قارن `F` مع `C`.', 'For each `AB` compare `F` with `C`.'), table([['AB', '00', '01', '10', '11'], ['D', ...data]])]] }),
    question('ننجز `F` بمفكّك 3 إلى 8 وبوابة OR. أي مخارج نوصلها؟ أعط أرقامها.', 'Make `F` with a 3-to-8 decoder and an OR gate. Which outputs do you connect? Give their numbers.', given, { kind: 'set', answer: ones.join(' '), steps: [[T('كل مخرج هو حد أدنى.', 'Each output is a minterm.'), ones.map((n) => `d${n}`).join(' + ')]] }),
    question('أي عبارة تساوي `F` ببوابات NAND؟', 'Which expression equals `F` with NAND gates?', given, { ...choice(r, nand, wrong), steps: [[T('انفِ مرتين ثم طبّق مورغان.', 'Negate twice, then use De Morgan.'), `F = ${sum(best)}`, `F = ${nand}`]] }),
  ];
}

export function arrayStudy(r, level) {
  const n = 5 + level, T1 = shuffle(r, range(2, 40)).slice(0, n), sorted = [...T1].sort((a, b) => a - b), given = [`T = [${T1.join(', ')}]   (i = 1 … ${n})`];
  const sum = T1.reduce((a, b) => a + b, 0), max = Math.max(...T1), even = T1.filter((v) => v % 2 === 0).length;
  const bubble = [...T1]; for (let i = 0; i < n - 1; i++) if (bubble[i] > bubble[i + 1]) [bubble[i], bubble[i + 1]] = [bubble[i + 1], bubble[i]];
  const select = [...T1]; for (let i = 0; i < 2; i++) { const j = select.indexOf(Math.min(...select.slice(i))); [select[i], select[j]] = [select[j], select[i]]; }
  const x = pick(r, sorted), seen = [];
  for (let lo = 1, hi = n; lo <= hi;) { const mid = Math.floor((lo + hi) / 2); seen.push([lo, hi, mid, sorted[mid - 1]]); if (sorted[mid - 1] === x) break; if (sorted[mid - 1] < x) lo = mid + 1; else hi = mid - 1; }
  const left = [...T1.slice(1), T1[0]], sortedLine = [`T = [${sorted.join(', ')}]   (i = 1 … ${n})`];
  return [
    question('كل الأسئلة على هذا الجدول. ما مجموع عناصره؟', 'Every question is about this array. What is the sum of its values?', given, number(sum, [[T('اجمع كل العناصر.', 'Add every value.'), `${T1.join(' + ')} = ${sum}`]])),
    question('أعط أكبر قيمة ثم موقعها `i`.', 'Give the largest value, then its position `i`.', given, list([max, T1.indexOf(max) + 1], [[T('نمر على الجدول ونحتفظ بالأكبر وموقعه.', 'Walk the array, keeping the largest value and its place.'), `max = ${max},  i = ${T1.indexOf(max) + 1}`]])),
    question('كم عددًا زوجيًا فيه؟', 'How many even numbers does it hold?', given, number(even, [[T('العدد زوجي إذا كان `T[i] mod 2 = 0`.', 'A number is even when `T[i] mod 2 = 0`.'), T1.filter((v) => v % 2 === 0).join(', ') || '—']])),
    question('اكتب الجدول بعد دورة واحدة من الترتيب بالفقاعات (tri à bulles) تصاعديًا.', 'Write the array after one pass of bubble sort, in increasing order.', given, list(bubble, [[T('قارن كل عنصرين متجاورين من اليسار، وبدّلهما إن كانا بالعكس.', 'Compare each pair of neighbours from the left, and swap them when out of order.'), bubble.join(' ')]])),
    question('من الجدول الأصلي: اكتبه بعد دورتين من الترتيب بالاختيار (tri par sélection).', 'From the first array: write it after two passes of selection sort.', given, list(select, [[T('في كل دورة نضع أصغر عنصر باقٍ في مكانه.', 'Each pass puts the smallest remaining value in its place.'), select.join(' ')]])),
    question('من الجدول الأصلي: أزح كل العناصر بخانة إلى اليسار، والأول يصبح الأخير.', 'From the first array: move every value one place left, the first becoming the last.', given, list(left, [[T('احفظ `T[1]`، ثم `T[i] ← T[i + 1]`.', 'Keep `T[1]`, then `T[i] ← T[i + 1]`.'), left.join(' ')]])),
    question(`هذا هو الجدول مرتبًا. كم عنصرًا يفحص البحث الثنائي (dichotomique) حتى يجد ${x}؟ (\`m = (g + d) div 2\`)`, `This is the sorted array. How many values does binary search look at to find ${x}? (\`m = (l + r) div 2\`)`, sortedLine, number(seen.length, [[T('الأعمدة: البداية، النهاية، الوسط، القيمة.', 'Columns: start, end, middle, value.'), { m: seen, table: true }]])),
    question('ما تعقيد البحث الثنائي في أسوأ حالة؟', 'What is the worst-case complexity of binary search?', [], { ...choice(r, 'O(log n)', ['O(1)', 'O(n)', 'O(n²)']), steps: [[T('ينقسم مجال البحث على 2 في كل خطوة.', 'The search range is halved at every step.'), 'O(log n)']] }),
  ];
}
