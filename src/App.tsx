import { Component, lazy, Suspense, useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import { aturBahasa, bahasaAwal, t, type Kunci } from './bahasa';
import { useSetelan } from './simpan/setelan';
import { HURUF, polaCss, temaAplikasi } from './tema/aplikasi';
import { Ikon, type NamaIkon } from './ui/Ikon';
import { Kabar } from './ui/dasar';
import { Latar } from './ui/Latar';
import { Beranda } from './layar/Beranda';
import { LayarJurnal } from './layar/Jurnal';
import { Lainnya } from './layar/Lainnya';
import { LayarTemplate } from './layar/Template';
import { Sambutan } from './layar/Sambutan';
import { LayarSampul } from './layar/Sampul';
import { LayarKabar } from './layar/Kabar';
import { LayarBahasa, LayarMaskot, LayarTema } from './layar/Sesuaikan';
import { LayarSuasana } from './layar/Suasana';
import { LembarMasuk } from './layar/Masuk';
import { LayarCadangan, LayarSampah } from './layar/Simpanan';
import { Editor } from './layar/Editor';

const LayarCetak = lazy(() => import('./layar/Cetak').then((m) => ({ default: m.LayarCetak })));
const LayarBuku = lazy(() => import('./layar/Buku').then((m) => ({ default: m.LayarBuku })));
const rute = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
const useRute = () => { const r = useSyncExternalStore((f) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, () => location.hash); return [r, rute()] as const; };

function pasangTema(s: ReturnType<typeof useSetelan>) {
  const m = temaAplikasi(s), p = polaCss(m), g = document.documentElement.style;
  const v: Record<string, string> = { utama: m.utama, lembut: m.lembut, latar: m.latar, aksen: m.aksen, kartu: m.kartu, tinta: m.tinta, tinta2: m.tinta2, tautan: m.tautan, 'di-utama': m.diUtama, 'di-lembut': m.diLembut, 'di-latar': m.diLatar, 'di-aksen': m.diAksen, pola: p.gambar, 'pola-ukuran': p.ukuran, huruf: HURUF[m.huruf], sudut: `${m.sudut}px` };
  for (const [k, n] of Object.entries(v)) g.setProperty(`--${k}`, n);
  g.colorScheme = m.gelap ? 'dark' : 'light';
}
class Pengaman extends Component<{ children: ReactNode }, { gagal: boolean }> {
  state = { gagal: false };
  static getDerivedStateFromError() { return { gagal: true }; }
  render() { return this.state.gagal ? <main className="layar tengah"><p className="kartu">{t('galat.umum')}</p><button type="button" className="tombol" onClick={() => { location.hash = '#/'; location.reload(); }}>{t('galat.muatUlang')}</button></main> : this.props.children; }
}
const NAV: [string, NamaIkon, Kunci][] = [['', 'rak', 'nav.rak'], ['template', 'template', 'nav.template'], ['cetak', 'cetak', 'nav.cetak'], ['lainnya', 'lainnya', 'nav.lainnya']];

export function App({ gudang }: { gudang: boolean }) {
  const s = useSetelan(), [hash, [nama = '', a = '', b = '']] = useRute();
  aturBahasa(s.bahasa || bahasaAwal(navigator.languages));
  useLayoutEffect(() => pasangTema(s), [s.tema, s.racikan]);
  useEffect(() => { if (nama !== 'halaman') scrollTo(0, 0); }, [hash]);
  if (!gudang) return <main className="layar tengah"><p className="kartu">{t('galat.gudang')}</p></main>;
  if (!s.sudahMulai) return <><Latar jenis="awan" /><Sambutan /></>;
  if (nama === 'halaman') return <Pengaman key={hash}><Editor id={a} /><LembarMasuk /><Kabar /></Pengaman>;
  const layar: Record<string, ReactNode> = {
    '': <Beranda />, jurnal: <LayarJurnal id={a} />, template: <LayarTemplate jurnal={a} />, cetak: <LayarCetak awal={a ? [a, b].filter(Boolean) : []} />, lainnya: <Lainnya />,
    tema: <LayarTema />, maskot: <LayarMaskot />, bahasa: <LayarBahasa />, suasana: <LayarSuasana />, cadangan: <LayarCadangan />, sampah: <LayarSampah />, sampul: <LayarSampul buka={a} />, buku: <LayarBuku />, kabar: <LayarKabar />,
  };
  const induk = ['jurnal', 'sampul', 'kabar'].includes(nama) ? '' : nama === 'buku' ? 'cetak' : NAV.some((n) => n[0] === nama) ? nama : 'lainnya';
  return (
    <Pengaman key={hash}>
      <Latar jenis="tema" />
      <Suspense fallback={<main className="layar" />}>{layar[nama] ?? <Beranda />}</Suspense>
      <nav className="menu" aria-label={t('nav.utama')}>{NAV.map(([ke, ikon, k]) => <a key={ke} href={`#/${ke}`} aria-current={induk === ke ? 'page' : undefined}><Ikon n={ikon} u={24} />{t(k)}</a>)}</nav>
      <LembarMasuk />
      <Kabar />
    </Pengaman>
  );
}
