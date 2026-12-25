import { memo, type ReactNode } from 'react';
import { t, tanggalPanjang, type Kunci } from '../bahasa';
import { kertasDari, type Benda, type Halaman, type KertasHalaman } from '../model/tipe';
import { SUSUNAN, susunanDari, type Kotak } from '../tema/susunan';
import { temaDari, WASHI, type MotifWashi, type Pola, type TemaTemplate } from '../tema/template';
import { BENTUK_NOTA, FotoSvg, NotaSvg, tinggiFoto } from './bingkai';
import { ADEGAN } from './data-adegan';
import { maskotSvg } from './maskot';
import { stikerSvg } from './stiker';
import { susunTeks, TeksSvg } from './TeksSvg';

export type Mode = 'lihat' | 'sunting' | 'contoh';
type Prop = { halaman: Halaman; foto?: (id: string) => string | undefined; mode?: Mode; kunci?: string; pilihHiasan?: boolean };
const TINTA = '#3a1a2c';
export const SUASANA = ['#ffd95a', '#ff9fb5', '#7cbdec', '#8cc498', '#a987d6'];
const SOBEK_BAWAH = [[1, .88], [.94, .93], [.88, .87], [.8, .94], [.71, .89], [.63, .96], [.54, .9], [.45, .97], [.36, .91], [.27, .98], [.18, .92], [.09, .99], [0, .93]];
const LABEL = [[.01, .06], [.2, 0], [.45, .05], [.7, .01], [.99, .07], [1, .92], [.78, 1], [.52, .94], [.26, .99], [0, .93]];
const NOTA = [[0, 0], [1, 0], [1, .92], [.84, .98], [.66, .93], [.48, 1], [.3, .94], [.14, .99], [0, .93]];
const poli = (p: number[][], x: number, y: number, w: number, h: number) => p.map(([a, b]) => `${(x + a! * w).toFixed(1)},${(y + b! * h).toFixed(1)}`).join(' ');

export function PolaSvg({ id, p }: { id: string; p: Pola }) {
  const u = p.ukuran;
  return (
    <pattern id={id} width={u} height={u} patternUnits="userSpaceOnUse" patternTransform={p.sudut ? `rotate(${p.sudut})` : undefined}>
      {p.jenis === 'kotak' && <><rect width={u / 2} height={u} fill={p.warna} /><rect width={u} height={u / 2} fill={p.warna} /></>}
      {p.jenis === 'garis' && <rect width={u / 2} height={u} fill={p.warna} />}
      {p.jenis === 'titik' && <circle cx={u / 2} cy={u / 2} r={u < 20 ? 1.3 : u * 0.17} fill={p.warna} />}
    </pattern>
  );
}
const ALAS: Record<Exclude<KertasHalaman, 'tema'>, { c: string; p?: Pola }> = {
  titik: { c: '#ffffff', p: { jenis: 'titik', warna: '#e2b9c7', ukuran: 16 } }, garis: { c: '#ffffff' }, kotak: { c: '#ffffff', p: { jenis: 'kotak', warna: 'rgba(124,189,236,.22)', ukuran: 32 } },
  merahmuda: { c: '#ffd9e2' }, biru: { c: '#d5ecfb' }, kuning: { c: '#fff1c2' }, putih: { c: '#ffffff' },
};
function Alas({ kertas, tema, id, w, h }: { kertas: KertasHalaman; tema: TemaTemplate; id: string; w: number; h: number }) {
  const a = kertas === 'tema' ? { c: tema.kertas, p: { jenis: 'titik', warna: 'rgba(120,90,110,.28)', ukuran: 16 } as Pola } : ALAS[kertas];
  return (
    <>
      <rect width={w} height={h} fill={a.c} />
      {a.p && <><defs><PolaSvg id={`${id}k`} p={a.p} /></defs><rect width={w} height={h} fill={`url(#${id}k)`} /></>}
      {kertas === 'garis' && Array.from({ length: Math.floor(h / 28) }, (_, i) => <path key={i} d={`M0 ${28 * (i + 1) + 4}H${w}`} stroke="#bfe3f9" strokeWidth={1.6} />)}
    </>
  );
}
const MOTIF: Record<Exclude<MotifWashi, 'garis' | 'kotak' | 'titik'>, string> = {
  hati: 'M12 17C5 12 5 7.5 8.5 7.5C10.5 7.5 12 9.5 12 10C12 9.5 13.5 7.5 15.5 7.5C19 7.5 19 12 12 17Z', bintang: 'M12 5.5l1.9 4.3 4.6.4-3.5 3 1 4.5-4-2.400-4 2.400 1-4.5-3.5-3 4.6-.4Z',
  bunga: 'M12 5a3 3 0 0 1 3 4a3 3 0 0 1 3 4.5a3 3 0 0 1-4 2.5a3 3 0 0 1-4 0a3 3 0 0 1-4-2.5a3 3 0 0 1 3-4.5a3 3 0 0 1 3-4Z', semanggi: 'M12 11.5C7 11.5 7 6 12 7.5C17 6 17 11.5 12 11.5ZM11.5 12C11.5 17 6 17 7.5 12C6 8 11 9 11.5 12ZM12.5 12C12.5 17 18 17 16.5 12C18 8 13 9 12.5 12Z',
  daun: 'M6 18C6 10 11 6 18 6C18 14 13 18 6 18Z', gelombang: 'M0 8Q6 2 12 8T24 8M0 17Q6 11 12 17T24 17', zigzag: 'M0 9L6 3L12 9L18 3L24 9M0 19L6 13L12 19L18 13L24 19',
};
const GERIGI_PITA = [0, .25, .5, .75, 1];
export function Washi({ pola, w, h = 24, id }: { pola: number; w: number; h?: number; id: string }) {
  const [a, b, motif = 'garis'] = WASHI[pola] ?? WASHI[0]!, garis = motif === 'gelombang' || motif === 'zigzag';
  // Pita generasi baru ujungnya bergerigi seperti disobek dari gulungannya.
  const ujung = pola < 8 ? `${-w / 2},${-h / 2} ${w / 2},${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}` : [...GERIGI_PITA.flatMap((k) => [[-w / 2, -h / 2 + k * h], ...(k < 1 ? [[-w / 2 + 3, -h / 2 + (k + .125) * h]] : [])]), ...[...GERIGI_PITA].reverse().flatMap((k) => [[w / 2, -h / 2 + k * h], ...(k > 0 ? [[w / 2 - 3, -h / 2 + (k - .125) * h]] : [])])].map((p) => p.join(',')).join(' ');
  return (
    <>
      <defs>{motif === 'garis' ? <PolaSvg id={id} p={{ jenis: 'garis', warna: a, ukuran: 14, sudut: pola % 3 === 0 ? 0 : 45 }} /> : motif === 'kotak' ? <pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse"><path d="M0 0H6V6H0ZM6 6H12V12H6Z" fill={a} opacity={0.75} /></pattern>
        : motif === 'titik' ? <pattern id={id} width={12} height={12} patternUnits="userSpaceOnUse"><circle cx={6} cy={6} r={2.6} fill={a} /></pattern> : <pattern id={id} x={-12} y={-12} width={24} height={24} patternUnits="userSpaceOnUse"><path d={MOTIF[motif]} fill={garis ? 'none' : a} stroke={garis ? a : undefined} strokeWidth={garis ? 2.6 : undefined} /></pattern>}</defs>
      <polygon points={ujung} fill={b} opacity={0.94} /><polygon points={ujung} fill={`url(#${id})`} opacity={0.94} />
    </>
  );
}
const Isi = ({ svg, w, asal, x = 0, y = 0 }: { svg: string; w: number; asal: number; x?: number; y?: number }) => <g transform={`translate(${x} ${y}) scale(${w / asal})`} dangerouslySetInnerHTML={{ __html: svg }} />;

/** Tinggi benda dalam satuan kertas, sesuai lebarnya. */
export function tinggiBenda(b: Benda): number {
  switch (b.jenis) {
    case 'washi': return 24;
    case 'foto': return tinggiFoto(b);
    case 'teks': if (b.nota) return (BENTUK_NOTA[b.nota.bentuk].t * b.lebar) / 100; return Math.max(b.ukuran, susunTeks({ teks: b.isi || ' ', w: b.lebar, huruf: b.huruf, ukuran: b.ukuran }).tinggi);
    case 'coretan': return (b.lebar * b.asli[1]) / b.asli[0];
    default: return b.lebar;
  }
}
const garisCoretan = (p: number[]) => { let d = `M${p[0]} ${p[1]}`; if (p.length < 5) return d + `L${p[2] ?? p[0]} ${p[3] ?? p[1]}`; for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i]! + p[i + 2]!) / 2} ${(p[i + 1]! + p[i + 3]!) / 2}`; return d + `L${p[p.length - 2]} ${p[p.length - 1]}`; };

/** Bagian benda yang sudah diusap penghapus ditutup dengan topeng, jadi bisa dikembalikan. */
const Terhapus = ({ b, id, children }: { b: Benda; id: string; children: ReactNode }) => {
  if (!b.hapusan?.length) return <>{children}</>;
  const w = b.lebar + 60, h = tinggiBenda(b) + 60, m = `${id}m${b.id}`;
  return <><mask id={m} maskUnits="userSpaceOnUse" x={-w / 2} y={-h / 2} width={w} height={h}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#ffffff" />{b.hapusan.map((u, i) => <polyline key={i} points={(u.t.length < 4 ? [...u.t, u.t[0]! + 0.001, u.t[1]!] : u.t).map((v) => v * b.lebar).join(' ')} fill="none" stroke="#000000" strokeWidth={2 * u.r * b.lebar} strokeLinecap="round" strokeLinejoin="round" />)}</mask><g mask={`url(#${m})`}>{children}</g></>;
};
const GambarBenda = memo(function GambarBenda({ b, url, id }: { b: Benda; url?: string; id: string }) {
  const w = b.lebar, h = tinggiBenda(b);
  switch (b.jenis) {
    case 'stiker': return <Isi svg={stikerSvg(b.nama)} w={w} asal={100} x={-w / 2} y={-w / 2} />;
    case 'maskot': return <Isi svg={maskotSvg(b.hewan)} w={w} asal={240} x={-w / 2} y={-w / 2} />;
    case 'washi': return <Washi pola={b.pola} w={w} id={`${id}w${b.id}`} />;
    case 'teks': if (b.nota) { const [x, y, iw, ih] = BENTUK_NOTA[b.nota.bentuk].isi, k = w / 100; return <><NotaSvg nota={b.nota} w={w} />{b.isi && <TeksSvg teks={b.isi} x={-w / 2 + x * k} y={-h / 2 + y * k} w={iw * k} h={ih * k} huruf={b.huruf} ukuran={b.ukuran} warna={b.warna} tengah={b.nota.bentuk !== 'garis'} tegakTengah={b.nota.bentuk !== 'garis'} />}</>; } return <TeksSvg teks={b.isi} x={-w / 2} y={-h / 2} w={w} huruf={b.huruf} ukuran={b.ukuran} warna={b.warna} />;
    case 'coretan': return <path d={garisCoretan(b.titik)} transform={`scale(${w / b.asli[0]}) translate(${-b.asli[0] / 2} ${-b.asli[1] / 2})`} fill="none" stroke={b.warna} strokeWidth={b.tebal} strokeLinecap="round" strokeLinejoin="round" />;
    case 'foto': return <FotoSvg b={b} url={url} />;
  }
});

export const nilaiCentang = (v = '') => ({ sudah: v.startsWith('1|'), isi: v.replace(/^[01]\|/, '') });
const hariBulan = (iso: string) => { const [y, m] = iso.split('-').map(Number); return new Date(y || 2026, m || 1, 0).getDate(); };

function GambarKotak({ k, h, tema, foto, mode }: { k: Kotak; h: Halaman; tema: TemaTemplate; foto?: Prop['foto']; mode: Mode }) {
  const contoh = mode === 'contoh', kosong = (kunci: string): string => (contoh ? t(`contoh.${kunci}` as Kunci) : '');
  const nilai = h.bidang[k.id] ?? '', u = k.ukuran ?? 20, grup = SUSUNAN[h.susunan]?.jenis === 'sampul' ? 'sampul' : h.susunan, tengah = k.alas || k.tengah;
  const petunjuk = (kunci: Kunci) => mode === 'sunting' && <><rect x={k.x} y={k.y} width={k.w} height={k.h} rx={8} fill="rgba(255,255,255,.35)" stroke={TINTA} strokeOpacity={0.35} strokeDasharray="5 5" /><TeksSvg teks={t(kunci)} x={k.x + 8} y={k.y + 4} w={k.w - 16} h={k.h - 8} huruf="tangan" ukuran={Math.min(u, 19)} warna={TINTA} pudar tengah={tengah} tegakTengah={k.h < 70} /></>;
  const putar = k.putar ? `rotate(${k.putar} ${k.x + k.w / 2} ${k.y + k.h / 2})` : undefined;
  const huruf = h.hurufKotak?.[k.id] ?? 'tangan';
  let isi: ReactNode;
  if (k.jenis === 'judul') {
    const teks = h.judul || (contoh ? kosong(`judul.${grup}`) : '');
    isi = (
      <>
        {k.alas && <polygon points={poli(LABEL, k.x, k.y, k.w, k.h)} fill="#ffffff" />}
        {teks ? <TeksSvg teks={teks} x={k.x + 10} y={k.y + 5} w={k.w - 20} h={k.h - 10} huruf={huruf} ukuran={u} warna={TINTA} tengah={tengah} tegakTengah /> : mode === 'sunting' && <TeksSvg teks={t('petunjuk.judul')} x={k.x + 10} y={k.y + 5} w={k.w - 20} h={k.h - 10} huruf={huruf} ukuran={u - 4} warna={TINTA} pudar tengah={tengah} tegakTengah />}
      </>
    );
  } else if (k.jenis === 'foto') {
    const url = nilai.startsWith('foto:') ? foto?.(nilai.slice(5)) : undefined, iw = k.w - 18, ih = k.h - 42, ket = h.bidang[`${k.id}ket`] ?? kosong('ket');
    isi = (
      <>
        <rect x={k.x + 1.5} y={k.y + 4} width={k.w} height={k.h} fill="#43122a" opacity={0.16} /><rect x={k.x} y={k.y} width={k.w} height={k.h} fill="#ffffff" />
        <rect x={k.x + 9} y={k.y + 9} width={iw} height={ih} fill="#f3e6ec" />
        {url ? <image href={url} x={k.x + 9} y={k.y + 9} width={iw} height={ih} preserveAspectRatio="xMidYMid slice" />
          : contoh ? <svg x={k.x + 9} y={k.y + 9} width={iw} height={ih} viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: ADEGAN[tema.adegan] }} />
            : mode === 'sunting' && <g transform={`translate(${k.x + k.w / 2} ${k.y + 9 + ih / 2})`} fill="none" stroke={TINTA} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" opacity={0.6}><path d="M-16 -9h7l4-6h10l4 6h7v20h-32Z" /><circle cy={1} r={6} /></g>}
        {ket && <TeksSvg teks={ket} x={k.x + 8} y={k.y + k.h - 31} w={k.w - 16} h={28} huruf={huruf} ukuran={18} warna={TINTA} tengah tegakTengah />}
      </>
    );
  } else if (k.jenis === 'centang') {
    const { sudah, isi: teks0 } = nilaiCentang(nilai), teks = teks0 || kosong(k.id), cek = sudah || (contoh && k.id !== 'centang3');
    isi = (
      <>
        <rect x={k.x} y={k.y + 4} width={19} height={19} rx={6} fill={cek ? tema.kuat : '#ffffff'} stroke={tema.kuat} strokeWidth={2.6} data-centang={k.id} />
        {cek && <path d={`M${k.x + 5} ${k.y + 14}l4 4 6-8`} fill="none" stroke="#ffffff" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />}
        {teks ? <TeksSvg teks={teks} x={k.x + 28} y={k.y} w={k.w - 28} h={k.h} huruf={huruf} ukuran={u} warna={TINTA} tegakTengah /> : mode === 'sunting' && <TeksSvg teks={t('petunjuk.centang')} x={k.x + 28} y={k.y} w={k.w - 28} h={k.h} huruf={huruf} ukuran={u} warna={TINTA} pudar tegakTengah />}
      </>
    );
  } else if (k.jenis === 'suasana') {
    const n = hariBulan(h.tanggal), s = k.w / 7;
    isi = Array.from({ length: n }, (_, i) => {
      const v = contoh ? (i * 7 + ((i * i) % 5)) % 5 : Number(nilai[i] ?? NaN), cx = k.x + (i % 7) * s + s / 2, cy = k.y + Math.floor(i / 7) * s + s / 2;
      const isiWarna = Number.isInteger(v) ? SUASANA[v] : '#f1e4ea';
      return <g key={i} data-hari={i}><circle cx={cx} cy={cy} r={s * 0.42} fill={isiWarna} /><text x={cx} y={cy + 4} textAnchor="middle" fontFamily="'Plus Jakarta Sans Variable', sans-serif" fontWeight={700} fontSize={11} fill={TINTA}>{i + 1}</text></g>;
    });
  } else if (k.jenis === 'hari') {
    const teks = nilai || kosong(k.id);
    isi = <><rect x={k.x} y={k.y} width={k.w} height={k.h} rx={12} fill={tema.nota} /><TeksSvg teks={t(`hari.${k.id}` as Kunci)} x={k.x + 10} y={k.y + 5} w={k.w - 20} h={20} huruf="tangan" ukuran={18} warna={TINTA} />{teks && <TeksSvg teks={teks} x={k.x + 10} y={k.y + 26} w={k.w - 20} h={k.h - 30} huruf={huruf} ukuran={u} warna={TINTA} />}</>;
  } else {
    const nota = k.jenis === 'nota', teks = nilai || kosong(`${grup}.${k.id}`), x = k.x + (nota ? 10 : 0) + (k.label ? 24 : 0), w = k.w - (nota ? 20 : 0) - (k.label ? 24 : 0);
    isi = (
      <>
        {nota && (teks || !tengah || mode === 'sunting') && (k.w > 200 ? <rect x={k.x} y={k.y} width={k.w} height={k.h} rx={14} fill={tema.nota} /> : <polygon points={poli(NOTA, k.x, k.y, k.w, k.h)} fill={tema.nota} />)}
        {k.garis && Array.from({ length: Math.floor(k.h / 24) }, (_, i) => <path key={i} d={`M${k.x} ${k.y + 24 * (i + 1)}h${k.w}`} stroke="#a9d8f7" strokeWidth={1.6} />)}
        {k.label && <TeksSvg teks={`${k.label}.`} x={k.x + 10} y={k.y + 8} w={24} huruf="gembul" ukuran={18} warna={TINTA} />}
        {teks ? <TeksSvg teks={teks} x={x} y={k.y + (nota ? (tengah ? 2 : 8) : 0)} w={w} h={k.h - (nota ? (tengah ? 6 : 18) : 0)} huruf={huruf} ukuran={u} warna={TINTA} tengah={tengah} tegakTengah={tengah} /> : petunjuk(k.id === 'nama' ? 'petunjuk.nama' : k.id === 'sub' ? 'petunjuk.sub' : 'petunjuk.teks')}
      </>
    );
  }
  return <g data-kotak={k.id} transform={putar}><rect x={k.x} y={k.y} width={k.w} height={k.h} fill="transparent" />{isi}</g>;
}

/** Letak satu bagian halaman, dipakai untuk menandai bagian yang dipilih. */
export function letakBagian(h: Halaman, bagian: string): { x: number; y: number; w: number; h: number; putar: number } | null {
  const [jenis, id = ''] = [bagian[0], bagian.slice(2)], s = susunanDari(h);
  if (jenis === 'b') { const b = h.benda.find((x) => x.id === id); return b ? { x: b.x, y: b.y, w: Math.max(b.lebar, 28), h: Math.max(tinggiBenda(b), 28), putar: b.putar } : null; }
  if (jenis === 'k') { const k = s.kotak.find((x) => x.id === id); return k ? { x: k.x + k.w / 2, y: k.y + k.h / 2, w: k.w, h: k.h, putar: k.putar ?? 0 } : null; }
  if (jenis === 'w') { const w = s.washi[Number(id)]; return w ? { x: w[0] + w[2] / 2, y: w[1] + 12, w: w[2], h: 24, putar: w[3] } : null; }
  const k = s.stiker[Number(id)];
  return k ? { x: k[1] + k[3] / 2, y: k[2] + k[3] / 2, w: k[3], h: k[3], putar: k[4] } : null;
}
/** Semua bagian yang masih ada di halaman dan bisa dihapus. */
export function daftarBagian(h: Halaman): string[] {
  const s = susunanDari(h), hias = h.polos ? [] : [...s.stiker.map((_, i) => `s:${i}`), ...s.washi.map((_, i) => `w:${i}`)];
  return [...h.benda.map((b) => `b:${b.id}`).reverse(), ...[...hias, ...s.kotak.map((k) => `k:${k.id}`)].filter((b) => !h.tanpa?.includes(b))];
}

export function HalamanSvg({ halaman: h, foto, mode = 'lihat', kunci, pilihHiasan }: Prop) {
  const id = `h${(kunci ?? h.id).replace(/[^\w]/g, '')}`, tema = temaDari(h.tema), s = susunanDari(h), { w: W, h: H } = kertasDari(h), ada = (b: string) => !h.tanpa?.includes(b), sentuh = pilihHiasan ? undefined : 'none', penuh = s.kepala >= 440, sampul = h.susunan.startsWith('sampul');
  const alas = sampul && h.alas ? h.alas.warna : tema.alas, pola: Pola | null = sampul && h.alas ? (h.alas.pola === 'polos' ? null : { jenis: h.alas.pola, warna: h.alas.motif, ukuran: 24, sudut: h.alas.pola === 'garis' ? 45 : 0 }) : tema.pola;
  const kertas = h.kertas === 'tema' && h.susunan === 'kosong' ? 'titik' : h.kertas;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={mode === 'contoh' ? t(`susunan.${h.susunan}` as Kunci) : `${h.judul || t('tanpaJudul')}, ${tanggalPanjang(h.tanggal)}`} style={{ display: 'block' }}>
      <defs><clipPath id={`${id}c`}><rect width={W} height={H} /></clipPath>{s.kepala > 0 && pola && <PolaSvg id={`${id}p`} p={pola} />}</defs>
      <g clipPath={`url(#${id}c)`}>
        <Alas kertas={kertas} tema={tema} id={id} w={W} h={H} />
        {s.kepala > 0 && (penuh ? [alas, ...(pola ? [`url(#${id}p)`] : [])].map((f) => <rect key={f} width={W} height={H} fill={f} />)
          : [tema.alas, `url(#${id}p)`].map((f) => <polygon key={f} points={`0,0 ${W},0 ${poli(SOBEK_BAWAH, 0, 0, W, s.kepala)}`} fill={f} />))}
        {s.panel && <polygon points={poli([[0, .05], [.12, 0], [.28, .06], [.46, .01], [.66, .06], [.84, .01], [1, .06], [.99, .96], [.8, 1], [.58, .95], [.36, 1], [.16, .95], [0, .99]], s.panel[2] ?? 24, s.panel[0], s.panel[3] ?? 272, s.panel[1])} fill="#ffffff" />}
        {s.kotak.filter((k) => ada(`k:${k.id}`)).map((k) => <GambarKotak key={k.id} k={k} h={h} tema={tema} foto={foto} mode={mode} />)}
        {!h.polos && s.washi.map(([x, y, w, r], i) => ada(`w:${i}`) && <g key={i} data-hiasan={`w:${i}`} transform={`translate(${x + w / 2} ${y + 12}) rotate(${r})`} pointerEvents={sentuh}><Washi pola={tema.washi} w={w} id={`${id}t${i}`} /></g>)}
        {!h.polos && s.stiker.map(([ke, x, y, w, r], i) => ada(`s:${i}`) && <g key={ke} data-hiasan={`s:${i}`} transform={`rotate(${r} ${x + w / 2} ${y + w / 2})`} pointerEvents={sentuh}><rect x={x} y={y} width={w} height={w} fill="transparent" /><Isi svg={stikerSvg(tema.stiker[ke])} w={w} asal={100} x={x} y={y} /></g>)}
        {h.benda.map((b) => <g key={b.id} data-benda={b.id} transform={`translate(${b.x} ${b.y}) rotate(${b.putar})`}><rect x={-Math.max(b.lebar, 28) / 2} y={-Math.max(tinggiBenda(b), 28) / 2} width={Math.max(b.lebar, 28)} height={Math.max(tinggiBenda(b), 28)} fill="transparent" /><Terhapus b={b} id={id}><GambarBenda b={b} url={b.jenis === 'foto' ? foto?.(b.fotoId) : undefined} id={id} /></Terhapus></g>)}
      </g>
    </svg>
  );
}
