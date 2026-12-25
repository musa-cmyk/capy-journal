import { keGambar } from '../gambar/keGambar';
import type { Halaman } from '../model/tipe';
import { letakKarya, rasioUmum, tataLetak, type Kertas } from './tataLetak';

const PT = 72 / 25.4;
/** 300 titik per inci, dibatasi supaya HP tidak kehabisan memori pada kertas besar. */
export const lebarGambar = (mm: number) => Math.min(3000, Math.round((mm / 25.4) * 300));
type Gambar = (h: Halaman, lebarPx: number) => Promise<Blob>;

export async function buatPdf(halaman: Halaman[], k: Kertas, maju: (i: number, n: number) => void = () => {}, gambar: Gambar = keGambar): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.create(), letak = tataLetak(k, rasioUmum(halaman));
  pdf.setTitle('Capy Journal'); pdf.setCreator('Capy Journal, musa-cmyk · Ruang Digital');
  for (const [i, h] of halaman.entries()) {
    maju(i + 1, halaman.length);
    const l = letakKarya(letak[i % letak.length]!, h);
    if (i % letak.length === 0) pdf.addPage([k.lebar * PT, k.tinggi * PT]);
    const g = await pdf.embedJpg(await (await gambar(h, lebarGambar(l.lebar))).arrayBuffer());
    pdf.getPage(pdf.getPageCount() - 1).drawImage(g, { x: l.x * PT, y: (k.tinggi - l.y - l.tinggi) * PT, width: l.lebar * PT, height: l.tinggi * PT });
  }
  return new Blob([(await pdf.save()) as BlobPart], { type: 'application/pdf' });
}

let bekas: () => void = () => {};
export const bersihkanCetakan = () => { bekas(); bekas = () => {}; };
/** Menyiapkan lembar khusus cetak lalu membuka jendela cetak. Layar aplikasi disembunyikan lewat gaya `@media print`. */
export async function cetak(halaman: Halaman[], k: Kertas, maju: (i: number, n: number) => void = () => {}) {
  bersihkanCetakan();
  const letak = tataLetak(k, rasioUmum(halaman)), wadah = document.createElement('div'), gaya = document.createElement('style'), url: string[] = [];
  wadah.className = 'cetakan';
  gaya.textContent = `@page{size:${k.lebar}mm ${k.tinggi}mm;margin:0}`;
  bekas = () => { wadah.remove(); gaya.remove(); url.forEach((u) => URL.revokeObjectURL(u)); };
  let lembar!: HTMLDivElement;
  for (const [i, h] of halaman.entries()) {
    maju(i + 1, halaman.length);
    const l = letakKarya(letak[i % letak.length]!, h);
    if (i % letak.length === 0) { lembar = document.createElement('div'); lembar.style.cssText = `width:${k.lebar}mm;height:${k.tinggi - 0.2}mm`; wadah.append(lembar); }
    const g = new Image(), u = URL.createObjectURL(await keGambar(h, lebarGambar(l.lebar)));
    url.push(u); g.src = u; g.style.cssText = `left:${l.x}mm;top:${l.y}mm;width:${l.lebar}mm;height:${l.tinggi}mm`;
    await g.decode();
    lembar.append(g);
  }
  document.head.append(gaya); document.body.append(wadah);
  window.print();
}
