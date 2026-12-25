import { useLayoutEffect } from 'react';
import type { Latar as JenisLatar } from '../model/tipe';
import { useSetelan } from '../simpan/setelan';
import { temaAplikasi } from '../tema/aplikasi';

const DASAR: Record<JenisLatar, string> = { kotak: '#fff1f5', awan: '#a9d8f7', malam: '#3a1a4a', kelopak: '#e6f4ea' };
/** Gambar latar yang bergerak pelan. Bilah status HP diberi warna dasarnya, dan polanya memudar di tepi atas supaya tidak tampak terpotong. */
export function Latar({ jenis }: { jenis: JenisLatar | 'tema' }) {
  const s = useSetelan(), dasar = jenis === 'tema' ? temaAplikasi(s).latar : DASAR[jenis];
  useLayoutEffect(() => document.querySelector('meta[name=theme-color]')?.setAttribute('content', dasar), [dasar]);
  return <div className="wadah-latar" aria-hidden="true" style={{ '--dasar': dasar } as React.CSSProperties}><div className={`latar latar-${jenis} ${s.gerak ? '' : 'diam'}`} /></div>;
}
