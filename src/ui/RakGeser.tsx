import { useEffect, useRef, useState } from 'react';
import { t, tanggalPanjang } from '../bahasa';
import type { Halaman } from '../model/tipe';
import { pergi, TombolIkon } from './dasar';
import { KartuHalaman } from './halaman';

/** Semua karya dalam tumpukan yang bisa digeser. Yang paling depan bisa diketuk untuk melanjutkan. */
export function RakGeser({ halaman }: { halaman: Halaman[] }) {
  const jalur = useRef<HTMLDivElement>(null), [kini, aturKini] = useState(0), n = halaman.length, h = halaman[Math.min(kini, n - 1)]!;
  const atur = () => {
    const j = jalur.current;
    if (!j) return;
    const lebar = (j.children[0] as HTMLElement).offsetWidth, p = j.scrollLeft / lebar;
    [...j.children].forEach((e, i) => { const d = Math.max(-2.5, Math.min(2.5, i - p)), a = Math.abs(d), s = (e as HTMLElement).style; s.transform = `translateX(${-d * 34}%) rotate(${d * 5}deg) scale(${1 - Math.min(a, 1) * 0.14 - Math.max(0, a - 1) * 0.08})`; s.zIndex = String(100 - Math.round(a * 10)); s.opacity = a > 2 ? String(Math.max(0, 1 - (a - 2) * 2)) : '1'; });
    aturKini(Math.max(0, Math.min(n - 1, Math.round(p))));
  };
  useEffect(() => { atur(); const r = new ResizeObserver(atur); r.observe(jalur.current!); return () => r.disconnect(); }, [n]);
  const ke = (i: number) => { const j = jalur.current!; j.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * (j.children[0] as HTMLElement).offsetWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return (
    <div className="rak-geser" role="group" aria-label={t('rak.semua')} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ke(kini + (e.key === 'ArrowRight' ? 1 : -1)); } }}>
      <div ref={jalur} className="jalur" onScroll={atur}>
        {halaman.map((x, i) => <button type="button" key={x.id} tabIndex={i === kini ? 0 : -1} aria-hidden={i !== kini} aria-label={t('rak.buka', { judul: x.judul || t('tanpaJudul') })} onClick={() => (i === kini ? pergi(`/halaman/${x.id}`) : ke(i))}>{Math.abs(i - kini) < 4 ? <KartuHalaman halaman={x} kunci={`r${x.id}`} /> : <span className="kosong" />}</button>)}
      </div>
      <div className="ket-rak">
        <TombolIkon ikon="kembali" label={t('rak.mundur')} mati={kini === 0} onClick={() => ke(kini - 1)} />
        <div><strong>{h.judul || t('tanpaJudul')}</strong><span>{tanggalPanjang(h.tanggal)}{n > 1 && ` · ${t('rak.ke', { i: kini + 1, n })}`}</span></div>
        <TombolIkon ikon="kembali" kelas="balik" label={t('rak.lanjut')} mati={kini >= n - 1} onClick={() => ke(kini + 1)} />
      </div>
    </div>
  );
}
