import { expect, test } from 'vitest';
import { benda, halamanBaru } from '../src/model/baku';
import { buatRiwayat, terapkan } from '../src/model/operasi';
import { gantiTema, TEMA } from '../src/tema/template';
import { SUSUNAN, SUSUNAN_DATAR } from '../src/tema/susunan';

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
  for (const [d, W, H] of [[SUSUNAN, 320, 440], [SUSUNAN_DATAR, 440, 320]] as const) for (const [nama, s] of Object.entries(d)) for (const k of s.kotak) {
    expect(k.x, nama + k.id).toBeGreaterThanOrEqual(0);
    expect(k.x + k.w, nama + k.id).toBeLessThanOrEqual(W);
    expect(k.y + k.h, nama + k.id).toBeLessThanOrEqual(H);
  }
});
test('versi mendatar punya bagian yang sama, dan ganti arah bolak-balik tidak mengubah isi', () => {
  for (const [n, s] of Object.entries(SUSUNAN)) { const d = SUSUNAN_DATAR[n as keyof typeof SUSUNAN]; expect(d.kotak.map((k) => k.id + k.jenis), n).toEqual(s.kotak.map((k) => k.id + k.jenis)); expect([d.washi.length, d.stiker.length], n).toEqual([s.washi.length, s.stiker.length]); }
  const h = { ...halamanBaru({ jurnalId: 'j', susunan: 'kolase', tema: 'piknik' }), judul: 'A', bidang: { teks1: 'isi' }, benda: [{ ...benda.stiker('pita'), x: 300, y: 400 }] }, d = terapkan(h, { aksi: 'arah', ke: 'mendatar' });
  expect(d.arah).toBe('mendatar'); expect(d.bidang).toBe(h.bidang); expect(d.benda[0]!.x).toBeCloseTo(412.5); expect(d.benda[0]!.y).toBeCloseTo(290.91); expect(terapkan(d, { aksi: 'pindah', id: d.benda[0]!.id, x: 999, y: 999 }).benda[0]).toMatchObject({ x: 440, y: 320 });
  const b = terapkan(d, { aksi: 'arah', ke: 'tegak' }); expect(b.arah).toBeUndefined(); expect(b.benda[0]!.x).toBeCloseTo(300); expect(b.benda[0]!.y).toBeCloseTo(400); expect(terapkan(h, { aksi: 'arah', ke: 'tegak' })).toBe(h);
});
