import id from './id.json';
import en from './en.json';

export type Kunci = keyof typeof id;
export type Bahasa = 'id' | 'en';
const KAMUS: Record<Bahasa, Record<Kunci, string>> = { id, en };
let kini: Bahasa = 'id';

/** Bahasa serumpun memakai bahasa Indonesia, selebihnya Inggris. */
export function bahasaAwal(daftar: readonly string[]): Bahasa {
  for (const b of daftar) {
    const k = b.toLowerCase().split('-')[0]!;
    if (['id', 'ms', 'jv', 'su', 'min', 'bug', 'ban', 'mad', 'ace'].includes(k)) return 'id';
    return 'en';
  }
  return 'id';
}
export const bahasaKini = () => kini;
export function aturBahasa(b: Bahasa) { kini = b; if (typeof document !== 'undefined') document.documentElement.lang = b; }
export const t = (k: Kunci, isi: Record<string, string | number> = {}) => (KAMUS[kini][k] ?? KAMUS.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n: string) => String(isi[n] ?? ''));
export const tanggalPanjang = (iso: string) => { const d = new Date(iso + 'T12:00:00'); return Number.isNaN(d.getTime()) ? iso : new Intl.DateTimeFormat(kini, { day: 'numeric', month: 'long', year: 'numeric' }).format(d); };
export const hariPanjang = (d: Date) => new Intl.DateTimeFormat(kini === 'en' ? 'en-GB' : kini, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
export const waktuPendek = (n: number) => new Intl.DateTimeFormat(kini, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(n);
export const bulanTahun = (ym: string) => new Intl.DateTimeFormat(kini === 'en' ? 'en-GB' : kini, { month: 'long', year: 'numeric' }).format(new Date(`${ym}-15T12:00:00`));
