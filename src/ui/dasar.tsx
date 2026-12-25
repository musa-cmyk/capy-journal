import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { t } from '../bahasa';
import { maskotSvg } from '../gambar/maskot';
import { stikerSvg } from '../gambar/stiker';
import type { Hewan } from '../model/tipe';
import { Ikon, type NamaIkon } from './Ikon';

export const pergi = (ke: string) => { location.hash = ke; };
export const Maskot = ({ hewan, label }: { hewan: Hewan; label?: string }) => <svg viewBox="0 0 240 240" className="gambar" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} dangerouslySetInnerHTML={{ __html: maskotSvg(hewan) }} />;
export const Stiker = ({ nama }: { nama: string }) => <svg viewBox="0 0 100 100" className="gambar" aria-hidden="true" dangerouslySetInnerHTML={{ __html: stikerSvg(nama) }} />;
export const TombolIkon = ({ ikon, label, onClick, tekan, mati, kelas = '' }: { ikon: NamaIkon; label: string; onClick: () => void; tekan?: boolean; mati?: boolean; kelas?: string }) => <button type="button" className={`bulat ${tekan ? 'nyala' : ''} ${kelas}`} aria-label={label} title={label} aria-pressed={tekan} disabled={mati} onClick={onClick}><Ikon n={ikon} /></button>;
export const Kepala = ({ judul, ke, kanan }: { judul: string; ke?: string; kanan?: ReactNode }) => (
  <header className="kepala">{ke !== undefined && <TombolIkon ikon="kembali" label={t('kembali')} onClick={() => pergi(ke)} />}<h1>{judul}</h1>{kanan && <div className="kanan">{kanan}</div>}</header>
);
export const Saklar = ({ label, nilai, ubah }: { label: string; nilai: boolean; ubah: (v: boolean) => void }) => { const id = useId(); return <div className="saklar"><label htmlFor={id}>{label}</label><input id={id} type="checkbox" role="switch" checked={nilai} onChange={(e) => ubah(e.target.checked)} /></div>; };
export function Pilihan<T extends string>({ daftar, nilai, ubah, label }: { daftar: readonly (readonly [T, string])[]; nilai: T; ubah: (v: T) => void; label: string }) {
  return <div className="segmen" role="group" aria-label={label}>{daftar.map(([v, n]) => <button type="button" key={v} aria-pressed={v === nilai} onClick={() => ubah(v)}>{n}</button>)}</div>;
}

/** Lembar dari bawah layar. Memakai <dialog> supaya fokus dan tombol Escape ditangani browser. */
export function Lembar({ judul, tutup, children, kaki }: { judul: string; tutup: () => void; children: ReactNode; kaki?: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={r} className="lembar" aria-label={judul} onCancel={(e) => { e.preventDefault(); tutup(); }} onPointerDown={(e) => { if (e.target === r.current) tutup(); }}>
      <div className="isi-lembar"><div className="kepala-lembar"><h2>{judul}</h2><TombolIkon ikon="tutup" label={t('tutup')} onClick={tutup} /></div>{children}{kaki && <div className="kaki">{kaki}</div>}</div>
    </dialog>
  );
}
export function Tanya({ pesan, ya, jalankan, tutup }: { pesan: string; ya: string; jalankan: () => void; tutup: () => void }) {
  return <Lembar judul={ya} tutup={tutup} kaki={<><button type="button" className="tombol lembut" onClick={tutup}>{t('batal')}</button><button type="button" className="tombol" onClick={() => { tutup(); jalankan(); }}>{ya}</button></>}><p>{pesan}</p></Lembar>;
}

let pesanKini = '', jamPesan: ReturnType<typeof setTimeout>;
const pendengar = new Set<() => void>();
export function kabari(p: string, lama = 5000) { pesanKini = p; pendengar.forEach((f) => f()); clearTimeout(jamPesan); if (p) jamPesan = setTimeout(() => kabari(''), lama); }
export function Kabar() {
  const p = useSyncExternalStore((f) => { pendengar.add(f); return () => void pendengar.delete(f); }, () => pesanKini);
  return <div className="kabar" role="status" aria-live="polite">{p && <span>{p}</span>}</div>;
}
export function useMuat<T>(muat: () => Promise<T>, kunci: unknown[]): [T | undefined, () => void] {
  const [d, atur] = useState<T>(), [n, ulang] = useState(0);
  useEffect(() => { let hidup = true; muat().then((x) => hidup && atur(x)).catch(() => hidup && kabari(t('galat.gudang'))); return () => { hidup = false; }; }, [...kunci, n]);
  return [d, () => ulang((x) => x + 1)];
}
export async function unduh(b: Blob, nama: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = nama; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}
