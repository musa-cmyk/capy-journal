import { useEffect, useState } from 'react';
import { akun, boleh, keluar, perluMasuk } from '../akun/akun';
import { bahasaKini, hariPanjang, t } from '../bahasa';
import { hariIni, idBaru } from '../model/baku';
import type { Halaman, Jurnal } from '../model/tipe';
import { daftarHalaman, daftarJurnal, daftarSampul, simpanJurnal } from '../simpan/gudang';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { STIKER } from '../gambar/stiker';
import { Lonceng, Sapaan } from './Kabar';
import { Ikon } from '../ui/Ikon';
import { Lembar, Maskot, pergi, Stiker, TombolIkon, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';
import { PilihSampul } from '../ui/PilihSampul';
import { RakGeser } from '../ui/RakGeser';

const WARNA = ['#d9274b', '#7cbdec', '#ffd95a', '#7fb889', '#a987d6', '#f6b98a', '#ffb3c4', '#4a5a8a'];
export function FormJurnal({ awal, tutup, simpan, hapus }: { awal?: Jurnal; tutup: () => void; simpan: (j: Jurnal) => void; hapus?: () => void }) {
  const [j, atur] = useState<Jurnal>(awal ?? { id: idBaru(), nama: '', warna: WARNA[4]!, stiker: 'kupu', dibuat: Date.now() });
  const kirim = () => { const nama = j.nama.trim(); if (nama) { simpan({ ...j, nama }); tutup(); } };
  return (
    <Lembar judul={t(awal ? 'jurnal.ubah' : 'jurnal.tambah')} tutup={tutup} kaki={<button type="button" className="tombol" disabled={!j.nama.trim()} onClick={kirim}>{t('simpan')}</button>}>
      <label htmlFor="nama-jurnal">{t('jurnal.nama')}</label><input id="nama-jurnal" className="isian" maxLength={28} value={j.nama} onChange={(e) => atur({ ...j, nama: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && kirim()} />
      <span className="judul-kecil">{t('jurnal.warna')}</span><div className="warna-warni">{WARNA.map((w) => <button type="button" key={w} aria-label={w} aria-pressed={j.warna === w} style={{ background: w }} onClick={() => atur({ ...j, warna: w })} />)}</div>
      <span className="judul-kecil">{t('jurnal.stiker')}</span><div className="kisi-stiker">{STIKER.map((s) => <button type="button" key={s} aria-label={s} aria-pressed={j.stiker === s} onClick={() => atur({ ...j, stiker: s })}><Stiker nama={s} /></button>)}</div>
      <span className="judul-kecil">{t('sampul.diJurnal')}</span><PilihSampul nilai={j.sampulId ?? ''} ubah={(sampulId) => atur({ ...j, sampulId: sampulId || undefined })} />
      {hapus && <button type="button" className="tombol polos" onClick={hapus}><Ikon n="hapus" />{t('jurnal.hapus')}</button>}
    </Lembar>
  );
}
export const Sampul = ({ j, gambar }: { j: Jurnal; gambar?: Halaman }) => gambar ? <a className="sampul berhias" href={`#/jurnal/${j.id}`} aria-label={j.nama}><KartuHalaman halaman={gambar} kunci={`s${j.id}`} /><b>{j.nama}</b></a> : <a className={`sampul ${j.nama.split(/\s+/).some((k) => k.length > 7) ? 'panjang' : ''}`} href={`#/jurnal/${j.id}`} style={{ background: j.warna }}><span>{j.nama}</span><div><Stiker nama={j.stiker} /></div></a>;

/** Tanggal hari ini. Berganti sendiri saat lewat tengah malam atau aplikasi dibuka lagi. */
function HariIni() {
  const [kini, atur] = useState(() => new Date());
  useEffect(() => { const f = () => atur(new Date()), j = setInterval(f, 30_000); document.addEventListener('visibilitychange', f); return () => { clearInterval(j); document.removeEventListener('visibilitychange', f); }; }, []);
  return <time className="hari-ini" dateTime={hariIni(kini)} lang={bahasaKini()}>{hariPanjang(kini)}</time>;
}
export function Beranda() {
  const s = useSetelan(), [tambah, bukaTambah] = useState(false), [bukaAkun, aturBukaAkun] = useState(false), a = akun();
  const [d, segarkan] = useMuat(async () => ({ jurnal: await daftarJurnal(), halaman: await daftarHalaman(), sampul: await daftarSampul() }), []);
  if (!d) return <main className="layar" />;
  const terakhir = [...d.halaman].sort((a, b) => b.diubah - a.diubah), [h1] = terakhir;
  const perluCadangan = d.halaman.length >= 5 && Date.now() - s.cadanganTerakhir > 30 * 864e5;
  return (
    <main className="layar beranda">
      <header className="kepala"><div className="salam"><h1>{s.nama ? t('hai', { nama: s.nama }) : t('haiSaja')}</h1><HariIni /></div><div className="kanan"><Lonceng /><TombolIkon ikon={s.musik ? 'musik' : 'senyap'} label={t('editor.musik')} tekan={s.musik} onClick={() => aturSetelan({ musik: !s.musik })} />{a && <button type="button" className="bulat inisial" aria-label={`${t('masuk.akun')}: ${a.nama}`} title={a.nama} onClick={() => aturBukaAkun(true)}>{(a.nama || a.email).trim().charAt(0).toUpperCase()}</button>}</div></header>
      <section className={`pahlawan ${h1 ? 'berisi' : ''}`}>
        {h1 ? <RakGeser halaman={terakhir} /> : <p className="gelembung">{t('beranda.kosong')}</p>}
        <a className="teman ayun" href="#/maskot" aria-label={t('lain.maskot')}><Maskot hewan={s.maskot} /></a>
      </section>
      <section className="panel">
        <div className="dua">{h1 ? <><button type="button" className="tombol" onClick={() => pergi(`/halaman/${h1.id}`)}>{t('beranda.lanjut')}</button><button type="button" className="tombol lembut" onClick={() => pergi('/template')}>{t('beranda.baru')}</button></> : <button type="button" className="tombol" onClick={() => pergi('/template')}>{t('beranda.pertama')}</button>}</div>
        {perluMasuk() && <div className="ingat"><span>{t('masuk.isi')}</span><button type="button" className="tombol" onClick={() => boleh()}>{t('masuk.tombol')}</button></div>}
        {perluCadangan && <div className="ingat"><span>{t('beranda.cadangkan')}</span><a href="#/cadangan">{t('beranda.cadangkanTombol')}</a></div>}
        <h2>{t('beranda.rak')}</h2>
        <div className="rak">{d.jurnal.map((j) => <Sampul key={j.id} j={j} gambar={d.sampul.find((x) => x.id === j.sampulId)} />)}<button type="button" className="sampul baru" onClick={() => boleh() && bukaTambah(true)}><Ikon n="tambah" u={28} />{t('jurnal.tambah')}</button></div>
        <div className="dua"><a className="tombol lembut" href="#/sampul"><Ikon n="sampul" />{t('sampul.judul')}</a><a className="tombol lembut" href="#/buku"><Ikon n="buku" />{t('buku.judul')}</a></div>
      </section>
      {bukaAkun && a && <Lembar judul={t('masuk.akun')} tutup={() => aturBukaAkun(false)} kaki={<button type="button" className="tombol" onClick={keluar}>{t('masuk.keluar')}</button>}><div className="akun"><strong>{a.nama}</strong><span className="kecil">{a.email}</span></div><p>{t('masuk.ganti')}</p></Lembar>}
      {!tambah && !bukaAkun && <Sapaan karya={d.halaman.length} />}
      {tambah && <FormJurnal tutup={() => bukaTambah(false)} simpan={(j) => void simpanJurnal(j).then(segarkan)} />}
    </main>
  );
}
