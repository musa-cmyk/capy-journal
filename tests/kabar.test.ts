import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { bandingVersi, saringKabar } from '../src/simpan/kabar';
const k = (id: string, x: object = {}) => ({ id, type: 'info', title: 'a', body: 'b', date: '2026-12-25', ...x });
test('versi dibandingkan sebagai angka', () => { expect(bandingVersi('0.10.0', '0.9.9')).toBeGreaterThan(0); expect(bandingVersi('v1.0', '1.0.0')).toBe(0); expect(bandingVersi('0.4.0', '1.0.0')).toBeLessThan(0); });
test('kabar yang rusak atau bukan untuk versi ini dilewati, yang disematkan di atas', () => {
  const isi = { announcements: [k('a'), k('b', { date: '2026-12-26' }), k('c', { pinned: true, date: '2026-01-01' }), k('d', { minVersion: '9.0.0' }), k('e', { maxVersion: '0.1.0' }), k('f', { title: 5 }), k('g', { type: 'iklan' }), null] };
  expect(saringKabar(isi, '0.4.0').map((x) => x.id)).toEqual(['c', 'b', 'a']); for (const x of [null, {}, { announcements: 'x' }, []]) expect(saringKabar(x, '0.4.0')).toEqual([]);
});
test('berkas kabar yang terbit semuanya sah dan dua bahasa', () => { const isi = JSON.parse(readFileSync('public/info.json', 'utf8')), r = saringKabar(isi, '0.4.0'); expect(r).toHaveLength(isi.announcements.length); for (const x of r) { expect(Object.keys(x.title)).toEqual(['id', 'en']); expect(Object.keys(x.body)).toEqual(['id', 'en']); } });
