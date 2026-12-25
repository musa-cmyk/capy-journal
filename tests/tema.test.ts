import { expect, test } from 'vitest';
import { buatTema, kontras, TEMA_APLIKASI } from '../src/tema/aplikasi';

const cek = (t: ReturnType<typeof buatTema>) => [[t.diUtama, t.utama], [t.diLembut, t.lembut], [t.tinta, t.kartu], [t.diLatar, t.latar], [t.tinta2, t.kartu], [t.diAksen, t.aksen], [t.tautan, t.kartu]] as const;
test('kontras hitam putih', () => expect(kontras('#000000', '#ffffff')).toBeCloseTo(21, 1));
test('tema bawaan terbaca', () => {
  expect(Object.keys(TEMA_APLIKASI)).toHaveLength(6);
  for (const [n, t] of Object.entries(TEMA_APLIKASI)) for (const [a, b] of cek(t)) expect(kontras(a, b), n + a + b).toBeGreaterThanOrEqual(4.5);
});
test('200 tema acak terbaca', () => {
  let s = 7;
  const acak = () => { s = (s * 16807) % 2147483647; return '#' + (s % 0xffffff).toString(16).padStart(6, '0'); };
  for (let i = 0; i < 200; i++) {
    const t = buatTema({ utama: acak(), latar: acak(), pola: 'kotak', huruf: 'gembul', sudut: 20 });
    for (const [a, b] of cek(t)) expect(kontras(a, b), JSON.stringify(t)).toBeGreaterThanOrEqual(4.5);
  }
});
