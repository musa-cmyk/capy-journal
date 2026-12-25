import type { NamaSusunan } from '../model/tipe';

export type Kotak = {
  id: string; jenis: 'judul' | 'teks' | 'nota' | 'foto' | 'centang' | 'suasana' | 'hari';
  x: number; y: number; w: number; h: number; ukuran?: number; putar?: number; alas?: boolean; tengah?: boolean; garis?: boolean; label?: string;
};
export type Susunan = {
  jenis: 'harian' | 'liburan' | 'bacaan' | 'umum' | 'sampul'; kepala: number; panel?: [number, number]; kotak: Kotak[];
  washi: [x: number, y: number, w: number, putar: number][]; stiker: [ke: 0 | 1 | 2, x: number, y: number, w: number, putar: number][];
};
const judul: Kotak = { id: 'judul', jenis: 'judul', x: 22, y: 22, w: 276, h: 56, ukuran: 31, alas: true };
const nama = (y: number): Kotak => ({ id: 'nama', jenis: 'nota', x: 86, y, w: 148, h: 34, ukuran: 21, tengah: true });
const HARI = ['sen', 'sel', 'rab', 'kam', 'jum', 'sab', 'min', 'catatan'];

export const SUSUNAN: Record<NamaSusunan, Susunan> = {
  kosong: { jenis: 'umum', kepala: 0, kotak: [], washi: [], stiker: [] },
  kolase: {
    jenis: 'harian', kepala: 132, washi: [[62, 80, 80, -8]], stiker: [[0, 236, 66, 72, 8], [1, 6, 246, 56, -12], [2, 258, 384, 50, 0]],
    kotak: [judul, { id: 'foto1', jenis: 'foto', x: 22, y: 92, w: 158, h: 182, putar: -4 }, { id: 'teks1', jenis: 'teks', x: 194, y: 146, w: 112, h: 146, ukuran: 20 }, { id: 'teks2', jenis: 'teks', x: 24, y: 308, w: 180, h: 112, ukuran: 20 }, { id: 'nota1', jenis: 'nota', x: 214, y: 304, w: 90, h: 86, ukuran: 18, putar: 4 }],
  },
  harian: {
    jenis: 'harian', kepala: 126, washi: [[120, 232, 80, -3]], stiker: [[0, 218, 118, 84, 6], [2, 240, 366, 54, 0]],
    kotak: [judul, { id: 'centang1', jenis: 'centang', x: 24, y: 136, w: 190, h: 28, ukuran: 20 }, { id: 'centang2', jenis: 'centang', x: 24, y: 166, w: 190, h: 28, ukuran: 20 }, { id: 'centang3', jenis: 'centang', x: 24, y: 196, w: 190, h: 28, ukuran: 20 }, { id: 'teks1', jenis: 'nota', x: 24, y: 244, w: 272, h: 172, ukuran: 21 }],
  },
  pekan: {
    jenis: 'harian', kepala: 118, washi: [], stiker: [[0, 238, 72, 62, 8]],
    kotak: [judul, ...HARI.map((h, i): Kotak => ({ id: h, jenis: 'hari', x: 20 + (i % 2) * 143, y: 132 + (i >> 1) * 74, w: 137, h: 67, ukuran: 17, label: h }))],
  },
  kartupos: {
    jenis: 'liburan', kepala: 440, panel: [258, 158], washi: [[82, 14, 84, -4]], stiker: [[0, 232, 34, 76, 12], [1, 236, 184, 66, -10], [2, 248, 364, 54, 0]],
    kotak: [{ id: 'foto1', jenis: 'foto', x: 26, y: 28, w: 204, h: 218, putar: 3 }, { ...judul, x: 40, y: 272, w: 240, h: 40, ukuran: 30, alas: false }, { id: 'teks1', jenis: 'teks', x: 44, y: 316, w: 204, h: 86, ukuran: 20 }],
  },
  suasana: {
    jenis: 'harian', kepala: 118, washi: [], stiker: [[0, 240, 74, 60, 8], [2, 250, 376, 50, 0]],
    kotak: [judul, { id: 'suasana', jenis: 'suasana', x: 24, y: 134, w: 272, h: 194 }, { id: 'teks1', jenis: 'teks', x: 24, y: 344, w: 222, h: 78, ukuran: 20 }],
  },
  syukur: {
    jenis: 'harian', kepala: 122, washi: [[30, 126, 70, -5]], stiker: [[0, 236, 84, 66, 8], [1, 12, 376, 52, -10], [2, 254, 372, 54, 6]],
    kotak: [judul, { id: 'nota1', jenis: 'nota', x: 24, y: 144, w: 272, h: 68, ukuran: 20, label: '1' }, { id: 'nota2', jenis: 'nota', x: 24, y: 222, w: 272, h: 68, ukuran: 20, label: '2' }, { id: 'nota3', jenis: 'nota', x: 24, y: 300, w: 272, h: 68, ukuran: 20, label: '3' }],
  },
  bacaan: {
    jenis: 'bacaan', kepala: 118, washi: [[84, 100, 70, -5]], stiker: [[0, 214, 214, 72, 8], [1, 248, 76, 56, 10]],
    kotak: [judul, { id: 'foto1', jenis: 'foto', x: 34, y: 112, w: 142, h: 164, putar: -3 }, { id: 'teks1', jenis: 'teks', x: 194, y: 134, w: 110, h: 78, ukuran: 19 }, { id: 'teks2', jenis: 'teks', x: 34, y: 300, w: 252, h: 124, ukuran: 21, garis: true }],
  },
  resep: {
    jenis: 'umum', kepala: 124, washi: [[196, 92, 74, 6]], stiker: [[0, 8, 74, 60, -10], [2, 254, 380, 50, 6]],
    kotak: [judul, { id: 'nota1', jenis: 'nota', x: 22, y: 134, w: 130, h: 142, ukuran: 18 }, { id: 'foto1', jenis: 'foto', x: 164, y: 102, w: 136, h: 158, putar: 3 }, { id: 'teks1', jenis: 'teks', x: 24, y: 296, w: 226, h: 126, ukuran: 19 }],
  },
  sampulMaskot: { jenis: 'sampul', kepala: 440, washi: [], stiker: [[0, 14, 132, 72, -12], [1, 236, 140, 66, 12], [2, 22, 334, 58, 8]], kotak: [{ ...judul, x: 32, y: 40, w: 256, h: 86, ukuran: 42 }, nama(380)] },
  sampulLabel: { jenis: 'sampul', kepala: 440, washi: [[108, 124, 104, -3]], stiker: [[0, 192, 48, 100, 12], [1, 24, 276, 86, -12], [2, 212, 284, 78, 8]], kotak: [{ ...judul, x: 34, y: 134, w: 252, h: 106, ukuran: 46 }, { id: 'sub', jenis: 'nota', x: 74, y: 246, w: 172, h: 34, ukuran: 20, tengah: true }, nama(376)] },
  sampulFoto: { jenis: 'sampul', kepala: 440, washi: [[108, 26, 104, 4]], stiker: [[0, 226, 232, 76, 10], [1, 12, 248, 64, -12]], kotak: [{ id: 'foto1', jenis: 'foto', x: 52, y: 38, w: 216, h: 236, putar: -3 }, { ...judul, x: 34, y: 296, w: 252, h: 68, ukuran: 38 }, nama(380)] },
  sampulBingkai: { jenis: 'sampul', kepala: 440, panel: [54, 332], washi: [], stiker: [[0, 112, 20, 96, 0], [1, 20, 338, 66, -10], [2, 236, 340, 62, 10]], kotak: [{ ...judul, x: 46, y: 130, w: 228, h: 96, ukuran: 44, alas: false, tengah: true }, { id: 'sub', jenis: 'teks', x: 56, y: 234, w: 208, h: 48, ukuran: 21, tengah: true }, { id: 'nama', jenis: 'teks', x: 70, y: 306, w: 180, h: 30, ukuran: 21, tengah: true }] },
  sampulPita: { jenis: 'sampul', kepala: 440, washi: [[-12, 146, 344, 0], [-12, 266, 344, 0]], stiker: [[0, 110, 34, 100, 0], [1, 36, 306, 62, -10], [2, 222, 306, 62, 10]], kotak: [{ ...judul, x: 20, y: 174, w: 280, h: 88, ukuran: 44 }, nama(376)] },
  sampulPolos: { jenis: 'sampul', kepala: 440, washi: [], stiker: [], kotak: [] },
  bukuJudul: { jenis: 'sampul', kepala: 0, washi: [[108, 88, 104, -3]], stiker: [[0, 128, 278, 64, 0]], kotak: [{ ...judul, x: 28, y: 118, w: 264, h: 100, ukuran: 44, alas: false, tengah: true }, { id: 'sub', jenis: 'teks', x: 40, y: 224, w: 240, h: 40, ukuran: 21, tengah: true }, { id: 'nama', jenis: 'teks', x: 40, y: 366, w: 240, h: 34, ukuran: 23, tengah: true }] },
  bukuBulan: { jenis: 'sampul', kepala: 0, washi: [[108, 142, 104, -3]], stiker: [[0, 214, 84, 66, 10], [2, 44, 290, 54, -8]], kotak: [{ ...judul, x: 28, y: 170, w: 264, h: 78, ukuran: 50, alas: false, tengah: true }, { id: 'sub', jenis: 'teks', x: 40, y: 250, w: 240, h: 40, ukuran: 21, tengah: true }] },
};
export const URUTAN_SUSUNAN: NamaSusunan[] = ['kolase', 'harian', 'kartupos', 'suasana', 'bacaan', 'syukur', 'resep', 'pekan'];
