import { useRef, useState } from 'react';
import { t, type Kunci } from '../bahasa';
import { daftarLagu, hapusLagu, tambahLagu, type LaguMilik } from '../simpan/lagu';
import { aturSetelan, LAGU, setelan, useSetelan, type Lagu } from '../simpan/setelan';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Kepala, Saklar, Tanya, TombolIkon, useMuat } from '../ui/dasar';

const Geser = ({ label, nilai, ubah, lepas }: { label: string; nilai: number; ubah: (v: number) => void; lepas?: () => void }) => <div className="geser volume"><span>{label}</span><span>{nilai}%</span><input type="range" aria-label={label} min={0} max={100} step={5} value={nilai} onChange={(e) => ubah(Number(e.target.value))} onPointerUp={lepas} onKeyUp={lepas} /></div>;

export function Suasana() {
  const s = useSetelan(), berkas = useRef<HTMLInputElement>(null), [milik, segarkan] = useMuat<LaguMilik[]>(daftarLagu, []), [hapus, aturHapus] = useState<LaguMilik | null>(null), [sibuk, aturSibuk] = useState(false);
  const pilih = (lagu: Lagu) => aturSetelan({ lagu, musik: true });
  const terima = async (daftar: File[]) => {
    aturSibuk(true);
    for (const f of daftar) try { const l = await tambahLagu(f); pilih(`milik:${l.id}`); } catch (e) { const p = (e as Error).message; kabari(p === 'besar' ? t('musik.besar', { nama: f.name }) : p === 'format' ? t('musik.gagal', { nama: f.name }) : t('editor.gagal'), 8000); }
    aturSibuk(false); segarkan();
  };
  const Baris = ({ lagu, nama }: { lagu: Lagu; nama: string }) => <button type="button" aria-pressed={s.lagu === lagu} onClick={() => pilih(lagu)}><Ikon n={s.lagu === lagu ? 'selesai' : 'musik'} /><span>{nama}</span></button>;
  return (
    <div className="susun">
      <Saklar label={t('editor.musik')} nilai={s.musik} ubah={(musik) => aturSetelan({ musik })} />
      <Geser label={t('musik.volume')} nilai={s.volMusik} ubah={(volMusik) => aturSetelan({ volMusik })} />
      <div className="lagu" role="group" aria-label={t('musik.lagu')}>
        {LAGU.map((l) => <div key={l}><Baris lagu={l} nama={t(`musik.${l}` as Kunci)} /></div>)}
        {!!milik?.length && <span className="judul-kecil">{t('musik.milik')}</span>}
        {milik?.map((l) => <div key={l.id}><Baris lagu={`milik:${l.id}`} nama={l.nama} /><TombolIkon ikon="hapus" label={`${t('hapus')} ${l.nama}`} onClick={() => aturHapus(l)} /></div>)}
      </div>
      <button type="button" className="tombol lembut" disabled={sibuk} onClick={() => berkas.current!.click()}><Ikon n="tambah" />{t('musik.tambah')}</button>
      <input ref={berkas} type="file" hidden multiple data-uji="lagu" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ''; if (f.length) void terima(f); }} />
      <p className="kecil">{t('musik.milikInfo')}</p>
      <Saklar label={t('editor.suara')} nilai={s.suara} ubah={(suara) => aturSetelan({ suara })} />
      <Geser label={t('musik.volumeEfek')} nilai={s.volSuara} ubah={(volSuara) => aturSetelan({ volSuara })} lepas={() => bunyi('tempel')} />
      <Saklar label={t('editor.gerak')} nilai={s.gerak} ubah={(gerak) => aturSetelan({ gerak })} />
      {hapus && <Tanya pesan={t('musik.hapusTanya', { nama: hapus.nama })} ya={t('hapus')} tutup={() => aturHapus(null)} jalankan={() => void hapusLagu(hapus.id).then(() => { if (setelan().lagu === `milik:${hapus.id}`) aturSetelan({ lagu: 'piknik' }); segarkan(); })} />}
    </div>
  );
}
export const LayarSuasana = () => <main className="layar sempit"><Kepala judul={t('lain.suasana')} ke="/lainnya" /><section className="kartu"><Suasana /></section><p className="kartu kecil">{t('musik.info')}</p></main>;
