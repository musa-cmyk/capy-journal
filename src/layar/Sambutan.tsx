import { useState } from 'react';
import { ID_KLIEN } from '../akun/akun';
import { TombolGoogle } from '../akun/TombolGoogle';
import { bahasaKini, t } from '../bahasa';
import { aturSetelan, setelan } from '../simpan/setelan';
import { siapkanJurnal } from '../simpan/jurnalAwal';
import { Maskot, Pilihan } from '../ui/dasar';

export function Sambutan() {
  const [nama, atur] = useState(setelan().nama);
  const mulai = async () => { await siapkanJurnal().catch(() => {}); aturSetelan({ nama: nama.trim().slice(0, 24), sudahMulai: true }); };
  return (
    <main className="sambutan">
      <div className="atas"><h1>Capy Journal</h1><p>{t('tagline')}</p><div className="ayun"><Maskot hewan="capy" /></div></div>
      <form className="kartu" onSubmit={(e) => { e.preventDefault(); if (!ID_KLIEN) void mulai(); }}>
        <Pilihan label={t('lain.bahasa')} nilai={bahasaKini()} ubah={(b) => aturSetelan({ bahasa: b })} daftar={[['id', 'Indonesia'], ['en', 'English']]} />
        {ID_KLIEN ? <><TombolGoogle /><button type="button" className="tombol polos" onClick={() => void mulai()}>{t('mulai.lihat')}</button><p className="kecil">{t('mulai.infoMasuk')}</p></> : <>
        <label htmlFor="nama">{t('mulai.tanya')}</label>
        <input id="nama" className="isian" value={nama} maxLength={24} autoComplete="nickname" placeholder={t('mulai.nama')} onChange={(e) => atur(e.target.value)} />
        <button className="tombol besar">{t('mulai.tombol')}</button>
        <p className="kecil">{t('mulai.info')}</p></>}
      </form>
    </main>
  );
}
