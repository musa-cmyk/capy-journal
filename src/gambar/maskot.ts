import type { Hewan } from '../model/tipe';
import { BADAN, DEPAN, KEPALA, WARNA } from './data-maskot';

const isi = new Map<Hewan, string>();
/** Isi SVG maskot dalam kotak 240 x 240. */
export function maskotSvg(h: Hewan): string {
  const hewan = WARNA[h] ? h : 'capy';
  if (!isi.has(hewan)) {
    const w = WARNA[hewan];
    isi.set(hewan, (BADAN + KEPALA[hewan] + DEPAN).replace(/\{\{c\.([abpq])\}\}/g, (_, k: keyof typeof w) => w[k]));
  }
  return isi.get(hewan)!;
}
