// Membuat ikon aplikasi dari gambar maskot: npx vite-node alat/buat-ikon.mts, atau lihat "ikon" di package.json.
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { maskotSvg } from '../src/gambar/maskot.ts';

const isi = (skala: number) => `<rect width="100" height="100" fill="#ffc2d0"/><rect y="74" width="100" height="26" fill="#43122a" opacity=".1"/><g transform="translate(${50 - 43 * skala} ${51 - 43 * skala}) scale(${(86 * skala) / 240})">${maskotSvg('capy')}</g>`;
const svg = (skala: number, bulat: boolean) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><clipPath id="b"><rect width="100" height="100" rx="${bulat ? 23 : 0}"/></clipPath></defs><g clip-path="url(#b)">${isi(skala)}</g></svg>`;
writeFileSync('public/ikon.svg', svg(1, true) + '\n');
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }), p = await b.newPage();
for (const [nama, u, skala, bulat] of [['ikon-180', 180, 1, false], ['ikon-192', 192, 1, true], ['ikon-512', 512, 1, true], ['ikon-maskable-512', 512, 0.78, false]] as const) {
  await p.setViewportSize({ width: u, height: u });
  await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block;width:${u}px}</style>${svg(skala, bulat)}`);
  await p.screenshot({ path: `public/${nama}.png`, omitBackground: true });
}
await b.close();
