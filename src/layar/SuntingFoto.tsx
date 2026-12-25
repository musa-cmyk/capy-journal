import { useEffect, useReducer, useRef, useState, type PointerEvent as Tunjuk } from 'react';
import { t } from '../bahasa';
import { simpanSuntingan, type HasilFoto, type Potong } from '../foto/hasil';
import { cariUtama, kanvas, sudahAda, type Mutu } from '../foto/latar';
import { ambilFoto } from '../simpan/gudang';
import { bunyi } from '../suara';
import { Ikon } from '../ui/Ikon';
import { kabari, Pilihan, TombolIkon } from '../ui/dasar';

const PENUH: Potong = { x: 0, y: 0, w: 1, h: 1 }, MAKS = 1800;
type Prop = { fotoId: string; asli?: string; rasioKotak?: number; denganTepi: boolean; tutup: () => void; selesai: (h: HasilFoto) => void };
type Seret = { apa: string; x: number; y: number; p: Potong };
const jepit = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

/** Penyunting foto layar penuh: memotong, menghapus latar, dan merapikan dengan kuas. */
export function SuntingFoto({ fotoId, asli, rasioKotak, denganTepi, tutup, selesai }: Prop) {
  const [, gambarUlang] = useReducer((n: number) => n + 1, 0), dialog = useRef<HTMLDialogElement>(null), layar = useRef<HTMLCanvasElement>(null), wadah = useRef<HTMLDivElement>(null), bingkai = useRef<HTMLDivElement>(null);
  const foto = useRef<HTMLCanvasElement | null>(null), topeng = useRef<HTMLCanvasElement | null>(null), riwayat = useRef<(HTMLCanvasElement | null)[]>([]);
  const [alat, aturAlat] = useState<'potong' | 'latar' | 'kuas'>('potong'), [potong, aturPotong] = useState(PENUH), [rasio, aturRasio] = useState<string>('bebas'), [sumber, aturSumber] = useState(fotoId);
  const [mutu, aturMutu] = useState<Mutu>('teliti'), [ada, aturAda] = useState(true), [kerja, aturKerja] = useState<string>(''), [kuas, aturKuas] = useState<'hapus' | 'pulih'>('hapus'), [besar, aturBesar] = useState(34);
  const [lihat, aturLihat] = useState({ z: 1, x: 0, y: 0 }), jari = useRef(new Map<number, { x: number; y: number }>()), seret = useRef<Seret | null>(null), usap = useRef<{ x: number; y: number } | null>(null), cubit = useRef<{ d: number; x: number; y: number; z: number; px: number; py: number } | null>(null), [kursor, aturKursor] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => { const d = dialog.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  useEffect(() => {
    let hidup = true;
    void (async () => {
      try {
        const f = await ambilFoto(sumber);
        const g = await createImageBitmap(f!.blob), k = Math.min(1, MAKS / Math.max(g.width, g.height)), c = kanvas(g.width * k, g.height * k);
        c.getContext('2d')!.drawImage(g, 0, 0, c.width, c.height);
        const tembus = f!.blob.type === 'image/png';
        g.close();
        if (!hidup) return;
        foto.current = c; riwayat.current = [];
        topeng.current = null;
        if (tembus) { const m = kanvas(c.width, c.height), mc = m.getContext('2d')!; mc.drawImage(c, 0, 0); mc.globalCompositeOperation = 'source-in'; mc.fillRect(0, 0, m.width, m.height); topeng.current = m; }
        aturPotong(PENUH); aturRasio('bebas'); aturLihat({ z: 1, x: 0, y: 0 }); lukis(); gambarUlang();
      } catch { if (hidup) { kabari(t('editor.fotoGagal')); tutup(); } }
    })();
    return () => { hidup = false; };
  }, [sumber]);
  useEffect(() => { void sudahAda(mutu).then(aturAda); }, [mutu, kerja]);
  useEffect(() => { if (alat !== 'kuas') aturLihat({ z: 1, x: 0, y: 0 }); }, [alat]);

  function lukis() {
    const k = layar.current, f = foto.current;
    if (!k || !f) return;
    if (k.width !== f.width || k.height !== f.height) { k.width = f.width; k.height = f.height; }
    const c = k.getContext('2d')!;
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, k.width, k.height); c.drawImage(f, 0, 0);
    if (topeng.current) { c.globalCompositeOperation = 'destination-in'; c.drawImage(topeng.current, 0, 0); }
  }
  const salin = (m: HTMLCanvasElement | null) => { if (!m) return null; const s = kanvas(m.width, m.height); s.getContext('2d')!.drawImage(m, 0, 0); return s; };
  const catat = () => { riwayat.current = [...riwayat.current.slice(-4), salin(topeng.current)]; };
  const batal = () => { if (!riwayat.current.length) return; topeng.current = riwayat.current.pop()!; lukis(); gambarUlang(); bunyi('batal'); };
  const hapusLatar = async () => {
    aturKerja(t('foto.kerja'));
    try {
      const m = await cariUtama(foto.current!, mutu, (n) => aturKerja(n === null ? t('foto.kerja') : t('foto.unduh', { n })));
      const q = kanvas(64, 64), qc = q.getContext('2d')!; qc.drawImage(m, 0, 0, 64, 64);
      if (qc.getImageData(0, 0, 64, 64).data.filter((v, i) => i % 4 === 3 && v > 128).length < 20) { kabari(t('foto.latarKosong'), 9000); } else { catat(); topeng.current = m; lukis(); bunyi('simpan'); aturAlat('kuas'); }
    } catch { kabari(t('foto.latarGagal'), 9000); }
    aturKerja('');
  };
  const putar = () => {
    const f = foto.current!, p = (s: HTMLCanvasElement) => { const k = kanvas(s.height, s.width), c = k.getContext('2d')!; c.translate(k.width, 0); c.rotate(Math.PI / 2); c.drawImage(s, 0, 0); return k; };
    foto.current = p(f); if (topeng.current) topeng.current = p(topeng.current);
    riwayat.current = []; aturPotong(PENUH); aturRasio('bebas'); lukis(); gambarUlang();
  };
  const pakaiRasio = (r: string) => {
    aturRasio(r);
    const n = angka(r), f = foto.current;
    if (!n || !f) { if (r === 'bebas') return; aturPotong(PENUH); return; }
    const k = n / (f.width / f.height), w = Math.min(1, k), h = Math.min(1, 1 / k);
    aturPotong({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };
  const angka = (r: string) => (r === '1' ? 1 : r === '34' ? 3 / 4 : r === '43' ? 4 / 3 : r === 'pas' && rasioKotak ? 1 / rasioKotak : 0);
  const simpan = async () => { aturKerja('...'); try { const h = await simpanSuntingan(foto.current!, topeng.current, potong, denganTepi); if (h) { bunyi('simpan'); selesai(h); return; } kabari(t('foto.latarKosong'), 8000); } catch { kabari(t('editor.gagal'), 8000); } aturKerja(''); };

  const titik = (e: { clientX: number; clientY: number }) => { const r = bingkai.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const garis = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const f = foto.current!, r = bingkai.current!.getBoundingClientRect();
    if (!topeng.current) { const m = kanvas(f.width, f.height); m.getContext('2d')!.fillRect(0, 0, m.width, m.height); topeng.current = m; }
    const c = topeng.current.getContext('2d')!;
    c.globalCompositeOperation = kuas === 'hapus' ? 'destination-out' : 'source-over'; c.lineCap = c.lineJoin = 'round'; c.lineWidth = (besar / r.width) * f.width; c.strokeStyle = '#000';
    c.beginPath(); c.moveTo(a.x * f.width, a.y * f.height); c.lineTo(b.x * f.width + 0.01, b.y * f.height); c.stroke(); lukis();
  };
  const turun = (e: Tunjuk<HTMLDivElement>) => {
    if (kerja || !foto.current || e.button) return;
    try { wadah.current!.setPointerCapture(e.pointerId); } catch { /* sudah dilepas */ }
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (alat === 'kuas') {
      if (jari.current.size === 2) { if (usap.current) { usap.current = null; batal(); } const [a, b] = [...jari.current.values()] as [{ x: number; y: number }, { x: number; y: number }]; cubit.current = { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: lihat.z, px: lihat.x, py: lihat.y }; return; }
      if (jari.current.size > 1) return;
      const p = titik(e); catat(); usap.current = p; garis(p, p); return;
    }
    if (alat === 'potong') { const apa = (e.target as Element).closest('[data-pojok]')?.getAttribute('data-pojok'); if (apa) seret.current = { apa, ...titik(e), p: potong }; }
  };
  const jalan = (e: Tunjuk<HTMLDivElement>) => {
    if (alat === 'kuas') { const r = wadah.current!.getBoundingClientRect(); aturKursor({ x: e.clientX - r.left, y: e.clientY - r.top }); }
    if (!jari.current.has(e.pointerId)) return;
    jari.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (cubit.current && jari.current.size > 1) { const [a, b] = [...jari.current.values()] as [{ x: number; y: number }, { x: number; y: number }], c = cubit.current, z = jepit((c.z * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(20, c.d), 1, 6), m = 140 * z; aturLihat({ z, x: z === 1 ? 0 : jepit(c.px + (a.x + b.x) / 2 - c.x, -m, m), y: z === 1 ? 0 : jepit(c.py + (a.y + b.y) / 2 - c.y, -m, m) }); return; }
    if (usap.current) { for (const q of (e.nativeEvent.getCoalescedEvents?.() ?? []).concat(e.nativeEvent)) { const p = titik(q); garis(usap.current, p); usap.current = p; } return; }
    const s = seret.current, f = foto.current;
    if (!s || !f) return;
    const p = titik(e), dx = p.x - s.x, dy = p.y - s.y, o = s.p, min = 0.08;
    if (s.apa === 'geser') { aturPotong({ ...o, x: jepit(o.x + dx, 0, 1 - o.w), y: jepit(o.y + dy, 0, 1 - o.h) }); return; }
    const kiri = s.apa.includes('w'), atas = s.apa.includes('n'), px = kiri ? o.x + o.w : o.x, py = atas ? o.y + o.h : o.y;
    let w = jepit(o.w + (kiri ? -dx : dx), min, kiri ? px : 1 - px), h = jepit(o.h + (atas ? -dy : dy), min, atas ? py : 1 - py);
    const n = angka(rasio);
    if (n) { const k = n / (f.width / f.height); w = Math.min(w, (atas ? py : 1 - py) * k); h = w / k; }
    aturPotong({ x: kiri ? px - w : px, y: atas ? py - h : py, w, h });
  };
  const naik = (e: Tunjuk<HTMLDivElement>) => { jari.current.delete(e.pointerId); if (jari.current.size < 2) cubit.current = null; if (!jari.current.size) { if (usap.current) gambarUlang(); usap.current = null; seret.current = null; } if (e.pointerType !== 'mouse') aturKursor(null); };
  const geserPapan = (e: React.KeyboardEvent) => { const l: Record<string, [number, number]> = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }, g = l[e.key]; if (!g) return; e.preventDefault(); aturPotong((o) => (e.shiftKey ? { ...o, w: jepit(o.w + g[0], 0.08, 1 - o.x), h: jepit(o.h + g[1], 0.08, 1 - o.y) } : { ...o, x: jepit(o.x + g[0], 0, 1 - o.w), y: jepit(o.y + g[1], 0, 1 - o.h) })); };

  const f = foto.current, R = f ? f.width / f.height : 1, pilihanRasio = [['bebas', t('foto.bebas')], ...(rasioKotak ? [['pas', t('foto.pas')]] : []), ['1', '1:1'], ['34', '3:4'], ['43', '4:3']] as [string, string][];
  return (
    <dialog ref={dialog} className="sunting-foto" aria-label={t('foto.sunting')} onCancel={(e) => { e.preventDefault(); if (!kerja) tutup(); }}>
      <header><TombolIkon ikon="tutup" label={t('batal')} onClick={tutup} /><TombolIkon ikon="batal" label={t('editor.batalkan')} mati={!riwayat.current.length || !!kerja} onClick={batal} /><h2>{t('foto.sunting')}</h2><button type="button" className="tombol" disabled={!f || !!kerja} onClick={() => void simpan()}>{t('foto.pakai')}</button></header>
      <div ref={wadah} className={`panggung mode-${alat}`} onPointerDown={turun} onPointerMove={jalan} onPointerUp={naik} onPointerCancel={naik} onPointerLeave={() => aturKursor(null)}>
        <div ref={bingkai} className="gambar-foto" style={{ aspectRatio: R, width: `min(100cqw - 32px, (100cqh - 32px) * ${R})`, transform: `translate(${lihat.x}px,${lihat.y}px) scale(${lihat.z})` }}>
          <canvas ref={layar} aria-label={t('jenis.foto')} role="img" />
          {alat === 'potong' && f && <div className="potongan" style={{ left: `${potong.x * 100}%`, top: `${potong.y * 100}%`, width: `${potong.w * 100}%`, height: `${potong.h * 100}%` }} data-pojok="geser" tabIndex={0} role="group" aria-label={t('foto.potong')} onKeyDown={geserPapan}>{['nw', 'ne', 'sw', 'se'].map((p) => <i key={p} data-pojok={p} className={p} />)}</div>}
        </div>
        {alat === 'kuas' && kursor && <span className="kursor-kuas" style={{ left: kursor.x, top: kursor.y, width: besar, height: besar }} />}
        {kerja && <p className="kerja" role="status"><span className="putaran" />{kerja}</p>}
      </div>
      <section className="alat-foto">
        <Pilihan label={t('foto.sunting')} nilai={alat} ubah={(a) => !kerja && aturAlat(a)} daftar={[['potong', t('foto.potong')], ['latar', t('foto.latar')], ['kuas', t('foto.kuas')]]} />
        {alat === 'potong' && <><Pilihan label={t('foto.potong')} nilai={rasio} ubah={pakaiRasio} daftar={pilihanRasio} /><div className="dua"><button type="button" className="tombol lembut" onClick={putar}><Ikon n="putar" />{t('foto.putar')}</button>{(asli ?? fotoId) !== sumber && <button type="button" className="tombol polos" onClick={() => aturSumber(asli ?? fotoId)}>{t('foto.asli')}</button>}</div></>}
        {alat === 'latar' && <><p className="kecil">{t('foto.latarInfo')}</p>{!ada && <p className="kecil">{t('foto.latarUnduh')}</p>}<div className="dua"><Pilihan label={t('foto.latar')} nilai={mutu} ubah={aturMutu} daftar={[['teliti', t('foto.teliti')], ['hemat', t('foto.hemat')]]} /><button type="button" className="tombol" disabled={!!kerja || !f} onClick={() => void hapusLatar()}><Ikon n="gunting" />{t('foto.jalankan')}</button></div></>}
        {alat === 'kuas' && <><p className="kecil">{t('foto.kuasInfo')}</p><Pilihan label={t('foto.kuas')} nilai={kuas} ubah={aturKuas} daftar={[['hapus', t('foto.kuasHapus')], ['pulih', t('foto.kuasPulih')]]} /><div className="dua"><label className="geser">{t('foto.kuasUkuran')}<input type="range" min={6} max={110} value={besar} onChange={(e) => aturBesar(Number(e.target.value))} /></label><button type="button" className="tombol lembut" onClick={() => aturLihat((l) => (l.z >= 3 ? { z: 1, x: 0, y: 0 } : { ...l, z: Math.floor(l.z) + 1 }))}><Ikon n="tambah" />{t('foto.zoom')} {Math.round(lihat.z)}x</button></div></>}
      </section>
    </dialog>
  );
}
