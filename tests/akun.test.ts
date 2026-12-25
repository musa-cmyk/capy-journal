import { expect, test } from 'vitest';
import { bacaTanda, ruang } from '../src/akun/akun';
import { didalamAplikasi } from '../src/akun/TombolGoogle';
import { daftarBagian, letakBagian } from '../src/gambar/HalamanSvg';
import { benda, halamanBaru } from '../src/model/baku';
import { terapkan } from '../src/model/operasi';
import { kerasDari } from '../src/suara';

const tanda = (p: object) => `a.${btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(p)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}.c`;
const sah = { aud: 'k', iss: 'https://accounts.google.com', exp: 2000, nonce: 'n', sub: '123', name: 'Nára Ayu', given_name: 'Nára', email: 'n@contoh.id' };
test('tanda masuk Google dibaca, dan yang tidak sah ditolak', () => {
  expect(bacaTanda(tanda(sah), 'k', 'n', 1_000_000)).toEqual({ sub: '123', nama: 'Nára Ayu', email: 'n@contoh.id', panggilan: 'Nára' });
  for (const salah of [{ aud: 'lain' }, { iss: 'https://jahat.id' }, { exp: 900 }, { nonce: 'x' }, { sub: '../x' }]) expect(() => bacaTanda(tanda({ ...sah, ...salah }), 'k', 'n', 1_000_000), JSON.stringify(salah)).toThrow('tanda');
  expect(() => bacaTanda('rusak', 'k', 'n')).toThrow('tanda');
});
test('akun pertama meneruskan karya lama, akun lain dan tamu terpisah', () => {
  expect(ruang(undefined, null)).toBe(''); expect(ruang('1', null)).toBe(''); expect(ruang('1', '1')).toBe('');
  expect(ruang('2', '1')).toBe('2'); expect(ruang(undefined, '1')).toBe('tamu');
});
test('browser di dalam aplikasi dikenali', () => {
  expect(didalamAplikasi('Mozilla/5.0 (Linux; Android 16; Pixel 6; wv) AppleWebKit Chrome/140 Mobile')).toBe(true);
  expect(didalamAplikasi('Mozilla/5.0 (iPhone) Instagram 300')).toBe(true);
  expect(didalamAplikasi('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36')).toBe(false);
});
test('menghapus sebagian tidak menyentuh bagian lain', () => {
  let h = halamanBaru({ jurnalId: 'j', susunan: 'kolase', tema: 'piknik' });
  const a = benda.stiker('pita'), b = benda.stiker('kue');
  h = { ...h, judul: 'J', benda: [a, b], bidang: { teks1: 'satu', teks2: 'dua', foto1: 'foto:x', foto1ket: 'ket' } };
  for (const x of daftarBagian(h)) expect(letakBagian(h, x), x).not.toBeNull();
  const r = terapkan(h, { aksi: 'buangBagian', bagian: [`b:${a.id}`, 'k:foto1', 's:0'] });
  expect(r.benda).toEqual([b]); expect(r.bidang).toEqual({ teks1: 'satu', teks2: 'dua' }); expect(r.judul).toBe('J'); expect(r.tanpa).toEqual(['k:foto1', 's:0']);
  expect(daftarBagian(r)).toHaveLength(daftarBagian(h).length - 3);
  expect(terapkan(r, { aksi: 'kembalikan' }).tanpa).toEqual([]);
});
test('volume: 0 senyap, 50 bawaan, 100 lebih keras', () => { expect(kerasDari(0)).toBe(0); expect(kerasDari(50)).toBe(1); expect(kerasDari(100)).toBeCloseTo(2.83, 1); });
