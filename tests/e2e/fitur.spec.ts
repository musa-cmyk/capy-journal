import { expect, test, type Page } from '@playwright/test';
import { alat, halamanBaru, masuk, seret, tersimpan, titik } from './alat';

test.beforeEach(async ({ page }) => { await masuk(page); });
const benda = (p: Page) => p.locator('.sunting [data-benda]');
/** Foto uji buatan sendiri: sosok merah tegak di depan langit dan bukit. */
const sosok = (p: Page) => p.evaluate(async () => { const k = document.createElement('canvas'); k.width = 600; k.height = 450; const c = k.getContext('2d')!; c.fillStyle = '#9fd3ee'; c.fillRect(0, 0, 600, 450); c.fillStyle = '#7ea889'; c.beginPath(); c.moveTo(0, 330); c.lineTo(180, 210); c.lineTo(400, 340); c.lineTo(600, 250); c.lineTo(600, 450); c.lineTo(0, 450); c.fill(); c.fillStyle = '#8a4b2a'; c.beginPath(); c.arc(300, 130, 52, 0, 7); c.fill(); c.fillStyle = '#c81e4a'; c.beginPath(); c.roundRect(225, 180, 150, 230, 40); c.fill(); return k.toDataURL('image/jpeg', 0.92).split(',')[1]!; });

test('semua karya bisa digeser di beranda, yang paling depan dibuka saat diketuk', async ({ page: p }) => {
  for (const j of ['Satu', 'Dua', 'Tiga']) { await halamanBaru(p); await alat(p, 'Info'); await p.getByRole('textbox', { name: 'Judul halaman' }).fill(j); await tersimpan(p); await p.getByRole('button', { name: 'Selesai', exact: true }).click(); await expect(p.getByText(j)).toBeVisible(); }
  await p.goto('./#/'); const ket = p.locator('.ket-rak'); await expect(ket).toContainText('Tiga'); await expect(ket).toContainText('1 dari 3');
  await p.locator('.jalur').hover(); await p.mouse.wheel(230, 0); await expect(ket).toContainText('Dua');
  await p.getByRole('button', { name: 'Berikutnya' }).click(); await expect(ket).toContainText('Satu'); await expect(ket).toContainText('3 dari 3');
  await p.getByRole('button', { name: 'Buka Satu' }).click(); await expect(p.locator('.sunting')).toBeVisible(); await alat(p, 'Info'); await expect(p.getByRole('textbox', { name: 'Judul halaman' })).toHaveValue('Satu');
});
test('foto dipotong dan diberi bingkai', async ({ page: p }) => {
  await halamanBaru(p); await p.locator('[data-uji=foto]').setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(await sosok(p), 'base64') });
  await p.getByRole('button', { name: 'Sunting foto' }).click(); await p.locator('.sunting-foto').getByRole('button', { name: '1:1' }).click(); await p.getByRole('button', { name: 'Pakai' }).click(); await expect(p.locator('.sunting-foto')).toHaveCount(0);
  const u = await p.locator('.sunting [data-benda] image').evaluate((e: SVGImageElement) => [e.width.baseVal.value, e.height.baseVal.value]); expect(u[0]).toBeCloseTo(u[1]!, 0);
  for (const b of ['Perangko', 'Film', 'Album', 'Renda']) { await p.locator('.kisi-gaya').getByRole('button', { name: b }).click(); await expect(p.locator('.sunting [data-benda] image')).toHaveCount(1); }
  await tersimpan(p); await p.reload(); await expect(p.locator('.sunting [data-benda] image')).toHaveCount(1);
});
test('latar dihapus di perangkat, diberi garis putus-putus, dirapikan, dan tetap ada setelah dimuat ulang', async ({ page: p }) => {
  test.setTimeout(150_000);
  const keluar: string[] = []; p.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !/^(blob|data):/.test(r.url())) keluar.push(r.url()); });
  await halamanBaru(p); await p.locator('[data-uji=foto]').setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(await sosok(p), 'base64') });
  await p.getByRole('button', { name: 'Sunting foto' }).click(); const d = p.locator('.sunting-foto'); await d.getByRole('button', { name: 'Hapus latar', exact: true }).click(); await d.getByRole('button', { name: 'Hemat kuota' }).click(); await d.getByRole('button', { name: 'Hapus latarnya' }).click();
  await expect(p.locator('.mode-kuas')).toBeVisible({ timeout: 90_000 });
  const alfa = (x: number, y: number) => d.locator('canvas').evaluate((k: HTMLCanvasElement, [a, b]) => k.getContext('2d')!.getImageData(k.width * a!, k.height * b!, 1, 1).data[3]!, [x, y]);
  expect(await alfa(0.5, 0.65)).toBeGreaterThan(200); expect(await alfa(0.05, 0.1)).toBeLessThan(40); expect(await alfa(0.95, 0.9)).toBeLessThan(80);
  const k = (await d.locator('canvas').boundingBox())!; await p.mouse.click(k.x + k.width / 2, k.y + k.height * 0.65); expect(await alfa(0.5, 0.65)).toBe(0); await d.getByRole('button', { name: 'Batalkan' }).click(); expect(await alfa(0.5, 0.65)).toBeGreaterThan(200);
  await d.getByRole('button', { name: 'Pakai' }).click(); await expect(d).toHaveCount(0); await expect(p.locator('.sunting [data-benda] path[stroke-dasharray]')).toHaveCount(1);
  await p.locator('.kisi-gaya').getByRole('button', { name: 'Cahaya' }).click(); await tersimpan(p); await p.reload(); await expect(p.locator('.sunting [data-benda] image')).toHaveCount(1); await expect(p.locator('.sunting [data-benda] path')).toHaveCount(5); expect(keluar).toEqual([]);
});
test('sticky note, pilihan huruf, dan washi baru ikut masuk PDF', async ({ page: p }) => {
  await halamanBaru(p, 'Kolase'); await alat(p, 'Sticky note'); await p.getByRole('button', { name: 'Hati', exact: true }).click(); await p.locator('dialog textarea').fill('sayang kamu'); await p.locator('.pilih-huruf').getByRole('button', { name: 'Pacifico' }).click(); await p.locator('dialog').getByRole('button', { name: 'Selesai' }).click();
  await expect(benda(p).locator('g[font-family*=Pacifico]')).toContainText('sayang'); await alat(p, 'Tulis');
  await p.mouse.click(...(await titik(p, 100, 360))); await p.locator('#isi-kotak').fill('huruf lain'); await p.locator('.pilih-huruf').getByRole('button', { name: 'Caveat' }).click(); await p.locator('dialog').getByRole('button', { name: 'Selesai' }).click();
  await expect(p.locator('[data-kotak=teks2] g[font-family*=Caveat]')).toContainText('huruf lain');
  await alat(p, 'Washi'); await expect(p.locator('.isi-alat .kisi-stiker button')).toHaveCount(24); await p.getByRole('button', { name: 'Pita washi 9', exact: true }).click(); await tersimpan(p);
  await p.goto('./#/cetak'); const u = p.waitForEvent('download', { timeout: 30_000 }); await p.getByRole('button', { name: 'Simpan PDF' }).click(); await u;
});
test('penghapus dengan ukuran yang diatur, bisa dikembalikan', async ({ page: p }) => {
  await halamanBaru(p); await p.getByRole('button', { name: 'Stiker matahari' }).click(); await alat(p, 'Penghapus'); await p.getByRole('slider', { name: 'Ukuran penghapus' }).fill('40');
  await seret(p, await titik(p, 90, 190), await titik(p, 180, 190)); const topeng = p.locator('.sunting [data-benda] mask polyline'); await expect(topeng).toHaveCount(1);
  const r = await topeng.evaluate((e) => Number(e.getAttribute('stroke-width'))); expect(r).toBeCloseTo(40, 0);
  await alat(p, 'Lapisan'); await p.locator('.isi-alat .lapisan li button').first().click(); await p.getByRole('button', { name: 'Kembalikan yang terhapus' }).click(); await expect(topeng).toHaveCount(0);
});
test('coretan dibaca menjadi teks dan menggantikan coretannya', async ({ page: p }) => {
  test.setTimeout(120_000); await halamanBaru(p); await alat(p, 'Coret');
  const busur = (cx: number, cy: number, r: number, a: number, z: number) => Array.from({ length: 14 }, (_, i) => { const s = ((a + ((z - a) * i) / 13) * Math.PI) / 180; return [cx + r * Math.cos(s), cy + r * Math.sin(s)]; });
  for (const g of [[[60, 40], [60, 90]], [[60, 90], [60, 72], ...busur(70, 72, 10, 180, 360), [80, 90]], [...busur(107, 78, 11, 330, -30), [117, 66], [117, 90]], [[134, 40], [134, 90]], busur(161, 78, 11, -90, 275)]) { await p.mouse.move(...(await titik(p, g[0]![0]!, g[0]![1]!))); await p.mouse.down(); for (const q of g.slice(1)) await p.mouse.move(...(await titik(p, q[0]!, q[1]!)), { steps: 2 }); await p.mouse.up(); }
  await expect(benda(p)).toHaveCount(5); await p.getByRole('button', { name: 'Jadikan teks' }).click(); const h = p.locator('dialog textarea'); await expect(h).toHaveValue(/halo/i, { timeout: 60_000 });
  await p.getByRole('button', { name: 'Ganti coretannya' }).click(); await expect(benda(p)).toHaveCount(1); await expect(benda(p)).toContainText(/halo/i); await p.getByRole('button', { name: 'Batalkan' }).click(); await expect(benda(p)).toHaveCount(5);
});
test('lapisan dipindah dengan menahan lalu menggeser; ketukan biasa hanya memilih', async ({ page: p }) => {
  await halamanBaru(p); for (const s of ['pita', 'ceri', 'awan']) await p.getByRole('button', { name: `Stiker ${s}` }).click(); await alat(p, 'Lapisan');
  const id = () => p.locator('.isi-alat [data-lapisan]').evaluateAll((e) => e.map((x) => x.getAttribute('data-lapisan'))), awal = await id(), k = (await p.locator('.isi-alat [data-lapisan]').first().boundingBox())!;
  await p.mouse.move(k.x + 60, k.y + 20); await p.mouse.down(); await p.waitForTimeout(400); await p.mouse.move(k.x + 60, k.y + 20 + k.height * 2.1, { steps: 8 }); await p.mouse.up();
  await expect.poll(id).toEqual([awal[1], awal[2], awal[0]]); await expect(benda(p).first()).toHaveAttribute('data-benda', awal[0]!);
  await p.locator('.isi-alat [data-lapisan] button').first().click(); await expect(p.getByRole('button', { name: 'Gandakan' })).toBeVisible();
});
