import { useEffect, useRef, useState, type PointerEvent as Tunjuk, type ReactNode } from 'react';
import { t } from '../bahasa';
import type { Benda } from '../model/tipe';
import { TombolIkon } from './dasar';

type Prop = { benda: Benda[]; pilih: string; nama: (b: Benda) => string; gambar: (b: Benda) => ReactNode; ketuk: (id: string) => void; hapus: (id: string) => void; susun: (id: string, ke: number) => void };
/** Daftar lapisan, yang paling depan di atas. Tahan sebentar lalu geser untuk mengubah urutannya. */
export function DaftarLapisan({ benda, pilih, nama, gambar, ketuk, hapus, susun }: Prop) {
  const urut = [...benda].reverse(), daftar = useRef<HTMLUListElement>(null), jam = useRef<ReturnType<typeof setTimeout>>(undefined), awal = useRef<{ id: string; dari: number; y: number; tinggi: number } | null>(null), [seret, aturSeret] = useState<{ id: string; dari: number; ke: number; dy: number } | null>(null), aktif = useRef(false);
  // Selama menyeret, layar tidak boleh ikut bergulir. Pendengarnya harus dipasang langsung karena React memasangnya secara pasif.
  useEffect(() => { const d = daftar.current!, f = (e: TouchEvent) => { if (aktif.current) e.preventDefault(); }; d.addEventListener('touchmove', f, { passive: false }); return () => { d.removeEventListener('touchmove', f); clearTimeout(jam.current); }; }, []);
  const turun = (e: Tunjuk<HTMLLIElement>, id: string, dari: number) => {
    if (e.button || (e.target as Element).closest('.bulat')) return;
    const li = e.currentTarget, y = e.clientY, p = e.pointerId;
    awal.current = { id, dari, y, tinggi: li.offsetHeight + 4 };
    clearTimeout(jam.current);
    jam.current = setTimeout(() => { aktif.current = true; try { li.setPointerCapture(p); } catch { /* sudah dilepas */ } navigator.vibrate?.(15); aturSeret({ id, dari, ke: dari, dy: 0 }); }, 280);
  };
  const jalan = (e: Tunjuk) => {
    const a = awal.current;
    if (!a) return;
    const dy = e.clientY - a.y;
    if (!aktif.current) { if (Math.abs(dy) > 8) { clearTimeout(jam.current); awal.current = null; } return; }
    aturSeret({ id: a.id, dari: a.dari, dy, ke: Math.min(urut.length - 1, Math.max(0, a.dari + Math.round(dy / a.tinggi))) });
  };
  const naik = (batal: boolean) => { clearTimeout(jam.current); awal.current = null; if (aktif.current && seret) { if (!batal && seret.ke !== seret.dari) susun(seret.id, urut.length - 1 - seret.ke); setTimeout(() => { aktif.current = false; }, 0); } aturSeret(null); };
  const geser = (id: string, i: number) => (!seret ? undefined : seret.id === id ? { transform: `translateY(${seret.dy}px) scale(1.03)`, zIndex: 2 } : { transform: `translateY(${i > seret.dari && i <= seret.ke ? -100 : i < seret.dari && i >= seret.ke ? 100 : 0}%)`, transition: 'transform .15s' });
  return (
    <>
      {benda.length > 1 && <p className="kecil">{t('lapisan.info')}</p>}
      <ul ref={daftar} className={`lapisan bisa-geser ${seret ? 'menyeret' : ''}`}>
        {!benda.length && <li className="kecil">{t('editor.lapisanKosong')}</li>}
        {urut.map((b, i) => <li key={b.id} data-lapisan={b.id} className={seret?.id === b.id ? 'dipegang' : ''} style={geser(b.id, i)} onPointerDown={(e) => turun(e, b.id, i)} onPointerMove={jalan} onPointerUp={() => naik(false)} onPointerCancel={() => naik(true)} onContextMenu={(e) => e.preventDefault()}>
          <button type="button" aria-pressed={b.id === pilih} onClick={() => { if (!aktif.current) ketuk(b.id); }} onKeyDown={(e) => { if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return; e.preventDefault(); susun(b.id, urut.length - 1 - i + (e.key === 'ArrowUp' ? 1 : -1)); }}><span className="mini">{gambar(b)}</span><span className="nama">{nama(b)}</span></button>
          <TombolIkon ikon="hapus" label={`${t('hapus')} ${nama(b)}`} onClick={() => hapus(b.id)} />
        </li>)}
      </ul>
    </>
  );
}
