import { simpanFoto } from '../simpan/gudang';
import { jalurTepi } from './jalur';
import { kanvas } from './latar';

export type Potong = { x: number; y: number; w: number; h: number };
export type HasilFoto = { fotoId: string; rasio: number; jalur: string };
const RUANG = 0.07;
/** Menyatukan foto, topeng, dan potongan menjadi foto baru. Foto tembus pandang dipangkas pas ke isinya dan diberi ruang untuk garis tepi. */
export async function simpanSuntingan(foto: HTMLCanvasElement, topeng: HTMLCanvasElement | null, p: Potong, denganTepi: boolean): Promise<HasilFoto | null> {
  const w = Math.max(8, Math.round(p.w * foto.width)), h = Math.max(8, Math.round(p.h * foto.height)), x = Math.round(p.x * foto.width), y = Math.round(p.y * foto.height), k = kanvas(w, h), c = k.getContext('2d')!;
  c.drawImage(foto, -x, -y);
  if (!topeng) return { ...(await simpan(k, 'image/jpeg')), jalur: '' };
  c.globalCompositeOperation = 'destination-in'; c.drawImage(topeng, -x, -y); c.globalCompositeOperation = 'source-over';
  const kecil = Math.min(1, 240 / Math.max(w, h)), q = kanvas(w * kecil, h * kecil), qc = q.getContext('2d', { willReadFrequently: true })!;
  qc.imageSmoothingQuality = 'high'; qc.drawImage(k, 0, 0, q.width, q.height);
  const d = qc.getImageData(0, 0, q.width, q.height).data;
  let x0 = q.width, y0 = q.height, x1 = -1, y1 = -1;
  for (let j = 0; j < q.height; j++) for (let i = 0; i < q.width; i++) if (d[(j * q.width + i) * 4 + 3]! > 40) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  if (x1 < x0) return null;
  if (!denganTepi) return { ...(await simpan(k, 'image/png')), jalur: '' };
  const sx = w / q.width, sy = h / q.height, isiW = (x1 - x0 + 1) * sx, isiH = (y1 - y0 + 1) * sy, r = Math.max(isiW, isiH) * RUANG, a = kanvas(isiW + 2 * r, isiH + 2 * r);
  a.getContext('2d')!.drawImage(k, r - x0 * sx, r - y0 * sy);
  const s = 200 / Math.max(a.width, a.height), t = kanvas(a.width * s, a.height * s), tc = t.getContext('2d', { willReadFrequently: true })!;
  tc.imageSmoothingQuality = 'high'; tc.drawImage(a, 0, 0, t.width, t.height);
  const td = tc.getImageData(0, 0, t.width, t.height).data, alfa = new Uint8Array(t.width * t.height);
  for (let i = 0; i < alfa.length; i++) alfa[i] = td[i * 4 + 3]!;
  return { ...(await simpan(a, 'image/png')), jalur: jalurTepi(alfa, t.width, t.height, 200 * RUANG * 0.42, 1000 / t.width) };
}
async function simpan(k: HTMLCanvasElement, tipe: string) {
  const b = await new Promise<Blob | null>((ok) => k.toBlob(ok, tipe, 0.92));
  if (!b) throw new Error('gambar');
  return { fotoId: await simpanFoto(b, k.width, k.height), rasio: k.height / k.width };
}
