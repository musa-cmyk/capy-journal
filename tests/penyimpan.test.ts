import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { halamanBaru } from '../src/model/baku';
import type { Halaman } from '../src/model/tipe';
import { Penyimpan } from '../src/simpan/penyimpan';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());
const h = halamanBaru({ jurnalId: 'j', susunan: 'kosong', tema: 'piknik' });

test('hanya menyimpan keadaan terakhir setelah jeda', async () => {
  const simpan = vi.fn(async (_: Halaman, d: number) => ({ hasil: 'ok' as const, diubah: d + 1 }));
  const p = new Penyimpan(h.diubah, () => {}, () => {}, simpan);
  p.jadwalkan({ ...h, judul: 'a' });
  p.jadwalkan({ ...h, judul: 'ab' });
  await vi.advanceTimersByTimeAsync(700);
  expect(simpan).toHaveBeenCalledTimes(1);
  expect(simpan.mock.calls[0]![0].judul).toBe('ab');
  p.jadwalkan({ ...h, judul: 'abc' });
  await p.sekarang();
  expect(simpan.mock.calls[1]![1]).toBe(h.diubah + 1);
});
test('penyimpanan penuh: status gagal, dicoba lagi, isi terakhir yang tersimpan', async () => {
  let penuh = true;
  const isi: string[] = [], status: string[] = [];
  const p = new Penyimpan(0, (s) => status.push(s), () => {}, async (x) => { if (penuh) throw new DOMException('penuh', 'QuotaExceededError'); isi.push(x.judul); return { hasil: 'ok', diubah: 5 }; });
  p.jadwalkan({ ...h, judul: 'satu' });
  await vi.advanceTimersByTimeAsync(700);
  expect(status.at(-1)).toBe('gagal');
  p.jadwalkan({ ...h, judul: 'dua' });
  penuh = false;
  await vi.advanceTimersByTimeAsync(6000);
  expect(isi.at(-1)).toBe('dua');
  expect(status.at(-1)).toBe('tersimpan');
});
test('bentrok: versi ini disimpan sebagai salinan', async () => {
  const salinan: Halaman[] = [];
  const simpan = vi.fn(async (x: Halaman) => (x.id === h.id ? { hasil: 'bentrok' as const, diubah: 9 } : { hasil: 'ok' as const, diubah: 10 }));
  const p = new Penyimpan(0, () => {}, (x) => salinan.push(x), simpan);
  p.jadwalkan({ ...h, judul: 'punyaku' });
  await p.sekarang();
  expect(salinan).toHaveLength(1);
  expect(salinan[0]!.id).not.toBe(h.id);
  expect(salinan[0]!.judul).toContain('punyaku');
  expect(simpan).toHaveBeenLastCalledWith(expect.objectContaining({ id: salinan[0]!.id }), 0);
});
test('perubahan saat sedang menyimpan tidak hilang', async () => {
  const isi: string[] = [];
  const p = new Penyimpan(0, () => {}, () => {}, async (x, d) => { await new Promise((r) => setTimeout(r, 300)); isi.push(x.judul); return { hasil: 'ok', diubah: d + 1 }; });
  p.jadwalkan({ ...h, judul: '1' });
  await vi.advanceTimersByTimeAsync(650);
  p.jadwalkan({ ...h, judul: '2' });
  await vi.advanceTimersByTimeAsync(3000);
  expect(isi).toEqual(['1', '2']);
});
