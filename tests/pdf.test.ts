import { PDFDocument } from 'pdf-lib';
import { expect, test } from 'vitest';
import { buatPdf, lebarGambar } from '../src/cetak/pdf';
import { halamanBaru } from '../src/model/baku';

const JPG = Uint8Array.from(atob('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA='), (c) => c.charCodeAt(0));
const gambar = async () => new Blob([JPG], { type: 'image/jpeg' });
const h = () => halamanBaru({ jurnalId: 'j', susunan: 'kosong', tema: 'piknik' });

test.each([[210, 297], [215, 330], [100, 150], [297, 210]])('ukuran PDF %i x %i mm tepat', async (lebar, tinggi) => {
  const pdf = await PDFDocument.load(await (await buatPdf([h(), h(), h()], { lebar, tinggi, tepi: 10, jumlah: 2 }, () => {}, gambar)).arrayBuffer());
  expect(pdf.getPageCount()).toBe(2);
  const u = pdf.getPage(0).getSize();
  expect((u.width / 72) * 25.4).toBeCloseTo(lebar, 1);
  expect((u.height / 72) * 25.4).toBeCloseTo(tinggi, 1);
});
test('gambar 300 dpi dan tidak melebihi batas memori', () => {
  expect(lebarGambar(190)).toBe(2244);
  expect(lebarGambar(600)).toBe(3000);
});
