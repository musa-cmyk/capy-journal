import { expect, test } from 'vitest';
import { gerigi } from '../src/gambar/bingkai';
import { jalurTepi } from '../src/foto/jalur';
import { bacaKeluaran, jadikanBaris, type Goresan } from '../src/foto/tulisan';
import { HURUF_MODEL } from '../src/foto/huruf-model';
import { jadikanCoretan } from '../src/layar/Editor';
import { benda, halamanBaru } from '../src/model/baku';
import { terapkan } from '../src/model/operasi';
import type { Halaman } from '../src/model/tipe';

const g = (x0: number, y0: number, x1: number, y1: number): Goresan => ({ t: [x0, y0, x1, y1], x0, y0, x1, y1 });
test('goresan dikelompokkan per baris, titik huruf i ikut baris terdekat', () => {
  const b = jadikanBaris([g(50, 12, 60, 40), g(10, 10, 20, 40), g(33, 4, 34, 5), g(30, 20, 32, 40), g(10, 60, 20, 90), g(30, 62, 40, 88)]);
  expect(b.map((x) => x.map((v) => v.x0))).toEqual([[10, 30, 33, 50], [10, 30]]);
  expect(jadikanBaris([])).toEqual([]);
});
test('keluaran model dibaca dengan menggabungkan huruf berulang', () => {
  const n = HURUF_MODEL.length, u = [...'a'].map((c) => HURUF_MODEL.indexOf(c))[0]!, s = HURUF_MODEL.indexOf(' '), k = HURUF_MODEL.indexOf('k');
  expect(n).toBe(838);
  const urut = [0, u, u, 0, u, s, k, k, 0], y = new Float32Array(urut.length * n);
  urut.forEach((v, i) => { y[i * n + v] = 1; });
  expect(bacaKeluaran(y, urut.length, n)).toBe('aa k');
});
test('garis tepi mengelilingi bentuk dari luar dan mengabaikan lubang', () => {
  const w = 60, a = new Uint8Array(w * w);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 30, y - 30); if (d < 16 && d > 8) a[y * w + x] = 255; }
  const d = jalurTepi(a, w, w, 1, 10), xs = [...d.matchAll(/(-?\d+) (-?\d+)/g)].map((m) => Math.hypot(+m[1]! - 300, +m[2]! - 300));
  expect(d.match(/M/g)).toHaveLength(1); expect(Math.min(...xs)).toBeGreaterThan(145); expect(Math.max(...xs)).toBeLessThan(200);
  expect(jalurTepi(new Uint8Array(100), 10, 10, 1, 1)).toBe('');
});
test('gerigi bingkai menutup kembali ke titik awal', () => { for (const k of [true, false]) { const d = gerigi(100, 70, 4, k), a = d.match(/^M(-?[\d.]+) (-?[\d.]+)/)!, z = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[LAZ])/g)].at(-1)!; expect(+z[1]!).toBeCloseTo(+a[1]!, 0); expect(+z[2]!).toBeCloseTo(+a[2]!, 0); } });
const halaman = (b: Halaman['benda']): Halaman => ({ ...halamanBaru({ jurnalId: 'j', susunan: 'kosong', tema: 'piknik' }), benda: b });
test('penghapus: hanya yang tersentuh berubah, coretan habis dibuang, dan bisa dibatasi ke coretan', () => {
  const c = jadikanCoretan([50, 50, 60, 50, 70, 50], '#000000', 4), s = { ...benda.stiker('pita'), x: 60, y: 60, putar: 90 }, jauh = { ...benda.stiker('kue'), x: 280, y: 400 }, h = halaman([c, s, jauh]);
  const u = (o: object) => terapkan(h, { aksi: 'usap', titik: [40, 50, 80, 50], r: 12, coretanSaja: false, tinggi: (b) => b.lebar, ...o });
  const r = u({}); expect(r.benda.map((b) => b.id)).toEqual([s.id, jauh.id]); expect(r.benda[0]!.hapusan).toHaveLength(1); expect(r.benda[1]).toBe(jauh);
  // Stiker diputar 90 derajat, jadi usapan mendatar menjadi tegak di dalam stikernya.
  const t = r.benda[0]!.hapusan![0]!.t; expect(t[0]).toBeCloseTo(t[2]!, 3); expect(Math.abs(t[1]! - t[3]!)).toBeCloseTo(40 / s.lebar, 3);
  expect(u({ coretanSaja: true }).benda[0]).toBe(s); expect(u({ r: 1 }).benda).toHaveLength(3);
});
test('lapisan dipindah ke urutan yang diminta', () => { const [a, b, c] = ['pita', 'kue', 'hati'].map((x) => benda.stiker(x)) as [Halaman['benda'][0], Halaman['benda'][0], Halaman['benda'][0]]; expect(terapkan(halaman([a, b, c]), { aksi: 'susun', id: a.id, ke: 2 }).benda).toEqual([b, c, a]); expect(terapkan(halaman([a, b, c]), { aksi: 'susun', id: c.id, ke: -4 }).benda).toEqual([c, a, b]); });
