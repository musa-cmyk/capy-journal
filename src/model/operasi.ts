import { arahDari, kertasDari, type Arah, type Benda, type Halaman, type HurufTeks } from './tipe';

export type Aksi =
  | { aksi: 'tambah'; benda: Benda }
  | { aksi: 'pindah'; id: string; x: number; y: number }
  | { aksi: 'ukur'; id: string; lebar: number }
  | { aksi: 'putar'; id: string; putar: number }
  | { aksi: 'ubah'; id: string; isi: Record<string, unknown> }
  | { aksi: 'urut'; id: string; ke: 'depan' | 'belakang' | 'maju' | 'mundur' }
  | { aksi: 'hapus'; id: string }
  | { aksi: 'buangBagian'; bagian: string[] }
  | { aksi: 'hurufKotak'; kunci: string; huruf: HurufTeks }
  | { aksi: 'susun'; id: string; ke: number }
  | { aksi: 'arah'; ke: Arah }
  | { aksi: 'kembalikan' }
  | { aksi: 'usap'; titik: number[]; r: number; coretanSaja: boolean; tinggi: (b: Benda) => number }
  | { aksi: 'bidang'; kunci: string; isi: string }
  | { aksi: 'halaman'; isi: Partial<Pick<Halaman, 'judul' | 'tanggal' | 'kertas' | 'latar' | 'tema' | 'polos' | 'alas' | 'sampulId'>> };

const jepit = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(n) ? n : a));
const bulat = (n: number) => Math.round(n * 100) / 100;

/** Menerapkan usapan penghapus ke satu benda. Benda yang tidak tersentuh dikembalikan apa adanya. */
function usap(b: Benda, titik: number[], r: number, tinggi: number): Benda {
  const s = (-b.putar * Math.PI) / 180, c = Math.cos(s), n = Math.sin(s), t: number[] = [], x1 = b.lebar / 2 + r, y1 = tinggi / 2 + r;
  let kena = false;
  for (let i = 0; i < titik.length; i += 2) { const dx = titik[i]! - b.x, dy = titik[i + 1]! - b.y, x = dx * c - dy * n, y = dx * n + dy * c; if (Math.abs(x) <= x1 && Math.abs(y) <= y1) kena = true; t.push(Math.round((x / b.lebar) * 1e4) / 1e4, Math.round((y / b.lebar) * 1e4) / 1e4); }
  return kena ? { ...b, hapusan: [...(b.hapusan ?? []), { r: Math.round((r / b.lebar) * 1e4) / 1e4, t }] } : b;
}
const jarakGaris = (x: number, y: number, t: number[]) => { let d = Infinity; for (let i = 0; i < t.length; i += 2) { const x0 = t[i]!, y0 = t[i + 1]!, dx = (t[i + 2] ?? x0) - x0, dy = (t[i + 3] ?? y0) - y0, k = dx || dy ? jepit(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1) : 0; d = Math.min(d, Math.hypot(x - x0 - k * dx, y - y0 - k * dy)); } return d; };
/** Coretan yang seluruh garisnya sudah terhapus dibuang supaya tidak tertinggal sebagai benda kosong. */
function habis(b: Benda): boolean {
  if (b.jenis !== 'coretan' || !b.hapusan) return false;
  const [w, h] = b.asli, tebal = b.tebal / 2 / w;
  for (let i = 0; i < b.titik.length; i += 2) { const x = (b.titik[i]! - w / 2) / w, y = (b.titik[i + 1]! - h / 2) / w; if (!b.hapusan.some((u) => jarakGaris(x, y, u.t) <= u.r - tebal * 0.6)) return false; }
  return true;
}

export function terapkan(h: Halaman, a: Aksi): Halaman {
  const ganti = (id: string, f: (b: Benda) => Benda) => ({ ...h, benda: h.benda.map((b) => (b.id === id ? f(b) : b)) });
  switch (a.aksi) {
    case 'tambah': return { ...h, benda: [...h.benda, a.benda] };
    case 'pindah': return ganti(a.id, (b) => ({ ...b, x: bulat(jepit(a.x, 0, kertasDari(h).w)), y: bulat(jepit(a.y, 0, kertasDari(h).h)) }));
    case 'ukur': return ganti(a.id, (b) => ({ ...b, lebar: bulat(jepit(a.lebar, 16, 480)) }));
    case 'putar': return ganti(a.id, (b) => ({ ...b, putar: bulat(((a.putar % 360) + 360) % 360) }));
    case 'ubah': return ganti(a.id, (b) => ({ ...b, ...a.isi, id: b.id, jenis: b.jenis }) as Benda);
    case 'hapus': return { ...h, benda: h.benda.filter((b) => b.id !== a.id) };
    case 'buangBagian': {
      const bidang = { ...h.bidang }, tanpa = new Set(h.tanpa);
      for (const b of a.bagian) if (!b.startsWith('b:')) tanpa.add(b);
      for (const b of a.bagian) if (b.startsWith('k:')) { delete bidang[b.slice(2)]; delete bidang[`${b.slice(2)}ket`]; }
      return { ...h, bidang, tanpa: [...tanpa], benda: h.benda.filter((b) => !a.bagian.includes(`b:${b.id}`)) };
    }
    case 'usap': return { ...h, benda: h.benda.flatMap((b) => { if (a.coretanSaja && b.jenis !== 'coretan') return [b]; const c = usap(b, a.titik, a.r, a.tinggi(b)); return habis(c) ? [] : [c]; }) };
    case 'hurufKotak': return { ...h, hurufKotak: { ...h.hurufKotak, [a.kunci]: a.huruf } };
    case 'susun': { const b = h.benda.find((x) => x.id === a.id); if (!b) return h; const benda = h.benda.filter((x) => x.id !== a.id); benda.splice(jepit(Math.round(a.ke), 0, benda.length), 0, b); return { ...h, benda }; }
    // Isi kotak tetap, hanya letaknya mengikuti susunan arah yang baru. Benda digeser sebanding.
    case 'arah': { if (arahDari(h) === a.ke) return h; const { arah: _, ...sisa } = h, k = kertasDari(h); return { ...sisa, ...(a.ke === 'mendatar' ? { arah: 'mendatar' as const } : {}), benda: h.benda.map((b) => ({ ...b, x: bulat((b.x * k.h) / k.w), y: bulat((b.y * k.w) / k.h) })) }; }
    case 'kembalikan': return { ...h, tanpa: [] };
    case 'bidang': return { ...h, bidang: { ...h.bidang, [a.kunci]: a.isi } };
    case 'halaman': return { ...h, ...a.isi };
    case 'urut': {
      const i = h.benda.findIndex((b) => b.id === a.id);
      if (i < 0) return h;
      const benda = [...h.benda];
      const [b] = benda.splice(i, 1);
      const ke = a.ke === 'depan' ? benda.length : a.ke === 'belakang' ? 0 : jepit(i + (a.ke === 'maju' ? 1 : -1), 0, benda.length);
      benda.splice(ke, 0, b!);
      return { ...h, benda };
    }
  }
}

export function buatRiwayat(awal: Halaman, batas = 100) {
  let lalu: Halaman[] = [], nanti: Halaman[] = [], kini = awal;
  return {
    get kini() { return kini; },
    get bisaBatal() { return lalu.length > 0; },
    get bisaUlang() { return nanti.length > 0; },
    catat(h: Halaman) { if (h === kini) return; lalu = [...lalu, kini].slice(-batas); nanti = []; kini = h; },
    batal() { const h = lalu.pop(); if (h) { nanti.push(kini); kini = h; } return kini; },
    ulang() { const h = nanti.pop(); if (h) { lalu.push(kini); kini = h; } return kini; },
  };
}
export type Riwayat = ReturnType<typeof buatRiwayat>;
