import { useEffect, useMemo, useRef, useState, type PointerEvent as Tunjuk } from 'react';
import { perluMasuk } from '../akun/akun';
import { t, tanggalPanjang, type Kunci } from '../bahasa';
import { daftarBagian, HalamanSvg, letakBagian, nilaiCentang, SUASANA, tinggiBenda } from '../gambar/HalamanSvg';
import { siapkanFoto } from '../gambar/siapkanFoto';
import { STIKER } from '../gambar/stiker';
import { benda as buat, idBaru } from '../model/baku';
import { buatRiwayat, terapkan, type Aksi, type Riwayat } from '../model/operasi';
import { HEWAN, KERTAS_HALAMAN, LATAR, type Benda, type Halaman, type HurufTeks } from '../model/tipe';
import { ambilHalaman, buang, simpanFoto } from '../simpan/gudang';
import { Penyimpan, type StatusSimpan } from '../simpan/penyimpan';
import { aturSetelan, useSetelan } from '../simpan/setelan';
import { bunyi } from '../suara';
import { SUSUNAN, type Kotak } from '../tema/susunan';
import { gantiTema, temaDari, WASHI } from '../tema/template';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { kabari, Kepala, Lembar, Maskot, pergi, Pilihan, Saklar, Stiker, Tanya, TombolIkon } from '../ui/dasar';
import { KartuHalaman, useFoto } from '../ui/halaman';
import { Latar } from '../ui/Latar';
import { IsiMasuk } from './Masuk';
import { Suasana } from './Suasana';
import { PilihTema } from './Template';

const ALAT = ['stiker', 'maskot', 'washi', 'foto', 'tulis', 'coret', 'hapus', 'kertas', 'latar', 'tema', 'lapisan', 'info'] as const;
type Alat = (typeof ALAT)[number];
const WARNA = ['#3a1a2c', '#d9274b', '#f77f9b', '#e8752a', '#ffd95a', '#3f7d4e', '#2f86bf', '#6b3fa0', '#ffffff'];
const namaBenda = (b: Benda) => (b.jenis === 'maskot' ? t(`hewan.${b.hewan}`) : b.jenis === 'teks' ? b.isi.slice(0, 24) || t('jenis.teks') : t(`jenis.${b.jenis}`));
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
type Gerak = { jenis: 'benda'; id: string; x: number; y: number; ox: number; oy: number; pindah: boolean } | { jenis: 'gagang'; id: string; jarak: number; sudut: number; lebar: number; putar: number } | { jenis: 'cubit'; id: string; jarak: number; sudut: number; lebar: number; putar: number } | { jenis: 'coret' } | { jenis: 'tandai'; x: number; y: number; bagian?: string } | { jenis: 'ketuk'; x: number; y: number; kotak?: string; hari?: string; centang?: string };

function Meja({ awal }: { awal: Halaman }) {
  const s = useSetelan(), riwayat = useRef<Riwayat>(null!), [h, aturH] = useState(awal), [status, aturStatus] = useState<StatusSimpan>('tersimpan');
  const [alat, aturAlat] = useState<Alat>('stiker'), [pilih, aturPilih] = useState(''), [isian, aturIsian] = useState<Kotak | null>(null), [ubahTeks, aturUbahTeks] = useState(''), [tanya, aturTanya] = useState(false), [rinci, aturRinci] = useState(false), [tanda, aturTanda] = useState<string[]>([]);
  const [goresan, aturGoresan] = useState<number[]>([]), [warna, aturWarna] = useState('#d9274b'), [tebal, aturTebal] = useState(5);
  riwayat.current ??= buatRiwayat(awal);
  const kini = useRef(h), kertas = useRef<HTMLDivElement>(null), gerak = useRef<Gerak | null>(null), jari = useRef(new Map<number, { x: number; y: number }>()), gores = useRef<number[]>([]), berkas = useRef<HTMLInputElement>(null), tujuan = useRef('');
  const foto = useFoto([h]), b = h.benda.find((x) => x.id === pilih), susunan = SUSUNAN[h.susunan] ?? SUSUNAN.kosong, kotakAda = susunan.kotak.filter((k) => !h.tanpa?.includes(`k:${k.id}`)), menghapus = alat === 'hapus' && !b;
  const penyimpan = useMemo(() => new Penyimpan(awal.diubah, aturStatus, (x) => { tampil({ ...kini.current, id: x.id, judul: x.judul }); riwayat.current.catat(kini.current); kabari(t('editor.bentrok'), 9000); }), []);
  useEffect(() => {
    const kirim = () => void penyimpan.sekarang(), sembunyi = () => { if (document.hidden) kirim(); };
    document.addEventListener('visibilitychange', sembunyi); addEventListener('pagehide', kirim);
    return () => { document.removeEventListener('visibilitychange', sembunyi); removeEventListener('pagehide', kirim); kirim(); };
  }, []);

  function tampil(x: Halaman) { kini.current = x; aturH(x); }
  /** Perubahan sementara, misalnya selama menyeret atau mengetik. Disimpan, tetapi belum masuk riwayat. */
  const coba = (a: Aksi, simpan = false) => { tampil(terapkan(kini.current, a)); if (simpan) penyimpan.jadwalkan(kini.current); };
  const tetapkan = () => { if (kini.current !== riwayat.current.kini) { riwayat.current.catat(kini.current); penyimpan.jadwalkan(kini.current); } };
  const lakukan = (...a: Aksi[]) => { tampil(a.reduce(terapkan, kini.current)); tetapkan(); };
  const mundur = (arah: 'batal' | 'ulang') => { tetapkan(); tampil(riwayat.current[arah]()); aturTanda([]); penyimpan.jadwalkan(kini.current); bunyi('batal'); };
  const tambah = (x: Benda) => { const n = kini.current.benda.length % 5; lakukan({ aksi: 'tambah', benda: { ...x, x: x.x + (n - 2) * 16, y: x.y + (n - 2) * 14 } }); aturPilih(x.id); aturRinci(false); bunyi('tempel'); };
  const hapus = (id: string) => { lakukan({ aksi: 'hapus', id }); aturPilih(''); bunyi('batal'); };
  const tandai = (x: string) => { aturTanda((a) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x])); bunyi('pilih'); };
  const hapusBagian = () => { const n = tanda.length; lakukan({ aksi: 'buangBagian', bagian: tanda }); aturTanda([]); bunyi('batal'); kabari(t('hapus.sudah', { n })); };
  const gandakan = (x: Benda) => { const baru = { ...x, id: idBaru(), x: Math.min(300, x.x + 18), y: Math.min(420, x.y + 18) }; lakukan({ aksi: 'tambah', benda: baru }); aturPilih(baru.id); bunyi('tempel'); };
  const pilihFoto = (ke: string) => { tujuan.current = ke; berkas.current!.click(); };
  const terimaFoto = async (f: File) => {
    let siap;
    try { siap = await siapkanFoto(f); } catch { kabari(t('editor.fotoGagal'), 8000); return; }
    try {
      const fid = await simpanFoto(siap.blob, siap.lebar, siap.tinggi), ke = tujuan.current;
      if (!ke) tambah(buat.foto(fid, siap.tinggi / siap.lebar));
      else if (ke.startsWith('benda:')) lakukan({ aksi: 'ubah', id: ke.slice(6), isi: { fotoId: fid, rasio: siap.tinggi / siap.lebar } });
      else { lakukan({ aksi: 'bidang', kunci: ke, isi: `foto:${fid}` }); bunyi('tempel'); }
    } catch { kabari(t('editor.gagal'), 8000); }
  };
  const tutup = async () => { tetapkan(); await penyimpan.sekarang(); bunyi('simpan'); pergi(`/jurnal/${kini.current.jurnalId}`); };

  const titik = (e: { clientX: number; clientY: number }) => { const r = kertas.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.height) * 440 }; };
  const ukur = (p: { x: number; y: number }, q: { x: number; y: number }) => ({ jarak: Math.max(4, Math.hypot(p.x - q.x, p.y - q.y)), sudut: (Math.atan2(p.y - q.y, p.x - q.x) * 180) / Math.PI });
  const turun = (e: Tunjuk<HTMLDivElement>) => {
    if (e.button) return;
    const p = titik(e), el = e.target as Element;
    jari.current.set(e.pointerId, p);
    try { kertas.current!.setPointerCapture(e.pointerId); } catch { /* sudah dilepas */ }
    if (jari.current.size === 2 && b && gerak.current?.jenis !== 'coret') { const [p1, p2] = [...jari.current.values()] as [typeof p, typeof p]; gerak.current = { jenis: 'cubit', id: b.id, ...ukur(p1, p2), lebar: b.lebar, putar: b.putar }; return; }
    if (jari.current.size > 1) return;
    if (menghapus) { const e2 = el.closest('[data-benda],[data-hiasan],[data-kotak]'), a = (n: string) => e2?.getAttribute(n); gerak.current = { jenis: 'tandai', ...p, bagian: a('data-benda') ? `b:${a('data-benda')}` : a('data-hiasan') ?? (a('data-kotak') ? `k:${a('data-kotak')}` : undefined) }; return; }
    if (el.closest('[data-gagang]') && b) { gerak.current = { jenis: 'gagang', id: b.id, ...ukur(p, b), lebar: b.lebar, putar: b.putar }; return; }
    if (alat === 'coret' && !b) { gerak.current = { jenis: 'coret' }; gores.current = [p.x, p.y]; aturGoresan([p.x, p.y]); return; }
    const kena = el.closest('[data-benda]')?.getAttribute('data-benda'), x = kena && kini.current.benda.find((v) => v.id === kena);
    if (x) { if (pilih !== x.id) bunyi('pilih'); aturPilih(x.id); aturRinci(true); gerak.current = { jenis: 'benda', id: x.id, x: p.x, y: p.y, ox: x.x, oy: x.y, pindah: false }; return; }
    gerak.current = { jenis: 'ketuk', ...p, kotak: el.closest('[data-kotak]')?.getAttribute('data-kotak') ?? undefined, hari: el.closest('[data-hari]')?.getAttribute('data-hari') ?? undefined, centang: el.getAttribute('data-centang') ?? undefined };
  };
  const jalan = (e: Tunjuk<HTMLDivElement>) => {
    if (!jari.current.has(e.pointerId)) return;
    const p = titik(e), g = gerak.current;
    jari.current.set(e.pointerId, p);
    if (!g) return;
    if (g.jenis === 'benda') { if (!g.pindah && Math.hypot(p.x - g.x, p.y - g.y) < 3) return; g.pindah = true; coba({ aksi: 'pindah', id: g.id, x: g.ox + p.x - g.x, y: g.oy + p.y - g.y }); }
    else if (g.jenis === 'coret') { const a = gores.current; for (const q of (e.nativeEvent.getCoalescedEvents?.() ?? []).concat(e.nativeEvent)) { const c = titik(q); if (Math.hypot(c.x - a[a.length - 2]!, c.y - a[a.length - 1]!) > 1.4 && a.length < 6000) a.push(c.x, c.y); } aturGoresan([...a]); }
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
    if (g.jenis === 'benda' && g.pindah) bunyi('lepas');
    if (g.jenis === 'coret') { if (e.type === 'pointerup') { const a = gores.current.length < 4 ? [...gores.current, gores.current[0]! + 0.1, gores.current[1]!] : gores.current; lakukan({ aksi: 'tambah', benda: jadikanCoretan(a, warna, tebal) }); } aturGoresan([]); return; }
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
  const lapisan = <ul className="lapisan">{!h.benda.length && <li className="kecil">{t('editor.lapisanKosong')}</li>}{[...h.benda].reverse().map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === pilih} onClick={() => { aturPilih(x.id === pilih ? '' : x.id); aturRinci(true); }}><span className="mini">{x.jenis === 'stiker' ? <Stiker nama={x.nama} /> : x.jenis === 'maskot' ? <Maskot hewan={x.hewan} /> : <Ikon n={x.jenis === 'teks' ? 'tulis' : x.jenis === 'coretan' ? 'coret' : x.jenis} />}</span>{namaBenda(x)}</button><TombolIkon ikon="hapus" label={`${t('hapus')} ${namaBenda(x)}`} onClick={() => hapus(x.id)} /></li>)}</ul>;
  const barisBagian = (x: string): [React.ReactNode, string] => {
    const isi = x.slice(2);
    if (x[0] === 'b') { const v = h.benda.find((y) => y.id === isi)!; return [v.jenis === 'stiker' ? <Stiker nama={v.nama} /> : v.jenis === 'maskot' ? <Maskot hewan={v.hewan} /> : <Ikon n={v.jenis === 'teks' ? 'tulis' : v.jenis === 'coretan' ? 'coret' : v.jenis} />, namaBenda(v)]; }
    if (x[0] === 's') return [<Stiker nama={temaDari(h.tema).stiker[susunan.stiker[Number(isi)]![0]]} />, t('hapus.hiasStiker')];
    if (x[0] === 'w') return [<Ikon n="washi" />, t('hapus.hiasWashi')];
    const k = susunan.kotak.find((y) => y.id === isi)!, v = k.jenis === 'judul' ? h.judul : k.jenis === 'foto' ? h.bidang[`${isi}ket`] ?? '' : k.jenis === 'suasana' ? '' : nilaiCentang(h.bidang[isi]).isi, nama = k.jenis === 'foto' ? t('jenis.foto') : namaKotak(k);
    return [<Ikon n={k.jenis === 'foto' ? 'foto' : k.jenis === 'centang' ? 'selesai' : 'tulis'} />, v ? `${nama}: ${v.slice(0, 30)}` : nama];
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
  const panel: Record<Alat, () => React.ReactNode> = {
    stiker: () => <div className="kisi-stiker">{STIKER.map((n) => <button type="button" key={n} aria-label={`${t('jenis.stiker')} ${n}`} onClick={() => tambah(buat.stiker(n))}><Stiker nama={n} /></button>)}</div>,
    maskot: () => <div className="kisi-stiker">{HEWAN.map((n) => <button type="button" key={n} aria-label={t(`hewan.${n}`)} onClick={() => tambah(buat.maskot(n))}><Maskot hewan={n} /></button>)}</div>,
    washi: () => <div className="kisi-stiker">{WASHI.map(([a, c], i) => <button type="button" key={i} aria-label={`${t('jenis.washi')} ${i + 1}`} onClick={() => tambah(buat.washi(i))}><i className="pita" style={{ background: `repeating-linear-gradient(${i % 3 ? 135 : 90}deg,${a} 0 7px,${c} 7px 14px)` }} /></button>)}</div>,
    foto: () => <div className="susun"><button type="button" className="tombol" onClick={() => pilihFoto('')}><Ikon n="foto" />{t('editor.fotoTambah')}</button><p className="kecil">{t('editor.fotoInfo')}</p></div>,
    tulis: () => <div className="susun"><button type="button" className="tombol" onClick={() => { const x = buat.teks(''); tambah(x); aturUbahTeks(x.id); }}><Ikon n="tambah" />{t('editor.tulisBaru')}</button><div className="cepat" role="group" aria-label={t('editor.cepat')}>{([1, 2, 3, 4] as const).map((n) => <button type="button" key={n} onClick={() => tambah(buat.teks(t(`editor.cepat${n}`)))}>{t(`editor.cepat${n}`)}</button>)}</div></div>,
    coret: () => <div className="susun"><p className="kecil">{t('editor.coretInfo')}</p><Titik nilai={warna} ubah={aturWarna} /><label className="geser">{t('editor.tebal')}<input type="range" min={1} max={24} value={tebal} onChange={(e) => aturTebal(Number(e.target.value))} /></label></div>,
    hapus: () => panelHapus(),
    kertas: () => <div className="kisi-stiker kisi-kertas">{KERTAS_HALAMAN.map((k) => <button type="button" key={k} aria-pressed={h.kertas === k} onClick={() => lakukan({ aksi: 'halaman', isi: { kertas: k } })}><i className={`kertas-${k}`} /><span>{t(`kertas.${k}`)}</span></button>)}</div>,
    latar: () => <div className="susun"><div className="kisi-stiker kisi-kertas">{LATAR.map((l) => <button type="button" key={l} aria-pressed={h.latar === l} onClick={() => lakukan({ aksi: 'halaman', isi: { latar: l } })}><i className={`latar-${l}`} /><span>{t(`latar.${l}`)}</span></button>)}</div><Suasana /></div>,
    tema: () => <div className="susun"><PilihTema nilai={h.tema} ubah={(n) => { bunyi('pilih'); lakukan({ aksi: 'halaman', isi: { tema: gantiTema(h, n).tema } }); }} />{susunan.stiker.length > 0 && <Saklar label={t('editor.hiasan')} nilai={!h.polos} ubah={(v) => lakukan({ aksi: 'halaman', isi: { polos: !v } })} />}</div>,
    lapisan: () => lapisan,
    info: () => <div className="susun"><div className="dua"><label>{t('editor.judulHalaman')}<input className="isian" maxLength={80} value={h.judul} onChange={(e) => coba({ aksi: 'halaman', isi: { judul: e.target.value } }, true)} onBlur={tetapkan} /></label><label>{t('editor.tanggal')}<input className="isian" type="date" required value={h.tanggal} onChange={(e) => e.target.value && lakukan({ aksi: 'halaman', isi: { tanggal: e.target.value } })} /></label></div><div className="dua"><button type="button" className="tombol lembut" onClick={() => { tetapkan(); void penyimpan.sekarang().then(() => pergi(`/cetak/${kini.current.id}`)); }}><Ikon n="cetak" />{t('cetak.cetak')}</button><button type="button" className="tombol polos" onClick={() => aturTanya(true)}><Ikon n="hapus" />{t('editor.buang')}</button></div></div>,
  };
  const ubahB = (isi: Record<string, unknown>) => b && lakukan({ aksi: 'ubah', id: b.id, isi });
  const panelBenda = b && (
    <div className="susun panel-benda">
      <div className="baris-judul"><h2>{namaBenda(b)}</h2><button type="button" className="tombol lembut kecilan" onClick={() => aturPilih('')}>{t('selesai')}</button></div>
      <div className="aksi">{([['kurang', 'editor.kecil', () => lakukan({ aksi: 'ukur', id: b.id, lebar: b.lebar / 1.12 })], ['tambah', 'editor.besar', () => lakukan({ aksi: 'ukur', id: b.id, lebar: b.lebar * 1.12 })], ['putar', 'editor.putar', () => lakukan({ aksi: 'putar', id: b.id, putar: b.putar + 15 })], ['mundur', 'editor.mundur', () => lakukan({ aksi: 'urut', id: b.id, ke: 'mundur' })], ['maju', 'editor.maju', () => lakukan({ aksi: 'urut', id: b.id, ke: 'maju' })], ['gandakan', 'editor.gandakan', () => gandakan(b)], ['hapus', 'hapus', () => hapus(b.id)]] as [NamaIkon, Kunci, () => void][]).map(([i, k, f]) => <button type="button" key={k} onClick={f}><Ikon n={i} />{t(k)}</button>)}</div>
      {teksB && <><div className="dua"><button type="button" className="tombol" onClick={() => aturUbahTeks(b.id)}><Ikon n="ubah" />{t('editor.ubahTulisan')}</button><label className="geser">{t('editor.ukuranHuruf')}<input type="range" min={10} max={64} value={teksB.ukuran} onChange={(e) => coba({ aksi: 'ubah', id: b.id, isi: { ukuran: Number(e.target.value) } }, true)} onPointerUp={tetapkan} onKeyUp={tetapkan} /></label></div><Pilihan label={t('editor.huruf')} nilai={teksB.huruf} ubah={(huruf) => ubahB({ huruf })} daftar={(['tangan', 'gembul', 'rapi'] as HurufTeks[]).map((x) => [x, t(`editor.huruf.${x}`)] as const)} /></>}
      {(b.jenis === 'teks' || b.jenis === 'coretan') && <Titik nilai={b.warna} ubah={(w) => ubahB({ warna: w })} />}
      {b.jenis === 'foto' && <div className="dua"><button type="button" className="tombol lembut" onClick={() => ubahB({ bingkai: b.bingkai === 'polaroid' ? 'polos' : 'polaroid' })}><Ikon n="bingkai" />{t('editor.bingkai')}</button><button type="button" className="tombol lembut" onClick={() => pilihFoto(`benda:${b.id}`)}><Ikon n="foto" />{t('editor.gantiFoto')}</button></div>}
    </div>
  );
  const nilai = isian ? (isian.jenis === 'foto' ? h.bidang[`${isian.id}ket`] ?? '' : isian.jenis === 'centang' ? nilaiCentang(h.bidang[isian.id]).isi : h.bidang[isian.id] ?? '') : '';
  const tulisKotak = (v: string) => { if (!isian) return; coba({ aksi: 'bidang', kunci: isian.jenis === 'foto' ? `${isian.id}ket` : isian.id, isi: isian.jenis === 'centang' ? `${nilaiCentang(h.bidang[isian.id]).sudah ? 1 : 0}|${v}` : v }, true); };
  const tutupTeks = () => { const x = kini.current.benda.find((v) => v.id === ubahTeks); aturUbahTeks(''); if (x?.jenis === 'teks' && !x.isi.trim()) { tampil(terapkan(kini.current, { aksi: 'hapus', id: x.id })); aturPilih(''); } tetapkan(); };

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
      <div className="tempat-kertas"><div className="bingkai-kertas">
        <div ref={kertas} className={`kertas sunting ${alat === 'coret' && !b ? 'pena' : ''}`} role="group" aria-label={t('editor.kertas')} onPointerDown={turun} onPointerMove={jalan} onPointerUp={naik} onPointerCancel={naik}>
          <HalamanSvg halaman={h} foto={foto} mode="sunting" kunci="editor" pilihHiasan={menghapus} />
          <svg viewBox="0 0 320 440" className="atas-kertas" aria-hidden="true">
            {goresan.length > 1 && <polyline points={goresan.join(' ')} fill="none" stroke={warna} strokeWidth={tebal} strokeLinecap="round" strokeLinejoin="round" />}
            {menghapus && tanda.map((x) => { const l = letakBagian(h, x); return l && <g key={x} transform={`translate(${l.x} ${l.y}) rotate(${l.putar})`}><rect x={-l.w / 2} y={-l.h / 2} width={l.w} height={l.h} rx={5} fill="rgba(200,30,74,.24)" stroke="#ffffff" strokeWidth={5} /><rect x={-l.w / 2} y={-l.h / 2} width={l.w} height={l.h} rx={5} fill="none" stroke="#c81e4a" strokeWidth={2.6} /></g>; })}
            {b && <g transform={`translate(${b.x} ${b.y}) rotate(${b.putar})`}><rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={4} fill="none" stroke="#ffffff" strokeWidth={4} /><rect x={-tw / 2} y={-th / 2} width={tw} height={th} rx={4} fill="none" stroke="#c81e4a" strokeWidth={2} strokeDasharray="6 4" />
              <g data-gagang="" transform={`translate(${tw / 2} ${th / 2})`}><circle r={20} fill="transparent" /><circle r={11} fill="#c81e4a" stroke="#ffffff" strokeWidth={2.5} /><path d="M-4 -4L4 4M4 0V4H0M-4 0V-4H0" fill="none" stroke="#ffffff" strokeWidth={2} strokeLinecap="round" /></g></g>}
          </svg>
          <div className="tombol-kotak">{!menghapus && kotakAda.map((k) => <button type="button" key={k.id} aria-label={namaKotak(k)} style={{ left: `${k.x / 3.2}%`, top: `${k.y / 4.4}%`, width: `${k.w / 3.2}%`, height: `${k.h / 4.4}%` }} onClick={() => bukaKotak(k)} />)}</div>
        </div></div>
        <span className="status" role="status">{status === 'tersimpan' ? t('editor.tersimpan') : status === 'menyimpan' ? t('editor.menyimpan') : ''}</span>
      </div>
      <section className="alat" aria-label={t('editor.alat')}>
        <div className="deret-alat" role="group" aria-label={t('editor.alat')}>{ALAT.map((a) => <button type="button" key={a} className={a === 'lapisan' ? 'sempit-saja' : ''} aria-pressed={alat === a && !(b && rinci)} onClick={() => { aturPilih(''); aturTanda([]); aturAlat(a); bunyi('pilih'); }}><Ikon n={a as NamaIkon} />{t(`alat.${a}`)}</button>)}</div>
        <div className="isi-alat" key={b && rinci ? 'benda' : alat}>{b && rinci ? panelBenda : <>{b && <div className="terpilih"><strong>{namaBenda(b)}</strong><button type="button" className="tombol lembut kecilan" onClick={() => aturRinci(true)}>{t('editor.atur')}</button><TombolIkon ikon="hapus" label={t('hapus')} onClick={() => hapus(b.id)} /></div>}{panel[alat]()}</>}</div>
      </section>
      <aside><h2>{t('alat.lapisan')}</h2>{lapisan}</aside>
      <input ref={berkas} type="file" accept="image/*" hidden data-uji="foto" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void terimaFoto(f); }} />
      {isian?.jenis === 'suasana' ? <Lembar judul={t('susunan.suasana')} tutup={() => aturIsian(null)}><p className="kecil">{tanggalPanjang(h.tanggal)}</p><ol className="daftar-suasana">{Array.from({ length: new Date(Number(h.tanggal.slice(0, 4)), Number(h.tanggal.slice(5, 7)), 0).getDate() }, (_, i) => <li key={i}><span>{t('editor.suasanaHari', { n: i + 1 })}</span>{SUASANA.map((w, v) => <button type="button" key={w} aria-label={t(`suasana.${v}` as Kunci)} title={t(`suasana.${v}` as Kunci)} aria-pressed={h.bidang[isian.id]?.[i] === String(v)} style={{ background: w }} onClick={() => isiHari(isian, i, v)} />)}</li>)}</ol></Lembar>
        : isian && <Lembar judul={isian.jenis === 'foto' ? t('jenis.foto') : namaKotak(isian)} tutup={() => { tetapkan(); aturIsian(null); }} kaki={<button type="button" className="tombol" onClick={() => { tetapkan(); aturIsian(null); }}>{t('selesai')}</button>}>
          <label htmlFor="isi-kotak">{isian.jenis === 'foto' ? t('editor.fotoKet') : t('editor.tulisIsi')}</label>
          {isian.jenis === 'foto' || isian.jenis === 'centang' ? <input id="isi-kotak" className="isian" dir="auto" autoFocus={isian.jenis !== 'foto'} maxLength={120} value={nilai} onChange={(e) => tulisKotak(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { tetapkan(); aturIsian(null); } }} /> : <textarea id="isi-kotak" className="isian tangan" dir="auto" autoFocus rows={5} maxLength={4000} value={nilai} onChange={(e) => tulisKotak(e.target.value)} />}
          {isian.jenis === 'centang' && <Saklar label={t('editor.sudah')} nilai={nilaiCentang(h.bidang[isian.id]).sudah} ubah={(v) => lakukan({ aksi: 'bidang', kunci: isian.id, isi: `${v ? 1 : 0}|${nilai}` })} />}
          {isian.jenis === 'foto' && <div className="dua"><button type="button" className="tombol lembut" onClick={() => { tetapkan(); aturIsian(null); pilihFoto(isian.id); }}>{t('editor.gantiFoto')}</button><button type="button" className="tombol polos" onClick={() => { lakukan({ aksi: 'bidang', kunci: isian.id, isi: '' }); aturIsian(null); }}>{t('editor.fotoHapus')}</button></div>}
        </Lembar>}
      {ubahTeks && teksB && <Lembar judul={t('editor.tulisIsi')} tutup={tutupTeks} kaki={<button type="button" className="tombol" onClick={tutupTeks}>{t('selesai')}</button>}><textarea aria-label={t('editor.tulisIsi')} className="isian tangan" dir="auto" autoFocus rows={4} maxLength={2000} placeholder={t('editor.tulisAwal')} value={teksB.isi} onChange={(e) => coba({ aksi: 'ubah', id: ubahTeks, isi: { isi: e.target.value } }, true)} /></Lembar>}
      {tanya && <Tanya pesan={t('editor.buangTanya')} ya={t('editor.buang')} tutup={() => aturTanya(false)} jalankan={() => void (async () => { tetapkan(); await penyimpan.sekarang(); await buang(kini.current.id); bunyi('batal'); pergi(`/jurnal/${kini.current.jurnalId}`); })()} />}
    </div>
  );
}
