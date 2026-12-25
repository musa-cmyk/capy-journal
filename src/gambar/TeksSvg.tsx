import type { HurufTeks } from '../model/tipe';
import { kananKeKiri, pecahBaris } from './baris';
import { KELUARGA, pengukur } from './ukur';

type Atur = { teks: string; w: number; h?: number; huruf: HurufTeks; ukuran: number };
type Hasil = { baris: string[]; u: number; tinggi: number };
const ingat = new Map<string, Hasil>();
// Ukuran yang dihitung sebelum hurufnya termuat tidak dipakai lagi.
if (typeof document !== 'undefined') document.fonts.addEventListener('loadingdone', () => ingat.clear());
/** Menyusun teks ke dalam kotak. Jika tidak muat tingginya, huruf dikecilkan sampai muat. */
export function susunTeks({ teks, w, h, huruf, ukuran }: Atur): Hasil {
  const kunci = `${huruf}|${ukuran}|${w}|${h}|${teks}`, ada = ingat.get(kunci);
  if (ada) return ada;
  const hitung = (u: number) => { const baris = pecahBaris(teks, w, pengukur(huruf, u)); return { baris, u, tinggi: baris.length * u * KELUARGA[huruf].tinggi }; };
  let r = hitung(ukuran);
  while (h && r.tinggi > h + 1 && r.u > 5) r = hitung(Math.max(5, r.u - Math.max(0.5, r.u * 0.06)));
  if (ingat.size > 400) ingat.clear();
  ingat.set(kunci, r);
  return r;
}
type Prop = Atur & { x: number; y: number; warna: string; tengah?: boolean; tegakTengah?: boolean; pudar?: boolean };
export function TeksSvg({ x, y, warna, tengah, tegakTengah, pudar, ...a }: Prop) {
  const { baris, u, tinggi } = susunTeks(a), k = KELUARGA[a.huruf], y0 = y + (tegakTengah && a.h ? Math.max(0, (a.h - tinggi) / 2) : 0);
  return (
    <g fontFamily={k.nama} fontWeight={k.tebal} fontSize={u} fill={warna} opacity={pudar ? 0.55 : undefined}>
      {baris.map((b, i) => {
        const rtl = kananKeKiri(b);
        return <text key={i} x={tengah ? x + a.w / 2 : rtl ? x + a.w : x} y={y0 + u * (k.tinggi / 2 + 0.33) + i * u * k.tinggi} textAnchor={tengah ? 'middle' : 'start'} direction={rtl ? 'rtl' : undefined} xmlSpace="preserve">{b}</text>;
      })}
    </g>
  );
}
