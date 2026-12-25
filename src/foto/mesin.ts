import mesinUrl from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';

const MODEL = { 'silueta.onnx': 44_173_029, 'u2netp.onnx': 4_574_861, 'tulisan.onnx': 8_066_518 }, MESIN = 14_848_852, GUDANG = 'capy-journal-alat-1';
export type NamaModel = keyof typeof MODEL;
export type Maju = (persen: number | null) => void;
const lengkap = (a: string) => new URL(a, document.baseURI).href, modelUrl = (m: NamaModel) => lengkap(`${import.meta.env.BASE_URL}model/${m}`);
const gudang = async () => { try { return await caches.open(GUDANG); } catch { return null; } };
/** Apakah alatnya sudah ada di perangkat, jadi tidak perlu mengunduh lagi. */
export const sudahAda = async (m: NamaModel) => { const g = await gudang(); return !!g && !!(await g.match(modelUrl(m))) && !!(await g.match(lengkap(mesinUrl))); };
async function ambil(url: string, maju: (n: number) => void): Promise<ArrayBuffer> {
  const g = await gudang(), ada = await g?.match(url);
  if (ada) return ada.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error('unduh');
  const baca = r.body.getReader(), potongan: Uint8Array[] = [];
  let n = 0;
  for (;;) { const { done, value } = await baca.read(); if (done) break; potongan.push(value); n += value.length; maju(n); }
  const isi = await new Blob(potongan as BlobPart[]).arrayBuffer();
  await g?.put(url, new Response(isi.slice(0), { headers: { 'content-type': 'application/octet-stream' } })).catch(() => {});
  return isi;
}
let pekerja: Worker | null = null, antre: Promise<unknown> = Promise.resolve();
/** Menjalankan model di perangkat. `maju` menerima persen unduhan, lalu null saat mulai menghitung. */
export function jalankan(nama: NamaModel, isi: Float32Array, ukuran: number[], maju: Maju = () => {}): Promise<{ isi: Float32Array; ukuran: number[] }> {
  const p = antre.then(async () => {
    const total = MODEL[nama] + MESIN, dapat = [0, 0], lapor = (i: number) => (n: number) => { dapat[i] = n; maju(Math.min(99, Math.floor(((dapat[0]! + dapat[1]!) / total) * 100))); };
    const [model, mesin] = await Promise.all([ambil(modelUrl(nama), lapor(0)), ambil(lengkap(mesinUrl), lapor(1))]);
    maju(null);
    pekerja ??= new Worker(new URL('./pekerja.ts', import.meta.url), { type: 'module' });
    const w = pekerja;
    return new Promise<{ isi: Float32Array; ukuran: number[] }>((ok, gagal) => {
      const batal = (x: string) => { w.terminate(); pekerja = null; gagal(new Error(x)); }, jam = setTimeout(() => batal('lama'), 120_000);
      w.onmessage = (e) => { clearTimeout(jam); if (e.data.isi) ok(e.data); else batal(e.data.gagal); };
      w.onerror = (e) => { clearTimeout(jam); batal(e.message); };
      w.postMessage({ nama, model, mesin, isi, ukuran }, [model, mesin, isi.buffer]);
    });
  });
  antre = p.catch(() => {});
  return p;
}
export const kanvas = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
