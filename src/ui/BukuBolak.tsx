import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { t } from '../bahasa';
import { letakIsi, letakSampul, warnaSampul, type Ukuran } from '../cetak/buku';
import { rasioDari, type Halaman } from '../model/tipe';
import { setelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { TombolIkon } from './dasar';
import { KartuHalaman } from './halaman';

type Muka = { jenis: 'sampul'; h: Halaman } | { jenis: 'isi'; h: Halaman | null; ke: number } | { jenis: 'dalam' } | null;
/** Bentangan buku dari sampul depan sampai sampul belakang. `null` berarti tidak ada kertas di sisi itu. */
export function bentangan(depan: Halaman, isi: (Halaman | null)[], belakang: Halaman): [Muka, Muka][] {
  const r: [Muka, Muka][] = [[null, { jenis: 'sampul', h: depan }]], m = (i: number): Muka => (i < 0 || i >= isi.length ? { jenis: 'dalam' } : { jenis: 'isi', h: isi[i]!, ke: i });
  for (let i = -1; i < isi.length; i += 2) r.push([m(i), m(i + 1)]);
  return [...r, [{ jenis: 'sampul', h: belakang }, null]];
}
const persen = (l: { x: number; y: number; lebar: number }, u: Ukuran): CSSProperties => ({ left: `${(l.x / u.lebar) * 100}%`, top: `${(l.y / u.tinggi) * 100}%`, width: `${(l.lebar / u.lebar) * 100}%` });

export function BukuBolak({ depan, isi, belakang, u }: { depan: Halaman; isi: (Halaman | null)[]; belakang: Halaman; u: Ukuran }) {
  const semua = bentangan(depan, isi, belakang), [ke, aturKe] = useState(0), [balik, aturBalik] = useState<0 | 1 | -1>(0), geser = useRef<number | null>(null), sibuk = useRef(false);
  const kini = Math.min(ke, semua.length - 1), akhir = semua.length - 1, nanti = kini + balik, dalam = warnaSampul(depan);
  const pindah = (arah: 1 | -1) => {
    if (sibuk.current || kini + arah < 0 || kini + arah > akhir) return;
    bunyi('lepas');
    if (!setelan().gerak || matchMedia('(prefers-reduced-motion: reduce)').matches) { aturKe(kini + arah); return; }
    sibuk.current = true; aturKe(kini); aturBalik(arah);
  };
  const selesai = () => { if (!balik) return; sibuk.current = false; aturKe(kini + balik); aturBalik(0); };
  const muka = (m: Muka, sisi: 'kiri' | 'kanan', kunci: string): ReactNode => m && <div className="muka" style={m.jenis === 'dalam' ? { background: dalam } : m.jenis === 'sampul' ? { background: warnaSampul(m.h) } : undefined}>{m.jenis === 'sampul' ? <div style={persen(letakSampul(u.lebar, u.tinggi, rasioDari(m.h)), u)}><KartuHalaman halaman={m.h} kunci={kunci} /></div> : m.jenis === 'isi' && m.h && <div style={persen(letakIsi(u, sisi, rasioDari(m.h)), u)}><KartuHalaman halaman={m.h} kunci={kunci} /></div>}</div>;
  // Saat membalik, dua sisi yang diam di bawahnya sudah menampilkan bentangan yang akan terlihat.
  const kiri = semua[balik === -1 ? nanti : kini]![0], kanan = semua[balik === 1 ? nanti : kini]![1], daun = balik ? [semua[balik === 1 ? kini : nanti]![1], semua[balik === 1 ? nanti : kini]![0]] as const : null;
  const tujuan = semua[nanti]!, geserBuku = tujuan[0] ? (tujuan[1] ? 0 : 25) : -25;
  const nomor = kini === 0 ? t('buku.posisiDepan') : kini === akhir ? t('buku.posisiBelakang') : t('buku.posisi', { n: Math.min(isi.length, Math.max(1, kini * 2 - 1)), m: isi.length });
  return (
    <div className="buku-bolak" role="group" aria-label={t('buku.pratinjau')} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pindah(e.key === 'ArrowRight' ? 1 : -1); } }}>
      <div className="meja-buku" onPointerDown={(e) => { geser.current = e.clientX; }} onPointerUp={(e) => { const a = geser.current; geser.current = null; if (a === null) return; const d = e.clientX - a, k = e.currentTarget.getBoundingClientRect(); pindah(Math.abs(d) > 24 ? (d < 0 ? 1 : -1) : e.clientX > k.left + k.width / 2 ? 1 : -1); }}>
        <div className="buku" style={{ aspectRatio: `${2 * u.lebar}/${u.tinggi}`, transform: `translateX(${geserBuku}%)`, '--rasio-buku': (2 * u.lebar) / u.tinggi } as CSSProperties}>
          <div className="sisi">{muka(kiri, 'kiri', `bk${balik === -1 ? nanti : kini}`)}</div><div className="sisi">{muka(kanan, 'kanan', `bn${balik === 1 ? nanti : kini}`)}</div>
          {daun && <div className={`daun ${balik === 1 ? 'maju' : 'mundur'}`} onAnimationEnd={(e) => { if (e.target === e.currentTarget) selesai(); }}><div>{muka(daun[0], 'kanan', 'bd')}</div><div>{muka(daun[1], 'kiri', 'bb')}</div></div>}
        </div>
      </div>
      <div className="ket-rak"><TombolIkon ikon="kembali" label={t('buku.mundur')} mati={kini === 0} onClick={() => pindah(-1)} /><div><strong aria-live="polite">{nomor}</strong></div><TombolIkon ikon="kembali" kelas="balik" label={t('buku.lanjut')} mati={kini >= akhir} onClick={() => pindah(1)} /></div>
    </div>
  );
}
