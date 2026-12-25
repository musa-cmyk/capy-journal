import { expect, test, type Page } from '@playwright/test';

const HARI = /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu), \d{1,2} \w+ \d{4}$/;
/** Google tiruan: tombolnya langsung mengirim tanda masuk untuk akun yang dipilih. */
async function google(p: Page, o: { sub?: string; nama?: string; aud?: string; mati?: boolean } = {}) {
  await p.context().unroute('https://accounts.google.com/**').catch(() => {});
  await p.context().route('https://accounts.google.com/**', (r) => (o.mati ? r.abort() : r.fulfill({ contentType: 'text/javascript', headers: { 'cache-control': 'no-store' }, body: `
    let k; const b=(o)=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=/g,'');
    window.google={accounts:{id:{initialize:(o)=>{k=o},renderButton:(e)=>{const t=document.createElement('button');t.textContent='Masuk dengan Google';t.style.height='44px';t.onclick=()=>k.callback({credential:'a.'+b({aud:${o.aud ? `'${o.aud}'` : 'k.client_id'},iss:'https://accounts.google.com',exp:Date.now()/1000+3600,nonce:k.nonce,sub:'${o.sub ?? '111'}',name:'${o.nama ?? 'Nara Ayu'}',given_name:'${(o.nama ?? 'Nara').split(' ')[0]}',email:'contoh@gmail.com'})+'.c'});e.append(t)}}}};` })));
}
const masukGoogle = (p: Page) => p.getByRole('button', { name: 'Masuk dengan Google' }).click();
const kolase = (p: Page) => p.locator('.kisi-halaman').getByRole('button', { name: 'Kolase' }).click();

test('tamu bisa melihat-lihat tetapi tidak bisa membuat; setelah masuk bisa', async ({ page: p }) => {
  await google(p); await p.goto('./'); await expect(p.getByRole('textbox')).toHaveCount(0);
  await p.getByRole('button', { name: 'Lihat-lihat dulu' }).click();
  await expect(p.locator('.hari-ini')).toHaveText(HARI);
  await p.getByRole('button', { name: 'Jurnal baru' }).click(); await expect(p.getByRole('dialog', { name: 'Masuk untuk membuat karya' })).toBeVisible(); await p.keyboard.press('Escape');
  await p.goto('./#/template'); await kolase(p);
  await expect(p.getByRole('dialog', { name: 'Masuk untuk membuat karya' })).toBeVisible(); expect(p.url()).toContain('#/template');
  await masukGoogle(p); await expect(p.getByRole('dialog')).toHaveCount(0);
  await kolase(p); await expect(p.locator('.sunting')).toBeVisible();
  await p.goto('./#/'); await expect(p.getByRole('heading', { level: 1 })).toHaveText('Hai, Nara'); await p.reload(); await expect(p.getByRole('heading', { level: 1 })).toHaveText('Hai, Nara');
  await p.goto('./#/lainnya'); await expect(p.getByText('contoh@gmail.com')).toBeVisible();
});
test('karya tiap akun terpisah, dan tamu tidak melihat karya siapa pun setelah keluar', async ({ page: p }) => {
  await google(p); await p.goto('./'); await masukGoogle(p); await p.waitForSelector('.rak'); await p.goto('./#/template'); await kolase(p); await expect(p.locator('.status')).toHaveText('Tersimpan'); const alamat = p.url();
  const keluar = async () => { await p.goto('./#/lainnya'); await p.getByRole('button', { name: 'Keluar' }).click(); await p.locator('dialog .kaki').getByRole('button', { name: 'Keluar' }).click(); await p.waitForFunction(() => !localStorage.getItem('capy-journal:akun')); };
  await keluar(); await p.getByRole('button', { name: 'Lihat-lihat dulu' }).click(); await p.goto(alamat); await expect(p.getByText('Halaman ini tidak ditemukan.')).toBeVisible();
  const ganti = async (sub: string, nama: string) => { await google(p, { sub, nama }); await p.goto('./#/lainnya'); await p.reload(); await p.getByRole('button', { name: 'Masuk', exact: true }).click(); await masukGoogle(p); await p.waitForFunction((x) => localStorage.getItem('capy-journal:akun')?.includes(x), sub); };
  await ganti('222', 'Sari'); await p.goto('./#/'); await expect(p.getByRole('heading', { level: 1 })).toHaveText('Hai, Sari'); await expect(p.getByRole('button', { name: 'Buat halaman pertama' })).toBeVisible();
  await keluar(); await ganti('111', 'Nara');
  await p.goto(alamat); await expect(p.locator('.sunting')).toBeVisible();
});
test('karya yang dibuat sebelum ada akun tetap ada: dikunci dulu, terbuka setelah masuk', async ({ page: p }) => {
  await google(p); await p.goto('./'); await p.getByRole('button', { name: 'Lihat-lihat dulu' }).click(); await p.waitForSelector('.rak');
  await p.evaluate(async () => { const db: IDBDatabase = await new Promise((ok) => { const r = indexedDB.open('capy-journal'); r.onsuccess = () => ok(r.result); }); const t = db.transaction('halaman', 'readwrite'); t.objectStore('halaman').put({ v: 1, id: 'lama', jurnalId: 'x', judul: 'Karya lama', tanggal: '2026-12-25', tema: 'piknik', susunan: 'kolase', kertas: 'tema', latar: 'kotak', bidang: {}, benda: [], polos: false, dibuat: 1, diubah: 1 }); await new Promise((ok) => { t.oncomplete = ok; }); });
  await p.goto('./#/halaman/lama'); await expect(p.getByRole('heading', { name: 'Karya lama' })).toBeVisible(); await expect(p.locator('.sunting')).toHaveCount(0);
  await masukGoogle(p); await expect(p.locator('.sunting')).toBeVisible();
});
test('tanda masuk untuk aplikasi lain ditolak, dan tanpa internet ada pesan serta tombol coba lagi', async ({ page: p }) => {
  await google(p, { aud: 'lain' }); await p.goto('./'); await masukGoogle(p); await expect(p.getByRole('alert')).toContainText('Masuk tidak berhasil');
  await google(p, { mati: true }); await p.reload(); await expect(p.getByRole('alert')).toContainText('belum bisa dihubungi');
  await google(p); await p.getByRole('button', { name: 'Coba lagi' }).click(); await expect(p.getByRole('button', { name: 'Masuk dengan Google' })).toBeVisible();
});
test('layar masuk rapi di 360 px', async ({ page: p }) => {
  await google(p); await p.setViewportSize({ width: 360, height: 640 }); await p.goto('./'); await expect(p.getByRole('button', { name: 'Masuk dengan Google' })).toBeVisible();
  expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});
