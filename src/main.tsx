import '@fontsource/gaegu/latin-700.css';
import '@fontsource-variable/dynapuff/index.css';
import '@fontsource-variable/plus-jakarta-sans/index.css';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/patrick-hand/latin-400.css';
import '@fontsource/indie-flower/latin-400.css';
import '@fontsource/shadows-into-light/latin-400.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/mali/latin-500.css';
import '@fontsource/playpen-sans/latin-500.css';
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/amatic-sc/latin-700.css';
import '@fontsource/dancing-script/latin-600.css';
import '@fontsource/pacifico/latin-400.css';
import '@fontsource/special-elite/latin-400.css';
import './gaya.css';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { aturBahasa, bahasaAwal } from './bahasa';
import { bersihkanSampah, bukaGudang } from './simpan/gudang';
import { siapkanJurnal } from './simpan/jurnalAwal';
import { setelan } from './simpan/setelan';
import { KELUARGA } from './gambar/ukur';
import { siapkanSuara } from './suara';

aturBahasa(setelan().bahasa || bahasaAwal(navigator.languages));
siapkanSuara();
const huruf = Promise.all(Object.values(KELUARGA).map((k) => document.fonts.load(`${k.tebal} 20px ${k.nama}`)));
const siap = (async () => {
  await bukaGudang();
  if (setelan().sudahMulai) await siapkanJurnal();
  void bersihkanSampah().catch(() => {});
  void navigator.storage?.persist?.().catch(() => {});
})().then(() => true, () => false);
// Lebar teks diukur dengan huruf aslinya, jadi hurufnya ditunggu sebentar.
void Promise.all([siap, Promise.race([huruf, new Promise((r) => setTimeout(r, 2500))])]).then(([gudang]) => createRoot(document.getElementById('akar')!).render(<App gudang={gudang} />));
