import { t } from '../bahasa';
import { idBaru } from '../model/baku';
import { daftarHalaman, daftarJurnal, simpanJurnal } from './gudang';

/** Mengisi rak yang masih kosong dengan tiga jurnal, memakai bahasa yang sedang dipilih. */
export async function siapkanJurnal() {
  if ((await daftarJurnal()).length || (await daftarHalaman()).length) return;
  const awal = [['jurnal.harian', '#d9274b', 'hati'], ['jurnal.liburan', '#7cbdec', 'bintang'], ['jurnal.bacaan', '#ffd95a', 'ceri']] as const;
  for (const [i, [n, warna, stiker]] of awal.entries()) await simpanJurnal({ id: idBaru(), nama: t(n), warna, stiker, dibuat: Date.now() + i });
}
