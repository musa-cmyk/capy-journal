import { useState } from 'react';
import { akun, boleh, ID_KLIEN, keluar } from '../akun/akun';
import { t, type Kunci } from '../bahasa';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { useKabar } from '../simpan/kabar';
import { kabari, Kepala, Maskot, Tanya } from '../ui/dasar';

const DAFTAR: [string, NamaIkon, Kunci][] = [['sampul', 'sampul', 'sampul.judul'], ['buku', 'buku', 'buku.judul'], ['tema', 'tema', 'lain.tema'], ['maskot', 'maskot', 'lain.maskot'], ['suasana', 'musik', 'lain.suasana'], ['bahasa', 'bahasa', 'lain.bahasa'], ['cadangan', 'cadangan', 'lain.cadangan'], ['sampah', 'hapus', 'lain.sampah']];
const REPO = 'https://github.com/musa-cmyk/capy-journal';
const SITUS = 'https://musa-cmyk.github.io/capy-journal/';
async function bagikan() {
  const isi = { title: 'Capy Journal', text: t('bagikan.isi'), url: SITUS };
  if (navigator.share) { try { await navigator.share(isi); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${isi.text} ${SITUS}`); kabari(t('bagikan.disalin')); } catch { kabari(t('bagikan.gagal', { url: SITUS }), 12000); }
}
export function Lainnya() {
  const { donasi } = useKabar(), s = useSetelan(), a = akun(), [tanya, aturTanya] = useState(false);
  return (
    <main className="layar sempit">
      <Kepala judul={t('nav.lainnya')} />
      {ID_KLIEN && <section className="kartu baris-judul"><div className="akun"><strong>{a ? a.nama : t('masuk.akun')}</strong><span className="kecil">{a ? a.email : t('masuk.tamu')}</span></div>{a ? <button type="button" className="tombol polos" onClick={() => aturTanya(true)}>{t('masuk.keluar')}</button> : <button type="button" className="tombol" onClick={() => boleh()}>{t('masuk.tombol')}</button>}</section>}
      <section className="kartu"><label htmlFor="panggilan">{t('lain.nama')}</label><input id="panggilan" className="isian" maxLength={24} autoComplete="nickname" value={s.nama} onChange={(e) => aturSetelan({ nama: e.target.value })} /></section>
      <nav className="kartu daftar" aria-label={t('nav.lainnya')}>{DAFTAR.map(([ke, ikon, k]) => <a key={ke} href={`#/${ke}`}><Ikon n={ikon} />{t(k)}<svg className="panah" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></a>)}</nav>
      <section className="kartu tentang">
        <div className="wajah"><Maskot hewan="capy" /></div>
        <h2>Capy Journal</h2><p className="kecil">{t('tentang.versi', { v: __VERSI__ })}</p>
        <p>{t('tentang.isi')}</p>
        <p>{t('tentang.oleh')} <a href="https://github.com/musa-cmyk" target="_blank" rel="noreferrer">musa-cmyk</a> · <a href="https://ruangdigital-id.vercel.app/" target="_blank" rel="noreferrer">Ruang Digital</a></p>
        <button type="button" className="tombol" onClick={() => void bagikan()}><Ikon n="bagikan" />{t('bagikan.tombol')}</button>
        <a className="tombol lembut" href={donasi} target="_blank" rel="noreferrer"><Ikon n="hati" />{t('tentang.dukung')}</a>
        <p className="kecil tautan"><a href={REPO} target="_blank" rel="noreferrer">{t('tentang.kode')}</a><a href={`${import.meta.env.BASE_URL}privasi.html`} target="_blank" rel="noreferrer">{t('tentang.privasi')}</a><a href={`${REPO}/blob/main/LICENSE`} target="_blank" rel="noreferrer">{t('tentang.lisensi')}</a><a href={`${REPO}/blob/main/LISENSI-PUSTAKA.md`} target="_blank" rel="noreferrer">{t('tentang.pustaka')}</a></p>
      </section>
      {tanya && <Tanya pesan={t('masuk.keluarTanya')} ya={t('masuk.keluar')} tutup={() => aturTanya(false)} jalankan={keluar} />}
    </main>
  );
}
