import type { Benda, Bingkai, Nota, Tepi } from '../model/tipe';

export const WARNA_BINGKAI: Record<Bingkai, string> = { polaroid: '#ffffff', polos: '#ffffff', garis: '#f77f9b', putus: '#d9274b', perangko: '#ffffff', renda: '#ffc2d0', film: '#2b1a24', sudut: '#7cbdec' };
/** Jarak foto dari tepi bingkai: [kiri-kanan, atas, bawah]. */
const RUANG: Record<Bingkai, [number, number, number]> = { polaroid: [8, 8, 30], polos: [0, 0, 0], garis: [6, 6, 6], putus: [12, 12, 12], perangko: [11, 11, 11], renda: [12, 12, 12], film: [6, 17, 17], sudut: [9, 9, 9] };
type BendaFoto = Extract<Benda, { jenis: 'foto' }>;
export const tinggiFoto = (b: Pick<BendaFoto, 'bingkai' | 'lebar' | 'rasio' | 'tepi'>) => { const [k, a, z] = b.tepi ? [0, 0, 0] : RUANG[b.bingkai]; return Math.max(6, b.lebar - 2 * k) * b.rasio + a + z; };

/** Garis tepi bergerigi: lekukan ke dalam untuk perangko, lengkung ke luar untuk renda. */
export function gerigi(w: number, h: number, r: number, keluar: boolean): string {
  const sisi = (p: number) => Math.max(3, Math.round(p / (r * (keluar ? 2 : 3)))), nx = sisi(w), ny = sisi(h), f = (n: number) => n.toFixed(2);
  let x = -w / 2, y = -h / 2, d = `M${f(x)} ${f(y)}`;
  for (const [n, p, dx, dy] of [[nx, w, 1, 0], [ny, h, 0, 1], [nx, w, -1, 0], [ny, h, 0, -1]] as const) for (let i = 0; i < n; i++) {
    const s = p / n, jari = keluar ? s / 2 : r, diam = (s - 2 * jari) / 2;
    if (diam > 0.01) { x += dx * diam; y += dy * diam; d += `L${f(x)} ${f(y)}`; }
    x += dx * 2 * jari; y += dy * 2 * jari; d += `A${f(jari)} ${f(jari)} 0 0 ${keluar ? 1 : 0} ${f(x)} ${f(y)}`;
    if (diam > 0.01) { x += dx * diam; y += dy * diam; d += `L${f(x)} ${f(y)}`; }
  }
  return d + 'Z';
}
function EfekTepi({ t, w, h, depan }: { t: Tepi; w: number; h: number; depan: boolean }) {
  if (t.jenis === 'tanpa' || !t.jalur) return null;
  const k = w / 1000, garis = t.tebal / k, p = { d: t.jalur, transform: `translate(${-w / 2} ${-h / 2}) scale(${k})`, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (depan) return t.jenis === 'putus' || t.jenis === 'gunting' ? <path {...p} fill="none" stroke={t.warna} strokeWidth={garis} strokeDasharray={`${garis * 2.6} ${garis * 2.6}`} /> : t.jenis === 'titik' ? <path {...p} fill="none" stroke={t.warna} strokeWidth={garis * 1.5} strokeDasharray={`0.1 ${garis * 3.2}`} /> : t.jenis === 'garis' ? <path {...p} fill="none" stroke={t.warna} strokeWidth={garis} /> : null;
  if (t.jenis === 'cahaya') return <>{[7, 5.2, 3.6, 2.2, 1].map((x) => <path key={x} {...p} fill={t.warna} stroke={t.warna} strokeWidth={garis * x} opacity={0.2} />)}</>;
  if (t.jenis === 'putus' || t.jenis === 'titik' || t.jenis === 'garis') return null;
  return <><path {...p} transform={`translate(${-w / 2 + 1.5} ${-h / 2 + 3}) scale(${k})`} fill="#43122a" stroke="#43122a" strokeWidth={garis} opacity={0.16} /><path {...p} fill={t.jenis === 'warna' ? t.warna : '#ffffff'} stroke={t.jenis === 'warna' ? t.warna : '#ffffff'} strokeWidth={garis * (t.jenis === 'gunting' ? 3 : 2)} /></>;
}
export function FotoSvg({ b, url }: { b: BendaFoto; url?: string }) {
  const w = b.lebar, h = tinggiFoto(b), c = b.warnaBingkai ?? WARNA_BINGKAI[b.bingkai];
  if (b.tepi) return <><EfekTepi t={b.tepi} w={w} h={h} depan={false} />{url && <image href={url} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="none" />}<EfekTepi t={b.tepi} w={w} h={h} depan /></>;
  const [k, a, z] = RUANG[b.bingkai], iw = Math.max(6, w - 2 * k), ih = h - a - z, x = -iw / 2, y = -h / 2 + a, kotak = { x: -w / 2, y: -h / 2, width: w, height: h };
  const foto = <><rect x={x} y={y} width={iw} height={ih} fill="#ead9e0" />{url && <image href={url} x={x} y={y} width={iw} height={ih} preserveAspectRatio="xMidYMid slice" />}</>;
  const bayang = <rect {...kotak} x={-w / 2 + 1.5} y={-h / 2 + 3.5} fill="#43122a" opacity={0.16} rx={b.bingkai === 'garis' ? 9 : 2} />;
  switch (b.bingkai) {
    case 'polos': return <>{bayang}{foto}</>;
    case 'garis': return <>{bayang}<rect {...kotak} rx={9} fill={c} />{foto}</>;
    case 'putus': return <>{bayang}<rect {...kotak} rx={6} fill="#ffffff" />{foto}<rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={4} fill="none" stroke={c} strokeWidth={2.2} strokeDasharray="7 5.5" strokeLinecap="round" /></>;
    case 'perangko': return <><path d={gerigi(w, h, 3.4, false)} transform="translate(1.5 3)" fill="#43122a" opacity={0.18} /><path d={gerigi(w, h, 3.4, false)} fill={c} />{foto}</>;
    case 'renda': return <><path d={gerigi(w - 10, h - 10, 5, true)} transform="translate(1.5 3)" fill="#43122a" opacity={0.16} /><path d={gerigi(w - 10, h - 10, 5, true)} fill={c} />{foto}<rect x={x - 2.5} y={y - 2.5} width={iw + 5} height={ih + 5} fill="none" stroke="#ffffff" strokeWidth={1.6} strokeDasharray="0.1 4" strokeLinecap="round" /></>;
    case 'film': { const n = Math.max(3, Math.round(w / 15)), s = w / n; return <>{bayang}<rect {...kotak} rx={3} fill={c} />{foto}{Array.from({ length: n }, (_, i) => [-h / 2 + 5, h / 2 - 12].map((yy) => <rect key={`${i}${yy}`} x={-w / 2 + i * s + s * 0.22} y={yy} width={s * 0.56} height={7} rx={1.6} fill="#ffffff" />))}</>; }
    case 'sudut': { const s = Math.min(26, w * 0.2); return <>{bayang}<rect {...kotak} fill="#ffffff" />{foto}{[[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => <path key={`${p}${q}`} d={`M${(-w / 2) * p! - 2 * p!} ${(-h / 2) * q! - 2 * q!}h${s * p!}l${-s * p!} ${s * q!}Z`} fill={c} />)}</>; }
    default: return <>{bayang}<rect {...kotak} fill={c} rx={1} />{foto}</>;
  }
}

/** Bentuk sticky note dalam kotak 100 x tinggi, beserta ruang tulisannya. */
export const BENTUK_NOTA: Record<Nota['bentuk'], { t: number; isi: [x: number, y: number, w: number, h: number]; d: string }> = {
  kotak: { t: 96, isi: [9, 9, 82, 74], d: 'M0 0H100V78L82 96H0Z' },
  sobek: { t: 92, isi: [9, 12, 82, 66], d: 'M0 4L9 0L20 5L33 1L46 5L60 0L74 5L88 1L100 5V88L89 92L77 87L64 92L50 87L37 92L24 87L11 92L0 87Z' },
  garis: { t: 100, isi: [18, 10, 76, 84], d: 'M4 0H96A4 4 0 0 1 100 4V96A4 4 0 0 1 96 100H4A4 4 0 0 1 0 96V4A4 4 0 0 1 4 0Z' },
  lakban: { t: 104, isi: [9, 20, 82, 76], d: 'M0 8H100V104H0Z' },
  hati: { t: 92, isi: [18, 20, 64, 42], d: 'M50 92C16 66 0 48 0 27C0 10 13 0 27 0C38 0 46 6 50 15C54 6 62 0 73 0C87 0 100 10 100 27C100 48 84 66 50 92Z' },
  awan: { t: 70, isi: [17, 17, 66, 40], d: 'M24 68A20 20 0 0 1 14 31A19 19 0 0 1 36 13A24 24 0 0 1 74 13A20 20 0 0 1 90 34A18 18 0 0 1 80 68Z' },
  gelembung: { t: 84, isi: [10, 8, 80, 54], d: 'M14 0H86A14 14 0 0 1 100 14V56A14 14 0 0 1 86 70H42L24 84L26 70H14A14 14 0 0 1 0 56V14A14 14 0 0 1 14 0Z' },
  label: { t: 52, isi: [22, 7, 72, 38], d: 'M18 0H95A5 5 0 0 1 100 5V47A5 5 0 0 1 95 52H18L0 26Z' },
};
export function NotaSvg({ nota, w }: { nota: Nota; w: number }) {
  const n = BENTUK_NOTA[nota.bentuk], k = w / 100;
  return (
    <g transform={`translate(${-w / 2} ${(-n.t * k) / 2}) scale(${k})`}>
      <path d={n.d} transform="translate(1.4 3)" fill="#43122a" opacity={0.16} /><path d={n.d} fill={nota.warna} />
      {nota.bentuk === 'kotak' && <path d="M100 78H86A4 4 0 0 0 82 82V96Z" fill="#43122a" opacity={0.17} />}
      {nota.bentuk === 'garis' && <>{[24, 38, 52, 66, 80].map((y) => <path key={y} d={`M4 ${y}H96`} stroke="#43122a" strokeWidth={0.9} opacity={0.2} />)}<path d="M14 0V100" stroke="#d9274b" strokeWidth={1.1} opacity={0.5} /></>}
      {nota.bentuk === 'lakban' && <g transform="rotate(-3 50 8)"><rect x={30} y={0} width={40} height={15} fill="#ffffff" opacity={0.75} /><path d="M34 0V15M42 0V15M50 0V15M58 0V15M66 0V15" stroke="#f77f9b" strokeWidth={3} opacity={0.55} /></g>}
      {nota.bentuk === 'label' && <circle cx={13} cy={26} r={4} fill="#ffffff" stroke="#43122a" strokeWidth={1} strokeOpacity={0.3} />}
    </g>
  );
}
