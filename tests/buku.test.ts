import { PDFDocument } from 'pdf-lib';
import { beforeAll, expect, test } from 'vitest';
import { aturBahasa, bulanTahun as namaBulan } from '../src/bahasa';
import { arahBuku, belakangOtomatis, BUKU_BAKU, imposisi, letakIsi, letakSampul, pilihIsi, punggung, sampulOtomatis, susunBuku, UKURAN_BUKU, warnaSampul } from '../src/cetak/buku';
import { buatPdfBaca, buatPdfIsi, buatPdfSampul } from '../src/cetak/pdfBuku';
import { halamanBaru, jadiSampul } from '../src/model/baku';
import type { Halaman } from '../src/model/tipe';

beforeAll(() => aturBahasa('id'));
const hal = (tanggal: string, x: Partial<Halaman> = {}): Halaman => ({ ...halamanBaru({ jurnalId: 'j1', susunan: 'kolase', tema: 'laut' }), tanggal, ...x });
// JPEG 1x1 terkecil, cukup untuk menguji letak di PDF.
const JPG = new Blob([Uint8Array.from(atob('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='), (c) => c.charCodeAt(0))]);
const gambar = async () => JPG, ukuran = async (b: Blob) => (await PDFDocument.load(await b.arrayBuffer())).getPages().map((p) => [p.getWidth(), p.getHeight()].map((v) => Math.round((v / 72) * 254) / 10));

test('isi buku dipilih menurut jurnal, tahun, bulan, atau pilihan sendiri, dari yang terlama', () => {
  const a = hal('2026-12-05'), b = hal('2025-12-31'), c = hal('2026-01-02', { jurnalId: 'j2' }), s = [a, b, c], id = (isi: string, pilih: string[] = []) => pilihIsi(s, { isi, pilih }).map((h) => h.id);
  expect(id('semua')).toEqual([b.id, c.id, a.id]); expect(id('tahun:2026')).toEqual([c.id, a.id]); expect(id('bulan:2026-12')).toEqual([a.id]); expect(id('jurnal:j2')).toEqual([c.id]); expect(id('pilih', [a.id, b.id])).toEqual([b.id, a.id]); expect(id('jurnal:tidak-ada')).toEqual([]);
});
test('urutan staples 8 halaman benar saat dilipat, dan setiap halaman muncul sekali', () => {
  expect(imposisi(8)).toEqual([[7, 0], [1, 6], [5, 2], [3, 4]]);
  // Meniru melipat: lembar ditumpuk, lembar pertama paling luar. Dibaca dari depan ke belakang harus berurutan.
  for (const n of [4, 24, 64]) { const s = imposisi(n), depan: number[] = [], belakang: number[] = []; for (let i = 0; i < s.length; i += 2) { depan.push(s[i]![1], s[i + 1]![0]); belakang.unshift(s[i + 1]![1], s[i]![0]); } expect([...depan, ...belakang]).toEqual(Array.from({ length: n }, (_, i) => i)); }
  expect(() => imposisi(6)).toThrow();
});
test('buku berisi halaman judul, pembatas bulan, sampul sebelum halaman terpilih, dan halaman kosong penggenap', () => {
  const bab = jadiSampul(hal('2026-01-01')), a = hal('2026-11-03'), b = hal('2026-12-05', { sampulId: bab.id }), c = hal('2026-12-06', { sampulId: 'sudah-dihapus' });
  const r = susunBuku([a, b, c], [bab], { ...BUKU_BAKU, judul: 'Bukuku', penulis: 'Nara' });
  expect(r.map((h) => h?.id ?? null)).toEqual(['buku-judul', null, 'buku-2026-11', a.id, 'buku-2026-12', bab.id, b.id, c.id]);
  expect(r[0]!.judul).toBe('Bukuku'); expect(r[0]!.bidang).toEqual({ sub: 'November 2026 – Desember 2026', nama: 'Nara' }); expect(r[4]!.bidang.sub).toBe('2 halaman');
  expect(susunBuku([a], [], { ...BUKU_BAKU, halamanJudul: false }).length).toBe(4); expect(susunBuku([a], [], { ...BUKU_BAKU, halamanJudul: false, jilid: 'lem' }).length).toBe(2); expect(susunBuku([], [], BUKU_BAKU)).toEqual([]);
  aturBahasa('en'); expect(namaBulan('2026-11')).toBe('November 2026'); aturBahasa('id'); expect(namaBulan('2026-05')).toBe('Mei 2026');
});
test('karya tidak keluar kertas dan tepi dekat jilidan lebih lebar', () => {
  for (const [lebar, tinggi] of [...Object.values(UKURAN_BUKU), [100, 100], [300, 60], [50, 50]] as [number, number][]) for (const jilid of ['staples', 'lem', 'spiral'] as const) {
    const u = { lebar, tinggi, jilid }, kn = letakIsi(u, 'kanan'), kr = letakIsi(u, 'kiri');
    for (const l of [kn, kr]) { expect(l.x).toBeGreaterThan(0); expect(l.y).toBeGreaterThan(0); expect(l.x + l.lebar).toBeLessThan(lebar); expect(l.y + l.tinggi).toBeLessThan(tinggi); expect(l.lebar / l.tinggi).toBeCloseTo(320 / 440, 5); }
    expect(kn.x).toBeGreaterThan(lebar - kn.x - kn.lebar); expect(kr.x).toBeCloseTo(lebar - kn.x - kn.lebar, 5);
  }
});
test('sampul menutup bidangnya; jika bentuk kertasnya jauh berbeda, sampul tetap utuh', () => {
  for (const [w, h] of Object.values(UKURAN_BUKU)) { const l = letakSampul(w + 6, h + 6); expect(l.penuh).toBe(true); expect(l.x).toBeLessThanOrEqual(0.001); expect(l.y).toBeLessThanOrEqual(0.001); expect(l.x + l.lebar).toBeGreaterThanOrEqual(w + 5.999); expect(l.y + l.tinggi).toBeGreaterThanOrEqual(h + 5.999); }
  for (const [w, h] of [[200, 200], [80, 300]] as const) { const l = letakSampul(w, h); expect(l.penuh).toBe(false); expect(l.x).toBeGreaterThanOrEqual(-0.001); expect(l.y).toBeGreaterThanOrEqual(-0.001); expect(l.lebar).toBeLessThanOrEqual(w + 0.001); expect(l.tinggi).toBeLessThanOrEqual(h + 0.001); }
});
test('ukuran PDF isi dan sampul sesuai milimeter untuk tiap jilid', async () => {
  const isi = [hal('2026-01-01'), null, hal('2026-01-02'), hal('2026-01-03')], d = sampulOtomatis({ judul: 'A', penulis: 'B', tema: 'laut', maskot: 'capy', arah: 'tegak' }), b = belakangOtomatis(d, 'tegak'), a5 = { lebar: 148, tinggi: 210 }, tulis = async () => null;
  expect(await ukuran(await buatPdfIsi(isi, { ...a5, jilid: 'staples' }, 'A', undefined, gambar))).toEqual([[296, 210], [296, 210]]);
  expect(await ukuran(await buatPdfIsi(isi, { ...a5, jilid: 'lem' }, 'A', undefined, gambar))).toEqual(Array(4).fill([148, 210]));
  expect(await ukuran(await buatPdfSampul(d, b, 80, { ...a5, jilid: 'staples' }, 'A', false, gambar, tulis))).toEqual([[296, 210]]);
  expect(await ukuran(await buatPdfSampul(d, b, 80, { ...a5, jilid: 'lem' }, 'A', true, gambar, tulis))).toEqual([[306, 216]]);
  expect(await ukuran(await buatPdfSampul(d, b, 80, { ...a5, jilid: 'spiral' }, 'A', false, gambar, tulis))).toEqual([[148, 210], [148, 210]]);
  expect(await ukuran(await buatPdfBaca(d, isi, b, { ...a5, jilid: 'lem' }, 'A', undefined, gambar))).toHaveLength(5);
  expect(punggung(80, 'lem')).toBe(4); expect(punggung(80, 'staples')).toBe(0); expect(warnaSampul(b)).toBe('#7cbdec'); expect(warnaSampul({ ...d, alas: { warna: '#112233', motif: '#ffffff', pola: 'polos' } })).toBe('#112233');
});
test('buku mengikuti arah halaman yang terbanyak, dan bisa ditentukan sendiri', () => {
  const d = hal('2026-01-01', { arah: 'mendatar' }), e = hal('2026-01-02', { arah: 'mendatar' }), f = hal('2026-01-03');
  expect(arahBuku([d, e, f], { arah: '' })).toBe('mendatar'); expect(arahBuku([d, f], { arah: '' })).toBe('tegak'); expect(arahBuku([f], { arah: 'mendatar' })).toBe('mendatar');
  expect(susunBuku([d, e], [], BUKU_BAKU)[0]!.arah).toBe('mendatar'); expect(susunBuku([f], [], BUKU_BAKU)[0]!.arah).toBeUndefined();
  for (const [lebar, tinggi] of [[210, 148], [148, 210]] as const) for (const r of [440 / 320, 320 / 440]) { const l = letakIsi({ lebar, tinggi, jilid: 'lem' }, 'kiri', r); expect(l.lebar / l.tinggi).toBeCloseTo(r, 5); expect(l.x).toBeGreaterThan(0); expect(l.x + l.lebar).toBeLessThan(lebar); expect(l.y + l.tinggi).toBeLessThan(tinggi); }
});
