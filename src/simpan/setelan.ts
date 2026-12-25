import { useSyncExternalStore } from 'react';
import type { Hewan } from '../model/tipe';
import type { Racikan } from '../tema/aplikasi';

export const LAGU = ['piknik', 'hujan', 'malam'] as const;
export type Lagu = (typeof LAGU)[number];
export type Setelan = {
  nama: string; bahasa: 'id' | 'en' | ''; tema: string; racikan: Racikan; maskot: Hewan; namaMaskot: Partial<Record<Hewan, string>>;
  gerak: boolean; suara: boolean; musik: boolean; lagu: Lagu; sudahMulai: boolean; cadanganTerakhir: number;
};
const KUNCI = 'capy-journal:setelan';
export const SETELAN_BAKU: Setelan = {
  nama: '', bahasa: '', tema: 'ceri', racikan: { utama: '#7044ab', latar: '#ffe3ea', pola: 'titik', huruf: 'gembul', sudut: 26 }, maskot: 'capy', namaMaskot: {},
  gerak: true, suara: true, musik: true, lagu: 'piknik', sudahMulai: false, cadanganTerakhir: 0,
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
