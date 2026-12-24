// The drawing of a one-bit ALU: a decoder chooses which of four blocks reaches the output S.
// ops are the four blocks from top to bottom, block i being enabled by the decoder output dᵢ. Returns SVG text.
const ROW = (i) => 50 + 90 * i;
const BOTTOM = 420;

const path = (d) => `<path d="${d}"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>`;
const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="4"/>`;
const text = (x, y, s, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="currentColor" stroke="none">${s}</text>`;
const and = (x, y) => path(`M${x} ${y - 20}h20a20 20 0 0 1 0 40h-20z`);
const or = (x, y) => path(`M${x} ${y - 20}q14 20 0 40q34 0 46-20q-12-20-46-20z`);

/** Each block: its inputs, and its shape from x = 240, ending at the x it returns. */
const BLOCKS = {
  and: { in: 'ab', draw: (y) => [and(240, y), 280] },
  nand: { in: 'ab', draw: (y) => [and(240, y) + ring(284, y), 288] },
  or: { in: 'ab', draw: (y) => [or(240, y), 286] },
  nor: { in: 'ab', draw: (y) => [or(240, y) + ring(290, y), 294] },
  nota: { in: 'a', draw: (y) => [path(`M240 ${y - 16}l30 16l-30 16z`) + ring(274, y), 278] },
  notb: { in: 'b', draw: (y) => [path(`M240 ${y - 16}l30 16l-30 16z`) + ring(274, y), 278] },
  add: { in: 'ab', draw: (y) => [`<rect x="232" y="${y - 22}" width="112" height="44"/>${text(288, y + 5, 'additionneur')}`, 344] },
};

export function circuit(ops) {
  const out = [], bus = { a: 170, b: 195 }, top = {};
  ops.forEach((op, i) => {
    const y = ROW(i), block = BLOCKS[op], inputs = block.in.length === 2 ? [[block.in[0], y - 10], [block.in[1], y + 10]] : [[block.in, y]];
    const left = op === 'add' ? 232 : op === 'or' || op === 'nor' ? 247 : 240;
    for (const [name, at] of inputs) { out.push(path(`M${bus[name]} ${at}H${left}`), dot(bus[name], at)); top[name] = Math.min(top[name] ?? at, at); }
    const [shape, end] = block.draw(y), track = 110 + 12 * i, from = 278 + 28 * i;
    out.push(shape, path(`M${end} ${y}H395`), text(370, y - 6, `X${'₀₁₂₃'[i]}`));
    // dᵢ: right from the decoder, along its own track, then under its row to the AND gate
    out.push(path(`M78 ${from}H${track}V${y + 34}H380V${y + 12}H395`), and(395, y), text(86, from - 5, `d${'₀₁₂₃'[i]}`, 'start'));
    const turn = [470, 482, 482, 470][i], into = 189 + 10 * i;
    out.push(path(`M435 ${y}H${turn}V${into}H${i === 0 || i === 3 ? 508 : 511}`), text(454, y - 6, `Y${'₀₁₂₃'[i]}`));
  });
  out.push(path('M500 178q18 26 0 52q42 0 64-26q-22-26-64-26z'), path('M564 204H592'), text(605, 209, 'S'));
  for (const name of ['a', 'b']) out.push(path(`M${bus[name]} ${BOTTOM}V${top[name]}`), text(bus[name], BOTTOM + 18, name));
  // the decoder
  out.push(path('M48 250L78 262V378L48 390z'), text(63, 410, 'décodeur'), path('M24 300H48'), path('M24 340H48'), text(10, 305, 'c₀'), text(10, 345, 'c₁'));
  return `<svg viewBox="0 0 620 448" role="img" aria-label="UAL" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.6" font-size="18">${out.join('')}</svg>`;
}
