// Reads Arabic handwriting inside the browser with the KHATT model. The page is cut into lines first, because the model reads one line at a time.
// The first use loads about 30 MB. The functions before load() use no page code, so Node can test them.
const LETTERS = [' ', ...'0123456789!.،؟؛"\'-:#(),%/ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهويىـًٌٍَُِّْ'], HEIGHT = 96, WIDEST = 1536, WIDTH = 1700;

/** Marks the ink: pixels darker than their surroundings. */
function inkOf(gray, w, h) {
  const sum = new Float64Array((w + 1) * (h + 1)), ink = new Uint8Array(w * h), R = 25;
  for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += gray[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row; } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const mean = (sum[y1 * (w + 1) + x1] - sum[y0 * (w + 1) + x1] - sum[y1 * (w + 1) + x0] + sum[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    ink[y * w + x] = gray[y * w + x] < mean - 14 ? 1 : 0;
  }
  return ink;
}
/** Removes specks, long ruled lines and the edges of the sheet. */
function tidy(ink, w, h) {
  const seen = new Uint8Array(w * h), queue = new Int32Array(w * h);
  for (let start = 0; start < ink.length; start++) {
    if (!ink[start] || seen[start]) continue;
    let end = 1, x0 = w, x1 = 0, y0 = h, y1 = 0;
    queue[0] = start; seen[start] = 1;
    for (let i = 0; i < end; i++) {
      const p = queue[i], x = p % w, y = (p - x) / w;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy, n = ny * w + nx; if (nx >= 0 && ny >= 0 && nx < w && ny < h && ink[n] && !seen[n]) { seen[n] = 1; queue[end++] = n; } }
    }
    if (y1 - y0 + 1 > h * 0.09 || x1 - x0 + 1 > w * 0.35 || end < 12) for (let i = 0; i < end; i++) ink[queue[i]] = 0;
  }
  return ink;
}
/** Keeps the strokes as thick as they are on paper: one threshold (Otsu) for the line, next to the ink already found. */
function sharpen(ink, gray, w, { x0, x1, y0, y1 }) {
  const near = new Uint8Array((x1 - x0) * (y1 - y0)), counts = new Float64Array(256);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    let touch = 0;
    for (let v = Math.max(y0, y - 1); v <= Math.min(y1 - 1, y + 1) && !touch; v++) for (let u = Math.max(x0, x - 1); u <= Math.min(x1 - 1, x + 1); u++) if (ink[v * w + u]) { touch = 1; break; }
    near[(y - y0) * (x1 - x0) + x - x0] = touch; counts[touch ? gray[y * w + x] : 255]++;
  }
  let total = 0, all = 0, under = 0, sum = 0, best = -1, limit = 128;
  counts.forEach((n, v) => { total += n; all += n * v; });
  for (let v = 0; v < 255; v++) { under += counts[v]; sum += counts[v] * v; if (!under || under === total) continue; const gap = sum / under - (all - sum) / (total - under), spread = under * (total - under) * gap * gap; if (spread > best) { best = spread; limit = v; } }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) ink[y * w + x] = near[(y - y0) * (x1 - x0) + x - x0] && gray[y * w + x] <= limit ? 1 : 0;
}
/** Finds the text lines of a straight page: [{ x0, x1, y0, y1 }] from top to bottom. gray has one byte per pixel. */
export function cutLines(gray, w, h) {
  const ink = tidy(inkOf(gray, w, h), w, h), rows = new Float64Array(h), smooth = new Float64Array(h), R = Math.round(w / 140), lines = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rows[y] += ink[y * w + x];
  let weight = 0;
  for (let k = -R; k <= R; k++) weight += 1 + Math.cos((Math.PI * k) / (R + 1));
  for (let y = 0; y < h; y++) for (let k = -R; k <= R; k++) smooth[y] += ((rows[y + k] ?? 0) * (1 + Math.cos((Math.PI * k) / (R + 1)))) / weight;
  const top = smooth.reduce((a, b) => Math.max(a, b), 0), peaks = [], keep = [];
  for (let y = 1; y < h - 1; y++) if (smooth[y] >= smooth[y - 1] && smooth[y] > smooth[y + 1] && smooth[y] > top * 0.18) peaks.push(y);
  for (const y of peaks.sort((a, b) => smooth[b] - smooth[a])) if (keep.every((k) => Math.abs(k - y) > w * 0.025)) keep.push(y);
  keep.sort((a, b) => a - b);
  const gaps = keep.slice(1).map((y, i) => y - keep[i]).sort((a, b) => a - b), gap = gaps.length ? gaps[gaps.length >> 1] : w * 0.053;
  const lowest = (a, b) => { let best = a; for (let y = a; y < b; y++) if (smooth[y] < smooth[best]) best = y; return best; };
  keep.forEach((y, i) => {
    const from = Math.max(0, i && y - keep[i - 1] < gap * 1.7 ? lowest(keep[i - 1], y) : Math.round(y - gap * 0.6)), to = Math.min(h, i < keep.length - 1 && keep[i + 1] - y < gap * 1.7 ? lowest(y, keep[i + 1]) : Math.round(y + gap * 0.6));
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let r = from; r < to; r++) for (let x = 0; x < w; x++) if (ink[r * w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, r); y1 = Math.max(y1, r); }
    if (x1 - x0 >= 40) lines.push({ x0, x1: x1 + 1, y0, y1: y1 + 1 });
  });
  for (const line of lines) sharpen(ink, gray, w, line);
  return { ink, lines };
}
/** One line as the model wants it: black on white, 96 pixels high. */
export function lineInput(ink, w, { x0, x1, y0, y1 }) {
  const lw = x1 - x0, lh = y1 - y0, width = Math.min(WIDEST, Math.max(1, Math.round((lw * HEIGHT) / lh))), full = Math.min(WIDEST, Math.ceil((width + 32) / 32) * 32), data = new Float32Array(HEIGHT * full).fill(1);
  const value = (x, y) => 1 - ink[(y0 + Math.min(lh - 1, Math.max(0, y))) * w + x0 + Math.min(lw - 1, Math.max(0, x))], sx = lw / width, sy = lh / HEIGHT;
  for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < width; x++) {
    let sum = 0;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const u = (x + (i + 0.5) / 4) * sx - 0.5, v = (y + (j + 0.5) / 4) * sy - 0.5, a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b; sum += (value(a, b) * (1 - p) + value(a + 1, b) * p) * (1 - q) + (value(a, b + 1) * (1 - p) + value(a + 1, b + 1) * p) * q; }
    data[y * full + x] = sum / 16;
  }
  return { data, dims: [1, 1, HEIGHT, full] };
}
/** How sure the model is of a line, from 0 to 1: the mean score of the letters it chose. A drawing or another script gets a low value. */
export function sureOf(scores, classes) {
  let total = 0, letters = 0;
  for (let t = 0; t < scores.length; t += classes) {
    const row = scores.subarray(t, t + classes), top = Math.max(...row), best = row.indexOf(top);
    if (best < 4) continue;
    letters++; total += 1 / row.reduce((s, v) => s + Math.exp(v - top), 0);
  }
  return letters ? total / letters : 0;
}
/** Turns the scores of the model into text. It reads from left to right, so the letters are put back in order. */
export function lettersOf(scores, classes) {
  const out = [];
  let last = -1;
  for (let t = 0; t < scores.length; t += classes) {
    let best = 0;
    for (let c = 1; c < classes; c++) if (scores[t + c] > scores[t + best]) best = c;
    if (best !== last && best >= 4) out.push(LETTERS[best - 4]);
    last = best;
  }
  return out.reverse().join('').replace(/\s+/g, ' ').trim();
}

let model;
async function load() {
  const ort = await import('../../vendor/hand/ort.js');
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = true; // in a worker, so the page does not freeze
  ort.env.wasm.wasmPaths = { wasm: new URL('../../vendor/hand/ort.wasm', import.meta.url).href };
  return { ort, session: await ort.InferenceSession.create(new URL('../../vendor/hand/khatt.onnx', import.meta.url).href, { executionProviders: ['wasm'] }) };
}
/** Reads a straight page from a canvas: { text, sure, skipped }. Lines the model is not sure of are counted and left out. progress(share) runs after each line. */
export async function readHand(canvas, progress) {
  model ??= load();
  let ready;
  try { ready = await model; } catch (error) { model = undefined; throw error; }
  const page = document.createElement('canvas');
  page.width = WIDTH; page.height = Math.round((canvas.height * WIDTH) / canvas.width);
  const ctx = page.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(canvas, 0, 0, page.width, page.height);
  const { data } = ctx.getImageData(0, 0, page.width, page.height), gray = new Uint8Array(page.width * page.height);
  for (let i = 0; i < gray.length; i++) gray[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
  const { ink, lines } = cutLines(gray, page.width, page.height), out = [];
  let skipped = 0;
  for (const [i, line] of lines.entries()) {
    progress(i / lines.length);
    const input = lineInput(ink, page.width, line), { scores } = await ready.session.run({ line: new ready.ort.Tensor('float32', input.data, input.dims) });
    const sure = sureOf(scores.data, scores.dims[1]), text = lettersOf(scores.data, scores.dims[1]);
    if (sure >= 0.82 && text) out.push({ sure, text }); else skipped++;
    await new Promise((done) => setTimeout(done)); // let the page draw the progress
  }
  return { text: out.map((l) => l.text).join('\n'), sure: out.length ? out.reduce((s, l) => s + l.sure, 0) / out.length : 0, skipped };
}
