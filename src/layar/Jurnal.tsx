import { useState } from 'react';
import { boleh } from '../akun/akun';
import { t, tanggalPanjang } from '../bahasa';
import { buang, daftarHalaman, daftarJurnal, daftarSampul, hapusJurnal, simpanJurnal } from '../simpan/gudang';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, pergi, Tanya, TombolIkon, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';
import { FormJurnal } from './Beranda';

export function LayarJurnal({ id }: { id: string }) {
  const [buka, atur] = useState<'ubah' | 'hapus' | 'buang' | ''>(''), [pilih, aturPilih] = useState<string[] | null>(null);
  const [d, segarkan] = useMuat(async () => ({ j: (await daftarJurnal()).find((x) => x.id === id), halaman: await daftarHalaman(id), sampul: await daftarSampul() }), [id]);
  if (!d) return <main className="layar" />;
  if (!d.j) return <main className="layar"><Kepala judul={t('beranda.rak')} ke="/" /></main>;
  const buangPilihan = async () => { const n = pilih!.length; for (const x of pilih!) await buang(x); bunyi('batal'); aturPilih(null); segarkan(); kabari(t('jurnal.dibuang', { n })); };
  return (
    <main className="layar">
      <Kepala judul={d.j.nama} ke="/" kanan={!pilih && <><TombolIkon ikon="ubah" label={t('jurnal.ubah')} onClick={() => boleh() && atur('ubah')} /><TombolIkon ikon="hapus" label={t('jurnal.pilih')} mati={!d.halaman.length} onClick={() => boleh() && aturPilih([])} /></>} />
      <p className="di-latar">{pilih ? t('jurnal.pilihInfo') : d.halaman.length ? t('jurnal.jumlah', { n: d.halaman.length }) : t('jurnal.kosong')}</p>
      <div className="kisi-halaman">
        {!pilih && <a className="halaman-baru" href={`#/template/${id}`}><Ikon n="tambah" u={34} />{t('beranda.baru')}</a>}
        {d.halaman.map((h) => {
          const s = d.sampul.find((x) => x.id === h.sampulId), isi = <><div className="bersampul"><KartuHalaman halaman={h} />{s && <span title={t('sampul.diHalaman')}><KartuHalaman halaman={s} kunci={`sb${h.id}`} /></span>}</div><strong>{h.judul || t('tanpaJudul')}</strong><span>{tanggalPanjang(h.tanggal)}</span></>, ada = pilih?.includes(h.id);
          return pilih ? <button type="button" key={h.id} className="kartu-halaman bisa-pilih" aria-pressed={ada} onClick={() => aturPilih(ada ? pilih.filter((x) => x !== h.id) : [...pilih, h.id])}>{isi}<i><Ikon n={ada ? 'selesai' : 'tambah'} u={18} /></i></button> : <a key={h.id} href={`#/halaman/${h.id}`} className="kartu-halaman">{isi}</a>;
        })}
      </div>
      {pilih && <div className="melayang bilah"><button type="button" className="tombol lembut" onClick={() => aturPilih(null)}>{t('batal')}</button><button type="button" className="tombol" disabled={!pilih.length} onClick={() => atur('buang')}>{t('jurnal.buang', { n: pilih.length })}</button></div>}
      {buka === 'ubah' && <FormJurnal awal={d.j} tutup={() => atur((x) => (x === 'ubah' ? '' : x))} simpan={(j) => void simpanJurnal(j).then(segarkan)} hapus={() => atur('hapus')} />}
      {buka === 'hapus' && <Tanya pesan={t('jurnal.hapusTanya', { nama: d.j.nama, n: d.halaman.length })} ya={t('jurnal.hapus')} tutup={() => atur('')} jalankan={() => void hapusJurnal(id).then(() => pergi('/'))} />}
      {buka === 'buang' && pilih && <Tanya pesan={t('jurnal.buangTanya', { n: pilih.length })} ya={t('jurnal.buang', { n: pilih.length })} tutup={() => atur('')} jalankan={() => void buangPilihan()} />}
    </main>
  );
}
