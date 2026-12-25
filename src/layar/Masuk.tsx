import { tutupMasuk, useMasuk } from '../akun/akun';
import { TombolGoogle } from '../akun/TombolGoogle';
import { t } from '../bahasa';
import { useSetelan } from '../simpan/setelan';
import { Lembar, Maskot } from '../ui/dasar';

export const IsiMasuk = () => <><p>{t('masuk.isi')}</p><TombolGoogle /><p className="kecil">{t('mulai.infoMasuk')}</p></>;
export function LembarMasuk() {
  const s = useSetelan();
  if (!useMasuk()) return null;
  return <Lembar judul={t('masuk.judul')} tutup={tutupMasuk}><div className="wajah tengah-wajah"><Maskot hewan={s.maskot} /></div><IsiMasuk /></Lembar>;
}
