import { useEffect, useRef, useState } from 'react';
import { t, tanggalPanjang } from '../bahasa';
import { periksaKabar, tandaiDibaca, useKabar } from '../simpan/kabar';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Lembar } from '../ui/dasar';

const Buka = ({ url }: { url: string }) => (url ? <a className="tombol lembut kecilan" href={url} {...(url.startsWith('#') ? {} : { target: '_blank', rel: 'noreferrer' })}>{t('kabar.buka')}</a> : null);
export function LayarKabar() {
  const { daftar, baru } = useKabar(), awal = useRef(baru.map((k) => k.id)), [sibuk, aturSibuk] = useState(false);
  useEffect(() => { if (baru.length) { awal.current = [...awal.current, ...baru.map((k) => k.id)]; tandaiDibaca(baru.map((k) => k.id)); } }, [baru.length]);
  const periksa = async () => { aturSibuk(true); kabari(t((await periksaKabar(true)) ? 'kabar.terbaru' : 'kabar.gagal')); aturSibuk(false); };
  return (
    <main className="layar sempit">
      <Kepala judul={t('kabar.judul')} ke="/" />
      {daftar.length ? daftar.map((k) => <article key={k.id} className="kartu susun berita">{awal.current.includes(k.id) && <span className="baru">{t('kabar.baru')}</span>}<h2>{k.judul}</h2><p>{k.isi}</p><div className="baris-judul"><time className="kecil" dateTime={k.tanggal}>{tanggalPanjang(k.tanggal)}</time><Buka url={k.url} /></div></article>) : <p className="kartu">{t('kabar.kosong')}</p>}
      <button type="button" className="tombol lembut" disabled={sibuk} onClick={() => void periksa()}>{t('kabar.periksa')}</button>
    </main>
  );
}
export function Lonceng() {
  const { baru } = useKabar();
  useEffect(() => { void periksaKabar(); }, []);
  return <a className="bulat lonceng" href="#/kabar" aria-label={baru.length ? t('kabar.adaBaru', { n: baru.length }) : t('kabar.judul')} title={t('kabar.judul')}><Ikon n="lonceng" />{!!baru.length && <i>{baru.length}</i>}</a>;
}
/** Kabar penting muncul sekali. Ajakan mendukung muncul sekali setelah 10 karya, dan bisa dimatikan selamanya. */
export function Sapaan({ karya }: { karya: number }) {
  const { baru, donasi } = useKabar(), s = useSetelan(), penting = baru.find((k) => k.jenis === 'penting');
  if (penting) return <Lembar judul={penting.judul} tutup={() => tandaiDibaca([penting.id])} kaki={<button type="button" className="tombol" onClick={() => tandaiDibaca([penting.id])}>{t('tutup')}</button>}><p>{penting.isi}</p><Buka url={penting.url} /></Lembar>;
  if (karya < 10 || s.dukung < 0 || Date.now() < s.dukung) return null;
  const nanti = () => aturSetelan({ dukung: Date.now() + 30 * 864e5 }), sudah = () => aturSetelan({ dukung: -1 });
  return <Lembar judul={t('tentang.dukung')} tutup={nanti} kaki={<a className="tombol" href={donasi} target="_blank" rel="noreferrer" onClick={sudah}><Ikon n="hati" />{t('dukung.ya')}</a>}><p>{t('dukung.isi', { n: karya })}</p><div className="dua"><button type="button" className="tombol lembut" onClick={nanti}>{t('dukung.nanti')}</button><button type="button" className="tombol polos" onClick={sudah}>{t('dukung.jangan')}</button></div></Lembar>;
}
