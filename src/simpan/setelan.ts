import { useSyncExternalStore } from 'react';
import { namaSetelan } from '../akun/akun';
import type { Buku } from '../cetak/buku';
import type { Hewan } from '../model/tipe';
import type { Racikan } from '../tema/aplikasi';

export const LAGU = ['piknik', 'hujan', 'malam'] as const;
/** Lagu bawaan, atau `milik:<id>` untuk lagu yang ditambahkan pemakai. */
export type Lagu = (typeof LAGU)[number] | `milik:${string}`;
export type Setelan = {
  nama: string; bahasa: 'id' | 'en' | ''; tema: string; racikan: Racikan; maskot: Hewan; namaMaskot: Partial<Record<Hewan, string>>;
  gerak: boolean; suara: boolean; musik: boolean; lagu: Lagu; volMusik: number; volSuara: number; sudahMulai: boolean; cadanganTerakhir: number;
  /** Kapan ajakan mendukung boleh muncul lagi. -1 berarti tidak pernah. */
  dukung: number;
  /** Pilihan terakhir di layar Jadikan buku. */
  buku: Partial<Buku>;
};
const KUNCI = namaSetelan();
export const SETELAN_BAKU: Setelan = {
  nama: '', bahasa: '', tema: 'ceri', racikan: { utama: '#7044ab', latar: '#ffe3ea', pola: 'titik', huruf: 'gembul', sudut: 26 }, maskot: 'capy', namaMaskot: {},
  gerak: true, suara: true, musik: true, lagu: 'piknik', volMusik: 50, volSuara: 50, sudahMulai: false, cadanganTerakhir: 0, dukung: 0, buku: {},
};
const baca = (): Setelan => { try { return { ...SETELAN_BAKU, ...JSON.parse(localStorage.getItem(KUNCI) ?? '{}') }; } catch { return SETELAN_BAKU; } };
let kini = baca();
const pendengar = new Set<() => void>();
export const setelan = () => kini;
export function aturSetelan(isi: Partial<Setelan>) {
  kini = { ...kini, ...isi };
  try { localStorage.setItem(KUNCI, JSON.stringify(kini)); } catch { /* tetap berlaku sampai aplikasi ditutup */ }
  pendengar.forEach((f) => f());
}
export const dengarkan = (f: () => void) => { pendengar.add(f); return () => void pendengar.delete(f); };
export const useSetelan = () => useSyncExternalStore(dengarkan, setelan);
