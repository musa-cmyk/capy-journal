import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, expect, test } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { benda, halamanBaru } from '../src/model/baku';
import * as g from '../src/simpan/gudang';
import { bacaCadangan, buatCadangan } from '../src/simpan/cadangan';

beforeEach(async () => { await g.tutupGudang(); globalThis.indexedDB = new IDBFactory(); await g.bukaGudang(); });
const h = () => halamanBaru({ jurnalId: 'j1', susunan: 'kolase', tema: 'piknik' });

test('simpan lalu ambil sama', async () => {
  const a = { ...h(), judul: 'Halo 今日 🌸' };
  const r = await g.simpanHalaman(a, 0);
  expect(r.hasil).toBe('ok');
  expect({ ...(await g.ambilHalaman(a.id)), diubah: 0 }).toEqual({ ...a, diubah: 0 });
});
test('dua tab: perubahan lama tidak menimpa', async () => {
  const a = h();
  const satu = await g.simpanHalaman(a, 0);
  const dua = await g.simpanHalaman({ ...a, judul: 'tab dua' }, satu.diubah);
  expect(dua.diubah).toBeGreaterThan(satu.diubah);
  expect((await g.simpanHalaman({ ...a, judul: 'tab satu' }, satu.diubah)).hasil).toBe('bentrok');
  expect((await g.ambilHalaman(a.id))!.judul).toBe('tab dua');
});
test('sampah dan pulihkan', async () => {
  const a = h();
  await g.simpanHalaman(a, 0);
  await g.buang(a.id);
  expect(await g.daftarHalaman('j1')).toHaveLength(0);
  expect(await g.daftarSampah()).toHaveLength(1);
  await g.bersihkanSampah(Date.now() + 29 * 864e5);
  expect(await g.daftarSampah()).toHaveLength(1);
  await g.pulihkan(a.id);
  expect(await g.daftarHalaman('j1')).toHaveLength(1);
  await g.buang(a.id);
  await g.bersihkanSampah(Date.now() + 31 * 864e5);
  expect(await g.daftarSampah()).toHaveLength(0);
});
test('foto yatim dibersihkan, foto terpakai tetap', async () => {
  const f1 = await g.simpanFoto(new Blob(['satu'], { type: 'image/jpeg' }), 4, 3);
  const f2 = await g.simpanFoto(new Blob(['dua'], { type: 'image/jpeg' }), 4, 3);
  const a = h();
  a.benda.push(benda.foto(f1, 0.75));
  await g.simpanHalaman(a, 0);
  await g.bersihkanSampah(Date.now() + 2 * 864e5);
  expect(await g.ambilFoto(f1)).toBeTruthy();
  expect(await g.ambilFoto(f2)).toBeUndefined();
});
test('cadangan bolak-balik', async () => {
  const f = await g.simpanFoto(new Blob(['isi foto'], { type: 'image/jpeg' }), 4, 3);
  const a = h();
  a.benda.push(benda.foto(f, 0.75));
  await g.simpanJurnal({ id: 'j1', nama: 'Harian', warna: '#d9274b', stiker: 'hati', dibuat: 1 });
  await g.simpanHalaman(a, 0);
  const zip = await buatCadangan();
  await g.tutupGudang(); globalThis.indexedDB = new IDBFactory(); await g.bukaGudang();
  expect(await bacaCadangan(zip)).toEqual({ baru: 1, diperbarui: 0 });
  expect((await g.ambilHalaman(a.id))!.benda).toEqual(a.benda);
  expect(await (await g.ambilFoto(f))!.blob.text()).toBe('isi foto');
  expect((await g.daftarJurnal())[0]!.nama).toBe('Harian');
  expect(await bacaCadangan(zip)).toEqual({ baru: 0, diperbarui: 0 });
});
test('yang lebih baru menang', async () => {
  const a = h();
  await g.simpanHalaman(a, 0);
  const zip = await buatCadangan();
  const kini = (await g.ambilHalaman(a.id))!;
  await g.simpanHalaman({ ...kini, judul: 'lebih baru' }, kini.diubah);
  await bacaCadangan(zip);
  expect((await g.ambilHalaman(a.id))!.judul).toBe('lebih baru');
});
test('cadangan rusak ditolak tanpa mengubah data', async () => {
  const a = h();
  await g.simpanHalaman(a, 0);
  const buat = (o: unknown) => new Blob([zipSync({ 'data.json': strToU8(JSON.stringify(o)) }) as BlobPart]);
  await expect(bacaCadangan(new Blob(['bukan zip']))).rejects.toThrow('rusak');
  await expect(bacaCadangan(buat({ aplikasi: 'capy-journal', v: 99 }))).rejects.toThrow('versi');
  await expect(bacaCadangan(buat({ aplikasi: 'lain', v: 1 }))).rejects.toThrow('rusak');
  await expect(bacaCadangan(buat({ aplikasi: 'capy-journal', v: 1, jurnal: [], halaman: [{ id: 5 }], foto: [] }))).rejects.toThrow('rusak');
  expect(await g.semuaHalaman()).toHaveLength(1);
});
test('cadangan dengan nilai yang tidak dikenal ditolak supaya layar tidak rusak', async () => {
  const buat = (halaman: object) => new Blob([zipSync({ 'data.json': strToU8(JSON.stringify({ aplikasi: 'capy-journal', v: 1, jurnal: [], halaman: [halaman], foto: [] })) }) as BlobPart]);
  for (const salah of [{ kertas: 'emas' }, { latar: 'x' }, { susunan: 'toString' }, { tema: 'constructor' }, { benda: [{ ...benda.stiker('pita'), nama: 7 }] }, { benda: [{ ...benda.teks('a'), huruf: 'aneh' }] }]) await expect(bacaCadangan(buat({ ...h(), ...salah })), JSON.stringify(salah)).rejects.toThrow('rusak');
  expect(await g.semuaHalaman()).toHaveLength(0);
});
