import id from '../bahasa/id.json';
import en from '../bahasa/en.json';
import { t } from '../bahasa';
import { idBaru } from '../model/baku';
import { daftarHalaman, daftarJurnal, simpanJurnal } from './gudang';

const AWAL = [['jurnal.harian', '#d9274b', 'hati'], ['jurnal.liburan', '#7cbdec', 'bintang'], ['jurnal.bacaan', '#ffd95a', 'ceri']] as const;
/** Mengisi rak yang masih kosong dengan tiga jurnal. Jurnal bawaan yang belum diubah pemakai mengikuti bahasa yang dipilih. */
export async function siapkanJurnal() {
  const ada = await daftarJurnal();
  if (!ada.length && !(await daftarHalaman()).length) { for (const [i, [n, warna, stiker]] of AWAL.entries()) await simpanJurnal({ id: idBaru(), nama: t(n), warna, stiker, dibuat: Date.now() + i }); return; }
  for (const j of ada) { const a = AWAL.find(([n, warna, stiker]) => j.warna === warna && j.stiker === stiker && [id[n], en[n]].includes(j.nama)); if (a && j.nama !== t(a[0])) await simpanJurnal({ ...j, nama: t(a[0]) }); }
}
