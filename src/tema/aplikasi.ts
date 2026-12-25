export type PolaAplikasi = 'kotak' | 'titik' | 'garis' | 'polos';
export type HurufAplikasi = 'gembul' | 'tangan' | 'rapi';
export type Racikan = { utama: string; latar: string; pola: PolaAplikasi; huruf: HurufAplikasi; sudut: number };
export type TemaAplikasi = Racikan & { lembut: string; aksen: string; kartu: string; tinta: string; tinta2: string; tautan: string; diUtama: string; diLembut: string; diLatar: string; diAksen: string; gelap: boolean };

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const terang = (h: string) => {
  const [r, g, b] = rgb(h).map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const kontras = (a: string, b: string) => { const x = terang(a), y = terang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const campur = (a: string, b: string, k: number) => { const y = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v * (1 - k) + y[i]! * k).toString(16).padStart(2, '0')).join(''); };
const baca = (h: string) => ['#3a1429', '#ffffff', '#000000'].find((t) => kontras(t, h) >= 4.5) ?? '#000000';
/** Menggeser warna ke arah tujuan sedikit demi sedikit sampai cukup kontras dengan alasnya. */
const sampaiTerbaca = (warna: string, tujuan: string, alas: string) => { for (let k = 0; k <= 1; k += 0.05) { const w = campur(warna, tujuan, k); if (kontras(w, alas) >= 4.5) return w; } return tujuan; };

export function buatTema(r: Racikan, tambahan: Partial<Pick<TemaAplikasi, 'lembut' | 'aksen'>> = {}): TemaAplikasi {
  const gelap = terang(r.latar) < 0.18;
  const kartu = gelap ? campur(r.latar, '#ffffff', 0.08) : '#ffffff';
  const lembut = tambahan.lembut ?? campur(r.utama, gelap ? r.latar : '#ffffff', gelap ? 0.6 : 0.76);
  const aksen = tambahan.aksen ?? '#ffd95a';
  const tinta = baca(kartu);
  return { ...r, lembut, aksen, kartu, tinta, gelap, tinta2: sampaiTerbaca(campur(tinta, kartu, 0.34), tinta, kartu), tautan: sampaiTerbaca(r.utama, tinta, kartu), diUtama: baca(r.utama), diLembut: baca(lembut), diLatar: baca(r.latar), diAksen: baca(aksen) };
}
const t = (utama: string, latar: string, pola: PolaAplikasi, lembut: string, aksen: string) => buatTema({ utama, latar, pola, huruf: 'gembul', sudut: 26 }, { lembut, aksen });
export const TEMA_APLIKASI: Record<string, TemaAplikasi> = {
  ceri: t('#c81e4a', '#fff1f5', 'kotak', '#ffd3de', '#ffd95a'),
  langit: t('#1f6fb0', '#e6f4fd', 'garis', '#bfe3f9', '#ffd95a'),
  matcha: t('#3a7549', '#eff8ea', 'titik', '#cfe8c9', '#ffb3c4'),
  lavender: t('#7044ab', '#f5effd', 'kotak', '#dfcff5', '#ffe58c'),
  persik: t('#b8432a', '#fff0e9', 'titik', '#ffd2bd', '#8cc7ef'),
  malam: t('#ff9fb5', '#2a1638', 'titik', '#5b3478', '#ffd95a'),
};
export const HURUF: Record<HurufAplikasi, string> = {
  gembul: "'DynaPuff Variable', system-ui, sans-serif",
  tangan: "Gaegu, 'Comic Sans MS', cursive",
  rapi: "'Plus Jakarta Sans Variable', system-ui, sans-serif",
};
export function polaCss(t: TemaAplikasi): { gambar: string; ukuran: string } {
  const c = t.utama + (t.gelap ? '24' : '2b');
  if (t.pola === 'kotak') return { gambar: `linear-gradient(90deg,${c} 50%,transparent 50%),linear-gradient(${c} 50%,transparent 50%)`, ukuran: '64px 64px' };
  if (t.pola === 'titik') return { gambar: `radial-gradient(${c} 6px,transparent 7px)`, ukuran: '32px 32px' };
  if (t.pola === 'garis') return { gambar: `linear-gradient(90deg,${c} 50%,transparent 50%)`, ukuran: '64px 64px' };
  return { gambar: 'none', ukuran: '64px 64px' };
}
export const temaAplikasi = (s: { tema: string; racikan: Racikan }): TemaAplikasi => (s.tema === 'sendiri' ? buatTema(s.racikan) : TEMA_APLIKASI[s.tema] ?? TEMA_APLIKASI.ceri!);
