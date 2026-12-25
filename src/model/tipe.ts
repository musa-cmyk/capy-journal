export const HEWAN = ['capy', 'kucing', 'kelinci', 'kambing', 'sapi', 'jerapah', 'panda', 'gajah', 'ayam', 'penguin', 'katak', 'singa'] as const;
export type Hewan = (typeof HEWAN)[number];
export const LATAR = ['kotak', 'awan', 'malam', 'kelopak'] as const;
export type Latar = (typeof LATAR)[number];
export const KERTAS_HALAMAN = ['tema', 'titik', 'garis', 'kotak', 'merahmuda', 'biru', 'kuning', 'putih'] as const;
export type KertasHalaman = (typeof KERTAS_HALAMAN)[number];
export type NamaSusunan = 'kosong' | 'kolase' | 'harian' | 'pekan' | 'kartupos' | 'suasana' | 'syukur' | 'bacaan' | 'resep';
export type HurufTeks = 'tangan' | 'gembul' | 'rapi';

type Dasar = { id: string; x: number; y: number; lebar: number; putar: number };
export type IsiBenda =
  | { jenis: 'stiker'; nama: string }
  | { jenis: 'maskot'; hewan: Hewan }
  | { jenis: 'foto'; fotoId: string; bingkai: 'polaroid' | 'polos'; rasio: number }
  | { jenis: 'washi'; pola: number }
  | { jenis: 'teks'; isi: string; huruf: HurufTeks; ukuran: number; warna: string }
  | { jenis: 'coretan'; titik: number[]; warna: string; tebal: number; asli: [number, number] };
/** x dan y adalah titik tengah benda, dalam satuan kertas 320 x 440. */
export type Benda = Dasar & IsiBenda;

export type Halaman = {
  v: 1; id: string; jurnalId: string; judul: string; tanggal: string; tema: string; susunan: NamaSusunan;
  kertas: KertasHalaman; latar: Latar; bidang: Record<string, string>; benda: Benda[]; polos: boolean;
  /** Bagian template yang dihapus: `k:` kotak, `w:` pita, `s:` stiker bawaan. */
  tanpa?: string[];
  dibuat: number; diubah: number; dibuang?: number;
};
export type Jurnal = { id: string; nama: string; warna: string; stiker: string; dibuat: number };
export type Foto = { id: string; blob: Blob; lebar: number; tinggi: number; dibuat: number };
export const LEBAR = 320;
export const TINGGI = 440;
