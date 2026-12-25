import { useEffect, useRef, useState } from 'react';
import { bahasaKini, t } from '../bahasa';
import { bacaTanda, ID_KLIEN, masuk } from './akun';

type Gsi = { initialize: (o: object) => void; renderButton: (e: HTMLElement, o: object) => void };
const ambilGsi = () => (window as { google?: { accounts?: { id?: Gsi } } }).google?.accounts?.id;
let janji: Promise<Gsi> | null = null;
const muat = () => (janji ??= new Promise<Gsi>((ok, gagal) => {
  const s = document.createElement('script'), batal = () => { janji = null; s.remove(); gagal(new Error('gsi')); }, jam = setTimeout(batal, 15_000);
  s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
  s.onload = () => { clearTimeout(jam); const g = ambilGsi(); if (g) ok(g); else batal(); };
  s.onerror = () => { clearTimeout(jam); batal(); };
  document.head.append(s);
}));
/** Google menolak masuk dari browser di dalam aplikasi seperti Instagram, Facebook, dan TikTok. */
export const didalamAplikasi = (ua: string) => /; wv\)|FBAN|FBAV|Instagram|musical_ly|BytedanceWebview|Line\//i.test(ua);

export function TombolGoogle() {
  const wadah = useRef<HTMLDivElement>(null), [keadaan, atur] = useState<'memuat' | 'siap' | 'gagal'>('memuat'), [ditolak, aturDitolak] = useState(false), [n, ulang] = useState(0), bahasa = bahasaKini(), tertutup = didalamAplikasi(navigator.userAgent);
  useEffect(() => {
    if (tertutup) return;
    let hidup = true;
    atur('memuat');
    muat().then((g) => {
      if (!hidup || !wadah.current) return;
      const nonce = crypto.randomUUID();
      g.initialize({ client_id: ID_KLIEN, nonce, callback: (r: { credential: string }) => { try { masuk(bacaTanda(r.credential, ID_KLIEN, nonce), bahasa); } catch { aturDitolak(true); } } });
      wadah.current.replaceChildren();
      g.renderButton(wadah.current, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: bahasa, width: Math.min(320, wadah.current.clientWidth || 280) });
      atur('siap');
    }, () => hidup && atur('gagal'));
    return () => { hidup = false; };
  }, [n, bahasa]);
  if (tertutup) return <p className="ingat">{t('masuk.browser')}</p>;
  return (
    <div className="google">
      {keadaan === 'memuat' && <p className="kecil" role="status">{t('masuk.memuat')}</p>}
      {(keadaan === 'gagal' || ditolak) && <p className="ingat" role="alert">{t(keadaan === 'gagal' ? 'masuk.gagal' : 'masuk.ditolak')}</p>}
      {keadaan === 'gagal' && <button type="button" className="tombol lembut" onClick={() => ulang(n + 1)}>{t('masuk.ulang')}</button>}
      <div ref={wadah} className="tombol-google" />
    </div>
  );
}
