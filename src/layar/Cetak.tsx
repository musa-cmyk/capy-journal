import { useEffect, useState } from 'react';
import { t } from '../bahasa';
import { bersihkanCetakan, buatPdf, cetak } from '../cetak/pdf';
import { jepitUkuran, KERTAS, letakKarya, rasioUmum, tataLetak, type Kertas } from '../cetak/tataLetak';
import { hariIni } from '../model/baku';
import { daftarHalaman, daftarSampul } from '../simpan/gudang';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Pilihan, unduh, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';

export function LayarCetak({ awal }: { awal: string[] }) {
  const [semua] = useMuat(async () => [...(await daftarHalaman()), ...(await daftarSampul())], []), [pilih, aturPilih] = useState<string[]>(awal), [nama, aturNama] = useState('A4'), [bebas, aturBebas] = useState({ l: '210', t: '297' });
  const [jumlah, aturJumlah] = useState<'1' | '2' | '4'>('1'), [arah, aturArah] = useState<'tegak' | 'mendatar' | ''>(''), [maju, aturMaju] = useState('');
  useEffect(() => bersihkanCetakan, []);
  useEffect(() => { if (semua && !semua.some((h) => pilih.includes(h.id))) aturPilih(semua.slice(0, 1).map((h) => h.id)); }, [semua]);
  if (!semua) return <main className="layar" />;
  const dipilih = pilih.flatMap((id) => semua.filter((h) => h.id === id));
  const [a, b] = nama === 'bebas' ? [jepitUkuran(parseFloat(bebas.l)), jepitUkuran(parseFloat(bebas.t))] : KERTAS[nama]!;
  const rasio = rasioUmum(dipilih), arahKini = arah || (rasio > 1 && jumlah === '1' ? 'mendatar' : 'tegak'), balik = nama !== 'bebas' && arahKini === 'mendatar', k: Kertas = { lebar: balik ? b : a, tinggi: balik ? a : b, tepi: 10, jumlah: Number(jumlah) as Kertas['jumlah'] }, letak = tataLetak(k, rasio), l = dipilih[0] ? letakKarya(letak[0]!, dipilih[0]) : letak[0]!;
  const kerjakan = async (f: (m: (i: number, n: number) => void) => Promise<void>) => { try { await f((i, n) => aturMaju(t('cetak.proses', { i, n }))); } catch { kabari(t('cetak.gagal')); } aturMaju(''); };
  return (
    <main className="layar cetak">
      <Kepala judul={t('cetak.judul')} ke="/" />
      <a className="kartu ke-buku" href="#/buku"><Ikon n="buku" /><span><strong>{t('buku.judul')}</strong>{t('buku.info')}</span></a>
      {!semua.length ? <p className="kartu">{t('cetak.kosong')}</p> : <div className="dua-kolom">
        <div>
          <div className="lembar-contoh"><div style={{ aspectRatio: `${k.lebar}/${k.tinggi}`, width: `min(100%, ${(300 * k.lebar) / k.tinggi}px)` }}>{letak.map((y, i) => dipilih[i] ? letakKarya(y, dipilih[i]) : y).map((x, i) => <div key={i} style={{ left: `${(x.x / k.lebar) * 100}%`, top: `${(x.y / k.tinggi) * 100}%`, width: `${(x.lebar / k.lebar) * 100}%`, aspectRatio: `${x.lebar}/${x.tinggi}` }}>{dipilih[i] && <KartuHalaman halaman={dipilih[i]} kunci={`cetak${i}${dipilih[i].id}`} />}</div>)}</div></div>
          <p className="di-latar tengah-teks">{t('cetak.ringkas', { l: Math.ceil(dipilih.length / k.jumlah), w: Math.round(l.lebar), h: Math.round(l.tinggi) })}</p>
        </div>
        <div className="susun">
          <section className="kartu susun">
            <Pilihan label={t('cetak.ukuran')} nilai={nama} ubah={aturNama} daftar={[['A4', 'A4'], ['F4', 'F4'], ['A5', 'A5'], ['bebas', t('cetak.bebas')]]} />
            {nama === 'bebas' ? <div className="dua">{(['l', 't'] as const).map((s) => <label key={s}>{t(s === 'l' ? 'cetak.lebar' : 'cetak.tinggi')}<input className="isian" type="number" inputMode="numeric" min={50} max={600} value={bebas[s]} onChange={(e) => aturBebas({ ...bebas, [s]: e.target.value })} onBlur={() => aturBebas({ ...bebas, [s]: String(jepitUkuran(parseFloat(bebas[s]))) })} /></label>)}</div>
              : <Pilihan label={t('cetak.arah')} nilai={arahKini} ubah={aturArah} daftar={[['tegak', t('cetak.tegak')], ['mendatar', t('cetak.mendatar')]]} />}
            <div><span className="judul-kecil">{t('cetak.jumlah')}</span><Pilihan label={t('cetak.jumlah')} nilai={jumlah} ubah={aturJumlah} daftar={[['1', '1'], ['2', '2'], ['4', '4']]} /></div>
            <div className="dua"><button type="button" className="tombol" disabled={!dipilih.length || !!maju} onClick={() => void kerjakan((m) => cetak(dipilih, k, m))}><Ikon n="cetak" />{t('cetak.cetak')}</button><button type="button" className="tombol lembut" disabled={!dipilih.length || !!maju} onClick={() => void kerjakan(async (m) => { await unduh(await buatPdf(dipilih, k, m), `capy-journal-${hariIni()}.pdf`); bunyi('simpan'); })}><Ikon n="cadangan" />{t('cetak.pdf')}</button></div>
            <p className="kecil" role="status">{maju || t('cetak.asli')}</p>
          </section>
          <section className="kartu"><div className="baris-judul"><h2>{t('cetak.pilih')}</h2><button type="button" className="tombol polos" onClick={() => aturPilih(pilih.length === semua.length ? [] : semua.map((h) => h.id))}>{t('cetak.semua')}</button></div>
            <div className="kisi-pilih">{semua.map((h) => { const n = pilih.indexOf(h.id); return <button type="button" key={h.id} aria-pressed={n >= 0} aria-label={h.judul || t('tanpaJudul')} onClick={() => aturPilih(n >= 0 ? pilih.filter((x) => x !== h.id) : [...pilih, h.id])}><KartuHalaman halaman={h} kunci={`p${h.id}`} />{n >= 0 && <i>{n + 1}</i>}</button>; })}</div></section>
        </div>
      </div>}
    </main>
  );
}
