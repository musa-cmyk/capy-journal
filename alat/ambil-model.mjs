// Mengunduh model penghapus latar (U-2-Net, lisensi Apache-2.0) dari rilis rembg ke public/model. Isinya dicocokkan dengan sidik di bawah.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const SIDIK = { 'silueta.onnx': '75da6c8d2f8096ec743d071951be73b4a8bc7b3e51d9a6625d63644f90ffeedb', 'u2netp.onnx': '309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8' };
const sidik = (b) => createHash('sha256').update(b).digest('hex');
mkdirSync('public/model', { recursive: true });
for (const [nama, benar] of Object.entries(SIDIK)) {
  const ke = `public/model/${nama}`;
  if (existsSync(ke) && sidik(readFileSync(ke)) === benar) continue;
  const r = await fetch(`https://github.com/danielgatis/rembg/releases/download/v0.0.0/${nama}`);
  if (!r.ok) throw new Error(`${nama}: ${r.status}`);
  const b = Buffer.from(await r.arrayBuffer());
  if (sidik(b) !== benar) throw new Error(`${nama}: isi berkas tidak cocok dengan sidiknya`);
  writeFileSync(ke, b);
  console.log(nama, b.length);
}
