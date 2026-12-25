import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { alat, halamanBaru, masuk, tersimpan } from './alat';

const RUTE = ['', 'template', 'cetak', 'lainnya', 'tema', 'maskot', 'bahasa', 'suasana', 'cadangan', 'sampah'];
test('musik menyala pada sentuhan pertama, bisa dimatikan, dan pilihannya diingat', async ({ page: p }) => {
  const musik = () => p.evaluate(() => document.documentElement.dataset.musik);
  await p.goto('./'); await expect(p.getByRole('textbox')).toBeVisible(); expect(await musik()).toBe('mati');
  await masuk(p); expect(await musik()).toBe('piknik');
  await p.goto('./#/suasana'); await p.getByRole('button', { name: 'Hujan' }).click(); expect(await musik()).toBe('hujan');
  await p.getByRole('switch', { name: 'Musik latar' }).click(); expect(await musik()).toBe('mati');
  await p.reload(); await p.getByRole('switch', { name: 'Efek suara' }).click(); expect(await musik()).toBe('mati');
});
test('semua layar tidak bergeser ke samping dan tombolnya cukup besar, di 360 dan 1440 px, dalam dua bahasa', async ({ page: p }) => {
  await masuk(p); await halamanBaru(p, 'Kolase'); await tersimpan(p); const editor = p.url().split('#/')[1]!;
  for (const b of ['Bahasa Indonesia', 'English']) {
    await p.goto('./#/bahasa'); await p.getByRole('button', { name: b }).click();
    for (const [w, h] of [[360, 640], [1440, 900]] as const) {
      await p.setViewportSize({ width: w, height: h });
      for (const r of [...RUTE, editor]) {
        await p.goto(`./#/${r}`); await p.waitForTimeout(120);
        const m = await p.evaluate(() => ({ geser: document.documentElement.scrollWidth - innerWidth, kecil: [...document.querySelectorAll('button,a,select,input:not([type=range]):not([hidden])')].filter((e) => { const k = e.getBoundingClientRect(), g = getComputedStyle(e); return k.width > 0 && g.pointerEvents !== 'none' && g.opacity !== '0' && !e.closest('p,.saklar') && (k.width < 43.5 || k.height < 43.5); }).map((e) => e.outerHTML.slice(0, 90)) }));
        expect(m, `${b} ${w} ${r}`).toEqual({ geser: 0, kecil: [] });
      }
    }
  }
});
test('cadangan bisa dipulihkan di perangkat lain; berkas rusak tidak mengubah apa pun', async ({ page: p, browser, baseURL }) => {
  await masuk(p); await halamanBaru(p); await p.locator('[data-uji=foto]').setInputFiles('tests/e2e/berkas/miring.jpg'); await expect(p.locator('.sunting image')).toHaveCount(1); await tersimpan(p);
  await p.goto('./#/cadangan'); const unduh = p.waitForEvent('download'); await p.getByRole('button', { name: 'Buat cadangan' }).click();
  const jalur = await (await unduh).path();
  const c = await browser.newContext({ baseURL, locale: 'id-ID' }), q = await c.newPage(); await masuk(q, 'Baru'); await q.goto('./#/cadangan');
  await q.locator('[data-uji=cadangan]').setInputFiles('tests/e2e/berkas/bukan-gambar.jpg'); await expect(q.locator('.kabar')).toContainText('tidak berubah');
  await q.locator('[data-uji=cadangan]').setInputFiles({ name: 'c.zip', mimeType: 'application/zip', buffer: readFileSync(jalur) }); await expect(q.locator('.kabar')).toContainText('1 halaman ditambahkan');
  await q.goto('./#/cetak'); await expect(q.locator('.kisi-pilih image')).toHaveCount(1); await c.close();
});
test('PDF F4 berukuran tepat dan cetak memakai lembar khusus', async ({ page: p }) => {
  await masuk(p); await halamanBaru(p, 'Kolase'); await tersimpan(p); await p.goto('./#/cetak'); await p.getByRole('button', { name: 'F4' }).click();
  const unduh = p.waitForEvent('download', { timeout: 30_000 }); await p.getByRole('button', { name: 'Simpan PDF' }).click();
  const isi = readFileSync(await (await unduh).path()); expect(isi.length).toBeGreaterThan(50_000);
  await p.evaluate(() => { window.print = () => { document.documentElement.dataset.cetak = 'ya'; }; }); await p.getByRole('button', { name: 'Cetak', exact: true }).click();
  await expect(p.locator('html')).toHaveAttribute('data-cetak', 'ya'); 
  const hasil = await p.pdf({ preferCSSPageSize: true, printBackground: true });
  const { PDFDocument } = await import('pdf-lib');
  for (const d of [isi, hasil]) { const x = await PDFDocument.load(d); expect(x.getPageCount()).toBe(1); const u = x.getPage(0).getSize(); expect((u.width / 72) * 25.4).toBeCloseTo(215, 0); expect((u.height / 72) * 25.4).toBeCloseTo(330, 0); }
});
test.describe(() => {
test.use({ serviceWorkers: 'allow' });
test('tetap berjalan tanpa internet setelah dibuka sekali, termasuk PDF', async ({ page: p, context }) => {
  await masuk(p); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true); await p.reload(); await expect(p.getByRole('heading', { level: 1 })).toContainText('Nara');
  await halamanBaru(p, 'Kolase'); await tersimpan(p); await p.goto('./#/cetak'); const unduh = p.waitForEvent('download', { timeout: 30_000 }); await p.getByRole('button', { name: 'Simpan PDF' }).click(); await unduh;
});
});
test('ganti tema, maskot, dan tema template', async ({ page: p }) => {
  await masuk(p); await p.goto('./#/tema'); await p.getByRole('button', { name: 'Malam' }).click(); await expect(p.locator('html')).toHaveCSS('--latar', '#2a1638');
  await p.getByRole('button', { name: 'Buat sendiri' }).click(); await p.getByRole('button', { name: 'Garis' }).click(); await p.reload(); await expect(p.getByRole('button', { name: 'Garis' })).toHaveAttribute('aria-pressed', 'true');
  await p.goto('./#/maskot'); await p.getByRole('button', { name: 'Kucing' }).click(); await expect(p.getByRole('button', { name: 'Kucing' }).last()).toHaveAttribute('aria-pressed', 'true');
  await halamanBaru(p, 'Kolase'); await alat(p, 'Tema'); await p.locator('.isi-alat').getByRole('button', { name: 'Matcha' }).click(); await expect(p.locator('.isi-alat').getByRole('button', { name: 'Matcha' })).toHaveAttribute('aria-pressed', 'true');
});
test('gerak dan suara tetap mati setelah dimuat ulang; kurangi gerakan menghentikan latar', async ({ page: p }) => {
  const latar = p.locator('.latar');
  await masuk(p); await expect(latar).toHaveCSS('animation-play-state', 'running');
  await p.goto('./#/suasana'); await p.getByRole('switch', { name: 'Latar bergerak' }).click(); await p.getByRole('switch', { name: 'Efek suara' }).click(); await p.reload();
  await expect(latar).toHaveCSS('animation-play-state', 'paused'); await expect(p.getByRole('switch', { name: 'Efek suara' })).not.toBeChecked();
  await p.getByRole('switch', { name: 'Latar bergerak' }).click(); await p.emulateMedia({ reducedMotion: 'reduce' }); await expect(latar).toHaveCSS('animation-name', 'none');
});
test.describe(() => {
test.use({ locale: 'en-US' });
test('jurnal awal mengikuti bahasa yang dipilih di layar sambutan', async ({ page: p }) => {
  await p.goto('./'); await p.getByRole('button', { name: 'Indonesia' }).click(); await masuk2(p);
  await expect(p.locator('.sampul span')).toHaveText(['Harian', 'Liburan', 'Bacaan']);
});
});
const masuk2 = async (p: import('@playwright/test').Page) => { await p.getByRole('textbox').fill('Nara'); await p.getByRole('button', { name: 'Mulai menghias' }).click(); };
