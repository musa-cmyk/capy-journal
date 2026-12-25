import { useSyncExternalStore } from 'react';
import { bahasaKini } from '../bahasa';

type Dwibahasa = string | Record<string, string>;
type Mentah = { id: string; type: 'info' | 'update' | 'penting'; title: Dwibahasa; body: Dwibahasa; url?: string; date: string; minVersion?: string; maxVersion?: string; pinned?: boolean };
export type Kabar = { id: string; jenis: Mentah['type']; judul: string; isi: string; url: string; tanggal: string };
type Simpanan = { waktu: number; daftar: Mentah[]; donasi: string; dibaca: string[] };
const KUNCI = 'capy-journal:kabar', JEDA = 6 * 36e5, SAWERIA = 'https://saweria.co/pixeldev';

/** Negatif jika a lebih lama dari b. */
export const bandingVersi = (a: string, b: string) => { const p = (v: string) => v.replace(/^v/, '').split('.').map((x) => parseInt(x, 10) || 0), x = p(a), y = p(b); for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0); return 0; };
const teksSah = (x: unknown): x is Dwibahasa => typeof x === 'string' || (!!x && typeof x === 'object' && Object.values(x).every((v) => typeof v === 'string'));
const alamatSah = (u: unknown) => typeof u === 'string' && /^(https:\/\/|#\/)/.test(u);
/** Memilih kabar yang bentuknya benar dan cocok untuk versi ini. Kabar yang disematkan selalu di atas. */
export function saringKabar(isi: unknown, versi: string): Mentah[] {
  const d = (isi as { announcements?: unknown })?.announcements;
  if (!Array.isArray(d)) return [];
  return d.filter((k): k is Mentah => !!k && typeof k.id === 'string' && ['info', 'update', 'penting'].includes(k.type) && teksSah(k.title) && teksSah(k.body) && /^\d{4}-\d\d-\d\d$/.test(k.date) && (!k.minVersion || bandingVersi(versi, k.minVersion) >= 0) && (!k.maxVersion || bandingVersi(versi, k.maxVersion) <= 0))
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.date.localeCompare(a.date)).slice(0, 30);
}
const baca = (): Simpanan => { try { const s = JSON.parse(localStorage.getItem(KUNCI) ?? '{}'); return { waktu: Number(s.waktu) || 0, daftar: Array.isArray(s.daftar) ? s.daftar : [], donasi: alamatSah(s.donasi) ? s.donasi : SAWERIA, dibaca: Array.isArray(s.dibaca) ? s.dibaca : [] }; } catch { return { waktu: 0, daftar: [], donasi: SAWERIA, dibaca: [] }; } };
let kini = baca();
const pendengar = new Set<() => void>();
const atur = (s: Partial<Simpanan>) => { kini = { ...kini, ...s }; try { localStorage.setItem(KUNCI, JSON.stringify(kini)); } catch { /* tetap berlaku sampai ditutup */ } pendengar.forEach((f) => f()); };
const pakai = (x: Dwibahasa) => (typeof x === 'string' ? x : x[bahasaKini()] ?? x.en ?? Object.values(x)[0] ?? '');
/** Mengambil kabar dari situs ini sendiri, paling sering sekali per 6 jam. Gagal berarti memakai simpanan terakhir. */
export async function periksaKabar(paksa = false): Promise<boolean> {
  if (!paksa && Date.now() - kini.waktu < JEDA) return true;
  try {
    const r = await fetch(`${import.meta.env.BASE_URL}info.json`, { cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!r.ok) return false;
    const isi = await r.json(), donasi = isi?.donation?.saweria;
    atur({ waktu: Date.now(), daftar: saringKabar(isi, __VERSI__), donasi: typeof donasi === 'string' && donasi.startsWith('https://') ? donasi : SAWERIA });
    return true;
  } catch { return false; }
}
export const tandaiDibaca = (id: string[]) => atur({ dibaca: [...new Set([...kini.dibaca, ...id])].slice(-200) });
export function useKabar() {
  const s = useSyncExternalStore((f) => { pendengar.add(f); return () => void pendengar.delete(f); }, () => kini);
  const daftar = s.daftar.map((k): Kabar => ({ id: k.id, jenis: k.type, judul: pakai(k.title), isi: pakai(k.body), url: alamatSah(k.url) ? k.url! : '', tanggal: k.date }));
  return { daftar, donasi: s.donasi, dibaca: s.dibaca, baru: daftar.filter((k) => !s.dibaca.includes(k.id)) };
}
