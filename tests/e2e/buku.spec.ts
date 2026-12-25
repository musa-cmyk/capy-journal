import { expect, test, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readFile } from 'node:fs/promises';
import { alat, halamanBaru, masuk, tersimpan } from './alat';

test.beforeEach(async ({ page }) => { await masuk(page); });
const judul = async (p: Page, j: string, tanggal = '') => { await alat(p, 'Info'); await p.getByRole('textbox', { name: 'Judul halaman' }).fill(j); if (tanggal) await p.locator('input[type=date]').fill(tanggal); await tersimpan(p); };
const karya = async (p: Page, j: string, tanggal: string) => { await halamanBaru(p, 'Kolase'); await judul(p, j, tanggal); };
const sampul = async (p: Page, jenis: string, j: string) => { await p.goto('./#/sampul'); await p.locator('.kisi-halaman button', { hasText: jenis }).click(); await judul(p, j); };
const ukuran = async (p: Page, tombol: string) => { const u = p.waitForEvent('download', { timeout: 60_000 }); await p.getByRole('button', { name: tombol }).click(); const d = await u; return { nama: d.suggestedFilename(), hal: (await PDFDocument.load(await readFile((await d.path())!))).getPages().map((x) => [x.getWidth(), x.getHeight()].map((v) => Math.round((v / 72) * 25.4))) }; };

test('sampul buatan sendiri dipasang di jurnal dan sebelum halaman terpilih, lalu bisa dilepas dan dibuang', async ({ page: p }) => {
  await karya(p, 'Pantai', '2026-07-03'); await sampul(p, 'Label besar', 'Bab laut');
  await alat(p, 'Kertas'); await p.getByRole('button', { name: 'Warna sampul #a987d6' }).click(); await p.getByRole('button', { name: 'Titik', exact: true }).click(); await expect(p.locator('.sunting rect[fill="#a987d6"]')).toHaveCount(1); await tersimpan(p);
  await p.getByRole('button', { name: 'Selesai', exact: true }).click(); const d = p.locator('dialog'); await d.getByRole('button', { name: 'Harian' }).click(); await d.getByRole('button', { name: /^Pantai/ }).click(); await expect(d.getByRole('button', { name: /^Pantai/ })).toHaveAttribute('aria-pressed', 'true');
  await p.goto('./#/'); await expect(p.locator('.jalur > button')).toHaveCount(1); await expect(p.locator('.sampul.berhias')).toContainText('Bab laut'); await expect(p.locator('.sampul.berhias b')).toHaveText('Harian');
  await p.locator('.sampul.berhias').click(); await expect(p.locator('.kisi-halaman a.kartu-halaman')).toHaveCount(1); await expect(p.locator('.bersampul > span')).toContainText('Bab laut');
  await p.locator('.kisi-halaman a.kartu-halaman').click(); await alat(p, 'Info'); await p.locator('.pilih-sampul').getByRole('button', { name: 'Tanpa sampul' }).click(); await tersimpan(p); await p.getByRole('button', { name: 'Selesai', exact: true }).click(); await expect(p.locator('.bersampul > span')).toHaveCount(0);
  await p.goto('./#/sampul'); await p.locator('.kisi-sampul a').click(); await d.getByRole('button', { name: 'Buang sampul' }).click(); await d.getByRole('button', { name: 'Buang sampul' }).click(); await expect(p.locator('.kisi-sampul')).toHaveCount(0); await p.goto('./#/'); await expect(p.locator('.sampul.berhias')).toHaveCount(0);
  await p.goto('./#/sampah'); await expect(p.getByText('Bab laut').first()).toBeVisible();
});
test('halaman yang sudah ada bisa disalin menjadi sampul tanpa mengubah aslinya', async ({ page: p }) => {
  await karya(p, 'Pantai', '2026-07-03'); await p.goto('./#/sampul'); await p.getByRole('button', { name: 'Pakai halaman yang sudah ada' }).click(); await p.locator('dialog').getByRole('button', { name: 'Pantai' }).click(); await judul(p, 'Jadi sampul');
  await p.goto('./#/'); await expect(p.locator('.jalur > button')).toHaveCount(1); await expect(p.locator('.ket-rak')).toContainText('Pantai');
});
test('buku berisi sampul pilihan dan pembatas, bisa dibolak-balik, dan pilihannya diingat', async ({ page: p }) => {
  await karya(p, 'Pantai', '2026-07-03'); await karya(p, 'Hujan', '2026-08-09'); await sampul(p, 'Bingkai kertas', 'Bukuku sendiri'); await p.getByRole('button', { name: 'Selesai', exact: true }).click(); await p.locator('dialog').getByRole('button', { name: 'Depan' }).click();
  await p.goto('./#/buku'); const b = p.locator('.buku'); await expect(b).toContainText(/Bukuku ?sendiri/); await p.getByRole('textbox', { name: 'Judul buku' }).fill('Tahun ramai');
  const terus = async () => { await p.getByRole('button', { name: 'Balik halaman' }).click(); await expect(p.locator('.daun')).toHaveCount(0); };
  await terus(); await expect(b).toContainText('Tahun ramai'); await expect(b).toContainText('Juli 2026 – Agustus 2026'); await terus(); await expect(b).toContainText('Juli 2026'); await terus(); await expect(b).toContainText('Pantai'); await expect(b).toContainText('Agustus 2026'); await terus(); await expect(b).toContainText('Hujan');
  await p.getByRole('button', { name: 'Balik ke belakang' }).click(); await expect(p.locator('.daun')).toHaveCount(0); await expect(b).toContainText('Pantai');
  await p.getByRole('combobox', { name: 'Isi buku' }).selectOption('bulan:2026-08'); await expect(p.getByText('1 halaman dipilih')).toBeVisible(); await p.reload(); await expect(p.getByText('1 halaman dipilih')).toBeVisible(); await expect(p.getByRole('textbox', { name: 'Judul buku' })).toHaveValue('Tahun ramai');
});
test('PDF buku berukuran benar untuk staples, lem, dan ukuran bebas', async ({ page: p }) => {
  test.setTimeout(120_000); await karya(p, 'Pantai', '2026-07-03'); await karya(p, 'Hujan', '2026-08-09'); await p.goto('./#/buku');
  const i = await ukuran(p, 'PDF isi'); expect(i.nama).toBe('jurnal-nara-isi.pdf'); expect(i.hal).toEqual([[296, 210], [296, 210], [296, 210], [296, 210]]); expect((await ukuran(p, 'PDF sampul')).hal).toEqual([[296, 210]]);
  await p.getByRole('button', { name: 'Lem', exact: true }).click(); await p.getByRole('group', { name: 'Ukuran buku' }).getByRole('button', { name: 'Bebas' }).click(); await p.getByRole('spinbutton', { name: /Lebar/ }).fill('120'); await p.getByRole('spinbutton', { name: /Tinggi/ }).fill('160'); await p.getByRole('switch', { name: 'Lebihan 3 mm untuk dipotong' }).click();
  expect((await ukuran(p, 'PDF isi')).hal).toEqual(Array(6).fill([120, 160])); expect((await ukuran(p, 'PDF sampul')).hal).toEqual([[247, 166]]); expect((await ukuran(p, 'PDF untuk dibaca')).hal).toHaveLength(7);
});
test('lonceng menghitung kabar baru, dan tetap tenang tanpa internet', async ({ page: p, context }) => {
  const l = p.locator('.lonceng'); await p.goto('./#/'); await expect(l.locator('i')).toHaveText('2'); await l.click(); await expect(p.locator('.berita')).toHaveCount(2); await expect(p.locator('.berita .baru')).toHaveCount(2); await p.goto('./#/'); await expect(l.locator('i')).toHaveCount(0);
  await context.setOffline(true); await p.goto('./#/kabar'); await p.getByRole('button', { name: 'Periksa sekarang' }).click(); await expect(p.getByRole('status')).toContainText('Coba lagi saat ada internet'); await expect(p.locator('.berita')).toHaveCount(2);
});
test('kabar penting muncul sekali di beranda', async ({ page: p }) => {
  // Pemeriksaan pertama harus selesai dulu supaya tidak menulis ulang catatan yang baru dikosongkan.
  await expect(p.locator('.lonceng i')).toHaveText('2');
  await p.route('**/info.json', (r) => r.fulfill({ json: { announcements: [{ id: 'x', type: 'penting', title: 'Penting sekali', body: 'Isi', date: '2026-12-25' }] } })); await p.evaluate(() => localStorage.removeItem('capy-journal:kabar')); await p.goto('./#/'); await p.reload();
  await p.locator('dialog').getByRole('button', { name: 'Tutup' }).last().click(); await expect(p.locator('dialog')).toHaveCount(0); await p.reload(); await expect(p.locator('.lonceng')).toBeVisible(); await expect(p.locator('dialog')).toHaveCount(0);
});
test('template dan kanvas kosong mendatar: menghias, ganti arah tanpa kehilangan isi, lalu dicetak mendatar', async ({ page: p }) => {
  const bentuk = () => p.locator('.sunting').evaluate((e) => e.clientWidth / e.clientHeight);
  await p.goto('./#/template'); await p.getByRole('button', { name: 'Mendatar' }).click(); await p.getByRole('button', { name: 'Mulai dari halaman kosong' }).click(); await expect(p.locator('.sunting')).toBeVisible(); expect(await bentuk()).toBeCloseTo(440 / 320, 1);
  await p.getByRole('button', { name: 'Stiker matahari' }).click(); const k = (await p.locator('.sunting').boundingBox())!, s = (await p.locator('.sunting [data-benda]').boundingBox())!; await p.mouse.move(s.x + s.width / 2, s.y + s.height / 2); await p.mouse.down(); await p.mouse.move(k.x + k.width * 0.9, k.y + k.height / 2, { steps: 6 }); await p.mouse.up(); await tersimpan(p);
  expect(Number((await p.locator('.sunting [data-benda]').getAttribute('transform'))!.match(/translate\(([\d.]+)/)![1])).toBeGreaterThan(330);
  await halamanBaru(p, 'Kolase'); await judul(p, 'Diputar', '2026-07-03'); expect(await bentuk()).toBeCloseTo(320 / 440, 1); await p.getByRole('button', { name: 'Mendatar' }).click(); expect(await bentuk()).toBeCloseTo(440 / 320, 1); await expect(p.locator('.sunting')).toContainText('Diputar'); await tersimpan(p); await p.reload(); await expect(p.locator('.sunting')).toContainText('Diputar'); expect(await bentuk()).toBeCloseTo(440 / 320, 1);
  await p.goto('./#/buku'); expect((await ukuran(p, 'PDF isi')).hal[0]).toEqual([420, 148]); await p.goto('./#/cetak'); await p.reload(); expect((await ukuran(p, 'Simpan PDF')).hal).toEqual([[297, 210]]);
});
