import type { Arah, Benda, Halaman, Hewan, NamaSampul, NamaSusunan, Nota } from './tipe';

export const idBaru = () => crypto.randomUUID();
export const hariIni = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const halamanBaru = (o: { jurnalId: string; susunan: NamaSusunan; tema: string; arah?: Arah }): Halaman => ({
  v: 1, id: idBaru(), jurnalId: o.jurnalId, judul: '', tanggal: hariIni(), tema: o.tema, susunan: o.susunan,
  kertas: 'tema', latar: 'kotak', bidang: {}, benda: [], polos: false, ...(o.arah === 'mendatar' ? { arah: 'mendatar' as const } : {}), dibuat: Date.now(), diubah: 0,
});

const letak = (lebar: number, putar = 0) => ({ id: idBaru(), x: 160, y: 220, lebar, putar });
export const benda = {
  stiker: (nama: string): Benda => ({ ...letak(76, -6), jenis: 'stiker', nama }),
  maskot: (hewan: Hewan): Benda => ({ ...letak(116), jenis: 'maskot', hewan }),
  foto: (fotoId: string, rasio: number): Benda => ({ ...letak(Math.min(150, Math.max(70, 190 / rasio)), -3), jenis: 'foto', fotoId, bingkai: 'polaroid', rasio }),
  washi: (pola: number): Benda => ({ ...letak(96, -8), jenis: 'washi', pola }),
  teks: (isi: string): Benda => ({ ...letak(150), jenis: 'teks', isi, huruf: 'tangan', ukuran: 22, warna: '#3a1a2c' }),
  nota: (nota: Nota, isi: string): Benda => ({ ...letak(118, 3), jenis: 'teks', isi, huruf: 'tangan', ukuran: 20, warna: '#3a1a2c', nota }),
};

/** Sampul baru. Sampul bermaskot langsung berisi maskotnya supaya bisa digeser atau diganti. */
export const sampulBaru = (o: { susunan: NamaSampul; tema: string; maskot: Hewan; arah?: Arah }): Halaman => ({
  ...halamanBaru({ jurnalId: 'sampul', susunan: o.susunan, tema: o.tema, arah: o.arah }), jenis: 'sampul',
  benda: o.susunan === 'sampulMaskot' ? [{ ...benda.maskot(o.maskot), ...(o.arah === 'mendatar' ? { x: 334, y: 172, lebar: 196 } : { x: 160, y: 262, lebar: 214 }) }] : [],
});
export const jadiSampul = (h: Halaman): Halaman => { const { sampulId: _, dibuang: __, ...sisa } = h; return { ...sisa, id: idBaru(), jurnalId: 'sampul', jenis: 'sampul', dibuat: Date.now(), diubah: 0 }; };
