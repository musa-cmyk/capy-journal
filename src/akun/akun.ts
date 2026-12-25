import { useSyncExternalStore } from 'react';

/** ID klien web dari Google Cloud. Bukan rahasia. Jika kosong, aplikasi berjalan tanpa masuk. */
export const ID_KLIEN: string = import.meta.env?.VITE_ID_KLIEN ?? '';
export type Akun = { sub: string; nama: string; email: string };
const AKUN = 'capy-journal:akun', PEMILIK = 'capy-journal:pemilik';
const ambil = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const bacaAkun = (): Akun | null => { try { const a = JSON.parse(ambil(AKUN) ?? 'null'); return a && /^\d{1,64}$/.test(a.sub) ? { sub: a.sub, nama: String(a.nama ?? ''), email: String(a.email ?? '') } : null; } catch { return null; } };
const kini = ID_KLIEN ? bacaAkun() : null;
export const akun = () => kini;
export const perluMasuk = () => !!ID_KLIEN && !kini;

/** Tiap akun punya ruang sendiri di perangkat. Akun pertama yang masuk meneruskan karya yang sudah ada. */
export function ruang(sub: string | undefined, pemilik: string | null): string { return !pemilik || sub === pemilik ? '' : sub ?? 'tamu'; }
const ruangKini = () => (ID_KLIEN ? ruang(kini?.sub, ambil(PEMILIK)) : '');
export const namaGudang = () => ['capy-journal', ruangKini()].filter(Boolean).join('-');
export const namaSetelan = () => ['capy-journal:setelan', ruangKini()].filter(Boolean).join(':');

/** Membaca tanda masuk dari Google. Ditolak jika bukan untuk aplikasi ini, kedaluwarsa, atau bukan jawaban atas permintaan ini. */
export function bacaTanda(tanda: string, klien: string, nonce: string, sekarang = Date.now()): Akun & { panggilan: string } {
  let p: Record<string, unknown>;
  try { p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(tanda.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); } catch { throw new Error('tanda'); }
  if (!klien || p.aud !== klien || !['https://accounts.google.com', 'accounts.google.com'].includes(p.iss as string) || !(Number(p.exp) * 1000 > sekarang) || p.nonce !== nonce || !/^\d{1,64}$/.test(String(p.sub))) throw new Error('tanda');
  const nama = String(p.name ?? p.email ?? '');
  return { sub: String(p.sub), nama, email: String(p.email ?? ''), panggilan: String(p.given_name ?? nama).slice(0, 24) };
}
/** Menyimpan akun lalu memuat ulang supaya semua data memakai ruang akun itu. */
export function masuk(a: Akun & { panggilan: string }, bahasa: string) {
  if (!ambil(PEMILIK)) localStorage.setItem(PEMILIK, a.sub);
  const kunci = ['capy-journal:setelan', ruang(a.sub, ambil(PEMILIK))].filter(Boolean).join(':'), s = JSON.parse(ambil(kunci) ?? '{}');
  localStorage.setItem(kunci, JSON.stringify({ ...s, nama: s.nama || a.panggilan, bahasa: s.bahasa || bahasa, sudahMulai: true }));
  localStorage.setItem(AKUN, JSON.stringify({ sub: a.sub, nama: a.nama, email: a.email }));
  location.reload();
}
export function keluar() { try { localStorage.removeItem(AKUN); } catch { /* tidak ada yang perlu dihapus */ } location.hash = '#/'; location.reload(); }

let terbuka = false;
const pendengar = new Set<() => void>();
const atur = (v: boolean) => { terbuka = v; pendengar.forEach((f) => f()); };
export const tutupMasuk = () => atur(false);
export const useMasuk = () => useSyncExternalStore((f) => { pendengar.add(f); return () => void pendengar.delete(f); }, () => terbuka);
/** Dipanggil sebelum membuat atau mengubah karya. Jika belum masuk, lembar masuk dibuka dan hasilnya false. */
export function boleh(): boolean { if (!perluMasuk()) return true; atur(true); return false; }
