import { LEBAR, TINGGI, type Benda, type Halaman } from './tipe';

export type Aksi =
  | { aksi: 'tambah'; benda: Benda }
  | { aksi: 'pindah'; id: string; x: number; y: number }
  | { aksi: 'ukur'; id: string; lebar: number }
  | { aksi: 'putar'; id: string; putar: number }
  | { aksi: 'ubah'; id: string; isi: Record<string, unknown> }
  | { aksi: 'urut'; id: string; ke: 'depan' | 'belakang' | 'maju' | 'mundur' }
  | { aksi: 'hapus'; id: string }
  | { aksi: 'buangBagian'; bagian: string[] }
  | { aksi: 'kembalikan' }
  | { aksi: 'bidang'; kunci: string; isi: string }
  | { aksi: 'halaman'; isi: Partial<Pick<Halaman, 'judul' | 'tanggal' | 'kertas' | 'latar' | 'tema' | 'polos'>> };

const jepit = (n: number, a: number, b: number) => Math.min(b, Math.max(a, Number.isFinite(n) ? n : a));
const bulat = (n: number) => Math.round(n * 100) / 100;

export function terapkan(h: Halaman, a: Aksi): Halaman {
  const ganti = (id: string, f: (b: Benda) => Benda) => ({ ...h, benda: h.benda.map((b) => (b.id === id ? f(b) : b)) });
  switch (a.aksi) {
    case 'tambah': return { ...h, benda: [...h.benda, a.benda] };
    case 'pindah': return ganti(a.id, (b) => ({ ...b, x: bulat(jepit(a.x, 0, LEBAR)), y: bulat(jepit(a.y, 0, TINGGI)) }));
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
