import { memo, useEffect, useReducer } from 'react';
import { HalamanSvg, type Mode } from '../gambar/HalamanSvg';
import type { Halaman } from '../model/tipe';
import { ambilFoto, fotoDipakai } from '../simpan/gudang';

const url = new Map<string, string>(), jalan = new Set<string>();
/** Alamat foto untuk ditampilkan. Dimuat sekali lalu dipakai bersama. */
export function useFoto(h: Pick<Halaman, 'benda' | 'bidang'>[]) {
  const [, segarkan] = useReducer((x: number) => x + 1, 0);
  const ids = h.flatMap(fotoDipakai), kunci = ids.join();
  useEffect(() => {
    let hidup = true;
    for (const id of ids) {
      if (url.has(id)) continue;
      const tunggu = async () => { if (!jalan.has(id)) { jalan.add(id); const f = await ambilFoto(id).catch(() => undefined); if (f) url.set(id, URL.createObjectURL(f.blob)); jalan.delete(id); } else while (jalan.has(id)) await new Promise((r) => setTimeout(r, 40)); if (hidup) segarkan(); };
      void tunggu();
    }
    return () => { hidup = false; };
  }, [kunci]);
  return (id: string) => url.get(id);
}
export const KartuHalaman = memo(function KartuHalaman({ halaman, mode = 'lihat', kunci }: { halaman: Halaman; mode?: Mode; kunci?: string }) {
  const foto = useFoto([halaman]);
  return <div className="kertas"><HalamanSvg halaman={halaman} mode={mode} foto={foto} kunci={kunci} /></div>;
});
