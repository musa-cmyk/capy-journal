import { LEBAR, rasioDari, TINGGI, type Halaman } from '../model/tipe';

export const KERTAS: Record<string, [number, number]> = { A4: [210, 297], F4: [215, 330], A5: [148, 210] };
export type Kertas = { lebar: number; tinggi: number; tepi: number; jumlah: 1 | 2 | 4 };
export type Letak = { x: number; y: number; lebar: number; tinggi: number };
const JARAK = 6, RASIO = LEBAR / TINGGI;
export const jepitUkuran = (n: number) => Math.min(600, Math.max(50, Math.round(Number.isFinite(n) ? n : 210)));

/** Letak tiap karya di satu lembar, dalam milimeter, dengan ukuran sebesar mungkin tanpa ditarik. */
export function tataLetak(k: Kertas, rasio = RASIO): Letak[] {
  const tepi = Math.min(k.tepi, Math.min(k.lebar, k.tinggi) * 0.4);
  const jarak = Math.min(JARAK, Math.min(k.lebar, k.tinggi) * 0.04);
  let kol = 1, brs = 1, w = 0;
  for (let c = 1; c <= k.jumlah; c++) if (k.jumlah % c === 0) {
    const b = k.jumlah / c;
    const muat = Math.min((k.lebar - 2 * tepi - (c - 1) * jarak) / c, ((k.tinggi - 2 * tepi - (b - 1) * jarak) / b) * rasio);
    if (muat > w) { w = muat; kol = c; brs = b; }
  }
  const h = w / rasio, x0 = (k.lebar - kol * w - (kol - 1) * jarak) / 2, y0 = (k.tinggi - brs * h - (brs - 1) * jarak) / 2;
  return Array.from({ length: k.jumlah }, (_, i) => ({ x: x0 + (i % kol) * (w + jarak), y: y0 + Math.floor(i / kol) * (h + jarak), lebar: w, tinggi: h }));
}
/** Arah yang paling banyak dipakai menentukan pembagian lembarnya. */
export const rasioUmum = (h: Pick<Halaman, 'arah'>[]) => (h.filter((x) => x.arah).length * 2 > h.length ? TINGGI / LEBAR : RASIO);
/** Menaruh karya sebesar mungkin di tengah tempatnya, untuk karya yang arahnya berbeda. */
export function muatDi(l: Letak, rasio: number): Letak { const lebar = Math.min(l.lebar, l.tinggi * rasio), tinggi = lebar / rasio; return { x: l.x + (l.lebar - lebar) / 2, y: l.y + (l.tinggi - tinggi) / 2, lebar, tinggi }; }
export const letakKarya = (l: Letak, h: Pick<Halaman, 'arah'>) => muatDi(l, rasioDari(h));
