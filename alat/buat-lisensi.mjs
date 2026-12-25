// Mengumpulkan lisensi pustaka yang ikut terbawa di aplikasi: node alat/buat-lisensi.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const MODEL = `
## Model yang berjalan di perangkat

| Model | Kegunaan | Sumber | Lisensi |
|---|---|---|---|
| silueta.onnx, u2netp.onnx | Menghapus latar foto | U-2-Net oleh Xuebin Qin dkk., bentuk ONNX dari rembg oleh Daniel Gatis | Apache-2.0 |
| tulisan.onnx | Membaca coretan menjadi teks | PP-OCRv5 Latin oleh PaddlePaddle Authors, bentuk ONNX dari ppu-paddle-ocr-models | Apache-2.0 |

\`\`\`text
${readFileSync('/usr/share/common-licenses/Apache-2.0', 'utf8').trim()}
\`\`\`
`;
const mulai = [...Object.keys(JSON.parse(readFileSync('package.json')).dependencies), 'workbox-window'], sudah = new Map();
const telusuri = (n) => { const d = `node_modules/${n}`; if (sudah.has(n) || !existsSync(`${d}/package.json`)) return; const p = JSON.parse(readFileSync(`${d}/package.json`)); sudah.set(n, { v: p.version, l: p.license, teks: readdirSync(d).filter((f) => /^(licen[sc]e|copying)/i.test(f)).map((f) => readFileSync(`${d}/${f}`, 'utf8').trim())[0] ?? '' }); Object.keys(p.dependencies ?? {}).forEach(telusuri); };
mulai.forEach(telusuri);
const s = [...sudah].sort(([a], [b]) => a.localeCompare(b)), isi = `# Lisensi pustaka\n\nPustaka dan huruf berikut ikut terbawa di Capy Journal. Stiker, maskot, dan musiknya buatan sendiri.\n\n| Pustaka | Versi | Lisensi |\n|---|---|---|\n${s.map(([n, x]) => `| ${n} | ${x.v} | ${x.l} |`).join('\n')}\n\n${s.map(([n, x]) => `## ${n}\n\n\`\`\`text\n${x.teks || `Lisensi ${x.l}. Lihat https://www.npmjs.com/package/${n}`}\n\`\`\``).join('\n\n')}\n${MODEL}`;
writeFileSync('LISENSI-PUSTAKA.md', isi); writeFileSync('public/LISENSI-PUSTAKA.txt', isi);
console.log(s.map(([n, x]) => `${n} ${x.l} ${x.teks.length}`).join('\n'));
