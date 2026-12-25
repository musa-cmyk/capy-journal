import type { HurufTeks } from '../model/tipe';

export const KELUARGA: Record<HurufTeks, { nama: string; tebal: number; tinggi: number }> = {
  tangan: { nama: "Gaegu, 'Comic Sans MS', 'Noto Sans', sans-serif", tebal: 700, tinggi: 1.1 },
  gembul: { nama: "'DynaPuff Variable', 'Noto Sans', sans-serif", tebal: 600, tinggi: 1.18 },
  rapi: { nama: "'Plus Jakarta Sans Variable', 'Noto Sans', sans-serif", tebal: 600, tinggi: 1.3 },
};
let ctx: CanvasRenderingContext2D | null | undefined;
export function pengukur(huruf: HurufTeks, ukuran: number): (s: string) => number {
  if (ctx === undefined) ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!ctx) return (s) => [...s].length * ukuran * 0.5;
  const k = KELUARGA[huruf], font = `${k.tebal} ${ukuran}px ${k.nama}`, c = ctx;
  return (s) => { c.font = font; return c.measureText(s).width; };
}
