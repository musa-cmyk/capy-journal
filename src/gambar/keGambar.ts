import gaegu from '@fontsource/gaegu/files/gaegu-latin-700-normal.woff2?url';
import dynapuff from '@fontsource-variable/dynapuff/files/dynapuff-latin-wght-normal.woff2?url';
import dynapuffExt from '@fontsource-variable/dynapuff/files/dynapuff-latin-ext-wght-normal.woff2?url';
import jakarta from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';
import jakartaExt from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2?url';
import { createElement } from 'react';
import { TINGGI, LEBAR, type Halaman } from '../model/tipe';
import { ambilFoto, fotoDipakai } from '../simpan/gudang';
import { HalamanSvg } from './HalamanSvg';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122', EXT = 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1EFF,U+20A0-20AB,U+20AD-20C0';
const keData = (b: Blob) => new Promise<string>((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => gagal(r.error); r.readAsDataURL(b); });
let gaya: Promise<string> | null = null;
// Gambar SVG tidak bisa memakai huruf milik halaman web, jadi hurufnya ikut dimasukkan.
const gayaHuruf = () => (gaya ??= Promise.all(([['Gaegu', gaegu, '700', LATIN], ['DynaPuff Variable', dynapuff, '400 700', LATIN], ['DynaPuff Variable', dynapuffExt, '400 700', EXT], ['Plus Jakarta Sans Variable', jakarta, '200 800', LATIN], ['Plus Jakarta Sans Variable', jakartaExt, '200 800', EXT]] as const)
  .map(async ([n, u, w, r]) => `@font-face{font-family:'${n}';font-weight:${w};src:url(${await keData(await (await fetch(u)).blob())}) format('woff2');unicode-range:${r}}`)).then((a) => a.join('')).catch((e) => { gaya = null; throw e; }));

export async function keKanvas(h: Halaman, lebarPx: number): Promise<HTMLCanvasElement> {
  const [{ renderToStaticMarkup }, css] = await Promise.all([import('react-dom/server'), gayaHuruf()]);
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
