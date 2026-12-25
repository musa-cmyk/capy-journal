import type { PDFDocument, PDFImage, PDFPage } from 'pdf-lib';
import { keGambar } from '../gambar/keGambar';
import { rasioDari, type Halaman } from '../model/tipe';
import { kontras } from '../tema/aplikasi';
import { imposisi, letakIsi, letakSampul, LEBIHAN, punggung, warnaSampul, type Ukuran } from './buku';
import { lebarGambar } from './pdf';

const PT = 72 / 25.4;
type Gambar = (h: Halaman, lebarPx: number) => Promise<Blob>;
type Maju = (i: number, n: number) => void;
type TulisPunggung = (judul: string, tebal: number, tinggi: number, warna: string) => Promise<Blob | null>;
type Kotak = { x: number; y: number; lebar: number; tinggi: number };

async function mulai(judul: string) { const { PDFDocument } = await import('pdf-lib'), pdf = await PDFDocument.create(); pdf.setTitle(judul); pdf.setCreator('Capy Journal, musa-cmyk · Ruang Digital'); return pdf; }
const jadi = async (pdf: PDFDocument) => new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
const tanam = async (pdf: PDFDocument, b: Blob) => pdf.embedJpg(await b.arrayBuffer());
/** Menaruh gambar dengan ukuran mm yang dihitung dari pojok kiri atas halaman. */
const taruh = (p: PDFPage, g: PDFImage, k: Kotak) => p.drawImage(g, { x: k.x * PT, y: p.getHeight() - (k.y + k.tinggi) * PT, width: k.lebar * PT, height: k.tinggi * PT });
async function taruhSampul(pdf: PDFDocument, p: PDFPage, h: Halaman, k: Kotak, gambar: Gambar) {
  const { clip, endPath, popGraphicsState, pushGraphicsState, rectangle, rgb } = await import('pdf-lib'), l = letakSampul(k.lebar, k.tinggi, rasioDari(h)), c = warnaSampul(h), kotak = [k.x * PT, p.getHeight() - (k.y + k.tinggi) * PT, k.lebar * PT, k.tinggi * PT] as const;
  p.drawRectangle({ x: kotak[0], y: kotak[1], width: kotak[2], height: kotak[3], color: rgb(...([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255) as [number, number, number])) });
  p.pushOperators(pushGraphicsState(), rectangle(...kotak), clip(), endPath());
  taruh(p, await tanam(pdf, await gambar(h, lebarGambar(l.lebar))), { x: k.x + l.x, y: k.y + l.y, lebar: l.lebar, tinggi: l.tinggi });
  p.pushOperators(popGraphicsState());
}

/** PDF isi. Buku staples disusun dua halaman per sisi kertas supaya urutannya benar setelah dilipat. */
export async function buatPdfIsi(isi: (Halaman | null)[], u: Ukuran, judul: string, maju: Maju = () => {}, gambar: Gambar = keGambar): Promise<Blob> {
  const pdf = await mulai(judul), n = isi.filter(Boolean).length;
  let ke = 0;
  const satu = async (p: PDFPage, i: number, geser: number) => {
    const h = isi[i];
    if (!h) return;
    maju(++ke, n);
    const l = letakIsi(u, i % 2 ? 'kiri' : 'kanan', rasioDari(h));
    taruh(p, await tanam(pdf, await gambar(h, lebarGambar(l.lebar))), { ...l, x: l.x + geser });
  };
  if (u.jilid === 'staples') for (const [kiri, kanan] of imposisi(isi.length)) { const p = pdf.addPage([2 * u.lebar * PT, u.tinggi * PT]); await satu(p, kiri, 0); await satu(p, kanan, u.lebar); }
  else for (let i = 0; i < isi.length; i++) await satu(pdf.addPage([u.lebar * PT, u.tinggi * PT]), i, 0);
  return jadi(pdf);
}

/** Judul di punggung buku, dibaca dari atas ke bawah. Punggung yang terlalu tipis dibiarkan polos. */
const tulisPunggung: TulisPunggung = async (judul, tebal, tinggi, warna) => {
  if (tebal < 5 || !judul) return null;
  const px = 300 / 25.4, k = document.createElement('canvas'), c = k.getContext('2d')!;
  k.width = Math.round(tebal * px); k.height = Math.round(tinggi * px);
  c.fillStyle = warna; c.fillRect(0, 0, k.width, k.height);
  let u = Math.min(tebal * 0.55, 9) * px;
  const huruf = () => `600 ${u}px 'DynaPuff Variable', 'Noto Sans', sans-serif`;
  await document.fonts.load(huruf(), judul);
  c.font = huruf();
  const w = c.measureText(judul).width, muat = k.height * 0.8;
  if (w > muat) { u *= muat / w; c.font = huruf(); }
  c.fillStyle = kontras('#3a1a2c', warna) >= 4.5 ? '#3a1a2c' : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.translate(k.width / 2, k.height / 2); c.rotate(Math.PI / 2); c.fillText(judul, 0, 0);
  return new Promise((ok) => k.toBlob(ok, 'image/jpeg', 0.95));
};
/** PDF sampul: belakang, punggung, dan depan dalam satu lembar. Untuk spiral, dua halaman terpisah. */
export async function buatPdfSampul(depan: Halaman, belakang: Halaman, jumlah: number, u: Ukuran, judul: string, potong: boolean, gambar: Gambar = keGambar, tulis: TulisPunggung = tulisPunggung): Promise<Blob> {
  const { rgb } = await import('pdf-lib'), pdf = await mulai(judul), s = punggung(jumlah, u.jilid), b = potong ? LEBIHAN : 0, tinggi = u.tinggi + 2 * b;
  const halaman = (lebar: number) => { const p = pdf.addPage([(lebar + 2 * b) * PT, tinggi * PT]); if (b) p.setTrimBox(b * PT, b * PT, lebar * PT, u.tinggi * PT); return p; };
  if (u.jilid === 'spiral') { for (const h of [depan, belakang]) await taruhSampul(pdf, halaman(u.lebar), h, { x: 0, y: 0, lebar: u.lebar + 2 * b, tinggi }, gambar); return jadi(pdf); }
  const p = halaman(2 * u.lebar + s), warna = warnaSampul(depan);
  await taruhSampul(pdf, p, belakang, { x: 0, y: 0, lebar: u.lebar + b, tinggi }, gambar);
  await taruhSampul(pdf, p, depan, { x: b + u.lebar + s, y: 0, lebar: u.lebar + b, tinggi }, gambar);
  if (s) {
    p.drawRectangle({ x: (b + u.lebar) * PT, y: 0, width: s * PT, height: tinggi * PT, color: rgb(...([1, 3, 5].map((i) => parseInt(warna.slice(i, i + 2), 16) / 255) as [number, number, number])) });
    const g = await tulis(judul, s, tinggi, warna);
    if (g) taruh(p, await tanam(pdf, g), { x: b + u.lebar, y: 0, lebar: s, tinggi });
  }
  return jadi(pdf);
}
/** PDF untuk dibaca di layar: sampul depan, isi, lalu sampul belakang, satu halaman per lembar. */
export async function buatPdfBaca(depan: Halaman, isi: (Halaman | null)[], belakang: Halaman, u: Ukuran, judul: string, maju: Maju = () => {}, gambar: Gambar = keGambar): Promise<Blob> {
  const pdf = await mulai(judul), ada = isi.flatMap((h) => (h ? [h] : [])), ukuran: [number, number] = [u.lebar * PT, u.tinggi * PT], penuh = { x: 0, y: 0, lebar: u.lebar, tinggi: u.tinggi }, kecil: Gambar = (h, w) => gambar(h, Math.min(w, 1400));
  await taruhSampul(pdf, pdf.addPage(ukuran), depan, penuh, kecil);
  for (const [i, h] of ada.entries()) { maju(i + 1, ada.length); const l = letakIsi({ ...u, jilid: 'staples' }, 'kanan', rasioDari(h)); taruh(pdf.addPage(ukuran), await tanam(pdf, await kecil(h, lebarGambar(l.lebar))), { ...l, x: (u.lebar - l.lebar) / 2 }); }
  await taruhSampul(pdf, pdf.addPage(ukuran), belakang, penuh, kecil);
  return jadi(pdf);
}
