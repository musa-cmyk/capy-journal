// Memotret aplikasi yang sedang berjalan untuk README: npx vite build --mode tanpa --outDir dist-uji/tanpa, npx vite preview --outDir dist-uji/tanpa --port 4181, lalu npm run potret
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { ADEGAN } from '../src/gambar/data-adegan.ts';

const URL_APL = 'http://localhost:4181/capy-journal/', KE = 'docs/gambar';
mkdirSync(KE, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const alat = await (await b.newContext()).newPage();
const jpg = async (svg: string) => { await alat.setViewportSize({ width: 720, height: 720 }); await alat.setContent(`<style>body{margin:0}svg{display:block;width:720px}</style><svg viewBox="0 0 120 120">${svg}</svg>`); return (await alat.screenshot({ type: 'jpeg', quality: 88 })).toString('base64'); };
const foto = { teh: await jpg(ADEGAN.teh), laut: await jpg(ADEGAN.laut), buku: await jpg(ADEGAN.buku) };

let n = 0;
const benda = (jenis: string, x: number, y: number, lebar: number, putar: number, isi: object) => ({ id: `b${n++}`, jenis, x, y, lebar, putar, ...isi });
const halaman = (id: string, jurnalId: string, tanggal: string, susunan: string, tema: string, latar: string, judul: string, bidang: object, isi: object[]) => ({ v: 1, id, jurnalId, tanggal, susunan, tema, latar, judul, kertas: 'tema', bidang, benda: isi, polos: false, dibuat: Date.parse(tanggal), diubah: Date.parse(tanggal) });
const sampul = (id: string, susunan: string, tema: string, judul: string, bidang: object, isi: object[], alas?: object) => ({ ...halaman(id, 'sampul', '2026-12-01', susunan, tema, 'kotak', judul, bidang, isi), jenis: 'sampul', ...(alas ? { alas } : {}) });
const data = {
  jurnal: [{ id: 'j1', nama: 'Harian', warna: '#d9274b', stiker: 'hati', dibuat: 1 }, { id: 'j2', nama: 'Liburan', warna: '#7cbdec', stiker: 'bintang', dibuat: 2 }, { id: 'j3', nama: 'Bacaan', warna: '#ffd95a', stiker: 'ceri', dibuat: 3 }],
  halaman: [
    sampul('s1', 'sampulMaskot', 'piknik', 'Tahun yang ramai', { nama: 'Nara' }, [benda('maskot', 160, 262, 214, 0, { hewan: 'capy' })]), sampul('s2', 'sampulLabel', 'laut', 'Libur panjang', { sub: 'pantai dan gunung', nama: 'Nara' }, [], { warna: '#a987d6', motif: '#ffffff', pola: 'titik' }),
    halaman('h1', 'j1', '2026-12-20', 'kolase', 'piknik', 'kotak', 'Minggu pelan', { foto1: 'foto:teh', foto1ket: 'teh jam tiga', teks1: 'Tidak ke mana-mana. Cuma baca, tidur siang, dan mi rebus.', teks2: 'Besok mau bangun lebih pagi.', nota1: 'teh\nmelati habis' }, [benda('stiker', 282, 300, 48, 12, { nama: 'kopi' }), benda('maskot', 150, 392, 84, 0, { hewan: 'kelinci' })]),
    halaman('h2', 'j2', '2026-12-18', 'kartupos', 'laut', 'awan', 'Asin, silau, senang', { foto1: 'foto:laut', foto1ket: 'payung merah', teks1: 'Pulang bawa pasir di sandal dan satu kerang yang bolong.' }, [benda('stiker', 56, 40, 56, -10, { nama: 'matahari' })]),
    halaman('h3', 'j3', '2026-12-16', 'bacaan', 'malam', 'malam', 'Dibaca sebelum tidur', { foto1: 'foto:buku', foto1ket: 'bab tiga', teks1: 'hal. 1 sampai 86, lalu ketiduran', teks2: 'Tokohnya keras kepala. Mirip aku. Besok lanjut bab empat.' }, []),
    halaman('h5', 'j2', '2026-12-19', 'kosong', 'piknik', 'awan', 'Tempelan hari ini', {}, [benda('foto', 108, 120, 168, -5, { fotoId: 'laut', bingkai: 'film', rasio: 1 }), benda('foto', 232, 250, 132, 5, { fotoId: 'teh', bingkai: 'perangko', rasio: 1 }), benda('washi', 120, 36, 96, -8, { pola: 8 }), benda('washi', 236, 178, 84, 6, { pola: 12 }), benda('teks', 84, 290, 124, -4, { isi: 'jangan lupa bahagia', huruf: 'caveat', ukuran: 25, warna: '#3a1a2c', nota: { bentuk: 'kotak', warna: '#ffd95a' } }), benda('teks', 226, 78, 110, 4, { isi: 'liburan!', huruf: 'pacifico', ukuran: 24, warna: '#d9274b', nota: { bentuk: 'awan', warna: '#ffc2d0' } }), benda('stiker', 60, 392, 62, -8, { nama: 'kupu' }), benda('maskot', 214, 388, 96, 0, { hewan: 'capy' })]),
    halaman('h4', 'j1', '2026-12-14', 'suasana', 'matcha', 'kelopak', 'Warna Desember', { suasana: '0021301420', teks1: 'Paling sering kuning. Lumayan, ya.' }, []),
  ],
};
async function buka(lebar: number, tinggi: number, setelan: object = {}): Promise<Page> {
  const c = await b.newContext({ viewport: { width: lebar, height: tinggi }, deviceScaleFactor: 2, locale: 'id-ID', serviceWorkers: 'block' }), p = await c.newPage();
  await p.goto(URL_APL); await p.waitForSelector('#nama');
  await p.evaluate(async ({ data, foto, setelan }) => {
    const db: IDBDatabase = await new Promise((ok) => { const r = indexedDB.open('capy-journal'); r.onsuccess = () => ok(r.result); });
    const blob = await Promise.all(Object.entries(foto).map(async ([id, f]) => ({ id, lebar: 720, tinggi: 720, dibuat: Date.now(), blob: await (await fetch(`data:image/jpeg;base64,${f}`)).blob() })));
    const tx = db.transaction(['jurnal', 'halaman', 'foto'], 'readwrite');
    tx.objectStore('jurnal').clear(); data.jurnal.forEach((x) => tx.objectStore('jurnal').put(x)); data.halaman.forEach((x) => tx.objectStore('halaman').put(x)); blob.forEach((x) => tx.objectStore('foto').put(x));
    await new Promise((ok) => { tx.oncomplete = ok; });
    localStorage.setItem('capy-journal:setelan', JSON.stringify({ nama: 'Nara', sudahMulai: true, gerak: false, buku: { depan: 's1' }, ...setelan }));
  }, { data, foto, setelan });
  await p.reload(); await p.waitForTimeout(500);
  return p;
}
const layar: Record<string, Buffer> = {};
const ke = async (p: Page, rute: string) => { await p.goto(`${URL_APL}#/${rute}`); await p.waitForTimeout(700); };
const potret = async (p: Page, nama: string) => { await p.evaluate(() => (document.activeElement as HTMLElement)?.blur()); layar[nama] = await p.screenshot(); };
const hp = await buka(390, 800);
await potret(hp, 'beranda'); await ke(hp, 'template'); await potret(hp, 'template');
await ke(hp, 'halaman/h1'); { const k = (await hp.locator('.sunting [data-benda]').first().boundingBox())!; await hp.mouse.click(k.x + k.width / 2, k.y + k.height / 2); } await hp.waitForTimeout(200); await potret(hp, 'editor');
await ke(hp, 'halaman/h5'); await hp.locator('.deret-alat').getByRole('button', { name: 'Sticky note' }).click(); await hp.waitForTimeout(200); await potret(hp, 'tempelan'); await ke(hp, 'sampul'); await potret(hp, 'sampul'); await ke(hp, 'buku'); for (let i = 0; i < 4; i++) { await hp.getByRole('button', { name: 'Balik halaman' }).click(); await hp.waitForTimeout(150); } await hp.waitForTimeout(400); await potret(hp, 'buku'); await ke(hp, 'template'); await hp.getByRole('button', { name: 'Mendatar' }).click(); await hp.waitForTimeout(300); await potret(hp, 'mendatar'); await ke(hp, 'cetak/h1'); await potret(hp, 'cetak'); await ke(hp, 'maskot'); await potret(hp, 'maskot');
const gelap = await buka(390, 800, { tema: 'malam', maskot: 'kucing' }); await potret(gelap, 'malam'); await ke(gelap, 'halaman/h2'); await potret(gelap, 'laut');
const laptop = await buka(1280, 780); await ke(laptop, 'halaman/h2'); await potret(laptop, 'laptop');

const data64 = (x: Buffer) => `data:image/png;base64,${x.toString('base64')}`, huruf = readFileSync('node_modules/@fontsource-variable/dynapuff/files/dynapuff-latin-wght-normal.woff2').toString('base64'), rapi = readFileSync('node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2').toString('base64');
const GAYA = `<style>@font-face{font-family:D;src:url(data:font/woff2;base64,${huruf});font-weight:400 700}@font-face{font-family:J;src:url(data:font/woff2;base64,${rapi});font-weight:200 800}*{box-sizing:border-box}body{margin:0;font-family:J;color:#3a1429}.hp{border:9px solid #3a1429;border-radius:44px;overflow:hidden;background:#fff}.hp img{display:block;width:100%}.kotak{background-color:#fff1f5;background-image:linear-gradient(90deg,rgba(247,127,155,.3) 50%,transparent 50%),linear-gradient(rgba(247,127,155,.3) 50%,transparent 50%);background-size:64px 64px}</style>`;
async function susun(nama: string, w: number, h: number, isi: string, mutu = 0.86) {
  await alat.setViewportSize({ width: w, height: h }); await alat.setContent(GAYA + isi); await alat.evaluate(() => document.fonts.ready); await alat.waitForTimeout(200);
  const png = (await alat.screenshot({ omitBackground: true })).toString('base64');
  const webp = await alat.evaluate(async ({ png, mutu }) => { const g = new Image(); g.src = `data:image/png;base64,${png}`; await g.decode(); const k = document.createElement('canvas'); k.width = g.width; k.height = g.height; k.getContext('2d')!.drawImage(g, 0, 0); return k.toDataURL('image/webp', mutu).split(',')[1]!; }, { png, mutu });
  const isiBerkas = Buffer.from(webp, 'base64'); writeFileSync(`${KE}/${nama}.webp`, isiBerkas); console.log(nama, Math.round(isiBerkas.length / 1024), 'KB');
}
const hpGambar = (n: string, gaya: string) => `<div class="hp" style="${gaya}"><img src="${data64(layar[n]!)}"></div>`;
await susun('banner', 1280, 640, `<div class="kotak" style="width:1280px;height:640px;border-radius:36px;overflow:hidden;position:relative"><div style="position:absolute;left:64px;top:150px;width:520px"><img src="data:image/svg+xml;base64,${readFileSync('public/ikon.svg').toString('base64')}" style="width:128px"><div style="font:700 72px/1 D;margin:26px 0 18px">Capy Journal</div><div style="font-size:27px;font-weight:600;line-height:1.35">Jurnal yang kamu hias sendiri, dengan stiker, foto, dan musik latar.</div></div>${hpGambar('editor', 'position:absolute;left:640px;top:44px;width:300px;transform:rotate(-4deg)')}${hpGambar('beranda', 'position:absolute;left:940px;top:84px;width:300px;transform:rotate(5deg)')}</div>`);
for (const [n, w] of [['beranda', 390], ['template', 390], ['editor', 390], ['cetak', 390], ['malam', 390], ['maskot', 390], ['laut', 390], ['tempelan', 390], ['sampul', 390], ['buku', 390], ['mendatar', 390]] as const) await susun(n, w + 18, 818, hpGambar(n, `width:${w + 18}px`));
await susun('laptop', 1280, 800, `<div style="border:10px solid #3a1429;border-radius:22px;overflow:hidden"><img src="${data64(layar.laptop!)}" style="display:block;width:1260px"></div>`);
await susun('tombol-buka', 420, 96, `<div style="width:420px;height:96px;border-radius:48px;background:#c81e4a;color:#fff;font:700 32px/96px D;text-align:center">Buka aplikasi</div>`);
await b.close();
