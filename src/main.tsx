import '@fontsource/gaegu/latin-700.css';
import '@fontsource-variable/dynapuff/index.css';
import '@fontsource-variable/plus-jakarta-sans/index.css';
import './gaya.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { aturBahasa, bahasaAwal } from './bahasa';
import { daftarHalaman, daftarJurnal, simpanJurnal, bersihkanSampah } from './simpan/gudang';
import { setelan } from './simpan/setelan';
import { siapkanSuara } from './suara';
import { idBaru } from './model/baku';
import { t } from './bahasa';

aturBahasa(setelan().bahasa || bahasaAwal(navigator.languages));
siapkanSuara();
const huruf = Promise.all(['700 20px Gaegu', "600 20px 'DynaPuff Variable'", "600 20px 'Plus Jakarta Sans Variable'"].map((f) => document.fonts.load(f)));
const siap = (async () => {
  if (!(await daftarJurnal()).length && !(await daftarHalaman()).length) {
    const awal = [['jurnal.harian', '#d9274b', 'hati'], ['jurnal.liburan', '#7cbdec', 'bintang'], ['jurnal.bacaan', '#ffd95a', 'ceri']] as const;
    for (const [i, [n, warna, stiker]] of awal.entries()) await simpanJurnal({ id: idBaru(), nama: t(n), warna, stiker, dibuat: Date.now() + i });
  }
  void bersihkanSampah().catch(() => {});
  void navigator.storage?.persist?.().catch(() => {});
})().then(() => true, () => false);
// Lebar teks diukur dengan huruf aslinya, jadi hurufnya ditunggu sebentar.
void Promise.all([siap, Promise.race([huruf, new Promise((r) => setTimeout(r, 2500))])]).then(([gudang]) => createRoot(document.getElementById('akar')!).render(<App gudang={gudang} />));
