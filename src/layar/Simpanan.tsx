import { useRef, useState } from 'react';
import { boleh } from '../akun/akun';
import { t, waktuPendek } from '../bahasa';
import { hariIni } from '../model/baku';
import type { Halaman } from '../model/tipe';
import { bacaCadangan, buatCadangan } from '../simpan/cadangan';
import { daftarSampah, hapusSelamanya, pulihkan, simpanJurnal, daftarJurnal } from '../simpan/gudang';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Tanya, unduh, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';

export function LayarCadangan() {
  const s = useSetelan(), berkas = useRef<HTMLInputElement>(null), [sibuk, aturSibuk] = useState(false);
  const jalankan = async (f: () => Promise<string>) => { aturSibuk(true); try { kabari(await f()); } catch (e) { const p = (e as Error).message; kabari(t(p === 'rusak' ? 'cadangan.rusak' : p === 'versi' ? 'cadangan.versi' : 'editor.gagal'), 9000); } aturSibuk(false); };
  return (
    <main className="layar sempit">
      <Kepala judul={t('lain.cadangan')} ke="/lainnya" />
      <section className="kartu susun"><p>{t('cadangan.info')}</p>
        <button type="button" className="tombol" disabled={sibuk} onClick={() => void jalankan(async () => { await unduh(await buatCadangan(), `cadangan-capy-journal-${hariIni()}.zip`); aturSetelan({ cadanganTerakhir: Date.now() }); bunyi('simpan'); return t('cadangan.jadi'); })}><Ikon n="cadangan" />{t('cadangan.buat')}</button>
        <p className="kecil">{s.cadanganTerakhir ? t('cadangan.terakhir', { w: waktuPendek(s.cadanganTerakhir) }) : t('cadangan.belum')}</p>
      </section>
      <section className="kartu susun"><p>{t('cadangan.gabung')}</p>
        <button type="button" className="tombol lembut" disabled={sibuk} onClick={() => boleh() && berkas.current!.click()}><Ikon n="pulih" />{t('cadangan.buka')}</button>
        <input ref={berkas} type="file" hidden data-uji="cadangan" accept=".zip,application/zip,application/octet-stream" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void jalankan(async () => t('cadangan.pulih', await bacaCadangan(f))); }} />
      </section>
    </main>
  );
}
/** Halaman yang jurnalnya sudah dihapus dikembalikan ke jurnal pertama yang ada. */
async function kembalikan(h: Halaman) {
  const j = await daftarJurnal();
  if (!j.some((x) => x.id === h.jurnalId)) await simpanJurnal({ id: h.jurnalId, nama: t('jurnal.harian'), warna: '#d9274b', stiker: 'hati', dibuat: Date.now() });
  await pulihkan(h.id);
}
export function LayarSampah() {
  const [d, segarkan] = useMuat(daftarSampah, []), [hapus, aturHapus] = useState<Halaman | null>(null);
  return (
    <main className="layar">
      <Kepala judul={t('lain.sampah')} ke="/lainnya" /><p className="di-latar">{t(d?.length === 0 ? 'sampah.kosong' : 'sampah.info')}</p>
      <div className="kisi-halaman">{d?.map((h) => <div key={h.id} className="kartu-halaman"><KartuHalaman halaman={h} /><strong>{h.judul || t('tanpaJudul')}</strong><div className="tegak"><button type="button" className="tombol lembut" onClick={() => boleh() && void kembalikan(h).then(segarkan)}>{t('sampah.pulihkan')}</button><button type="button" className="tombol polos" onClick={() => boleh() && aturHapus(h)}>{t('sampah.selamanya')}</button></div></div>)}</div>
      {hapus && <Tanya pesan={t('sampah.selamanyaTanya', { judul: hapus.judul || t('tanpaJudul') })} ya={t('sampah.selamanya')} tutup={() => aturHapus(null)} jalankan={() => void hapusSelamanya(hapus.id).then(segarkan)} />}
    </main>
  );
}
