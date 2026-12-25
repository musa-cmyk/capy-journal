import { expect, test } from 'vitest';
import { KERTAS, tataLetak } from '../src/cetak/tataLetak';

test('F4 tepi 10 satu halaman', () => {
  const [k] = tataLetak({ lebar: 215, tinggi: 330, tepi: 10, jumlah: 1 });
  expect(k!.lebar).toBeCloseTo(195, 1);
  expect(k!.tinggi).toBeCloseTo(268.1, 1);
  expect(k!.x).toBeCloseTo(10, 1);
  expect(k!.y).toBeCloseTo((330 - 268.125) / 2, 1);
});
test('ukuran kertas baku', () => {
  expect(KERTAS.A4).toEqual([210, 297]);
  expect(KERTAS.F4).toEqual([215, 330]);
  expect(KERTAS.A5).toEqual([148, 210]);
});
test('tidak keluar kertas dan tidak bertumpuk', () => {
  for (const [w, h] of [[210, 297], [215, 330], [148, 210], [330, 215], [100, 100], [600, 50], [50, 50]]) for (const jumlah of [1, 2, 4] as const) for (const tepi of [0, 10, 25]) {
    const k = tataLetak({ lebar: w!, tinggi: h!, tepi, jumlah });
    expect(k).toHaveLength(jumlah);
    for (const a of k) {
      expect(a.lebar).toBeGreaterThan(0);
      expect(a.x).toBeGreaterThanOrEqual(-0.01);
      expect(a.y).toBeGreaterThanOrEqual(-0.01);
      expect(a.x + a.lebar).toBeLessThanOrEqual(w! + 0.01);
      expect(a.y + a.tinggi).toBeLessThanOrEqual(h! + 0.01);
      for (const b of k) if (a !== b) expect(a.x + a.lebar <= b.x + 0.01 || b.x + b.lebar <= a.x + 0.01 || a.y + a.tinggi <= b.y + 0.01 || b.y + b.tinggi <= a.y + 0.01).toBe(true);
    }
  }
});
