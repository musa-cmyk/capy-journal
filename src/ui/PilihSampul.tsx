import { t } from '../bahasa';
import type { Halaman } from '../model/tipe';
import { daftarSampul } from '../simpan/gudang';
import { Ikon } from './Ikon';
import { useMuat } from './dasar';
import { KartuHalaman } from './halaman';

/** Deretan sampul milik pemakai. `awal` adalah pilihan pertama, bisa berupa sampul otomatis. */
export function PilihSampul({ nilai, ubah, otomatis }: { nilai: string; ubah: (id: string) => void; otomatis?: Halaman }) {
  const [daftar] = useMuat(daftarSampul, []);
  const kini = daftar && !daftar.some((s) => s.id === nilai) ? '' : nilai;
  return (
    <div className="pilih-sampul">
      <button type="button" aria-pressed={!kini} onClick={() => ubah('')}>{otomatis ? <KartuHalaman halaman={otomatis} kunci={`po${otomatis.id}`} /> : <span className="kosong"><Ikon n="tutup" /></span>}<b>{t(otomatis ? 'sampul.otomatis' : 'sampul.tanpa')}</b></button>
      {daftar?.map((s) => <button type="button" key={s.id} aria-pressed={kini === s.id} aria-label={s.judul || t('tanpaJudul')} onClick={() => ubah(s.id)}><KartuHalaman halaman={s} kunci={`ps${s.id}`} /><b>{s.judul || t('tanpaJudul')}</b></button>)}
      <a href="#/sampul"><span className="kosong"><Ikon n="tambah" /></span><b>{t('sampul.buat')}</b></a>
    </div>
  );
}
