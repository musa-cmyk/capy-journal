import type { Benda } from '../model/tipe';
import { HURUF_MODEL } from './huruf-model';
import { jalankan, kanvas, type Maju } from './mesin';

type Coretan = Extract<Benda, { jenis: 'coretan' }>;
export type Goresan = { t: number[]; x0: number; y0: number; x1: number; y1: number };
/** Titik coretan di kertas, setelah digeser, diperbesar, dan diputar. */
export function goresanDi(b: Coretan): Goresan {
  const k = b.lebar / b.asli[0], s = (b.putar * Math.PI) / 180, c = Math.cos(s), n = Math.sin(s), t: number[] = [];
  for (let i = 0; i < b.titik.length; i += 2) { const x = (b.titik[i]! - b.asli[0] / 2) * k, y = (b.titik[i + 1]! - b.asli[1] / 2) * k; t.push(b.x + x * c - y * n, b.y + x * n + y * c); }
  const xs = t.filter((_, i) => i % 2 === 0), ys = t.filter((_, i) => i % 2 === 1);
  return { t, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
/** Mengelompokkan goresan menjadi baris tulisan, dari atas ke bawah. Titik huruf i dan garis kecil ikut baris terdekat. */
export function jadikanBaris(g: Goresan[]): Goresan[][] {
  if (!g.length) return [];
  const tinggi = g.map((x) => x.y1 - x.y0).sort((a, b) => a - b), wajar = tinggi[Math.floor(tinggi.length * 0.6)]!, besar = g.filter((x) => x.y1 - x.y0 >= wajar * 0.45), kecil = g.filter((x) => !besar.includes(x)), baris: { y0: number; y1: number; isi: Goresan[] }[] = [];
  for (const x of [...besar].sort((a, b) => a.y0 + a.y1 - b.y0 - b.y1)) {
    const b = baris.find((v) => Math.min(v.y1, x.y1) - Math.max(v.y0, x.y0) > 0.4 * Math.min(v.y1 - v.y0, x.y1 - x.y0));
    if (b) { b.isi.push(x); const n = b.isi.length; b.y0 += (x.y0 - b.y0) / n; b.y1 += (x.y1 - b.y1) / n; } else baris.push({ y0: x.y0, y1: x.y1, isi: [x] });
  }
  for (const x of kecil) { const y = (x.y0 + x.y1) / 2, jarak = (v: { y0: number; y1: number }) => Math.max(0, v.y0 - y, y - v.y1), b = baris.reduce<(typeof baris)[number] | null>((p, v) => (!p || jarak(v) < jarak(p) ? v : p), null); if (b) b.isi.push(x); else baris.push({ y0: x.y0, y1: x.y1, isi: [x] }); }
  return baris.sort((a, b) => a.y0 - b.y0).map((b) => b.isi.sort((p, q) => p.x0 - q.x0));
}
/** Membaca keluaran model: huruf yang sama berturut-turut digabung, nomor 0 adalah jeda. */
export function bacaKeluaran(y: Float32Array, langkah: number, jumlah: number): string {
  let hasil = '', lalu = 0;
  for (let i = 0; i < langkah; i++) { let k = 0; for (let j = 1; j < jumlah; j++) if (y[i * jumlah + j]! > y[i * jumlah + k]!) k = j; if (k && k !== lalu) hasil += HURUF_MODEL[k] ?? ''; lalu = k; }
  return hasil.trim();
}
export async function bacaCoretan(c: Coretan[], maju: Maju): Promise<string> {
  const hasil: string[] = [];
  for (const b of jadikanBaris(c.map(goresanDi))) {
    const x0 = Math.min(...b.map((g) => g.x0)), x1 = Math.max(...b.map((g) => g.x1)), y0 = Math.min(...b.map((g) => g.y0)), y1 = Math.max(...b.map((g) => g.y1)), s = 36 / Math.max(6, y1 - y0), w = Math.min(1600, Math.max(320, Math.ceil((x1 - x0) * s + 16))), k = kanvas(w, 48), d = k.getContext('2d', { willReadFrequently: true })!;
    d.fillStyle = '#fff'; d.fillRect(0, 0, w, 48); d.lineCap = d.lineJoin = 'round'; d.lineWidth = 3; d.strokeStyle = '#000';
    for (const g of b) { d.beginPath(); d.moveTo((g.t[0]! - x0) * s + 8, (g.t[1]! - y0) * s + 6); for (let i = 2; i < g.t.length; i += 2) d.lineTo((g.t[i]! - x0) * s + 8, (g.t[i + 1]! - y0) * s + 6); d.lineTo((g.t[g.t.length - 2]! - x0) * s + 8.01, (g.t[g.t.length - 1]! - y0) * s + 6); d.stroke(); }
    const p = d.getImageData(0, 0, w, 48).data, n = w * 48, x = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) x[j * n + i] = p[i * 4 + j]! / 127.5 - 1;
    const r = await jalankan('tulisan.onnx', x, [1, 3, 48, w], maju), t = bacaKeluaran(r.isi, r.ukuran[1]!, r.ukuran[2]!);
    if (t) hasil.push(t);
  }
  return hasil.join('\n');
}
