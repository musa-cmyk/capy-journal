import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { namaGudang } from '../akun/akun';
import { idBaru } from '../model/baku';

export type LaguMilik = { id: string; nama: string; blob: Blob; dibuat: number };
interface Skema extends DBSchema { lagu: { key: string; value: LaguMilik } }
export const BATAS_LAGU = 40 * 1024 * 1024;
let janji: Promise<IDBPDatabase<Skema>> | null = null;
// Gudang terpisah supaya karya tidak ikut terpengaruh.
const buka = () => (janji ??= openDB<Skema>(`${namaGudang()}-lagu`, 1, { upgrade: (db) => void db.createObjectStore('lagu', { keyPath: 'id' }) }).catch((e) => { janji = null; throw e; }));
const bisaDiputar = (b: Blob) => new Promise<boolean>((ok) => {
  const a = new Audio(), url = URL.createObjectURL(b), selesai = (v: boolean) => { clearTimeout(jam); a.removeAttribute('src'); URL.revokeObjectURL(url); ok(v); }, jam = setTimeout(() => selesai(false), 10_000);
  a.preload = 'metadata'; a.onloadedmetadata = () => selesai(a.duration > 0.5); a.onerror = () => selesai(false); a.src = url;
});
export const daftarLagu = async () => (await (await buka()).getAll('lagu')).sort((a, b) => a.dibuat - b.dibuat);
export const ambilLagu = async (id: string) => (await buka()).get('lagu', id);
export const hapusLagu = async (id: string) => (await buka()).delete('lagu', id);
/** Menyimpan berkas lagu. Gagal dengan pesan 'besar' atau 'format'. */
export async function tambahLagu(f: File): Promise<LaguMilik> {
  if (f.size > BATAS_LAGU) throw new Error('besar');
  if (!(await bisaDiputar(f))) throw new Error('format');
  const l = { id: idBaru(), nama: f.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Musik', blob: new Blob([await f.arrayBuffer()], { type: f.type || 'audio/mpeg' }), dibuat: Date.now() };
  await (await buka()).put('lagu', l);
  return l;
}
