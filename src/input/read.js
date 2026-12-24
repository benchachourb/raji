// Reads the text of a printed page from a photo, inside the browser. The engine (about 5 to 8 MB) loads on first use.
import { clean, findCorners, sheetSize, straighten, tiltOf } from '../../assets/image.js';
import { joinLines } from '../study/study.js';

const WHOLE = [[0, 0], [1, 0], [1, 1], [0, 1]], FOLDER = new URL('../../vendor/ocr/', import.meta.url).href;

async function flatten(file) {
  const bitmap = await createImageBitmap(file), k = Math.min(1, 2600 / Math.max(bitmap.width, bitmap.height)), canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * k); canvas.height = Math.round(bitmap.height * k);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height), corners = findCorners(data, width, height) ?? WHOLE, [w, h] = sheetSize(corners, width, height, 2400);
  canvas.width = w; canvas.height = h;
  ctx.putImageData(new ImageData(clean(straighten(data, width, height, corners, w, h), w, h, 'scan'), w, h), 0, 0);
  return canvas;
}

/** The picture turned by some degrees, on a white page large enough to hold it. */
function turned(canvas, degrees) {
  const angle = (degrees * Math.PI) / 180, sin = Math.abs(Math.sin(angle)), cos = Math.abs(Math.cos(angle)), out = document.createElement('canvas');
  out.width = Math.round(canvas.width * cos + canvas.height * sin); out.height = Math.round(canvas.width * sin + canvas.height * cos);
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, out.width, out.height);
  ctx.translate(out.width / 2, out.height / 2); ctx.rotate(angle); ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
  return out;
}

/** Arabic handwriting is read by another model, line by line. */
async function readPages(files, progress) {
  const { readHand } = await import('./hand.js'), out = [];
  for (const [page, file] of files.entries()) {
    progress(page, 0);
    let picture;
    try { picture = await flatten(file); } catch { out.push({ failed: file.name }); continue; }
    const tilt = tiltOf(picture.getContext('2d').getImageData(0, 0, picture.width, picture.height).data, picture.width, picture.height);
    const { text, sure, skipped } = await readHand(tilt ? turned(picture, -tilt) : picture, (share) => progress(page, share));
    out.push({ text, skipped, confidence: sure < 0.91 ? 60 : 100 });
  }
  return out;
}

/** language: 'ara', 'fra', 'eng', two joined by '+', or 'hand' for Arabic handwriting. progress(page, share) runs often. Returns [{ text, confidence, skipped }], or { failed } for a file that is not a picture. */
export async function readPhotos(files, language, progress) {
  if (language === 'hand') return readPages(files, progress);
  const { default: Tesseract } = await import('../../vendor/ocr/tesseract.esm.min.js');
  let page = 0;
  const worker = await Tesseract.createWorker(language.split('+'), 1, { workerPath: `${FOLDER}worker.min.js`, corePath: `${FOLDER}tesseract-core-simd-lstm.wasm.js`, langPath: FOLDER.slice(0, -1), workerBlobURL: false, gzip: true, logger: (m) => progress(page, m.status === 'recognizing text' ? m.progress : 0) });
  const out = [];
  try {
    for (const file of files) {
      progress(page, 0);
      let picture;
      try { picture = await flatten(file); } catch { out.push({ failed: file.name }); page++; continue; }
      const look = async (canvas) => {
        const tilt = tiltOf(canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        if (tilt) canvas = turned(canvas, -tilt);
        return { width: canvas.width, ...(await worker.recognize(canvas, { rotateAuto: true }, { text: true, blocks: true })).data };
      };
      let data = await look(picture);
      for (const degrees of [90, 270, 180]) { // an unreadable page may be on its side or upside down
        if (data.confidence >= 65) break;
        const other = await look(turned(picture, degrees));
        if (other.confidence > data.confidence) data = other;
      }
      const blocks = (data.blocks ?? []).map((b) => joinLines(b.paragraphs.flatMap((p) => p.lines).map((l) => ({ text: l.text, x0: l.bbox.x0, x1: l.bbox.x1 })), data.width));
      out.push({ text: blocks.filter(Boolean).join('\n'), confidence: data.confidence });
      page++;
    }
  } finally { await worker.terminate(); }
  return out;
}
