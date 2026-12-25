import { useEffect, useMemo, useState } from 'react';
import { boleh } from '../akun/akun';
import { bahasaKini, t, type Kunci } from '../bahasa';
import { halamanBaru } from '../model/baku';
import type { Arah, NamaSusunan } from '../model/tipe';
import { daftarJurnal, simpanHalaman } from '../simpan/gudang';
import { bunyi } from '../suara';
import { SUSUNAN, URUTAN_SUSUNAN } from '../tema/susunan';
import { TEMA } from '../tema/template';
import { kabari, Kepala, pergi, Pilihan, Stiker, useMuat } from '../ui/dasar';
import { KartuHalaman } from '../ui/halaman';

export const PilihTema = ({ nilai, ubah }: { nilai: string; ubah: (t: string) => void }) => <div className="tema-template" role="group" aria-label={t('template.tema')}>{Object.entries(TEMA).map(([n, x]) => <button type="button" key={n} aria-pressed={n === nilai} onClick={() => ubah(n)}><span style={{ background: x.lencana }}><Stiker nama={x.stiker[0]} /></span>{t(`tema.${n}` as Kunci)}</button>)}</div>;

export function LayarTemplate({ jurnal: awal }: { jurnal: string }) {
  const [saring, aturSaring] = useState<'semua' | 'harian' | 'liburan' | 'bacaan'>('semua'), [tema, aturTema] = useState('piknik'), [jurnal, aturJurnal] = useState(awal), [arah, aturArah] = useState<Arah>('tegak');
  const [daftar] = useMuat(daftarJurnal, []);
  useEffect(() => { if (daftar && !daftar.some((j) => j.id === jurnal)) aturJurnal(daftar[0]?.id ?? ''); }, [daftar]);
  const contoh = useMemo(() => URUTAN_SUSUNAN.map((s) => ({ ...halamanBaru({ jurnalId: '', susunan: s, tema, arah }), id: `c${s}` })), [tema, arah, bahasaKini()]);
  const buat = async (susunan: NamaSusunan) => {
    if (!boleh()) return;
    try { const h = halamanBaru({ jurnalId: jurnal || 'lepas', susunan, tema, arah }); if (tema === 'malam') h.latar = 'malam'; if (tema === 'laut') h.latar = 'awan'; await simpanHalaman(h, 0); bunyi('simpan'); pergi(`/halaman/${h.id}`); } catch { kabari(t('editor.gagal')); }
  };
  return (
    <main className="layar">
      <Kepala judul={t('template.judul')} ke={awal ? `/jurnal/${awal}` : '/'} />
      <PilihTema nilai={tema} ubah={(n) => { bunyi('pilih'); aturTema(n); }} />
      <Pilihan label={t('cetak.arah')} nilai={arah} ubah={(x) => { bunyi('pilih'); aturArah(x); }} daftar={[['tegak', t('cetak.tegak')], ['mendatar', t('cetak.mendatar')]]} />
      <div className="baris-alat">
        <div className="cip" role="group" aria-label={t('template.judul')}>{(['semua', 'harian', 'liburan', 'bacaan'] as const).map((k) => <button type="button" key={k} aria-pressed={saring === k} onClick={() => aturSaring(k)}>{t(`template.${k}`)}</button>)}</div>
        <label className="pilih-jurnal">{t('template.simpanDi')}<select value={jurnal} onChange={(e) => aturJurnal(e.target.value)}>{daftar?.map((j) => <option key={j.id} value={j.id}>{j.nama}</option>)}</select></label>
      </div>
      <div className="kisi-halaman">{contoh.filter((h) => saring === 'semua' || SUSUNAN[h.susunan].jenis === saring).map((h) => <button type="button" key={h.susunan} className="kartu-halaman" onClick={() => void buat(h.susunan)}><KartuHalaman halaman={h} mode="contoh" kunci={`${h.susunan}${tema}${arah}`} /><strong>{t(`susunan.${h.susunan}` as Kunci)}</strong></button>)}</div>
      <button type="button" className="tombol besar melayang" onClick={() => void buat('kosong')}>{t('template.kosong')}</button>
    </main>
  );
}
