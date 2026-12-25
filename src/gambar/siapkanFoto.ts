const MAKS = 2400;
/** Mengecilkan foto, meluruskan arahnya, dan membuang data tambahan seperti lokasi. */
export async function siapkanFoto(berkas: Blob): Promise<{ blob: Blob; lebar: number; tinggi: number }> {
  let g: ImageBitmap;
  try { g = await createImageBitmap(berkas, { imageOrientation: 'from-image' }); } catch { throw new Error('foto'); }
  const k = Math.min(1, MAKS / Math.max(g.width, g.height)), lebar = Math.max(1, Math.round(g.width * k)), tinggi = Math.max(1, Math.round(g.height * k));
  const kanvas = document.createElement('canvas');
  kanvas.width = lebar; kanvas.height = tinggi;
  const c = kanvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.drawImage(g, 0, 0, lebar, tinggi);
  g.close();
  const png = berkas.type === 'image/png' || berkas.type === 'image/webp';
  const blob = await new Promise<Blob | null>((ok) => kanvas.toBlob(ok, png ? 'image/png' : 'image/jpeg', 0.9));
  if (!blob) throw new Error('foto');
  return { blob, lebar, tinggi };
}
