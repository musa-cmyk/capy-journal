import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { namaGudang } from '../akun/akun';
import { idBaru } from '../model/baku';
import type { Foto, Halaman, Jurnal } from '../model/tipe';

export interface Skema extends DBSchema {
  jurnal: { key: string; value: Jurnal };
  halaman: { key: string; value: Halaman; indexes: { jurnal: string } };
  foto: { key: string; value: Foto };
}
const HARI = 864e5;
let janji: Promise<IDBPDatabase<Skema>> | null = null;
export const bukaGudang = () => (janji ??= openDB<Skema>(namaGudang(), 1, {
  upgrade(db) {
    db.createObjectStore('jurnal', { keyPath: 'id' });
    db.createObjectStore('halaman', { keyPath: 'id' }).createIndex('jurnal', 'jurnalId');
    db.createObjectStore('foto', { keyPath: 'id' });
  },
  terminated() { janji = null; },
}).catch((e) => { janji = null; throw e; }));
export async function tutupGudang() { if (janji) (await janji).close(); janji = null; }

const terbaru = (a: Halaman, b: Halaman) => b.tanggal.localeCompare(a.tanggal) || b.dibuat - a.dibuat;
export const semuaHalaman = async () => (await bukaGudang()).getAll('halaman');
export const ambilHalaman = async (id: string) => (await bukaGudang()).get('halaman', id);
export const daftarHalaman = async (jurnalId?: string) => (jurnalId ? await (await bukaGudang()).getAllFromIndex('halaman', 'jurnal', jurnalId) : await semuaHalaman()).filter((h) => !h.dibuang && h.jenis !== 'sampul').sort(terbaru);
export const daftarSampul = async () => (await semuaHalaman()).filter((h) => !h.dibuang && h.jenis === 'sampul').sort((a, b) => b.diubah - a.diubah);
export const daftarSampah = async () => (await semuaHalaman()).filter((h) => h.dibuang).sort((a, b) => b.dibuang! - a.dibuang!);

/** `diubahTerakhir` adalah versi yang terakhir dibaca. Jika di gudang sudah ada versi lain, tidak ada yang ditimpa. */
export async function simpanHalaman(h: Halaman, diubahTerakhir: number): Promise<{ hasil: 'ok' | 'bentrok'; diubah: number }> {
  const tx = (await bukaGudang()).transaction('halaman', 'readwrite');
  const lama = await tx.store.get(h.id);
  if (lama && lama.diubah !== diubahTerakhir) { await tx.done; return { hasil: 'bentrok', diubah: lama.diubah }; }
  const diubah = Math.max(Date.now(), (lama?.diubah ?? 0) + 1);
  await tx.store.put({ ...h, diubah });
  await tx.done;
  return { hasil: 'ok', diubah };
}
async function tandai(id: string, dibuang?: number) {
  const tx = (await bukaGudang()).transaction('halaman', 'readwrite');
  const h = await tx.store.get(id);
  if (h) { const { dibuang: _, ...sisa } = h; await tx.store.put({ ...sisa, ...(dibuang ? { dibuang } : {}), diubah: Math.max(Date.now(), h.diubah + 1) }); }
  await tx.done;
}
export const buang = (id: string) => tandai(id, Date.now());
export const pulihkan = (id: string) => tandai(id);
export const hapusSelamanya = async (id: string) => (await bukaGudang()).delete('halaman', id);

export const daftarJurnal = async () => (await (await bukaGudang()).getAll('jurnal')).sort((a, b) => a.dibuat - b.dibuat);
export const simpanJurnal = async (j: Jurnal) => void (await (await bukaGudang()).put('jurnal', j));
export async function hapusJurnal(id: string) {
  for (const h of await daftarHalaman(id)) await buang(h.id);
  await (await bukaGudang()).delete('jurnal', id);
}
export const ambilFoto = async (id: string) => (await bukaGudang()).get('foto', id);
export async function simpanFoto(blob: Blob, lebar: number, tinggi: number) {
  const id = idBaru();
  await (await bukaGudang()).put('foto', { id, blob, lebar, tinggi, dibuat: Date.now() });
  return id;
}
export const fotoDipakai = (h: Pick<Halaman, 'benda' | 'bidang'>) => [...h.benda.flatMap((b) => (b.jenis === 'foto' ? [b.fotoId, ...(b.asli ? [b.asli] : [])] : [])), ...Object.values(h.bidang).flatMap((v) => (v.startsWith('foto:') ? [v.slice(5)] : []))];
/** Sampah lewat 30 hari dihapus. Foto yang tidak dipakai halaman mana pun dihapus setelah sehari. */
export async function bersihkanSampah(sekarang = Date.now()) {
  const tx = (await bukaGudang()).transaction(['halaman', 'foto'], 'readwrite');
  const dipakai = new Set<string>();
  for (const h of await tx.objectStore('halaman').getAll()) {
    if (h.dibuang && sekarang - h.dibuang > 30 * HARI) await tx.objectStore('halaman').delete(h.id);
    else fotoDipakai(h).forEach((f) => dipakai.add(f));
  }
  for (const f of await tx.objectStore('foto').getAll()) if (!dipakai.has(f.id) && sekarang - f.dibuat > HARI) await tx.objectStore('foto').delete(f.id);
  await tx.done;
}
