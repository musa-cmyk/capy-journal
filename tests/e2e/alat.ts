import { expect, type Page } from '@playwright/test';
export async function masuk(p: Page, nama = 'Nara') {
  await p.goto('./');
  await p.getByRole('textbox').fill(nama);
  await p.getByRole('button', { name: /Mulai menghias|Start decorating/ }).click();
  await expect(p.getByRole('heading', { level: 1 })).toContainText(nama);
}
export async function halamanBaru(p: Page, template = 'Halaman kosong') {
  await p.goto('./#/template');
  await p.getByRole('button', { name: template === 'Halaman kosong' ? 'Mulai dari halaman kosong' : template }).last().click();
  await expect(p.getByRole('group', { name: 'Kertas jurnal' })).toBeVisible();
}
export const kertas = (p: Page) => p.locator('.sunting');
export const alat = (p: Page, n: string) => p.locator('.deret-alat').getByRole('button', { name: n, exact: true }).click();
export const tersimpan = (p: Page) => expect(p.locator('.status')).toHaveText('Tersimpan', { timeout: 8000 });
export async function titik(p: Page, x: number, y: number) { const k = (await kertas(p).boundingBox())!; return [k.x + (x / 320) * k.width, k.y + (y / 440) * k.height] as const; }
export async function seret(p: Page, dari: readonly [number, number], ke: readonly [number, number]) { await p.mouse.move(...dari); await p.mouse.down(); await p.mouse.move((dari[0] + ke[0]) / 2, (dari[1] + ke[1]) / 2, { steps: 4 }); await p.mouse.move(...ke, { steps: 4 }); await p.mouse.up(); }
export const letak = async (p: Page, i = 0) => { const m = (await p.locator('.sunting [data-benda]').nth(i).getAttribute('transform'))!.match(/translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/)!; return { x: +m[1]!, y: +m[2]!, putar: +m[3]! }; };
