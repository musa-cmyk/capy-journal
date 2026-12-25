import gaegu from '@fontsource/gaegu/files/gaegu-latin-700-normal.woff2?url';
import dynapuff from '@fontsource-variable/dynapuff/files/dynapuff-latin-wght-normal.woff2?url';
import dynapuffExt from '@fontsource-variable/dynapuff/files/dynapuff-latin-ext-wght-normal.woff2?url';
import jakarta from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import jakartaExt from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2?url';
import caveat from '@fontsource/caveat/files/caveat-latin-600-normal.woff2?url';
import patrick from '@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff2?url';
import indie from '@fontsource/indie-flower/files/indie-flower-latin-400-normal.woff2?url';
import shadows from '@fontsource/shadows-into-light/files/shadows-into-light-latin-400-normal.woff2?url';
import kalam from '@fontsource/kalam/files/kalam-latin-400-normal.woff2?url';
import mali from '@fontsource/mali/files/mali-latin-500-normal.woff2?url';
import playpen from '@fontsource/playpen-sans/files/playpen-sans-latin-500-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-500-normal.woff2?url';
import amatic from '@fontsource/amatic-sc/files/amatic-sc-latin-700-normal.woff2?url';
import dancing from '@fontsource/dancing-script/files/dancing-script-latin-600-normal.woff2?url';
import pacifico from '@fontsource/pacifico/files/pacifico-latin-400-normal.woff2?url';
import mesin from '@fontsource/special-elite/files/special-elite-latin-400-normal.woff2?url';
import { createElement } from 'react';
import { TINGGI, LEBAR, type Halaman, type HurufTeks } from '../model/tipe';
import { ambilFoto, fotoDipakai } from '../simpan/gudang';
import { HalamanSvg } from './HalamanSvg';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122', EXT = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1EFF,U+20A0-20AB,U+20AD-20C0';
const keData = (b: Blob) => new Promise<string>((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => gagal(r.error); r.readAsDataURL(b); });
type Berkas = [nama: string, url: string, tebal: string, rentang?: string];
const BERKAS: Record<HurufTeks, Berkas[]> = {
  tangan: [['Gaegu', gaegu, '700', LATIN]], gembul: [['DynaPuff Variable', dynapuff, '400 700', LATIN], ['DynaPuff Variable', dynapuffExt, '400 700', EXT]], rapi: [['Plus Jakarta Sans Variable', jakarta, '200 800', LATIN], ['Plus Jakarta Sans Variable', jakartaExt, '200 800', EXT]],
  caveat: [['Caveat', caveat, '600']], patrick: [['Patrick Hand', patrick, '400']], indie: [['Indie Flower', indie, '400']], shadows: [['Shadows Into Light', shadows, '400']], kalam: [['Kalam', kalam, '400']], mali: [['Mali', mali, '500']], playpen: [['Playpen Sans', playpen, '500']], fredoka: [['Fredoka', fredoka, '500']], amatic: [['Amatic SC', amatic, '700']], dancing: [['Dancing Script', dancing, '600']], pacifico: [['Pacifico', pacifico, '400']], mesin: [['Special Elite', mesin, '400']],
};
const sudah = new Map<string, Promise<string>>();
const satuHuruf = ([n, u, w, r]: Berkas) => { let p = sudah.get(u); if (!p) { p = fetch(u).then((x) => x.blob()).then(keData).then((d) => `@font-face{font-family:'${n}';font-weight:${w};src:url(${d}) format('woff2')${r ? `;unicode-range:${r}` : ''}}`); p.catch(() => sudah.delete(u)); sudah.set(u, p); } return p; };
// Gambar SVG tidak bisa memakai huruf milik halaman web, jadi huruf yang dipakai halaman ini ikut dimasukkan.
const gayaHuruf = async (h: Halaman) => (await Promise.all([...new Set<HurufTeks>(['tangan', 'gembul', 'rapi', ...Object.values(h.hurufKotak ?? {}), ...h.benda.flatMap((b) => (b.jenis === 'teks' ? [b.huruf] : []))])].flatMap((x) => BERKAS[x] ?? []).map(satuHuruf))).join('');

export async function keKanvas(h: Halaman, lebarPx: number): Promise<HTMLCanvasElement> {
  const [{ renderToStaticMarkup }, css] = await Promise.all([import('react-dom/server'), gayaHuruf(h)]);
  const foto = new Map<string, string>();
  for (const id of fotoDipakai(h)) { const f = await ambilFoto(id); if (f) foto.set(id, await keData(f.blob)); }
  const w = Math.round(lebarPx), t = Math.round((w * TINGGI) / LEBAR);
  const svg = renderToStaticMarkup(createElement(HalamanSvg, { halaman: h, foto: (id: string) => foto.get(id) })).replace('width="100%"', `width="${w}" height="${t}"`).replace('<defs>', `<style>${css}</style><defs>`);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const g = new Image();
    g.src = url;
    await g.decode();
    const k = document.createElement('canvas');
    k.width = w; k.height = t;
    const c = k.getContext('2d')!;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, t);
    c.drawImage(g, 0, 0, w, t);
    return k;
  } finally { URL.revokeObjectURL(url); }
}
export async function keGambar(h: Halaman, lebarPx: number, tipe: 'image/jpeg' | 'image/png' = 'image/jpeg'): Promise<Blob> {
  const k = await keKanvas(h, lebarPx);
  return new Promise((ok, gagal) => k.toBlob((b) => (b ? ok(b) : gagal(new Error('gambar'))), tipe, 0.93));
}
