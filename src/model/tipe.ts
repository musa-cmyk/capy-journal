export const HEWAN = ['capy', 'kucing', 'kelinci', 'kambing', 'sapi', 'jerapah', 'panda', 'gajah', 'ayam', 'penguin', 'katak', 'singa'] as const;
export type Hewan = (typeof HEWAN)[number];
export const LATAR = ['kotak', 'awan', 'malam', 'kelopak'] as const;
export type Latar = (typeof LATAR)[number];
export const KERTAS_HALAMAN = ['tema', 'titik', 'garis', 'kotak', 'merahmuda', 'biru', 'kuning', 'putih'] as const;
export type KertasHalaman = (typeof KERTAS_HALAMAN)[number];
export const SAMPUL = ['sampulMaskot', 'sampulLabel', 'sampulFoto', 'sampulBingkai', 'sampulPita', 'sampulPolos'] as const;
export type NamaSampul = (typeof SAMPUL)[number];
export const POLA_SAMPUL = ['polos', 'kotak', 'garis', 'titik'] as const;
/** Warna dan pola sampul pilihan sendiri. Jika tidak ada, sampul memakai pola temanya. */
export type AlasSampul = { warna: string; motif: string; pola: (typeof POLA_SAMPUL)[number] };
export type NamaSusunan = 'kosong' | 'kolase' | 'harian' | 'pekan' | 'kartupos' | 'suasana' | 'syukur' | 'bacaan' | 'resep' | NamaSampul | 'bukuJudul' | 'bukuBulan';
export const HURUF_TEKS = ['tangan', 'gembul', 'rapi', 'caveat', 'patrick', 'indie', 'shadows', 'kalam', 'mali', 'playpen', 'fredoka', 'amatic', 'dancing', 'pacifico', 'mesin'] as const;
export type HurufTeks = (typeof HURUF_TEKS)[number];

export const BINGKAI = ['polaroid', 'polos', 'garis', 'putus', 'perangko', 'renda', 'film', 'sudut'] as const;
export type Bingkai = (typeof BINGKAI)[number];
export const TEPI = ['tanpa', 'stiker', 'gunting', 'putus', 'titik', 'garis', 'warna', 'cahaya'] as const;
/** `jalur` mengelilingi orang atau benda yang latarnya sudah dihapus, dalam satuan lebar foto = 1000. */
export type Tepi = { jenis: (typeof TEPI)[number]; warna: string; tebal: number; jalur: string };
export const NOTA = ['kotak', 'sobek', 'garis', 'lakban', 'hati', 'awan', 'gelembung', 'label'] as const;
export type Nota = { bentuk: (typeof NOTA)[number]; warna: string };
/** Usapan penghapus, dalam satuan lebar benda = 1 dan berpusat di tengah benda. */
export type Hapusan = { r: number; t: number[] };
type Dasar = { id: string; x: number; y: number; lebar: number; putar: number; hapusan?: Hapusan[] };
export type IsiBenda =
  | { jenis: 'stiker'; nama: string }
  | { jenis: 'maskot'; hewan: Hewan }
  | { jenis: 'foto'; fotoId: string; bingkai: Bingkai; rasio: number; warnaBingkai?: string; asli?: string; tepi?: Tepi }
  | { jenis: 'washi'; pola: number }
  | { jenis: 'teks'; isi: string; huruf: HurufTeks; ukuran: number; warna: string; nota?: Nota }
  | { jenis: 'coretan'; titik: number[]; warna: string; tebal: number; asli: [number, number] };
/** x dan y adalah titik tengah benda, dalam satuan kertas 320 x 440 atau 440 x 320. */
export type Benda = Dasar & IsiBenda;

export type Halaman = {
  v: 1; id: string; jurnalId: string; judul: string; tanggal: string; tema: string; susunan: NamaSusunan;
  kertas: KertasHalaman; latar: Latar; bidang: Record<string, string>; benda: Benda[]; polos: boolean;
  /** Bagian template yang dihapus: `k:` kotak, `w:` pita, `s:` stiker bawaan. */
  tanpa?: string[];
  /** Huruf tiap kotak template. Jika tidak ada, memakai tulisan tangan. */
  hurufKotak?: Record<string, HurufTeks>;
  /** Tidak ada berarti tegak 320 x 440. Mendatar berukuran 440 x 320. */
  arah?: 'mendatar';
  /** Sampul dihias seperti halaman, tetapi tidak ikut di daftar halaman jurnal. */
  jenis?: 'sampul';
  alas?: AlasSampul;
  /** Sampul yang dipasang tepat sebelum halaman ini di buku. */
  sampulId?: string;
  dibuat: number; diubah: number; dibuang?: number;
};
export type Jurnal = { id: string; nama: string; warna: string; stiker: string; dibuat: number; sampulId?: string };
export type Foto = { id: string; blob: Blob; lebar: number; tinggi: number; dibuat: number };
export const LEBAR = 320;
export const TINGGI = 440;
export type Arah = 'tegak' | 'mendatar';
export const arahDari = (h: Pick<Halaman, 'arah'>): Arah => h.arah ?? 'tegak';
export const kertasDari = (h: Pick<Halaman, 'arah'>) => (h.arah ? { w: TINGGI, h: LEBAR } : { w: LEBAR, h: TINGGI });
export const rasioDari = (h: Pick<Halaman, 'arah'>) => { const k = kertasDari(h); return k.w / k.h; };
