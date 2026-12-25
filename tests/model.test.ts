import { expect, test } from 'vitest';
import { benda, halamanBaru } from '../src/model/baku';
import { buatRiwayat, terapkan } from '../src/model/operasi';
import { gantiTema, TEMA } from '../src/tema/template';
import { SUSUNAN } from '../src/tema/susunan';

const dasar = () => {
  let h = halamanBaru({ jurnalId: 'j', susunan: 'kolase', tema: 'piknik' });
  h = terapkan(h, { aksi: 'tambah', benda: { ...benda.stiker('pita'), id: 'a' } });
  h = terapkan(h, { aksi: 'tambah', benda: { ...benda.teks('halo'), id: 'b' } });
  return terapkan(h, { aksi: 'tambah', benda: { ...benda.maskot('kucing'), id: 'c' } });
};
test('setiap aksi', () => {
  const h = dasar();
  const cari = (x: typeof h, id: string) => x.benda.find((b) => b.id === id)!;
  expect(cari(terapkan(h, { aksi: 'pindah', id: 'a', x: 10, y: 20 }), 'a')).toMatchObject({ x: 10, y: 20 });
  expect(cari(terapkan(h, { aksi: 'pindah', id: 'a', x: -900, y: 9000 }), 'a')).toMatchObject({ x: 0, y: 440 });
  expect(cari(terapkan(h, { aksi: 'ukur', id: 'a', lebar: 120 }), 'a').lebar).toBe(120);
  expect(cari(terapkan(h, { aksi: 'ukur', id: 'a', lebar: 1 }), 'a').lebar).toBe(16);
  expect(cari(terapkan(h, { aksi: 'putar', id: 'a', putar: 370 }), 'a').putar).toBe(10);
  expect(cari(terapkan(h, { aksi: 'ubah', id: 'b', isi: { isi: 'dunia' } }), 'b')).toMatchObject({ isi: 'dunia' });
  expect(terapkan(h, { aksi: 'urut', id: 'a', ke: 'depan' }).benda.map((b) => b.id)).toEqual(['b', 'c', 'a']);
  expect(terapkan(h, { aksi: 'urut', id: 'c', ke: 'mundur' }).benda.map((b) => b.id)).toEqual(['a', 'c', 'b']);
  expect(terapkan(h, { aksi: 'hapus', id: 'b' }).benda.map((b) => b.id)).toEqual(['a', 'c']);
  expect(terapkan(h, { aksi: 'bidang', kunci: 'teks1', isi: 'x' }).bidang.teks1).toBe('x');
});
test('riwayat batal dan ulang', () => {
  const r = buatRiwayat(dasar());
  const awal = structuredClone(r.kini);
  for (let i = 0; i < 60; i++) r.catat(terapkan(r.kini, { aksi: 'pindah', id: 'a', x: i + 1, y: i }));
  const akhir = structuredClone(r.kini);
  let n = 0;
  while (r.bisaBatal) { r.batal(); n++; }
  expect(n).toBe(60);
  expect(r.kini).toEqual(awal);
  while (r.bisaUlang) r.ulang();
  expect(r.kini).toEqual(akhir);
});
test('ganti tema 10 kali tidak mengubah isi', () => {
  const h = terapkan(dasar(), { aksi: 'bidang', kunci: 'teks1', isi: 'isi asli' });
  let x = h;
  const nama = Object.keys(TEMA);
  for (let i = 0; i < 10; i++) x = gantiTema(x, nama[i % nama.length]!);
  expect(nama).toHaveLength(8);
  expect({ b: x.bidang, n: x.benda, j: x.judul, t: x.tanggal }).toEqual({ b: h.bidang, n: h.benda, j: h.judul, t: h.tanggal });
});
test('semua bidang susunan berada di dalam kertas', () => {
  for (const [nama, s] of Object.entries(SUSUNAN)) for (const k of s.kotak) {
    expect(k.x, nama + k.id).toBeGreaterThanOrEqual(0);
    expect(k.x + k.w, nama + k.id).toBeLessThanOrEqual(320);
    expect(k.y + k.h, nama + k.id).toBeLessThanOrEqual(440);
  }
});
