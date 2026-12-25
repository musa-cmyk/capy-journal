import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent as Tunjuk } from 'react';
import { perluMasuk } from '../akun/akun';
import { t, tanggalPanjang, type Kunci } from '../bahasa';
import { BENTUK_NOTA, NotaSvg, WARNA_BINGKAI } from '../gambar/bingkai';
import { daftarBagian, HalamanSvg, letakBagian, nilaiCentang, SUASANA, tinggiBenda, Washi } from '../gambar/HalamanSvg';
import type { HasilFoto } from '../foto/hasil';
import { bacaCoretan, goresanDi } from '../foto/tulisan';
import { siapkanFoto } from '../gambar/siapkanFoto';
import { KELUARGA } from '../gambar/ukur';
import { STIKER } from '../gambar/stiker';
import { benda as buat, idBaru } from '../model/baku';
import { buatRiwayat, terapkan, type Aksi, type Riwayat } from '../model/operasi';
import { arahDari, BINGKAI, HEWAN, kertasDari, KERTAS_HALAMAN, LATAR, NOTA, POLA_SAMPUL, TEPI, type AlasSampul, type Benda, type Halaman, type HurufTeks } from '../model/tipe';
import { ambilHalaman, buang, simpanFoto } from '../simpan/gudang';
import { Penyimpan, type StatusSimpan } from '../simpan/penyimpan';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { susunanDari, type Kotak } from '../tema/susunan';
import { gantiTema, temaDari, WASHI } from '../tema/template';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { kabari, Kepala, Lembar, Maskot, pergi, Pilihan, Saklar, Stiker, Tanya, TombolIkon } from '../ui/dasar';
import { KartuHalaman, useFoto } from '../ui/halaman';
import { DaftarLapisan } from '../ui/DaftarLapisan';
import { Latar } from '../ui/Latar';
import { PilihHuruf } from '../ui/PilihHuruf';
import { PilihSampul } from '../ui/PilihSampul';
import { IsiMasuk } from './Masuk';
import { Suasana } from './Suasana';
import { PilihTema } from './Template';

const SuntingFoto = lazy(() => import('./SuntingFoto').then((m) => ({ default: m.SuntingFoto })));
const ALAT = ['stiker', 'maskot', 'washi', 'nota', 'foto', 'tulis', 'coret', 'penghapus', 'hapus', 'kertas', 'latar', 'tema', 'lapisan', 'info'] as const;
type Alat = (typeof ALAT)[number];
const WARNA_NOTA = ['#ffd95a', '#ffc2d0', '#bfe3f9', '#d8efd3', '#e5d6f7', '#ffd0a9', '#ffffff', '#f77f9b'];
const WARNA = ['#3a1a2c', '#d9274b', '#f77f9b', '#e8752a', '#ffd95a', '#3f7d4e', '#2f86bf', '#6b3fa0', '#ffffff'];
const WARNA_SAMPUL = ['#d9274b', '#f77f9b', '#ffd3de', '#ffd95a', '#f6b98a', '#7fb889', '#2f7d5b', '#7cbdec', '#2f86bf', '#a987d6', '#3a1a4a', '#ffffff'];
const namaBenda = (b: Benda) => (b.jenis === 'maskot' ? t(`hewan.${b.hewan}`) : b.jenis === 'teks' ? b.isi.slice(0, 24) || t(b.nota ? 'jenis.nota' : 'jenis.teks') : t(`jenis.${b.jenis}`));
const namaKotak = (k: Kotak): string => (k.jenis === 'judul' ? t('editor.judulHalaman') : k.jenis === 'foto' ? t('editor.fotoTambah') : k.jenis === 'centang' ? t('editor.centangIsi') : k.jenis === 'suasana' ? t('susunan.suasana') : k.jenis === 'hari' ? t(`hari.${k.id}` as Kunci) : t('editor.tulisIsi'));
const Titik = ({ nilai, ubah }: { nilai: string; ubah: (w: string) => void }) => <div className="warna-warni" role="group" aria-label={t('editor.warna')}>{WARNA.map((w) => <button type="button" key={w} aria-label={`${t('editor.warna')} ${w}`} aria-pressed={nilai === w} style={{ background: w }} onClick={() => ubah(w)} />)}</div>;

/** Mengubah goresan mentah menjadi benda coretan dengan ukuran asli di sekitar garisnya. */
export function jadikanCoretan(p: number[], warna: string, tebal: number): Benda {
  const xs = p.filter((_, i) => i % 2 === 0), ys = p.filter((_, i) => i % 2 === 1), r = tebal / 2 + 1;
  const x0 = Math.min(...xs) - r, y0 = Math.min(...ys) - r, w = Math.max(...xs) + r - x0, h = Math.max(...ys) + r - y0;
  return { id: idBaru(), jenis: 'coretan', x: x0 + w / 2, y: y0 + h / 2, lebar: w, putar: 0, asli: [w, h], warna, tebal, titik: p.map((v, i) => Math.round((v - (i % 2 ? y0 : x0)) * 10) / 10) };
}

export function Editor({ id }: { id: string }) {
  const [awal, aturAwal] = useState<Halaman | null>();
  useEffect(() => { ambilHalaman(id).then((h) => aturAwal(h && !h.dibuang ? h : null), () => aturAwal(null)); }, [id]);
  if (awal === undefined) return <Latar jenis="tema" />;
  if (awal === null) return <><Latar jenis="tema" /><main className="layar"><Kepala judul={t('editor.hilang')} ke="/" /></main></>;
  if (perluMasuk()) return <><Latar jenis={awal.latar} /><main className="layar sempit"><Kepala judul={awal.judul || t('tanpaJudul')} ke="/" /><div className="intip"><KartuHalaman halaman={awal} /></div><section className="kartu susun"><h2>{t('masuk.judul')}</h2><IsiMasuk /></section></main></>;
  return <Meja awal={awal} />;
}
type Gerak = { jenis: 'benda'; id: string; x: number; y: number; ox: number; oy: number; pindah: boolean; lama: boolean } | { jenis: 'gagang'; id: string; jarak: number; sudut: number; lebar: number; putar: number } | { jenis: 'cubit'; id: string; jarak: number; sudut: number; lebar: number; putar: number } | { jenis: 'coret' } | { jenis: 'usap'; dasar: Halaman } | { jenis: 'tandai'; x: number; y: number; bagian?: string } | { jenis: 'ketuk'; x: number; y: number; kotak?: string; hari?: string; centang?: string };

function Meja({ awal }: { awal: Halaman }) {
  const s = useSetelan(), riwayat = useRef<Riwayat>(null!), [h, aturH] = useState(awal), [status, aturStatus] = useState<StatusSimpan>('tersimpan');
  const [alat, aturAlat] = useState<Alat>('stiker'), [pilih, aturPilih] = useState(''), [isian, aturIsian] = useState<Kotak | null>(null), [ubahTeks, aturUbahTeks] = useState(''), [tanya, aturTanya] = useState(false), [rinci, aturRinci] = useState(false), [tanda, aturTanda] = useState<string[]>([]);
  const [ukuranHapus, aturUkuranHapus] = useState(18), [coretanSaja, aturCoretanSaja] = useState(false), [kursor, aturKursor] = useState<{ x: number; y: number } | null>(null), [warnaNota, aturWarnaNota] = useState(WARNA_NOTA[0]!), [sunting, aturSunting] = useState(''), [bacaan, aturBacaan] = useState<{ teks: string; huruf: HurufTeks; id: string[] } | null>(null), [membaca, aturMembaca] = useState('');
  const coretBaru = useRef<string[]>([]);
  const [goresan, aturGoresan] = useState<number[]>([]), [warna, aturWarna] = useState('#d9274b'), [tebal, aturTebal] = useState(5);
  riwayat.current ??= buatRiwayat(awal);
  const kini = useRef(h), kertas = useRef<HTMLDivElement>(null), gerak = useRef<Gerak | null>(null), jari = useRef(new Map<number, { x: number; y: number }>()), gores = useRef<number[]>([]), berkas = useRef<HTMLInputElement>(null), tujuan = useRef('');
  const foto = useFoto([h]), b = h.benda.find((x) => x.id === pilih), susunan = susunanDari(h), { w: W, h: H } = kertasDari(h), kotakAda = susunan.kotak.filter((k) => !h.tanpa?.includes(`k:${k.id}`)), menghapus = alat === 'hapus' && !b, mengusap = alat === 'penghapus' && !(b && rinci);
  const penyimpan = useMemo(() => new Penyimpan(awal.diubah, aturStatus, (x) => { tampil({ ...kini.current, id: x.id, judul: x.judul }); riwayat.current.catat(kini.current); kabari(t('editor.bentrok'), 9000); }), []);
  useEffect(() => {
    const kirim = () => void penyimpan.sekarang(), sembunyi = () => { if (document.hidden) kirim(); };
    document.addEventListener('visibilitychange', sembunyi); addEventListener('pagehide', kirim);
    return () => { document.removeEventListener('visibilitychange', sembunyi); removeEventListener('pagehide', kirim); kirim(); };
  }, []);

  const sampul = h.jenis === 'sampul', pulang = () => pergi(sampul ? `/sampul/${kini.current.id}` : `/jurnal/${kini.current.jurnalId}`);
  function tampil(x: Halaman) { kini.current = x; aturH(x); }
  /** Perubahan sementara, misalnya selama menyeret atau mengetik. Disimpan, tetapi belum masuk riwayat. */
  const coba = (a: Aksi, simpan = false) => { tampil(terapkan(kini.current, a)); if (simpan) penyimpan.jadwalkan(kini.current); };
  const tetapkan = () => { if (kini.current !== riwayat.current.kini) { riwayat.current.catat(kini.current); penyimpan.jadwalkan(kini.current); } };
  const lakukan = (...a: Aksi[]) => { tampil(a.reduce(terapkan, kini.current)); tetapkan(); };
  const mundur = (arah: 'batal' | 'ulang') => { tetapkan(); tampil(riwayat.current[arah]()); aturTanda([]); penyimpan.jadwalkan(kini.current); bunyi('batal'); };
  const tambah = (x: Benda) => { const n = kini.current.benda.length % 5; lakukan({ aksi: 'tambah', benda: { ...x, x: W / 2 + (n - 2) * 16, y: H / 2 + (n - 2) * 14 } }); aturPilih(x.id); aturRinci(false); bunyi('tempel'); };
  const hapus = (id: string) => { lakukan({ aksi: 'hapus', id }); aturPilih(''); bunyi('batal'); };
  const tandai = (x: string) => { aturTanda((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x])); bunyi('pilih'); };
  const hapusBagian = () => { const n = tanda.length; lakukan({ aksi: 'buangBagian', bagian: tanda }); aturTanda([]); bunyi('batal'); kabari(t('hapus.sudah', { n })); };
  const gandakan = (x: Benda) => { const baru = { ...x, id: idBaru(), x: Math.min(W - 20, x.x + 18), y: Math.min(H - 20, x.y + 18) }; lakukan({ aksi: 'tambah', benda: baru }); aturPilih(baru.id); bunyi('tempel'); };
  const pilihFoto = (ke: string) => { tujuan.current = ke; berkas.current!.click(); };
  const terimaFoto = async (f: File) => {
    let siap;
    try { siap = await siapkanFoto(f); } catch { kabari(t('editor.fotoGagal'), 8000); return; }
    try {
      const fid = await simpanFoto(siap.blob, siap.lebar, siap.tinggi), ke = tujuan.current;
      if (!ke) { tambah(buat.foto(fid, siap.tinggi / siap.lebar)); aturRinci(true); }
      else if (ke.startsWith('benda:')) lakukan({ aksi: 'ubah', id: ke.slice(6), isi: { fotoId: fid, rasio: siap.tinggi / siap.lebar, asli: undefined, tepi: undefined, hapusan: undefined } });
      else { lakukan({ aksi: 'bidang', kunci: ke, isi: `foto:${fid}` }); bunyi('tempel'); const k = susunan.kotak.find((x) => x.id === ke); if (k) aturIsian(k); }
    } catch { kabari(t('editor.gagal'), 8000); }
  };
  const tutup = async () => { tetapkan(); await penyimpan.sekarang(); bunyi('simpan'); pulang(); };

  const titik = (e: { clientX: number; clientY: number }) => { const r = kertas.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H }; };
  const ukur = (p: { x: number; y: number }, q: { x: number; y: number }) => ({ jarak: Math.max(4, Math.hypot(p.x - q.x, p.y - q.y)), sudut: (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI });
  const usapKe = (dasar: Halaman) => tampil(terapkan(dasar, { aksi: 'usap', titik: gores.current, r: ukuranHapus / 2, coretanSaja, tinggi: tinggiBenda }));
  const turun = (e: Tunjuk<HTMLDivElement>) => {
    if (e.button) return;
    const p = titik(e), el = e.target as Element;
    jari.current.set(e.pointerId, p);
    try { kertas.current!.setPointerCapture(e.pointerId); } catch { /* sudah dilepas */ }
    if (jari.current.size === 2 && b && gerak.current?.jenis !== 'coret') { const [p1, p2] = [...jari.current.values()] as [typeof p, typeof p]; gerak.current = { jenis: 'cubit', id: b.id, ...ukur(p1, p2), lebar: b.lebar, putar: b.putar }; return; }
    if (jari.current.size > 1) return;
    if (menghapus) { const e2 = el.closest('[data-benda],[data-hiasan],[data-kotak]'), a = (n: string) => e2?.getAttribute(n); gerak.current = { jenis: 'tandai', ...p, bagian: a('data-benda') ? `b:${a('data-benda')}` : a('data-hiasan') ?? (a('data-kotak') ? `k:${a('data-kotak')}` : undefined) }; return; }
    if (el.closest('[data-gagang]') && b) { gerak.current = { jenis: 'gagang', id: b.id, ...ukur(p, b), lebar: b.lebar, putar: b.putar }; return; }
    if (mengusap) { aturPilih(''); gerak.current = { jenis: 'usap', dasar: kini.current }; gores.current = [p.x, p.y]; usapKe(kini.current); return; }
    if (alat === 'coret' && !b) { gerak.current = { jenis: 'coret' }; gores.current = [p.x, p.y]; aturGoresan([p.x, p.y]); return; }
    const kena = el.closest('[data-benda]')?.getAttribute('data-benda'), x = kena && kini.current.benda.find((v) => v.id === kena);
    if (x) { if (pilih !== x.id) bunyi('pilih'); aturPilih(x.id); aturRinci(true); gerak.current = { jenis: 'benda', id: x.id, x: p.x, y: p.y, ox: x.x, oy: x.y, pindah: false, lama: pilih === x.id }; return; }
    gerak.current = { jenis: 'ketuk', ...p, kotak: el.closest('[data-kotak]')?.getAttribute('data-kotak') ?? undefined, hari: el.closest('[data-hari]')?.getAttribute('data-hari') ?? undefined, centang: el.getAttribute('data-centang') ?? undefined };
  };
  const jalan = (e: Tunjuk<HTMLDivElement>) => {
    if (mengusap) aturKursor(titik(e));
    if (!jari.current.has(e.pointerId)) return;
    const p = titik(e), g = gerak.current;
    jari.current.set(e.pointerId, p);
    if (!g) return;
    if (g.jenis === 'benda') { if (!g.pindah && Math.hypot(p.x - g.x, p.y - g.y) < 3) return; g.pindah = true; coba({ aksi: 'pindah', id: g.id, x: g.ox + p.x - g.x, y: g.oy + p.y - g.y }); }
    else if (g.jenis === 'coret') { const a = gores.current; for (const q of (e.nativeEvent.getCoalescedEvents?.() ?? []).concat(e.nativeEvent)) { const c = titik(q); if (Math.hypot(c.x - a[a.length - 2]!, c.y - a[a.length - 1]!) > 1.4 && a.length < 6000) a.push(c.x, c.y); } aturGoresan([...a]); }
    else if (g.jenis === 'usap') { const a = gores.current; for (const q of (e.nativeEvent.getCoalescedEvents?.() ?? []).concat(e.nativeEvent)) { const c = titik(q); if (Math.hypot(c.x - a[a.length - 2]!, c.y - a[a.length - 1]!) > Math.max(1, ukuranHapus / 8) && a.length < 3000) a.push(c.x, c.y); } usapKe(g.dasar); }
    else if (g.jenis === 'gagang' || (g.jenis === 'cubit' && jari.current.size > 1)) {
      const x = kini.current.benda.find((v) => v.id === g.id);
      if (!x) return;
      const [p1, p2] = [...jari.current.values()] as [typeof p, typeof p], u = g.jenis === 'gagang' ? ukur(p, x) : ukur(p1, p2);
      let r = g.putar + u.sudut - g.sudut;
      const dekat = Math.round(r / 90) * 90;
      if (Math.abs(r - dekat) < 4) r = dekat;
      coba({ aksi: 'ukur', id: g.id, lebar: (g.lebar * u.jarak) / g.jarak }); coba({ aksi: 'putar', id: g.id, putar: r });
    }
  };
  const naik = (e: Tunjuk<HTMLDivElement>) => {
    const g = gerak.current, p = jari.current.get(e.pointerId);
    jari.current.delete(e.pointerId);
    if (jari.current.size) return;
    gerak.current = null;
    if (!g || !p) return;
    if (e.pointerType !== 'mouse') aturKursor(null);
    if (g.jenis === 'benda' && g.pindah) bunyi('lepas');
    if (g.jenis === 'benda' && !g.pindah && g.lama && e.type === 'pointerup' && kini.current.benda.some((v) => v.id === g.id && v.jenis === 'teks')) aturUbahTeks(g.id);
    if (g.jenis === 'coret') { if (e.type === 'pointerup') { const a = gores.current.length < 4 ? [...gores.current, gores.current[0]! + 0.1, gores.current[1]!] : gores.current; const c = jadikanCoretan(a, warna, tebal); coretBaru.current.push(c.id); lakukan({ aksi: 'tambah', benda: c }); } aturGoresan([]); return; }
    if (g.jenis === 'tandai') { if (e.type === 'pointerup' && g.bagian && Math.hypot(p.x - g.x, p.y - g.y) < 10) tandai(g.bagian); return; }
    if (g.jenis !== 'ketuk') { tetapkan(); return; }
    if (e.type !== 'pointerup' || Math.hypot(p.x - g.x, p.y - g.y) > 8) return;
    if (pilih) { aturPilih(''); return; }
    const k = kotakAda.find((x) => x.id === g.kotak);
    if (k) bukaKotak(k, g.hari, !!g.centang);
  };
  const isiHari = (k: Kotak, i: number, v?: number) => { const a = (kini.current.bidang[k.id] ?? '').padEnd(31, '-').split(''), lama = parseInt(a[i]!, 10); a[i] = v === undefined ? (Number.isNaN(lama) ? '0' : lama >= 4 ? '-' : String(lama + 1)) : a[i] === String(v) ? '-' : String(v); lakukan({ aksi: 'bidang', kunci: k.id, isi: a.join('') }); bunyi('pilih'); };
  const bukaKotak = (k: Kotak, hari?: string, centang?: boolean) => {
    if (k.jenis === 'suasana' && hari !== undefined) return isiHari(k, Number(hari));
    if (k.jenis === 'centang' && centang) { const n = nilaiCentang(kini.current.bidang[k.id]); lakukan({ aksi: 'bidang', kunci: k.id, isi: `${n.sudah ? 0 : 1}|${n.isi}` }); return bunyi('pilih'); }
    if (k.jenis === 'foto' && !kini.current.bidang[k.id]) return pilihFoto(k.id);
    if (k.jenis === 'judul') return aturAlat('info');
    aturIsian(k);
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.target as Element).closest?.('input,textarea,select,dialog')) return;
      const c = e.ctrlKey || e.metaKey, kc = e.key.toLowerCase();
      if (c && kc === 'z') { e.preventDefault(); mundur(e.shiftKey ? 'ulang' : 'batal'); return; }
      if (c && kc === 'y') { e.preventDefault(); mundur('ulang'); return; }
      const x = kini.current.benda.find((v) => v.id === pilih);
      if (!x) return;
      const n = e.shiftKey ? 10 : 2, arah: Record<string, [number, number]> = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }, g = arah[e.key];
      if (g) { e.preventDefault(); lakukan({ aksi: 'pindah', id: x.id, x: x.x + g[0], y: x.y + g[1] }); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); hapus(x.id); }
      else if (e.key === 'Escape') aturPilih('');
      else if (c && kc === 'd') { e.preventDefault(); gandakan(x); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  });

  const tinggi = b ? tinggiBenda(b) : 0, tw = b ? Math.max(b.lebar, 28) + 8 : 0, th = Math.max(tinggi, 28) + 8, teksB = b?.jenis === 'teks' ? b : null;
  const gambarBenda = (x: Benda) => (x.jenis === 'stiker' ? <Stiker nama={x.nama} /> : x.jenis === 'maskot' ? <Maskot hewan={x.hewan} /> : <Ikon n={x.jenis === 'teks' ? (x.nota ? 'nota' : 'tulis') : x.jenis === 'coretan' ? 'coret' : x.jenis} />);
  const lapisan = <DaftarLapisan benda={h.benda} pilih={pilih} nama={namaBenda} gambar={gambarBenda} ketuk={(x) => { aturPilih(x === pilih ? '' : x); aturRinci(true); }} hapus={hapus} susun={(x, ke) => { lakukan({ aksi: 'susun', id: x, ke }); bunyi('lepas'); }} />;
  const barisBagian = (x: string): [React.ReactNode, string] => {
    const isi = x.slice(2);
    if (x[0] === 'b') { const v = h.benda.find((y) => y.id === isi)!; return [gambarBenda(v), namaBenda(v)]; }
    if (x[0] === 's') return [<Stiker nama={temaDari(h.tema).stiker[susunan.stiker[Number(isi)]![0]]} />, t('hapus.hiasStiker')];
    if (x[0] === 'w') return [<Ikon n="washi" />, t('hapus.hiasWashi')];
    const k = susunan.kotak.find((y) => y.id === isi)!, v = k.jenis === 'judul' ? h.judul : k.jenis === 'foto' ? h.bidang[`${isi}ket`] ?? '' : k.jenis === 'suasana' ? '' : nilaiCentang(h.bidang[isi]).isi, nama = k.jenis === 'foto' ? t('jenis.foto') : namaKotak(k);
    return [<Ikon n={k.jenis === 'foto' ? 'foto' : k.jenis === 'centang' ? 'selesai' : 'tulis'} />, v ? `${nama}: ${v.slice(0, 30)}` : nama];
  };
  const coretan = h.benda.flatMap((x) => (x.jenis === 'coretan' ? [x] : []));
  /** Yang dibaca adalah coretan sejak alat ini dibuka. Jika belum ada, semua coretan di halaman. */
  const bacaTulisan = async () => {
    const baru = coretan.filter((x) => coretBaru.current.includes(x.id)), yang = baru.length ? baru : coretan;
    aturMembaca(t('coret.membaca'));
    try { const teks = await bacaCoretan(yang, (n) => aturMembaca(n === null ? t('coret.membaca') : t('foto.unduh', { n }))); if (teks) aturBacaan({ teks, huruf: 'tangan', id: yang.map((x) => x.id) }); else kabari(t('coret.kosong'), 8000); } catch { kabari(t('coret.gagal'), 8000); }
    aturMembaca('');
  };
  const gantiCoretan = () => {
    const b2 = bacaan!, g = coretan.filter((x) => b2.id.includes(x.id)).map((x) => ({ ...goresanDi(x), warna: x.warna })), isi = b2.teks.trim();
    aturBacaan(null);
    if (!g.length || !isi) return;
    const x0 = Math.min(...g.map((x) => x.x0)), x1 = Math.max(...g.map((x) => x.x1)), y0 = Math.min(...g.map((x) => x.y0)), y1 = Math.max(...g.map((x) => x.y1)), baris = isi.split('\n').length, ukuran = Math.round(Math.min(60, Math.max(14, ((y1 - y0) / baris) * 0.9)));
    const teks = { ...buat.teks(isi), x: (x0 + x1) / 2, y: (y0 + y1) / 2, lebar: Math.min(W - 10, Math.max(60, (x1 - x0) * 1.15 + 14)), huruf: b2.huruf, ukuran, warna: g[0]!.warna } as Benda;
    coretBaru.current = [];
    lakukan({ aksi: 'buangBagian', bagian: b2.id.map((x) => `b:${x}`) }, { aksi: 'tambah', benda: teks }); aturPilih(teks.id); aturRinci(true); bunyi('simpan');
  };
  const panelHapus = () => {
    const semua = daftarBagian(h);
    return (
      <div className="susun">
        <p className="kecil">{semua.length ? t('hapus.info') : t('hapus.kosong')}</p>
        <div className="terpilih dua"><button type="button" className="tombol" disabled={!tanda.length} onClick={hapusBagian}><Ikon n="hapus" />{t('hapus.jalankan', { n: tanda.length })}</button><button type="button" className="tombol lembut" disabled={!semua.length} onClick={() => aturTanda(tanda.length ? [] : semua)}>{t(tanda.length ? 'hapus.batalPilih' : 'hapus.semua')}</button></div>
        <ul className="lapisan">{semua.map((x) => { const [i, n] = barisBagian(x); return <li key={x}><button type="button" aria-pressed={tanda.includes(x)} onClick={() => tandai(x)}><span className="mini">{i}</span><span className="nama">{n}</span>{tanda.includes(x) && <Ikon n="selesai" />}</button></li>; })}</ul>
        {!!h.tanpa?.length && <button type="button" className="tombol polos" onClick={() => lakukan({ aksi: 'kembalikan' })}>{t('hapus.kembalikan')}</button>}
      </div>
    );
  };
  const panelSampul = () => {
    const a: AlasSampul = h.alas ?? { warna: temaDari(h.tema).alas, motif: '#ffffff', pola: 'polos' }, ubah = (isi: Partial<AlasSampul>) => lakukan({ aksi: 'halaman', isi: { alas: { ...a, ...isi } } });
    const pilihWarna = (kunci: 'warna' | 'motif', label: string) => <><span className="judul-kecil">{label}</span><div className="warna-warni" role="group" aria-label={label}>{WARNA_SAMPUL.map((w) => <button type="button" key={w} aria-label={`${label} ${w}`} aria-pressed={!!h.alas && a[kunci] === w} style={{ background: w }} onClick={() => ubah({ [kunci]: w })} />)}<label className="warna-lain" title={t('sampul.warnaLain')}><Ikon n="tema" /><input type="color" aria-label={`${label}, ${t('sampul.warnaLain')}`} value={a[kunci]} onChange={(e) => coba({ aksi: 'halaman', isi: { alas: { ...a, [kunci]: e.target.value } } }, true)} onBlur={tetapkan} /></label></div></>;
    return <div className="susun">{pilihWarna('warna', t('sampul.warna'))}<Pilihan label={t('sampul.motif')} nilai={a.pola} ubah={(pola) => ubah({ pola })} daftar={POLA_SAMPUL.map((x) => [x, t(`polaSampul.${x}`)] as const)} />{a.pola !== 'polos' && pilihWarna('motif', t('sampul.warnaMotif'))}{h.alas && <button type="button" className="tombol polos" onClick={() => lakukan({ aksi: 'halaman', isi: { alas: undefined } })}>{t('sampul.ikutTema')}</button>}</div>;
  };
  const panel: Record<Alat, () => React.ReactNode> = {
    stiker: () => <div className="kisi-stiker">{STIKER.map((n) => <button type="button" key={n} aria-label={`${t('jenis.stiker')} ${n}`} onClick={() => tambah(buat.stiker(n))}><Stiker nama={n} /></button>)}</div>,
    maskot: () => <div className="kisi-stiker">{HEWAN.map((n) => <button type="button" key={n} aria-label={t(`hewan.${n}`)} onClick={() => tambah(buat.maskot(n))}><Maskot hewan={n} /></button>)}</div>,
    washi: () => <div className="kisi-stiker">{WASHI.map((_, i) => <button type="button" key={i} aria-label={`${t('jenis.washi')} ${i + 1}`} onClick={() => tambah(buat.washi(i))}><svg viewBox="-34 -20 68 40" className="gambar" aria-hidden="true"><g transform="rotate(-8)"><Washi pola={i} w={62} id={`pw${i}`} /></g></svg></button>)}</div>,
    nota: () => <div className="susun"><p className="kecil">{t('nota.info')}</p><div className="warna-warni" role="group" aria-label={t('editor.warna')}>{WARNA_NOTA.map((w) => <button type="button" key={w} aria-label={`${t('editor.warna')} ${w}`} aria-pressed={warnaNota === w} style={{ background: w }} onClick={() => aturWarnaNota(w)} />)}</div><div className="kisi-stiker">{NOTA.map((n) => <button type="button" key={n} aria-label={t(`nota.${n}`)} title={t(`nota.${n}`)} onClick={() => { const x = buat.nota({ bentuk: n, warna: warnaNota }, ''); tambah(x); aturUbahTeks(x.id); }}><svg viewBox={`-54 ${-BENTUK_NOTA[n].t / 2 - 4} 108 ${BENTUK_NOTA[n].t + 10}`} className="gambar" aria-hidden="true"><NotaSvg nota={{ bentuk: n, warna: warnaNota }} w={100} /></svg></button>)}</div></div>,
    foto: () => <div className="susun"><button type="button" className="tombol" onClick={() => pilihFoto('')}><Ikon n="foto" />{t('editor.fotoTambah')}</button><p className="kecil">{t('editor.fotoInfo')}</p></div>,
    tulis: () => <div className="susun"><button type="button" className="tombol" onClick={() => { const x = buat.teks(''); tambah(x); aturUbahTeks(x.id); }}><Ikon n="tambah" />{t('editor.tulisBaru')}</button><div className="cepat" role="group" aria-label={t('editor.cepat')}>{([1, 2, 3, 4] as const).map((n) => <button type="button" key={n} onClick={() => tambah(buat.teks(t(`editor.cepat${n}`)))}>{t(`editor.cepat${n}`)}</button>)}</div></div>,
    coret: () => <div className="susun"><p className="kecil">{t('editor.coretInfo')}</p><Titik nilai={warna} ubah={aturWarna} /><label className="geser">{t('editor.tebal')}<input type="range" min={1} max={24} value={tebal} onChange={(e) => aturTebal(Number(e.target.value))} /></label><button type="button" className="tombol lembut" disabled={!coretan.length || !!membaca} onClick={() => void bacaTulisan()}><Ikon n="tulis" />{membaca || t('coret.teks')}</button><p className="kecil">{t('coret.teksInfo')}</p></div>,
    penghapus: () => <div className="susun"><p className="kecil">{t('penghapus.info')}</p><label className="geser">{t('penghapus.ukuran')}<input type="range" min={4} max={80} value={ukuranHapus} onChange={(e) => aturUkuranHapus(Number(e.target.value))} /></label><span className="contoh-usap" aria-hidden="true"><i style={{ width: ukuranHapus, height: ukuranHapus }} /></span><Pilihan label={t('penghapus.apa')} nilai={coretanSaja ? 'c' : 's'} ubah={(v) => aturCoretanSaja(v === 'c')} daftar={[['s', t('penghapus.semua')], ['c', t('penghapus.coretan')]]} /></div>,
    hapus: () => panelHapus(),
    kertas: () => (h.susunan.startsWith('sampul') ? panelSampul() : <div className="kisi-stiker kisi-kertas">{KERTAS_HALAMAN.map((k) => <button type="button" key={k} aria-pressed={h.kertas === k} onClick={() => lakukan({ aksi: 'halaman', isi: { kertas: k } })}><i className={`kertas-${k}`} /><span>{t(`kertas.${k}`)}</span></button>)}</div>),
    latar: () => <div className="susun"><div className="kisi-stiker kisi-kertas">{LATAR.map((l) => <button type="button" key={l} aria-pressed={h.latar === l} onClick={() => lakukan({ aksi: 'halaman', isi: { latar: l } })}><i className={`latar-${l}`} /><span>{t(`latar.${l}`)}</span></button>)}</div><Suasana /></div>,
    tema: () => <div className="susun"><PilihTema nilai={h.tema} ubah={(n) => { bunyi('pilih'); lakukan({ aksi: 'halaman', isi: { tema: gantiTema(h, n).tema } }); }} />{susunan.stiker.length > 0 && <Saklar label={t('editor.hiasan')} nilai={!h.polos} ubah={(v) => lakukan({ aksi: 'halaman', isi: { polos: !v } })} />}</div>,
    lapisan: () => lapisan,
    info: () => <div className="susun"><div className="dua"><label>{t('editor.judulHalaman')}<input className="isian" maxLength={80} value={h.judul} onChange={(e) => coba({ aksi: 'halaman', isi: { judul: e.target.value } }, true)} onBlur={tetapkan} /></label>{!sampul && <label>{t('editor.tanggal')}<input className="isian" type="date" required value={h.tanggal} onChange={(e) => e.target.value && lakukan({ aksi: 'halaman', isi: { tanggal: e.target.value } })} /></label>}</div>{susunan.kotak.some((k) => k.id === 'judul') && <PilihHuruf nilai={h.hurufKotak?.judul ?? 'tangan'} ubah={(huruf) => lakukan({ aksi: 'hurufKotak', kunci: 'judul', huruf })} />}<div><span className="judul-kecil">{t('cetak.arah')}</span><Pilihan label={t('cetak.arah')} nilai={arahDari(h)} ubah={(ke) => { bunyi('pilih'); lakukan({ aksi: 'arah', ke }); }} daftar={[['tegak', t('cetak.tegak')], ['mendatar', t('cetak.mendatar')]]} /></div>{sampul ? <button type="button" className="tombol" onClick={() => void tutup()}><Ikon n="sampul" />{t('sampul.pakai')}</button> : <div><span className="judul-kecil">{t('sampul.diHalaman')}</span><p className="kecil">{t('sampul.diHalamanInfo')}</p><PilihSampul nilai={h.sampulId ?? ''} ubah={(x) => { lakukan({ aksi: 'halaman', isi: { sampulId: x || undefined } }); bunyi('pilih'); }} /></div>}<div className="dua"><button type="button" className="tombol lembut" onClick={() => { tetapkan(); void penyimpan.sekarang().then(() => pergi(`/cetak/${kini.current.id}`)); }}><Ikon n="cetak" />{t('cetak.cetak')}</button><button type="button" className="tombol polos" onClick={() => aturTanya(true)}><Ikon n="hapus" />{t(sampul ? 'sampul.buang' : 'editor.buang')}</button></div></div>,
  };
  const ubahB = (isi: Record<string, unknown>) => b && lakukan({ aksi: 'ubah', id: b.id, isi });
  const panelBenda = b && (
    <div className="susun panel-benda">
      <div className="baris-judul"><h2>{namaBenda(b)}</h2><button type="button" className="tombol lembut kecilan" onClick={() => aturPilih('')}>{t('selesai')}</button></div>
      <div className="aksi">{([['kurang', 'editor.kecil', () => lakukan({ aksi: 'ukur', id: b.id, lebar: b.lebar / 1.12 })], ['tambah', 'editor.besar', () => lakukan({ aksi: 'ukur', id: b.id, lebar: b.lebar * 1.12 })], ['putar', 'editor.putar', () => lakukan({ aksi: 'putar', id: b.id, putar: b.putar + 15 })], ['mundur', 'editor.mundur', () => lakukan({ aksi: 'urut', id: b.id, ke: 'mundur' })], ['maju', 'editor.maju', () => lakukan({ aksi: 'urut', id: b.id, ke: 'maju' })], ['gandakan', 'editor.gandakan', () => gandakan(b)], ['hapus', 'hapus', () => hapus(b.id)]] as [NamaIkon, Kunci, () => void][]).map(([i, k, f]) => <button type="button" key={k} onClick={f}><Ikon n={i} />{t(k)}</button>)}</div>
      {teksB && <><div className="dua"><button type="button" className="tombol" onClick={() => aturUbahTeks(b.id)}><Ikon n="ubah" />{t('editor.ubahTulisan')}</button><label className="geser">{t('editor.ukuranHuruf')}<input type="range" min={10} max={64} value={teksB.ukuran} onChange={(e) => coba({ aksi: 'ubah', id: b.id, isi: { ukuran: Number(e.target.value) } }, true)} onPointerUp={tetapkan} onKeyUp={tetapkan} /></label></div><PilihHuruf nilai={teksB.huruf} ubah={(huruf) => ubahB({ huruf })} /></>}
      {!!b.hapusan?.length && <button type="button" className="tombol lembut" onClick={() => ubahB({ hapusan: undefined })}><Ikon n="batal" />{t('penghapus.pulihkan')}</button>}
      {teksB?.nota && <div className="warna-warni" role="group" aria-label={t('jenis.nota')}>{WARNA_NOTA.map((w) => <button type="button" key={w} aria-label={`${t('jenis.nota')} ${w}`} aria-pressed={teksB.nota!.warna === w} style={{ background: w, borderRadius: 10 }} onClick={() => ubahB({ nota: { ...teksB.nota!, warna: w } })} />)}</div>}
      {(b.jenis === 'teks' || b.jenis === 'coretan') && <Titik nilai={b.warna} ubah={(w) => ubahB({ warna: w })} />}
      {b.jenis === 'foto' && <><button type="button" className="tombol" onClick={() => aturSunting(b.id)}><Ikon n="gunting" />{t('foto.sunting')}</button>
        {b.tepi ? <><span className="judul-kecil">{t('foto.tepi')}</span><div className="kisi-gaya">{TEPI.map((x) => <button type="button" key={x} aria-pressed={b.tepi!.jenis === x} onClick={() => ubahB({ tepi: { ...b.tepi!, jenis: x } })}>{t(`tepi.${x}`)}</button>)}</div>{b.tepi.jenis !== 'tanpa' && <><Titik nilai={b.tepi.warna} ubah={(w) => ubahB({ tepi: { ...b.tepi!, warna: w } })} /><label className="geser">{t('foto.tebal')}<input type="range" min={0.8} max={7} step={0.2} value={b.tepi.tebal} onChange={(e) => coba({ aksi: 'ubah', id: b.id, isi: { tepi: { ...b.tepi!, tebal: Number(e.target.value) } } }, true)} onPointerUp={tetapkan} onKeyUp={tetapkan} /></label></>}</>
          : <><span className="judul-kecil">{t('foto.bingkai')}</span><div className="kisi-gaya">{BINGKAI.map((x) => <button type="button" key={x} aria-pressed={b.bingkai === x} onClick={() => ubahB({ bingkai: x, warnaBingkai: undefined })}>{t(`bingkai.${x}`)}</button>)}</div>{b.bingkai !== 'polos' && <Titik nilai={b.warnaBingkai ?? WARNA_BINGKAI[b.bingkai]} ubah={(w) => ubahB({ warnaBingkai: w })} />}</>}
        <button type="button" className="tombol lembut" onClick={() => pilihFoto(`benda:${b.id}`)}><Ikon n="foto" />{t('editor.gantiFoto')}</button></>}
    </div>
  );
  const fotoS = h.benda.find((x) => x.id === sunting), kotakS = susunan.kotak.find((k) => k.id === sunting);
  const targetSunting = fotoS?.jenis === 'foto' ? { fotoId: fotoS.fotoId, asli: fotoS.asli, denganTepi: true } : kotakS ? { fotoId: (h.bidang[sunting] ?? '').slice(5), rasioKotak: (kotakS.h - 42) / (kotakS.w - 18), denganTepi: false } : null;
  const terimaSuntingan = (r: HasilFoto) => {
    if (fotoS?.jenis === 'foto') lakukan({ aksi: 'ubah', id: fotoS.id, isi: { fotoId: r.fotoId, rasio: r.rasio, asli: fotoS.asli ?? fotoS.fotoId, hapusan: undefined, tepi: r.jalur ? { jenis: 'gunting', warna: '#d9274b', tebal: 2.4, ...fotoS.tepi, jalur: r.jalur } : undefined } });
    else lakukan({ aksi: 'bidang', kunci: sunting, isi: `foto:${r.fotoId}` });
    aturSunting('');
  };
  const nilai = isian ? (isian.jenis === 'foto' ? h.bidang[`${isian.id}ket`] ?? '' : isian.jenis === 'centang' ? nilaiCentang(h.bidang[isian.id]).isi : h.bidang[isian.id] ?? '') : '';
  const tulisKotak = (v: string) => { if (!isian) return; coba({ aksi: 'bidang', kunci: isian.jenis === 'foto' ? `${isian.id}ket` : isian.id, isi: isian.jenis === 'centang' ? `${nilaiCentang(h.bidang[isian.id]).sudah ? 1 : 0}|${v}` : v }, true); };
  const tutupTeks = () => { const x = kini.current.benda.find((v) => v.id === ubahTeks); aturUbahTeks(''); if (x?.jenis === 'teks' && !x.nota && !x.isi.trim()) { tampil(terapkan(kini.current, { aksi: 'hapus', id: x.id })); aturPilih(''); } tetapkan(); };

  return (
    <div className="editor">
      <Latar jenis={h.latar} />
      <header>
        <TombolIkon ikon="kembali" label={t('kembali')} onClick={() => void tutup()} />
        <TombolIkon ikon="batal" label={t('editor.batalkan')} mati={!riwayat.current.bisaBatal} onClick={() => mundur('batal')} />
        <TombolIkon ikon="ulang" label={t('editor.ulangi')} mati={!riwayat.current.bisaUlang} onClick={() => mundur('ulang')} />
        <TombolIkon ikon="musik" label={t('editor.musik')} tekan={s.musik} onClick={() => aturSetelan({ musik: !s.musik })} />
        <TombolIkon ikon="gerak" label={t('editor.gerak')} tekan={s.gerak} onClick={() => aturSetelan({ gerak: !s.gerak })} />
        <TombolIkon ikon={s.suara ? 'suara' : 'senyap'} label={t('editor.suara')} tekan={s.suara} kelas="lebar-saja" onClick={() => aturSetelan({ suara: !s.suara })} />
        <button type="button" className="tombol" onClick={() => void tutup()}>{t('selesai')}</button>
      </header>
      {status === 'gagal' && <p className="gagal" role="alert">{t('editor.gagal')}</p>}
      <div className="tempat-kertas"><div className="bingkai-kertas" style={{ '--rasio-kertas': W / H } as React.CSSProperties}>
        <div ref={kertas} className={`kertas sunting ${(alat === 'coret' && !b) || mengusap ? 'pena' : ''}`} role="group" aria-label={t('editor.kertas')} onPointerDown={turun} onPointerMove={jalan} onPointerUp={naik} onPointerCancel={naik} onPointerLeave={() => aturKursor(null)}>
          <HalamanSvg halaman={h} foto={foto} mode="sunting" kunci="editor" pilihHiasan={menghapus} />
          <svg viewBox={`0 0 ${W} ${H}`} className="atas-kertas" aria-hidden="true">
            {mengusap && kursor && <circle cx={kursor.x} cy={kursor.y} r={ukuranHapus / 2} fill="rgba(255,255,255,.35)" stroke="#3a1429" strokeWidth={1.2} />}
            {goresan.length > 1 && <polyline points={goresan.join(' ')} fill="none" stroke={warna} strokeWidth={tebal} strokeLinecap="round" strokeLinejoin="round" />}
            {menghapus && tanda.map((x) => { const l = letakBagian(h, x); return l && <g key={x} transform={`translate(${l.x} ${l.y}) rotate(${l.putar})`}><rect x={-l.w / 2} y={-l.h / 2} width={l.w} height={l.h} rx={5} fill="rgba(200,30,74,.24)" stroke="#ffffff" strokeWidth={5} /><rect x={-l.w / 2} y={-l.h / 2} width={l.w} height={l.h} rx={5} fill="none" stroke="#c81e4a" strokeWidth={2.6} /></g>; })}
            {b && <g transform={`translate(${b.x} ${b.y}) rotate(${b.putar})`}><rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={4} fill="none" stroke="#ffffff" strokeWidth={4} /><rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={4} fill="none" stroke="#c81e4a" strokeWidth={2} strokeDasharray="6 4" />
              <g data-gagang="" transform={`translate(${tw / 2} ${th / 2})`}><circle r={20} fill="transparent" /><circle r={11} fill="#c81e4a" stroke="#ffffff" strokeWidth={2.5} /><path d="M-4 -4L4 4M4 0V4H0M-4 0V-4H0" fill="none" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" /></g></g>}
          </svg>
          <div className="tombol-kotak">{!menghapus && kotakAda.map((k) => <button type="button" key={k.id} aria-label={namaKotak(k)} style={{ left: `${(k.x / W) * 100}%`, top: `${(k.y / H) * 100}%`, width: `${(k.w / W) * 100}%`, height: `${(k.h / H) * 100}%` }} onClick={() => bukaKotak(k)} />)}</div>
        </div></div>
        <span className="status" role="status">{status === 'tersimpan' ? t('editor.tersimpan') : status === 'menyimpan' ? t('editor.menyimpan') : ''}</span>
      </div>
      <section className="alat" aria-label={t('editor.alat')}>
        <div className="deret-alat" role="group" aria-label={t('editor.alat')}>{ALAT.map((a) => <button type="button" key={a} className={a === 'lapisan' ? 'sempit-saja' : ''} aria-pressed={alat === a && !(b && rinci)} onClick={() => { aturPilih(''); aturTanda([]); coretBaru.current = []; aturAlat(a); bunyi('pilih'); }}><Ikon n={a as NamaIkon} />{t(`alat.${a}`)}</button>)}</div>
        <div className="isi-alat" key={b && rinci ? 'benda' : alat}>{b && rinci ? panelBenda : <>{b && <div className="terpilih"><strong>{namaBenda(b)}</strong><button type="button" className="tombol lembut kecilan" onClick={() => aturRinci(true)}>{t('editor.atur')}</button><TombolIkon ikon="hapus" label={t('hapus')} onClick={() => hapus(b.id)} /></div>}{panel[alat]()}</>}</div>
      </section>
      <aside><h2>{t('alat.lapisan')}</h2>{lapisan}</aside>
      <input ref={berkas} type="file" accept="image/*" hidden data-uji="foto" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void terimaFoto(f); }} />
      {isian?.jenis === 'suasana' ? <Lembar judul={t('susunan.suasana')} tutup={() => aturIsian(null)}><p className="kecil">{tanggalPanjang(h.tanggal)}</p><ol className="daftar-suasana">{Array.from({ length: new Date(Number(h.tanggal.slice(0, 4)), Number(h.tanggal.slice(5, 7)), 0).getDate() }, (_, i) => <li key={i}><span>{t('editor.suasanaHari', { n: i + 1 })}</span>{SUASANA.map((w, v) => <button type="button" key={w} aria-label={t(`suasana.${v}` as Kunci)} title={t(`suasana.${v}` as Kunci)} aria-pressed={h.bidang[isian.id]?.[i] === String(v)} style={{ background: w }} onClick={() => isiHari(isian, i, v)} />)}</li>)}</ol></Lembar>
        : isian && <Lembar judul={isian.jenis === 'foto' ? t('jenis.foto') : namaKotak(isian)} tutup={() => { tetapkan(); aturIsian(null); }} kaki={<button type="button" className="tombol" onClick={() => { tetapkan(); aturIsian(null); }}>{t('selesai')}</button>}>
          <PilihHuruf nilai={h.hurufKotak?.[isian.id] ?? 'tangan'} ubah={(huruf) => lakukan({ aksi: 'hurufKotak', kunci: isian.id, huruf })} />
          <label htmlFor="isi-kotak">{isian.jenis === 'foto' ? t('editor.fotoKet') : t('editor.tulisIsi')}</label>
          {isian.jenis === 'foto' || isian.jenis === 'centang' ? <input id="isi-kotak" className="isian" dir="auto" autoFocus={isian.jenis !== 'foto'} maxLength={120} value={nilai} onChange={(e) => tulisKotak(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { tetapkan(); aturIsian(null); } }} /> : <textarea id="isi-kotak" className="isian tangan" style={{ fontFamily: KELUARGA[h.hurufKotak?.[isian.id] ?? 'tangan'].nama, fontWeight: KELUARGA[h.hurufKotak?.[isian.id] ?? 'tangan'].tebal }} dir="auto" autoFocus rows={5} maxLength={4000} value={nilai} onChange={(e) => tulisKotak(e.target.value)} />}
          {isian.jenis === 'centang' && <Saklar label={t('editor.sudah')} nilai={nilaiCentang(h.bidang[isian.id]).sudah} ubah={(v) => lakukan({ aksi: 'bidang', kunci: isian.id, isi: `${v ? 1 : 0}|${nilai}` })} />}
          {isian.jenis === 'foto' && <>{(h.bidang[isian.id] ?? '').startsWith('foto:') && <button type="button" className="tombol" onClick={() => { tetapkan(); aturSunting(isian.id); aturIsian(null); }}><Ikon n="gunting" />{t('foto.sunting')}</button>}<div className="dua"><button type="button" className="tombol lembut" onClick={() => { tetapkan(); aturIsian(null); pilihFoto(isian.id); }}>{t('editor.gantiFoto')}</button><button type="button" className="tombol polos" onClick={() => { lakukan({ aksi: 'bidang', kunci: isian.id, isi: '' }); aturIsian(null); }}>{t('editor.fotoHapus')}</button></div></>}
        </Lembar>}
      {ubahTeks && teksB && <Lembar judul={t('editor.tulisIsi')} tutup={tutupTeks} kaki={<button type="button" className="tombol" onClick={tutupTeks}>{t('selesai')}</button>}><PilihHuruf nilai={teksB.huruf} ubah={(huruf) => ubahB({ huruf })} /><textarea aria-label={t('editor.tulisIsi')} className="isian tangan" style={{ fontFamily: KELUARGA[teksB.huruf].nama, fontWeight: KELUARGA[teksB.huruf].tebal }} dir="auto" autoFocus rows={4} maxLength={2000} placeholder={t('editor.tulisAwal')} value={teksB.isi} onChange={(e) => coba({ aksi: 'ubah', id: ubahTeks, isi: { isi: e.target.value } }, true)} /></Lembar>}
      {sunting && targetSunting && <Suspense fallback={null}><SuntingFoto {...targetSunting} tutup={() => aturSunting('')} selesai={terimaSuntingan} /></Suspense>}
      {bacaan && <Lembar judul={t('coret.periksa')} tutup={() => aturBacaan(null)} kaki={<button type="button" className="tombol" disabled={!bacaan.teks.trim()} onClick={gantiCoretan}>{t('coret.ganti')}</button>}><PilihHuruf nilai={bacaan.huruf} ubah={(huruf) => aturBacaan({ ...bacaan, huruf })} /><textarea aria-label={t('editor.tulisIsi')} className="isian tangan" dir="auto" rows={4} style={{ fontFamily: KELUARGA[bacaan.huruf].nama, fontWeight: KELUARGA[bacaan.huruf].tebal }} value={bacaan.teks} onChange={(e) => aturBacaan({ ...bacaan, teks: e.target.value })} /></Lembar>}
      {tanya && <Tanya pesan={t(sampul ? 'sampul.buangTanya' : 'editor.buangTanya')} ya={t(sampul ? 'sampul.buang' : 'editor.buang')} tutup={() => aturTanya(false)} jalankan={() => void (async () => { tetapkan(); await penyimpan.sekarang(); await buang(kini.current.id); bunyi('batal'); if (sampul) pergi('/sampul'); else pulang(); })()} />}
    </div>
  );
}
