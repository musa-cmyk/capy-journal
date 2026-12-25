import { useState } from 'react';
import { t, tanggalPanjang } from '../bahasa';
import { daftarHalaman, daftarJurnal, hapusJurnal, simpanJurnal } from '../simpan/gudang';
import { Ikon } from '../ui/Ikon';
import { Kepala, pergi, Tanya, TombolIkon, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';
import { FormJurnal } from './Beranda';

export function LayarJurnal({ id }: { id: string }) {
  const [buka, atur] = useState<'ubah' | 'hapus' | ''>('');
  const [d, segarkan] = useMuat(async () => ({ j: (await daftarJurnal()).find((x) => x.id === id), halaman: await daftarHalaman(id) }), [id]);
  if (!d) return <main className="layar" />;
  if (!d.j) return <main className="layar"><Kepala judul={t('beranda.rak')} ke="/" /></main>;
  return (
    <main className="layar">
      <Kepala judul={d.j.nama} ke="/" kanan={<><TombolIkon ikon="ubah" label={t('jurnal.ubah')} onClick={() => atur('ubah')} /><TombolIkon ikon="hapus" label={t('hapus')} onClick={() => atur('hapus')} /></>} />
      <p className="di-latar">{d.halaman.length ? t('jurnal.jumlah', { n: d.halaman.length }) : t('jurnal.kosong')}</p>
      <div className="kisi-halaman">
        <a className="halaman-baru" href={`#/template/${id}`}><Ikon n="tambah" u={34} />{t('beranda.baru')}</a>
        {d.halaman.map((h) => <a key={h.id} href={`#/halaman/${h.id}`} className="kartu-halaman"><KartuHalaman halaman={h} /><strong>{h.judul || t('tanpaJudul')}</strong><span>{tanggalPanjang(h.tanggal)}</span></a>)}
      </div>
      {buka === 'ubah' && <FormJurnal awal={d.j} tutup={() => atur('')} simpan={(j) => void simpanJurnal(j).then(segarkan)} />}
      {buka === 'hapus' && <Tanya pesan={t('jurnal.hapusTanya', { nama: d.j.nama })} ya={t('hapus')} tutup={() => atur('')} jalankan={() => void hapusJurnal(id).then(() => pergi('/'))} />}
    </main>
  );
}
