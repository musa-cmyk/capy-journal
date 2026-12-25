import { LEBAR, TINGGI } from '../model/tipe';

export const KERTAS: Record<string, [number, number]> = { A4: [210, 297], F4: [215, 330], A5: [148, 210] };
export type Kertas = { lebar: number; tinggi: number; tepi: number; jumlah: 1 | 2 | 4 };
export type Letak = { x: number; y: number; lebar: number; tinggi: number };
const JARAK = 6, RASIO = LEBAR / TINGGI;
export const jepitUkuran = (n: number) => Math.min(600, Math.max(50, Math.round(Number.isFinite(n) ? n : 210)));

/** Letak tiap karya di satu lembar, dalam milimeter, dengan ukuran sebesar mungkin tanpa ditarik. */
export function tataLetak(k: Kertas): Letak[] {
  const tepi = Math.min(k.tepi, Math.min(k.lebar, k.tinggi) * 0.4);
  const jarak = Math.min(JARAK, Math.min(k.lebar, k.tinggi) * 0.04);
  let kol = 1, brs = 1, w = 0;
  for (let c = 1; c <= k.jumlah; c++) if (k.jumlah % c === 0) {
    const b = k.jumlah / c;
    const muat = Math.min((k.lebar - 2 * tepi - (c - 1) * jarak) / c, ((k.tinggi - 2 * tepi - (b - 1) * jarak) / b) * RASIO);
    if (muat > w) { w = muat; kol = c; brs = b; }
  }
  const h = w / RASIO, x0 = (k.lebar - kol * w - (kol - 1) * jarak) / 2, y0 = (k.tinggi - brs * h - (brs - 1) * jarak) / 2;
  return Array.from({ length: k.jumlah }, (_, i) => ({ x: x0 + (i % kol) * (w + jarak), y: y0 + Math.floor(i / kol) * (h + jarak), lebar: w, tinggi: h }));
}
