import type { HurufTeks } from '../model/tipe';

const n = (nama: string, tebal: number, tinggi: number, label: string) => ({ nama: `${nama}, 'Noto Sans', sans-serif`, tebal, tinggi, label });
/** Semua huruf untuk menulis di halaman. `label` kosong berarti namanya diterjemahkan. */
export const KELUARGA: Record<HurufTeks, { nama: string; tebal: number; tinggi: number; label: string }> = {
  tangan: n("Gaegu, 'Comic Sans MS'", 700, 1.1, ''), gembul: n("'DynaPuff Variable'", 600, 1.18, ''), rapi: n("'Plus Jakarta Sans Variable'", 600, 1.3, ''),
  caveat: n('Caveat', 600, 1.05, 'Caveat'), patrick: n("'Patrick Hand'", 400, 1.18, 'Patrick'), indie: n("'Indie Flower'", 400, 1.25, 'Indie'), shadows: n("'Shadows Into Light'", 400, 1.3, 'Shadows'), kalam: n('Kalam', 400, 1.3, 'Kalam'), mali: n('Mali', 500, 1.3, 'Mali'),
  playpen: n("'Playpen Sans'", 500, 1.35, 'Playpen'), fredoka: n('Fredoka', 500, 1.18, 'Fredoka'), amatic: n("'Amatic SC'", 700, 1.05, 'Amatic'), dancing: n("'Dancing Script'", 600, 1.18, 'Dancing'), pacifico: n('Pacifico', 400, 1.5, 'Pacifico'), mesin: n("'Special Elite'", 400, 1.15, 'Elite'),
};
let ctx: CanvasRenderingContext2D | null | undefined;
export function pengukur(huruf: HurufTeks, ukuran: number): (s: string) => number {
  if (ctx === undefined) ctx = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  if (!ctx) return (s) => [...s].length * ukuran * 0.5;
  const k = KELUARGA[huruf], font = `${k.tebal} ${ukuran}px ${k.nama}`, c = ctx;
  return (s) => { c.font = font; return c.measureText(s).width; };
}
