import { expect, test } from '@playwright/test';
import { alat, halamanBaru, kertas, letak, masuk, seret, tersimpan, titik } from './alat';

test.beforeEach(async ({ page }) => { await masuk(page); });

test('menempel, menyeret, batal, ulang, dan tetap ada setelah dimuat ulang', async ({ page: p }) => {
  await halamanBaru(p);
  await p.getByRole('button', { name: 'Stiker bintang' }).click();
  const a = await letak(p);
  await seret(p, await titik(p, a.x, a.y), await titik(p, a.x + 60, a.y - 90));
  const b = await letak(p);
  expect(b.x).toBeCloseTo(a.x + 60, 0); expect(b.y).toBeCloseTo(a.y - 90, 0);
  await p.getByRole('button', { name: 'Batalkan' }).click(); expect((await letak(p)).x).toBeCloseTo(a.x, 0);
  await p.getByRole('button', { name: 'Ulangi' }).click(); expect((await letak(p)).x).toBeCloseTo(b.x, 0);
  await tersimpan(p); await p.reload();
  await expect(p.locator('.sunting [data-benda]')).toHaveCount(1); expect((await letak(p)).y).toBeCloseTo(b.y, 0);
});
test('gagang mengubah ukuran dan memutar; papan ketik memindahkan dan menghapus', async ({ page: p }) => {
  await halamanBaru(p);
  await p.getByRole('button', { name: 'Stiker hati' }).click();
  const a = await letak(p), g = (await p.locator('[data-gagang]').boundingBox())!, d = [g.x + g.width / 2, g.y + g.height / 2] as const, k = await titik(p, a.x, a.y);
  const w0 = (await p.locator('.sunting [data-benda] rect').first().getAttribute('width'))!;
  await seret(p, d, [k[0] - (d[1] - k[1]) * 1.5, k[1] + (d[0] - k[0]) * 1.5]);
  expect(Number(await p.locator('.sunting [data-benda] rect').first().getAttribute('width'))).toBeCloseTo(Number(w0) * 1.5, -1);
  expect(Math.abs((((await letak(p)).putar - a.putar + 540) % 360) - 180)).toBeGreaterThan(80);
  await p.locator('.sunting').hover(); await p.evaluate(() => (document.activeElement as HTMLElement)?.blur());
  await p.keyboard.press('ArrowRight'); expect((await letak(p)).x).toBeCloseTo(a.x + 2, 1);
  await p.keyboard.press('Delete'); await expect(p.locator('.sunting [data-benda]')).toHaveCount(0);
  await p.keyboard.press('Control+z'); await expect(p.locator('.sunting [data-benda]')).toHaveCount(1);
});
test('menulis di kotak template dalam bahasa Arab, Jepang, dan emoji', async ({ page: p }) => {
  await halamanBaru(p, 'Kolase');
  await p.mouse.click(...(await titik(p, 100, 360)));
  await p.locator('#isi-kotak').fill('Halo مرحبا 今日 👩‍👧');
  await p.locator('dialog').getByRole('button', { name: 'Selesai' }).click();
  await expect(kertas(p)).toContainText('مرحبا');
  await alat(p, 'Info'); await p.getByRole('textbox', { name: 'Judul halaman' }).fill('Hari baik'); await tersimpan(p);
  await p.getByRole('button', { name: 'Selesai', exact: true }).click();
  await expect(p.getByText('Hari baik').last()).toBeVisible();
});
test('menekan Kembali saat mengetik tidak menghilangkan tulisan', async ({ page: p }) => {
  await halamanBaru(p, 'Catatan hari ini');
  const alamat = p.url();
  await p.mouse.click(...(await titik(p, 160, 320)));
  await p.locator('textarea').fill('belum sempat ditutup');
  await p.goBack(); await p.waitForTimeout(300); await p.goto(alamat);
  await expect(kertas(p)).toContainText('belum sempat ditutup');
});
test('tulisan tempel yang kosong tidak tertinggal', async ({ page: p }) => {
  await halamanBaru(p); await alat(p, 'Tulis'); await p.getByRole('button', { name: 'Tambah tulisan' }).click();
  await p.locator('dialog').getByRole('button', { name: 'Selesai' }).click();
  await expect(p.locator('.sunting [data-benda]')).toHaveCount(0);
});
test('coretan dan pelacak suasana', async ({ page: p }) => {
  await halamanBaru(p); await alat(p, 'Coret');
  await seret(p, await titik(p, 60, 80), await titik(p, 220, 200));
  await expect(p.locator('.sunting [data-benda] path')).toHaveCount(1);
  const l = await letak(p); expect(l.x).toBeCloseTo(140, 0); expect(l.y).toBeCloseTo(140, 0);
  await halamanBaru(p, 'Pelacak suasana hati');
  const hari = p.locator('.sunting [data-hari="4"]'), kotak = (await hari.boundingBox())!;
  await p.mouse.click(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
  await expect(hari.locator('circle')).toHaveAttribute('fill', '#ffd95a');
});
test('foto diluruskan, lokasinya dibuang, dan berkas rusak ditolak', async ({ page: p }) => {
  await halamanBaru(p);
  await p.locator('[data-uji=foto]').setInputFiles('tests/e2e/berkas/miring.jpg');
  await expect(p.locator('.sunting [data-benda] image')).toHaveCount(1); await tersimpan(p);
  const f = await p.evaluate(async () => { const db: IDBDatabase = await new Promise((ok) => { const r = indexedDB.open('capy-journal'); r.onsuccess = () => ok(r.result); }); const [x] = await new Promise<any[]>((ok) => { const r = db.transaction('foto').objectStore('foto').getAll(); r.onsuccess = () => ok(r.result); }); return { w: x.lebar, h: x.tinggi, isi: new TextDecoder('latin1').decode(await x.blob.arrayBuffer()).includes('Exif') }; });
  expect(f).toEqual({ w: 300, h: 600, isi: false });
  await p.locator('[data-uji=foto]').setInputFiles('tests/e2e/berkas/bukan-gambar.jpg');
  await expect(p.locator('.kabar')).toContainText('tidak bisa dibuka');
});
test('dua tab: versi kedua menjadi salinan, tidak ada yang tertimpa', async ({ page: p, context }) => {
  await halamanBaru(p); await tersimpan(p);
  const q = await context.newPage(); await q.goto(p.url());
  await p.getByRole('button', { name: 'Stiker pita' }).click(); await tersimpan(p);
  await q.getByRole('button', { name: 'Stiker kue' }).click();
  await expect(q.locator('.kabar')).toContainText('disimpan sebagai salinan', { timeout: 6000 });
  await q.getByRole('button', { name: 'Stiker bulan' }).click(); await tersimpan(q);
  await q.goto('./#/'); await q.goto(p.url().replace(/#.*/, '#/cetak'));
  await expect(q.locator('.kisi-pilih button')).toHaveCount(2);
});
test('penyimpanan penuh: diberi tahu, dicoba lagi, isi tidak hilang', async ({ page: p }) => {
  await halamanBaru(p); await tersimpan(p);
  await p.evaluate(() => { const asli = IDBObjectStore.prototype.put; (window as any).pulih = () => { IDBObjectStore.prototype.put = asli; }; IDBObjectStore.prototype.put = () => { throw new DOMException('penuh', 'QuotaExceededError'); }; });
  await p.getByRole('button', { name: 'Stiker ceri' }).click();
  await expect(p.getByRole('alert')).toContainText('belum tersimpan');
  await p.evaluate(() => (window as any).pulih()); await expect(p.getByRole('alert')).toHaveCount(0, { timeout: 8000 });
  await p.reload(); await expect(p.locator('.sunting [data-benda]')).toHaveCount(1);
});
test('buang ke Sampah lalu pulihkan', async ({ page: p }) => {
  await halamanBaru(p); await alat(p, 'Info'); await p.getByRole('button', { name: 'Buang seluruh halaman' }).click();
  await p.locator('dialog .kaki').getByRole('button', { name: 'Buang seluruh halaman' }).click();
  await expect(p.getByText('Jurnal ini masih kosong.')).toBeVisible();
  await p.goto('./#/sampah'); await p.getByRole('button', { name: 'Pulihkan' }).click(); await expect(p.getByText('Sampah kosong.')).toBeVisible();
  await p.goto('./#/cetak'); await expect(p.locator('.kisi-pilih button')).toHaveCount(1);
});
test('beberapa stiker bisa ditempel berturut-turut, lalu diatur', async ({ page: p }) => {
  await halamanBaru(p);
  for (const n of ['pita', 'ceri', 'awan']) await p.getByRole('button', { name: `Stiker ${n}` }).click();
  await expect(p.locator('.sunting [data-benda]')).toHaveCount(3);
  await p.getByRole('button', { name: 'Atur', exact: true }).click(); await p.getByRole('button', { name: 'Gandakan' }).click();
  await expect(p.locator('.sunting [data-benda]')).toHaveCount(4);
});
test('alat Hapus: hanya bagian yang dipilih yang hilang, dari kertas maupun daftar', async ({ page: p }) => {
  await halamanBaru(p, 'Kolase');
  await p.mouse.click(...(await titik(p, 100, 360))); await p.locator('textarea').fill('jangan hilang'); await p.locator('dialog').getByRole('button', { name: 'Selesai' }).click();
  for (const n of ['kue', 'kaktus']) await p.getByRole('button', { name: `Stiker ${n}` }).click();
  await alat(p, 'Hapus'); await expect(p.getByRole('button', { name: 'Hapus 0 bagian' })).toBeDisabled();
  await p.mouse.click(...(await titik(p, 272, 102))); await p.mouse.click(...(await titik(p, 60, 200)));
  await p.locator('.isi-alat .lapisan button').first().click();
  await p.getByRole('button', { name: 'Hapus 3 bagian' }).click();
  await expect(p.locator('.sunting [data-benda]')).toHaveCount(1); await expect(p.locator('.sunting [data-kotak=foto1]')).toHaveCount(0); await expect(p.locator('.sunting [data-hiasan="s:0"]')).toHaveCount(0);
  await expect(kertas(p)).toContainText('jangan hilang'); await expect(p.locator('.sunting [data-kotak]')).toHaveCount(4);
  await tersimpan(p); await p.reload(); await expect(p.locator('.sunting [data-kotak=foto1]')).toHaveCount(0);
  await alat(p, 'Hapus'); await p.getByRole('button', { name: 'Munculkan lagi' }).click(); await expect(p.locator('.sunting [data-kotak=foto1]')).toHaveCount(1);
});
test('di jurnal, hanya halaman yang dipilih yang dibuang', async ({ page: p }) => {
  for (const j of ['Satu', 'Dua', 'Tiga']) { await halamanBaru(p); await alat(p, 'Info'); await p.getByRole('textbox', { name: 'Judul halaman' }).fill(j); await tersimpan(p); await p.getByRole('button', { name: 'Selesai', exact: true }).click(); await expect(p.getByText(j)).toBeVisible(); }
  await p.getByRole('button', { name: 'Pilih halaman yang mau dibuang' }).click(); await p.getByRole('button', { name: 'Dua' }).click();
  await p.getByRole('button', { name: 'Buang 1 halaman' }).click(); await p.locator('dialog .kaki').getByRole('button', { name: 'Buang 1 halaman' }).click();
  await expect(p.getByText('2 halaman', { exact: true })).toBeVisible(); await expect(p.getByText('Satu')).toBeVisible(); await expect(p.getByText('Tiga')).toBeVisible(); await expect(p.getByText('Dua')).toHaveCount(0);
});
