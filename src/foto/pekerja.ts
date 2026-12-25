import * as ort from 'onnxruntime-web/wasm';

ort.env.wasm.numThreads = 1;
let sesi: { nama: string; s: ort.InferenceSession } | null = null;
/** Menjalankan satu model di luar jalur tampilan supaya layar tidak macet. */
onmessage = async (e: MessageEvent<{ nama: string; model: ArrayBuffer; mesin: ArrayBuffer; isi: Float32Array; ukuran: number[] }>) => {
  try {
    const { nama, model, mesin, isi, ukuran } = e.data;
    if (sesi?.nama !== nama) { ort.env.wasm.wasmBinary ??= mesin; await sesi?.s.release(); sesi = null; sesi = { nama, s: await ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] }) }; }
    const k = (await sesi.s.run({ [sesi.s.inputNames[0]!]: new ort.Tensor('float32', isi, ukuran) }))[sesi.s.outputNames[0]!]!, y = Float32Array.from(k.data as Float32Array);
    postMessage({ isi: y, ukuran: [...k.dims] }, { transfer: [y.buffer] });
  } catch (g) { postMessage({ gagal: String(g) }); }
};
