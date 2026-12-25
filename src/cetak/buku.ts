import { bulanTahun as namaBulan, t } from '../bahasa';
import { halamanBaru, sampulBaru } from '../model/baku';
import { LEBAR, TINGGI, type Arah, type Halaman, type Hewan } from '../model/tipe';
import { temaDari } from '../tema/template';
import { muatDi, rasioUmum, type Letak } from './tataLetak';

export const JILID = ['staples', 'lem', 'spiral'] as const;
export type Jilid = (typeof JILID)[number];
export const UKURAN_BUKU: Record<string, [number, number]> = { A5: [148, 210], B5: [176, 250], A4: [210, 297], F4: [215, 330] };
/** Pilihan buku yang diingat per akun. `isi`: semua, pilih, `jurnal:<id>`, `tahun:2026`, atau `bulan:2026-12`. */
export type Buku = { isi: string; pilih: string[]; judul: string; penulis: string; halamanJudul: boolean; pembatas: boolean; depan: string; belakang: string; ukuran: string; l: number; t: number; jilid: Jilid; potong: boolean; /** Kosong berarti mengikuti arah halaman yang paling banyak. */ arah: Arah | '' };
export const BUKU_BAKU: Buku = { isi: 'semua', pilih: [], judul: '', penulis: '', halamanJudul: true, pembatas: true, depan: '', belakang: '', ukuran: 'A5', l: 148, t: 210, jilid: 'staples', potong: false, arah: '' };
export type Ukuran = { lebar: number; tinggi: number; jilid: Jilid };
export const RASIO = LEBAR / TINGGI, LEBIHAN = 3, BATAS_STAPLES = 64;

const lama = (a: Halaman, b: Halaman) => a.tanggal.localeCompare(b.tanggal) || a.dibuat - b.dibuat;
export function pilihIsi(semua: Halaman[], b: Pick<Buku, 'isi' | 'pilih'>): Halaman[] {
  const [jenis, nilai = ''] = b.isi.split(/:(.*)/s);
  return semua.filter((h) => (jenis === 'jurnal' ? h.jurnalId === nilai : jenis === 'tahun' || jenis === 'bulan' ? h.tanggal.startsWith(`${nilai}-`) : jenis === 'pilih' ? b.pilih.includes(h.id) : true)).sort(lama);
}

export const arahBuku = (isi: Halaman[], b: Pick<Buku, 'arah'>): Arah => b.arah || (rasioUmum(isi) > 1 ? 'mendatar' : 'tegak');
const buatan = (id: string, susunan: 'bukuJudul' | 'bukuBulan', tema: string, judul: string, bidang: Record<string, string>, arah: Arah): Halaman => ({ ...halamanBaru({ jurnalId: '', susunan, tema, arah }), id, judul, bidang });
/**
 * Urutan halaman di dalam buku. `null` adalah halaman kosong.
 * Jilid staples selalu kelipatan 4, jilid lain kelipatan 2, supaya tiap lembar kertas terisi dua sisi.
 */
export function susunBuku(isi: Halaman[], sampul: Halaman[], b: Pick<Buku, 'halamanJudul' | 'pembatas' | 'judul' | 'penulis' | 'jilid' | 'arah'>): (Halaman | null)[] {
  if (!isi.length) return [];
  const hasil: (Halaman | null)[] = [], tema = isi[0]!.tema, arah = arahBuku(isi, b), bulan = (h: Halaman) => h.tanggal.slice(0, 7), banyakBulan = new Set(isi.map(bulan)).size > 1;
  if (b.halamanJudul) hasil.push(buatan('buku-judul', 'bukuJudul', tema, b.judul, { sub: rentang(isi), nama: b.penulis }, arah), null);
  isi.forEach((h, i) => {
    if (b.pembatas && banyakBulan && (!i || bulan(isi[i - 1]!) !== bulan(h))) hasil.push(buatan(`buku-${bulan(h)}`, 'bukuBulan', h.tema, namaBulan(bulan(h)), { sub: t('buku.halamanBulan', { n: isi.filter((x) => bulan(x) === bulan(h)).length }) }, arah));
    const s = h.sampulId && sampul.find((x) => x.id === h.sampulId);
    if (s) hasil.push(s);
    hasil.push(h);
  });
  while (hasil.length % (b.jilid === 'staples' ? 4 : 2)) hasil.push(null);
  return hasil;
}
function rentang(isi: Halaman[]): string { const a = namaBulan(isi[0]!.tanggal.slice(0, 7)), z = namaBulan(isi.at(-1)!.tanggal.slice(0, 7)); return a === z ? a : `${a} – ${z}`; }

/** Urutan cetak buku staples: tiap isi adalah satu sisi kertas berisi [kiri, kanan], dihitung dari 0. */
export function imposisi(n: number): [number, number][] {
  if (n % 4) throw new Error('imposisi');
  return Array.from({ length: n / 4 }, (_, i): [number, number][] => [[n - 1 - 2 * i, 2 * i], [2 * i + 1, n - 2 - 2 * i]]).flat();
}
const TEPI_DALAM: Record<Jilid, number> = { staples: 10, lem: 16, spiral: 16 };
/** Letak karya di satu halaman buku. Tepi yang dekat jilidan dibuat lebih lebar. */
export function letakIsi(u: Ukuran, sisi: 'kiri' | 'kanan', rasio = RASIO): Letak {
  const luar = Math.min(8, u.lebar * 0.06), dalam = Math.min(TEPI_DALAM[u.jilid], u.lebar * 0.16), atas = Math.min(8, u.tinggi * 0.06), w = u.lebar - luar - dalam, h = u.tinggi - 2 * atas;
  return muatDi({ x: sisi === 'kanan' ? dalam : luar, y: atas, lebar: w, tinggi: h }, rasio);
}
/** Tebal punggung dalam mm: 0,1 mm per lembar kertas 80 gsm. Hanya jilid lem yang punya punggung. */
export const punggung = (n: number, jilid: Jilid) => (jilid === 'lem' ? Math.max(1, Math.round((n / 2) * 0.1 * 10) / 10) : 0);
/** Sampul memenuhi bidangnya dan sedikit terpotong. Jika bentuknya terlalu berbeda, sampul ditaruh utuh di atas warnanya. */
export function letakSampul(lebar: number, tinggi: number, rasio = RASIO): Letak & { penuh: boolean } {
  const a = lebar / tinggi, penuh = Math.min(a / rasio, rasio / a) > 0.87, w = penuh === a > rasio ? lebar : tinggi * rasio, h = w / rasio;
  return { x: (lebar - w) / 2, y: (tinggi - h) / 2, lebar: w, tinggi: h, penuh };
}
export const warnaSampul = (h: Halaman) => (h.susunan.startsWith('sampul') ? h.alas?.warna ?? (h.kertas === 'tema' ? temaDari(h.tema).alas : '#ffffff') : '#ffffff');

/** Sampul otomatis dibuat dari judul buku, nama penulis, dan maskot pemakai. */
export const sampulOtomatis = (o: { judul: string; penulis: string; tema: string; maskot: Hewan; arah: Arah }): Halaman => { const h = sampulBaru({ susunan: 'sampulMaskot', tema: o.tema, maskot: o.maskot, arah: o.arah }); return { ...h, id: 'buku-depan', judul: o.judul, bidang: { nama: o.penulis }, benda: h.benda.map((b) => ({ ...b, id: 'maskot' })) }; };
/** Sampul belakang otomatis memakai warna dan pola yang sama dengan sampul depan. */
export const belakangOtomatis = (depan: Halaman, arah: Arah): Halaman => ({ ...depan, arah: arah === 'mendatar' ? 'mendatar' : undefined, id: 'buku-belakang', judul: '', susunan: depan.susunan.startsWith('sampul') ? 'sampulPolos' : 'kosong', bidang: {}, benda: [], tanpa: [] });
