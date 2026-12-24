// Puts data in a link. It sits after the # of the address, which browsers never send to a server.
const toBase64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const fromBase64 = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));

async function through(bytes, transform, limit = 1e6) {
  const reader = new Blob([bytes]).stream().pipeThrough(transform).getReader(), parts = [];
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) return new Uint8Array(await new Blob(parts).arrayBuffer());
    size += value.length;
    if (size > limit) { await reader.cancel(); throw new Error('too large'); }
    parts.push(value);
  }
}

export async function pack(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  if (typeof CompressionStream === 'undefined') return `0${toBase64(bytes)}`;
  const small = await through(bytes, new CompressionStream('deflate-raw'));
  return small.length < bytes.length ? `1${toBase64(small)}` : `0${toBase64(bytes)}`;
}

export async function unpack(text) {
  if (text.length > 400000) throw new Error('too large');
  let bytes = fromBase64(text.slice(1));
  if (text[0] === '1') bytes = await through(bytes, new DecompressionStream('deflate-raw'));
  else if (text[0] !== '0') throw new Error('unknown format');
  return JSON.parse(new TextDecoder().decode(bytes));
}
