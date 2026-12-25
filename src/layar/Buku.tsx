import { useMemo, useState } from 'react';
import { bulanTahun, t } from '../bahasa';
import { arahBuku, BATAS_STAPLES, belakangOtomatis, BUKU_BAKU, JILID, pilihIsi, punggung, sampulOtomatis, susunBuku, UKURAN_BUKU, type Buku, type Ukuran } from '../cetak/buku';
import { buatPdfBaca, buatPdfIsi, buatPdfSampul } from '../cetak/pdfBuku';
import { jepitUkuran } from '../cetak/tataLetak';
import { daftarHalaman, daftarJurnal, daftarSampul } from '../simpan/gudang';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { BukuBolak } from '../ui/BukuBolak';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Pilihan, Saklar, unduh, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';
import { PilihSampul } from '../ui/PilihSampul';

const nomor = (s: string) => jepitUkuran(parseFloat(s)), berkas = (judul: string) => judul.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'buku';
export function LayarBuku() {
  const s = useSetelan(), b: Buku = { ...BUKU_BAKU, ...s.buku }, ubah = (isi: Partial<Buku>) => aturSetelan({ buku: { ...s.buku, ...isi } }), [maju, aturMaju] = useState(''), [bebas, aturBebas] = useState({ l: String(b.l), t: String(b.t) });
  const [d] = useMuat(async () => ({ halaman: await daftarHalaman(), jurnal: await daftarJurnal(), sampul: await daftarSampul() }), []);
  const judul = b.judul.trim() || (s.nama ? t('buku.judulAwal', { nama: s.nama }) : t('buku.judulTanpa')), penulis = b.penulis.trim() || s.nama;
  const susunan = useMemo(() => {
    if (!d) return null;
    const terpilih = pilihIsi(d.halaman, b), arah = arahBuku(terpilih, b), otomatis = sampulOtomatis({ judul, penulis, tema: terpilih[0]?.tema ?? 'piknik', maskot: s.maskot, arah }), depan = d.sampul.find((x) => x.id === b.depan) ?? otomatis, belakang = belakangOtomatis(depan, arah);
    return { arah, terpilih, otomatis, depan, polos: belakang, belakang: d.sampul.find((x) => x.id === b.belakang) ?? belakang, isi: susunBuku(terpilih, d.sampul, { ...b, judul, penulis }) };
  }, [d, s.buku, s.nama, s.maskot, s.bahasa]);
  if (!d || !susunan) return <main className="layar" />;
  if (!d.halaman.length) return <main className="layar"><Kepala judul={t('buku.judul')} ke="/cetak" /><p className="kartu">{t('buku.kosong')}</p></main>;
  const { arah, terpilih, otomatis, depan, polos, belakang, isi } = susunan, [pendek, panjang] = UKURAN_BUKU[b.ukuran] ?? UKURAN_BUKU.A5!, [lebar, tinggi] = b.ukuran === 'bebas' ? [b.l, b.t] : arah === 'mendatar' ? [panjang, pendek] : [pendek, panjang], u: Ukuran = { lebar, tinggi, jilid: b.jilid }, staples = b.jilid === 'staples';
  const tahun = [...new Set(d.halaman.map((h) => h.tanggal.slice(0, 4)))], bulan = [...new Set(d.halaman.map((h) => h.tanggal.slice(0, 7)))], siap = isi.length > 0 && !maju;
  const kerjakan = async (akhiran: string, f: (m: (i: number, n: number) => void) => Promise<Blob>) => { aturMaju(t('cetak.siapkan')); try { await unduh(await f((i, n) => aturMaju(t('cetak.proses', { i, n }))), `${berkas(judul)}-${akhiran}.pdf`); bunyi('simpan'); } catch { kabari(t('cetak.gagal')); } aturMaju(''); };
  return (
    <main className="layar">
      <Kepala judul={t('buku.judul')} ke="/cetak" />
      <p className="di-latar">{t('buku.info')}</p>
      <div className="dua-kolom dua-kolom-buku">
        <div className="lengket"><BukuBolak depan={depan} isi={isi} belakang={belakang} u={u} /></div>
        <div className="susun">
          <section className="kartu susun">
            <h2>{t('buku.isi')}</h2>
            <select className="lebar-penuh" aria-label={t('buku.isi')} value={b.isi} onChange={(e) => ubah({ isi: e.target.value, ...(e.target.value === 'pilih' && !b.pilih.length ? { pilih: terpilih.map((h) => h.id) } : {}) })}>
              <option value="semua">{t('buku.semua')}</option><option value="pilih">{t('buku.pilih')}</option>
              {d.jurnal.filter((j) => d.halaman.some((h) => h.jurnalId === j.id)).map((j) => <option key={j.id} value={`jurnal:${j.id}`}>{t('buku.jurnal', { nama: j.nama })}</option>)}
              {tahun.map((x) => <option key={x} value={`tahun:${x}`}>{t('buku.tahun', { n: x })}</option>)}{bulan.map((x) => <option key={x} value={`bulan:${x}`}>{bulanTahun(x)}</option>)}
            </select>
            <p className="kecil">{t('buku.jumlah', { n: terpilih.length })}</p>
            {b.isi === 'pilih' && <div className="kisi-pilih">{[...d.halaman].reverse().map((h) => { const n = terpilih.findIndex((x) => x.id === h.id); return <button type="button" key={h.id} aria-pressed={n >= 0} aria-label={h.judul || t('tanpaJudul')} onClick={() => ubah({ pilih: n >= 0 ? b.pilih.filter((x) => x !== h.id) : [...b.pilih, h.id] })}><KartuHalaman halaman={h} kunci={`pb${h.id}`} />{n >= 0 && <i>{n + 1}</i>}</button>; })}</div>}
            <div className="dua"><label>{t('buku.namaBuku')}<input className="isian" maxLength={60} placeholder={judul} value={b.judul} onChange={(e) => ubah({ judul: e.target.value })} /></label><label>{t('buku.penulis')}<input className="isian" maxLength={40} placeholder={s.nama} value={b.penulis} onChange={(e) => ubah({ penulis: e.target.value })} /></label></div>
            <Saklar label={t('buku.halamanJudul')} nilai={b.halamanJudul} ubah={(v) => ubah({ halamanJudul: v })} /><Saklar label={t('buku.pembatas')} nilai={b.pembatas} ubah={(v) => ubah({ pembatas: v })} />
          </section>
          <section className="kartu susun">
            <h2>{t('buku.sampul')}</h2><p className="kecil">{t('buku.sampulInfo')}</p>
            <div><span className="judul-kecil">{t('buku.sampulDepan')}</span><PilihSampul nilai={b.depan} otomatis={otomatis} ubah={(x) => ubah({ depan: x })} /></div>
            <div><span className="judul-kecil">{t('buku.sampulBelakang')}</span><PilihSampul nilai={b.belakang} otomatis={polos} ubah={(x) => ubah({ belakang: x })} /></div>
          </section>
          <section className="kartu susun">
            <div><span className="judul-kecil">{t('buku.ukuran')}</span><Pilihan label={t('buku.ukuran')} nilai={b.ukuran} ubah={(x) => ubah({ ukuran: x })} daftar={[...Object.keys(UKURAN_BUKU).map((x) => [x, x] as const), ['bebas', t('cetak.bebas')]]} /></div>
            {b.ukuran === 'bebas' && <div className="dua">{(['l', 't'] as const).map((x) => <label key={x}>{t(x === 'l' ? 'cetak.lebar' : 'cetak.tinggi')}<input className="isian" type="number" inputMode="numeric" min={50} max={600} value={bebas[x]} onChange={(e) => aturBebas({ ...bebas, [x]: e.target.value })} onBlur={() => { const n = nomor(bebas[x]); aturBebas({ ...bebas, [x]: String(n) }); ubah({ [x]: n }); }} /></label>)}</div>}
            {b.ukuran !== 'bebas' && <div><span className="judul-kecil">{t('buku.arah')}</span><Pilihan label={t('buku.arah')} nilai={arah} ubah={(x) => ubah({ arah: x })} daftar={[['tegak', t('cetak.tegak')], ['mendatar', t('cetak.mendatar')]]} /></div>}
            <div><span className="judul-kecil">{t('buku.jilid')}</span><Pilihan label={t('buku.jilid')} nilai={b.jilid} ubah={(jilid) => ubah({ jilid })} daftar={JILID.map((x) => [x, t(`jilid.${x}`)] as const)} /></div>
            <p className="kecil">{t(`jilidInfo.${b.jilid}`, { n: punggung(isi.length, b.jilid).toLocaleString(s.bahasa || 'id') })}</p>
            {staples && lebar > tinggi && <p className="kecil">{t('buku.datarStaples', { n: lebar * 2 })}</p>}
            {staples && isi.length > BATAS_STAPLES && <p className="ingat">{t('buku.terlaluTebal')}</p>}
            <Saklar label={t('buku.potong')} nilai={b.potong} ubah={(v) => ubah({ potong: v })} /><p className="kecil">{t('buku.potongInfo')}</p>
          </section>
          <section className="kartu susun">
            <h2>{t('buku.unduh')}</h2><p className="kecil">{t('buku.ringkas', { h: isi.length, l: isi.length / (staples ? 4 : 2), w: staples ? lebar * 2 : lebar, t: tinggi })}</p>
            <div className="dua"><button type="button" className="tombol" disabled={!siap} onClick={() => void kerjakan('isi', (m) => buatPdfIsi(isi, u, judul, m))}><Ikon n="cadangan" />{t('buku.unduhIsi')}</button><button type="button" className="tombol" disabled={!siap} onClick={() => void kerjakan('sampul', () => buatPdfSampul(depan, belakang, isi.length, u, judul, b.potong))}><Ikon n="sampul" />{t('buku.unduhSampul')}</button></div>
            <p className="kecil">{t(staples ? 'buku.caraStaples' : 'buku.caraLain')}</p>
            <button type="button" className="tombol lembut" disabled={!siap} onClick={() => void kerjakan('baca', (m) => buatPdfBaca(depan, isi, belakang, u, judul, m))}><Ikon n="buku" />{t('buku.unduhBaca')}</button>
            <p className="kecil" role="status">{maju}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
