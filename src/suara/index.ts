import { ambilLagu } from '../simpan/lagu';
import { aturSetelan, dengarkan, LAGU, setelan, type Lagu } from '../simpan/setelan';

export type NamaBunyi = 'tempel' | 'lepas' | 'pilih' | 'batal' | 'simpan';
let ctx: AudioContext | null = null, disentuh = false;
/** Volume 50 adalah keras bawaan; 100 kira-kira tiga kali lebih keras. */
export const kerasDari = (v: number) => (Math.min(100, Math.max(0, v)) / 50) ** 1.5;
let salurMusik: GainNode, salurEfek: GainNode;
const konteks = () => {
  if (!ctx) {
    const K = window.AudioContext ?? (window as any).webkitAudioContext;
    if (!K) return null;
    ctx = new K() as AudioContext;
    salurMusik = ctx.createGain(); salurEfek = ctx.createGain();
    salurMusik.connect(ctx.destination); salurEfek.connect(ctx.destination);
    aturVolume();
  }
  return ctx;
};
function aturVolume() { if (!ctx) return; salurMusik.gain.setTargetAtTime(kerasDari(setelan().volMusik), ctx.currentTime, 0.03); salurEfek.gain.setTargetAtTime(kerasDari(setelan().volSuara), ctx.currentTime, 0.03); }

const NADA: Record<NamaBunyi, [mulai: number, akhir: number, jeda: number][]> = {
  tempel: [[420, 900, 0]], lepas: [[640, 380, 0]], pilih: [[520, 700, 0]], batal: [[500, 260, 0]], simpan: [[523, 523, 0], [659, 659, 0.09], [784, 784, 0.18]],
};
function nada(c: AudioContext, dari: number, ke: number, saat: number, lama: number, keras: number, jenis: OscillatorType = 'sine') {
  const o = c.createOscillator(), g = c.createGain();
  o.type = jenis;
  o.frequency.setValueAtTime(dari, saat); o.frequency.exponentialRampToValueAtTime(ke, saat + lama * 0.6);
  g.gain.setValueAtTime(keras, saat); g.gain.exponentialRampToValueAtTime(0.001, saat + lama);
  o.connect(g).connect(salurEfek); o.start(saat); o.stop(saat + lama + 0.02);
}
export function bunyi(n: NamaBunyi) {
  if (!setelan().suara || !disentuh) return;
  const c = konteks();
  if (c) for (const [a, b, d] of NADA[n]) nada(c, a, b, c.currentTime + d, 0.16, 0.14);
}
/** Suara hewan: dua nada pendek dengan tinggi berbeda untuk tiap maskot. */
export function bunyiMaskot(tinggi: number) {
  const c = setelan().suara && disentuh ? konteks() : null;
  if (c) [0, 0.13].forEach((d, i) => nada(c, tinggi * (i ? 1.25 : 1), tinggi * (i ? 1.6 : 1.3), c.currentTime + d, 0.18, 0.16, 'triangle'));
}

// Musik latar digubah sendiri dan dimainkan langsung oleh aplikasi, tanpa berkas suara.
const f = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
type Gubahan = { tempo: number; akor: number[][]; melodi: (number | 0)[][]; petik: OscillatorType; lama: number; keras: number; hujan?: boolean; bantal: number };
const GUBAHAN: Record<(typeof LAGU)[number], Gubahan> = {
  piknik: {
    tempo: 100, petik: 'triangle', lama: 1.1, keras: 0.075, bantal: 0.012, akor: [[48, 64, 67, 72], [45, 60, 64, 69], [41, 57, 60, 65], [43, 59, 62, 67], [48, 64, 67, 72], [52, 59, 64, 67], [41, 57, 60, 65], [43, 59, 62, 65]],
    melodi: [[76, 0, 79, 0, 84, 0, 79, 76], [72, 0, 76, 0, 81, 0, 76, 0], [77, 0, 81, 79, 77, 0, 72, 0], [74, 0, 79, 0, 74, 0, 0, 0], [76, 0, 79, 0, 88, 0, 84, 0], [83, 0, 79, 0, 76, 0, 79, 0], [81, 79, 77, 0, 76, 0, 74, 0], [72, 0, 74, 0, 71, 0, 0, 0]],
  },
  hujan: {
    tempo: 66, petik: 'sine', lama: 2.4, keras: 0.085, bantal: 0.02, hujan: true, akor: [[41, 57, 60, 64], [40, 55, 59, 62], [38, 53, 57, 60], [36, 52, 55, 59]],
    melodi: [[0, 0, 76, 0, 0, 72, 0, 0], [71, 0, 0, 0, 74, 0, 0, 0], [0, 0, 69, 0, 72, 0, 0, 0], [67, 0, 0, 0, 0, 0, 0, 0], [0, 0, 79, 0, 0, 76, 0, 72], [0, 0, 74, 0, 71, 0, 0, 0], [72, 0, 0, 69, 0, 0, 0, 0], [0, 0, 0, 0, 67, 0, 0, 0]],
  },
  malam: {
    tempo: 58, petik: 'sine', lama: 3, keras: 0.07, bantal: 0.024, akor: [[45, 60, 64, 69], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]],
    melodi: [[81, 0, 0, 0, 76, 0, 0, 0], [0, 0, 77, 0, 0, 0, 72, 0], [79, 0, 0, 0, 0, 0, 76, 0], [74, 0, 0, 0, 0, 0, 0, 0], [0, 0, 84, 0, 81, 0, 0, 0], [77, 0, 0, 0, 0, 0, 0, 0], [76, 0, 0, 0, 72, 0, 0, 0], [71, 0, 0, 0, 74, 0, 0, 0]],
  },
};
type Main = { lagu: Lagu; henti: () => void; jeda?: () => void; lanjut?: () => void };
let main: Main | null = null;
function mulaiLagu(c: AudioContext, lagu: (typeof LAGU)[number]): Main {
  const g = GUBAHAN[lagu], keluar = c.createGain(), gema = c.createDelay(1), balik = c.createGain(), saring = c.createBiquadFilter();
  keluar.gain.setValueAtTime(0.0001, c.currentTime); keluar.gain.exponentialRampToValueAtTime(1, c.currentTime + 2);
  gema.delayTime.value = 0.36; balik.gain.value = 0.26; saring.type = 'lowpass'; saring.frequency.value = lagu === 'piknik' ? 3600 : 2000;
  saring.connect(keluar); saring.connect(gema); gema.connect(balik); balik.connect(gema); balik.connect(keluar); keluar.connect(salurMusik);
  let derau: AudioBufferSourceNode | null = null;
  if (g.hujan) {
    const isi = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = isi.getChannelData(0), p = c.createBiquadFilter(), k = c.createGain();
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.7 + 0.3 * Math.sin(i / 9000));
    derau = c.createBufferSource(); derau.buffer = isi; derau.loop = true; p.type = 'bandpass'; p.frequency.value = 1500; p.Q.value = 0.4; k.gain.value = 0.022;
    derau.connect(p).connect(k).connect(keluar); derau.start();
  }
  const petik = (midi: number, saat: number, keras: number, lama: number) => {
    for (const [kali, bagian] of [[1, 1], [2, 0.22]] as const) { const o = c.createOscillator(), a = c.createGain(); o.type = g.petik; o.frequency.value = f(midi) * kali; a.gain.setValueAtTime(0.0001, saat); a.gain.exponentialRampToValueAtTime(keras * bagian, saat + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, saat + lama); o.connect(a).connect(saring); o.start(saat); o.stop(saat + lama + 0.05); }
  };
  const bantal = (midi: number, saat: number, lama: number) => { const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.frequency.value = f(midi); a.gain.setValueAtTime(0.0001, saat); a.gain.linearRampToValueAtTime(g.bantal, saat + lama * 0.35); a.gain.linearRampToValueAtTime(0.0001, saat + lama * 1.1); o.connect(a).connect(saring); o.start(saat); o.stop(saat + lama * 1.15); };
  const ketuk = 60 / g.tempo / 2;
  let langkah = 0, berikut = c.currentTime + 0.1;
  const isi = () => {
    if (c.state !== 'running') return;
    if (berikut < c.currentTime) berikut = c.currentTime + 0.05;
    while (berikut < c.currentTime + 0.6) {
      const i = langkah % 8, birama = Math.floor(langkah / 8), akor = g.akor[birama % g.akor.length]!, m = g.melodi[birama % g.melodi.length]![i]!;
      if (i === 0) { petik(akor[0]!, berikut, g.keras * 0.9, g.lama * 1.4); akor.slice(1).forEach((n) => bantal(n, berikut, ketuk * 8)); }
      if (i % 2 === 0) petik(akor[1 + ((i / 2) % 3)]!, berikut, g.keras * 0.42, g.lama);
      if (m && (birama % 16 < 12 || i % 4 === 0)) petik(m, berikut, g.keras, g.lama);
      langkah++; berikut += ketuk * (i % 2 ? 0.94 : 1.06);
    }
  };
  const jam = setInterval(isi, 180);
  isi();
  return { lagu, henti: () => { clearInterval(jam); keluar.gain.cancelScheduledValues(c.currentTime); keluar.gain.setTargetAtTime(0, c.currentTime, 0.12); setTimeout(() => { derau?.stop(); keluar.disconnect(); }, 700); } };
}
/** Lagu milik pemakai diputar berulang dari berkasnya. Dipelankan sedikit karena rekaman biasanya jauh lebih keras. */
function mulaiMilik(c: AudioContext, lagu: Lagu): Main {
  const a = new Audio(), g = c.createGain(), ini: Main = { lagu, henti: () => { selesai = true; g.gain.setTargetAtTime(0, c.currentTime, 0.12); setTimeout(() => { a.pause(); a.removeAttribute('src'); URL.revokeObjectURL(url); g.disconnect(); }, 500); }, jeda: () => a.pause(), lanjut: () => void a.play().catch(() => {}) };
  let url = '', selesai = false;
  a.loop = true; g.gain.value = 0.35;
  c.createMediaElementSource(a).connect(g).connect(salurMusik);
  ambilLagu(lagu.slice(6)).then((l) => {
    if (selesai) return;
    if (!l) { aturSetelan({ lagu: 'piknik' }); return; }
    url = URL.createObjectURL(l.blob); a.src = url;
    if (!document.hidden) ini.lanjut!();
  }).catch(() => {});
  return ini;
}
/** Memutar lagu, atau berhenti jika null. Tidak berbunyi sebelum layar disentuh karena dilarang browser. */
export function aturMusik(lagu: Lagu | null) {
  if (main?.lagu === lagu) return;
  main?.henti(); main = null;
  const c = lagu && disentuh ? konteks() : null;
  if (lagu && c) main = (LAGU as readonly string[]).includes(lagu) ? mulaiLagu(c, lagu as (typeof LAGU)[number]) : mulaiMilik(c, lagu);
  document.documentElement.dataset.musik = main ? main.lagu : 'mati';
}
const selaras = () => { aturVolume(); aturMusik(setelan().musik ? setelan().lagu : null); };
export function siapkanSuara() {
  document.documentElement.dataset.musik = 'mati';
  const pertama = () => { disentuh = true; void konteks()?.resume(); selaras(); };
  for (const e of ['pointerup', 'keydown'] as const) window.addEventListener(e, pertama, { capture: true, once: true });
  document.addEventListener('visibilitychange', () => { if (!disentuh || !ctx) return; if (document.hidden) { main?.jeda?.(); void ctx.suspend(); } else { void ctx.resume(); main?.lanjut?.(); } });
  dengarkan(selaras);
}
