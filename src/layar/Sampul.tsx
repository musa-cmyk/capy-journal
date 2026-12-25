import { useMemo, useState } from 'react';
import { boleh } from '../akun/akun';
import { bahasaKini, t, tanggalPanjang, type Kunci } from '../bahasa';
import { idBaru, jadiSampul, sampulBaru } from '../model/baku';
import { SAMPUL, type Arah, type Halaman } from '../model/tipe';
import { buang, daftarHalaman, daftarJurnal, daftarSampul, simpanHalaman, simpanJurnal } from '../simpan/gudang';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Lembar, pergi, Pilihan, Tanya, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';
import { PilihTema } from './Template';

export function LayarSampul({ buka }: { buka: string }) {
  const s = useSetelan(), [tema, aturTema] = useState('piknik'), [arah, aturArah] = useState<Arah>('tegak'), [dari, aturDari] = useState(false), [hapus, aturHapus] = useState(false);
  const [d, segarkan] = useMuat(async () => ({ sampul: await daftarSampul(), jurnal: await daftarJurnal(), halaman: await daftarHalaman() }), []);
  const contoh = useMemo(() => SAMPUL.map((x) => { const h = sampulBaru({ susunan: x, tema, maskot: s.maskot, arah }); return { ...h, id: `c${x}`, benda: h.benda.map((b) => ({ ...b, id: 'm' })) }; }), [tema, arah, s.maskot, bahasaKini()]);
  if (!d) return <main className="layar" />;
  const kini = d.sampul.find((x) => x.id === buka), dipakai = (id: string) => d.jurnal.filter((j) => j.sampulId === id).length + d.halaman.filter((h) => h.sampulId === id).length + [s.buku.depan, s.buku.belakang].filter((x) => x === id).length;
  const simpan = async (h: Halaman) => { if (!boleh()) return; try { await simpanHalaman(h, 0); bunyi('simpan'); pergi(`/halaman/${h.id}`); } catch { kabari(t('editor.gagal')); } };
  const ulangi = async (kerja: Promise<unknown>) => { bunyi('pilih'); try { await kerja; } catch { kabari(t('editor.gagal')); } segarkan(); };
  const keBuku = (sisi: 'depan' | 'belakang') => { bunyi('pilih'); aturSetelan({ buku: { ...s.buku, [sisi]: s.buku[sisi] === kini!.id ? '' : kini!.id } }); };
  return (
    <main className="layar">
      <Kepala judul={t('sampul.judul')} ke="/" />
      <p className="di-latar">{t('sampul.info')}</p>
      {!!d.sampul.length && <section className="kartu susun"><h2>{t('sampul.milikmu')}</h2><div className="kisi-halaman kisi-sampul">{d.sampul.map((h) => { const n = dipakai(h.id); return <a key={h.id} href={`#/sampul/${h.id}`} className="kartu-halaman"><KartuHalaman halaman={h} /><strong>{h.judul || t('tanpaJudul')}</strong><span>{n ? t('sampul.dipakai', { n }) : t('sampul.belumDipakai')}</span></a>; })}</div></section>}
      <h2 className="di-latar">{t('sampul.buat')}</h2>
      <PilihTema nilai={tema} ubah={(n) => { bunyi('pilih'); aturTema(n); }} />
      <Pilihan label={t('cetak.arah')} nilai={arah} ubah={(x) => { bunyi('pilih'); aturArah(x); }} daftar={[['tegak', t('cetak.tegak')], ['mendatar', t('cetak.mendatar')]]} />
      <div className="kisi-halaman">
        {contoh.map((h) => <button type="button" key={h.id} className="kartu-halaman" onClick={() => void simpan({ ...h, id: idBaru(), benda: h.benda.map((b) => ({ ...b, id: idBaru() })), dibuat: Date.now() })}><KartuHalaman halaman={h} mode="contoh" kunci={`${h.id}${tema}${arah}`} /><strong>{t(`susunan.${h.susunan}` as Kunci)}</strong></button>)}
        {!!d.halaman.length && <button type="button" className="halaman-baru" onClick={() => boleh() && aturDari(true)}><Ikon n="gandakan" u={34} />{t('sampul.dariHalaman')}</button>}
      </div>
      {dari && <Lembar judul={t('sampul.dariHalaman')} tutup={() => aturDari(false)}><p className="kecil">{t('sampul.dariInfo')}</p><div className="kisi-pilih">{d.halaman.map((h) => <button type="button" key={h.id} aria-label={h.judul || t('tanpaJudul')} onClick={() => void simpan(jadiSampul(h))}><KartuHalaman halaman={h} kunci={`d${h.id}`} /></button>)}</div></Lembar>}
      {kini && !hapus && <Lembar judul={kini.judul || t('sampul.judul')} tutup={() => pergi('/sampul')} kaki={<><button type="button" className="tombol lembut" onClick={() => boleh() && pergi(`/halaman/${kini.id}`)}><Ikon n="ubah" />{t('sampul.ubah')}</button><button type="button" className="tombol" onClick={() => pergi('/sampul')}>{t('selesai')}</button></>}>
        <div className="intip-sampul"><KartuHalaman halaman={kini} kunci={`i${kini.id}`} /></div>
        <p className="kecil">{t('sampul.pakaiInfo')}</p>
        <span className="judul-kecil">{t('sampul.diJurnal')}</span><div className="cip" role="group" aria-label={t('sampul.diJurnal')}>{d.jurnal.map((j) => <button type="button" key={j.id} aria-pressed={j.sampulId === kini.id} onClick={() => boleh() && void ulangi(simpanJurnal({ ...j, sampulId: j.sampulId === kini.id ? undefined : kini.id }))}>{j.nama}</button>)}</div>
        <span className="judul-kecil">{t('sampul.diBuku')}</span><div className="cip" role="group" aria-label={t('sampul.diBuku')}>{(['depan', 'belakang'] as const).map((x) => <button type="button" key={x} aria-pressed={s.buku[x] === kini.id} onClick={() => keBuku(x)}>{t(`sampul.${x}`)}</button>)}</div>
        {!!d.halaman.length && <><span className="judul-kecil">{t('sampul.diHalaman')}</span><p className="kecil">{t('sampul.diHalamanInfo')}</p><div className="kisi-pilih" role="group" aria-label={t('sampul.diHalaman')}>{d.halaman.map((h) => { const ya = h.sampulId === kini.id; return <button type="button" key={h.id} aria-pressed={ya} aria-label={`${h.judul || t('tanpaJudul')}, ${tanggalPanjang(h.tanggal)}`} onClick={() => boleh() && void ulangi(simpanHalaman({ ...h, sampulId: ya ? undefined : kini.id }, h.diubah))}><KartuHalaman halaman={h} kunci={`u${h.id}`} />{ya && <i><Ikon n="selesai" u={16} /></i>}</button>; })}</div></>}
        <button type="button" className="tombol polos" onClick={() => boleh() && aturHapus(true)}><Ikon n="hapus" />{t('sampul.buang')}</button>
      </Lembar>}
      {kini && hapus && <Tanya pesan={t('sampul.buangTanya')} ya={t('sampul.buang')} tutup={() => aturHapus(false)} jalankan={() => void buang(kini.id).then(() => { bunyi('batal'); kabari(t('sampul.dibuang')); pergi('/sampul'); })} />}
    </main>
  );
}
