import { jalankan, kanvas, sudahAda as adaModel, type Maju } from './mesin';

export { kanvas };
export type Mutu = 'teliti' | 'hemat';
const MODEL = { teliti: 'silueta.onnx', hemat: 'u2netp.onnx' } as const, U = 320;
export const sudahAda = (m: Mutu) => adaModel(MODEL[m]);
/** Mencari orang atau benda utama di foto. Hasilnya topeng seukuran foto. */
export async function cariUtama(foto: HTMLCanvasElement, mutu: Mutu, maju: Maju): Promise<HTMLCanvasElement> {
  const k = kanvas(U, U), c = k.getContext('2d', { willReadFrequently: true })!, n = U * U, x = new Float32Array(3 * n), rata = [0.485, 0.456, 0.406], sebar = [0.229, 0.224, 0.225];
  c.imageSmoothingQuality = 'high'; c.drawImage(foto, 0, 0, U, U);
  const p = c.getImageData(0, 0, U, U).data;
  let puncak = 1;
  for (let i = 0; i < p.length; i++) if (i % 4 !== 3 && p[i]! > puncak) puncak = p[i]!;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) x[j * n + i] = (p[i * 4 + j]! / puncak - rata[j]!) / sebar[j]!;
  return haluskan(foto, (await jalankan(MODEL[mutu], x, [1, 3, U, U], maju)).isi.subarray(0, n));
}

/** Rata-rata kotak dengan jari-jari r, sekali jalan mendatar lalu tegak. */
function rata(a: Float32Array, w: number, h: number, r: number): Float32Array {
  const b = new Float32Array(a.length), c = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0, n = 0; for (let x = -r; x < w; x++) { if (x + r < w) { s += a[y * w + x + r]!; n++; } if (x - r - 1 >= 0) { s -= a[y * w + x - r - 1]!; n--; } if (x >= 0) b[y * w + x] = s / n; } }
  for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let y = -r; y < h; y++) { if (y + r < h) { s += b[(y + r) * w + x]!; n++; } if (y - r - 1 >= 0) { s -= b[(y - r - 1) * w + x]!; n--; } if (y >= 0) c[y * w + x] = s / n; } }
  return c;
}
/** Peta dari model hanya 320 piksel. Tepinya dirapatkan ke garis yang terlihat di foto dengan guided filter, lalu dipertegas. */
function haluskan(foto: HTMLCanvasElement, peta: Float32Array): HTMLCanvasElement {
  let kecil = Infinity, besar = -Infinity;
  for (const v of peta) { kecil = Math.min(kecil, v); besar = Math.max(besar, v); }
  const k = Math.min(1, 900 / Math.max(foto.width, foto.height)), w = Math.max(1, Math.round(foto.width * k)), h = Math.max(1, Math.round(foto.height * k)), n = w * h;
  const p0 = kanvas(320, 320), pc = p0.getContext('2d')!, pi = pc.createImageData(320, 320);
  for (let i = 0; i < peta.length; i++) { const v = besar > 0.15 ? ((peta[i]! - kecil) / Math.max(1e-6, besar - kecil)) * 255 : 0; pi.data[i * 4] = pi.data[i * 4 + 1] = pi.data[i * 4 + 2] = v; pi.data[i * 4 + 3] = 255; }
  pc.putImageData(pi, 0, 0);
  const g = kanvas(w, h), gc = g.getContext('2d', { willReadFrequently: true })!;
  gc.imageSmoothingQuality = 'high';
  gc.drawImage(foto, 0, 0, w, h); const f = gc.getImageData(0, 0, w, h).data;
  gc.drawImage(p0, 0, 0, w, h); const m = gc.getImageData(0, 0, w, h).data;
  const I = new Float32Array(n), P = new Float32Array(n), II = new Float32Array(n), IP = new Float32Array(n);
  for (let i = 0; i < n; i++) { I[i] = (0.299 * f[i * 4]! + 0.587 * f[i * 4 + 1]! + 0.114 * f[i * 4 + 2]!) / 255; P[i] = m[i * 4]! / 255; II[i] = I[i]! * I[i]!; IP[i] = I[i]! * P[i]!; }
  const r = Math.max(2, Math.round(Math.max(w, h) / 130)), mI = rata(I, w, h, r), mP = rata(P, w, h, r), mII = rata(II, w, h, r), mIP = rata(IP, w, h, r), A = new Float32Array(n), B = new Float32Array(n);
  for (let i = 0; i < n; i++) { A[i] = (mIP[i]! - mI[i]! * mP[i]!) / (mII[i]! - mI[i]! * mI[i]! + 4e-4); B[i] = mP[i]! - A[i]! * mI[i]!; }
  const mA = rata(A, w, h, r), mB = rata(B, w, h, r), keluar = gc.createImageData(w, h);
  for (let i = 0; i < n; i++) { let v = Math.min(1, Math.max(0, (mA[i]! * I[i]! + mB[i]! - 0.3) / 0.45)); v = v * v * (3 - 2 * v); keluar.data[i * 4 + 3] = v * 255; }
  gc.putImageData(keluar, 0, 0);
  const hasil = kanvas(foto.width, foto.height), hc = hasil.getContext('2d')!;
  hc.imageSmoothingQuality = 'high'; hc.drawImage(g, 0, 0, foto.width, foto.height);
  return hasil;
}
