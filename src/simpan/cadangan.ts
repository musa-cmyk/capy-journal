import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { SUSUNAN } from '../tema/susunan';
import { TEMA } from '../tema/template';
import { BINGKAI, HEWAN, HURUF_TEKS, KERTAS_HALAMAN, LATAR, NOTA, POLA_SAMPUL, TEPI, type Foto, type Halaman, type Jurnal } from '../model/tipe';
import { bukaGudang, daftarJurnal, fotoDipakai, semuaHalaman } from './gudang';
import { aturSetelan, setelan, type Setelan } from './setelan';

type CatatanFoto = Omit<Foto, 'blob'> & { tipe: string };
type Isi = { aplikasi: 'capy-journal'; v: 1; dibuat: number; jurnal: Jurnal[]; halaman: Halaman[]; foto: CatatanFoto[]; setelan: Setelan };
const ID = /^[\w-]{1,64}$/;

export async function buatCadangan(): Promise<Blob> {
  const db = await bukaGudang();
  const halaman = await semuaHalaman(), dipakai = new Set(halaman.flatMap(fotoDipakai)), berkas: Record<string, [Uint8Array, { level: 0 }] | Uint8Array> = {}, foto: CatatanFoto[] = [];
  for (const id of dipakai) {
    const f = await db.get('foto', id);
    if (!f) continue;
    berkas[`foto/${id}`] = [new Uint8Array(await f.blob.arrayBuffer()), { level: 0 }];
    foto.push({ id, lebar: f.lebar, tinggi: f.tinggi, dibuat: f.dibuat, tipe: f.blob.type });
  }
  const isi: Isi = { aplikasi: 'capy-journal', v: 1, dibuat: Date.now(), jurnal: await daftarJurnal(), halaman, foto, setelan: setelan() };
  berkas['data.json'] = strToU8(JSON.stringify(isi));
  return new Blob([zipSync(berkas) as BlobPart], { type: 'application/zip' });
}

const angka = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const teks = (s: unknown): s is string => typeof s === 'string';
const JENIS = ['stiker', 'maskot', 'foto', 'washi', 'teks', 'coretan'];
const bendaSah = (b: any) => b && ID.test(b.id) && JENIS.includes(b.jenis) && [b.x, b.y, b.lebar, b.putar].every(angka)
  && (b.jenis !== 'maskot' || HEWAN.includes(b.hewan)) && (b.jenis !== 'foto' || (ID.test(b.fotoId) && angka(b.rasio))) && (b.jenis !== 'teks' || (teks(b.isi) && angka(b.ukuran) && HURUF_TEKS.includes(b.huruf) && teks(b.warna))) && (b.jenis !== 'stiker' || teks(b.nama)) && (b.jenis !== 'washi' || angka(b.pola))
  && (b.jenis !== 'coretan' || (Array.isArray(b.titik) && b.titik.every(angka) && teks(b.warna) && angka(b.tebal) && Array.isArray(b.asli) && b.asli.length === 2 && b.asli.every((n: unknown) => angka(n) && n > 0)));
const pilihan = (x: any, f: (x: any) => boolean) => x === undefined || f(x);
const tambahanSah = (b: any) => pilihan(b.hapusan, (u) => Array.isArray(u) && u.every((x) => x && angka(x.r) && Array.isArray(x.t) && x.t.every(angka)))
  && (b.jenis !== 'foto' || (BINGKAI.includes(b.bingkai) && pilihan(b.warnaBingkai, teks) && pilihan(b.asli, (x) => teks(x) && ID.test(x)) && pilihan(b.tepi, (x) => x && TEPI.includes(x.jenis) && teks(x.warna) && angka(x.tebal) && teks(x.jalur) && /^[MQLZ\d\s.-]{0,40000}$/.test(x.jalur))))
  && (b.jenis !== 'teks' || pilihan(b.nota, (x) => x && NOTA.includes(x.bentuk) && teks(x.warna)));
const WARNA = /^#[0-9a-f]{6}$/i, idSah = (x: unknown) => teks(x) && ID.test(x);
const sampulSah = (h: any) => pilihan(h.jenis, (x) => x === 'sampul') && pilihan(h.arah, (x) => x === 'mendatar') && pilihan(h.sampulId, idSah) && pilihan(h.alas, (x) => x && WARNA.test(x.warna) && WARNA.test(x.motif) && POLA_SAMPUL.includes(x.pola));
const halamanSah = (h: any) => h && h.v === 1 && sampulSah(h) && teks(h.id) && ID.test(h.id) && teks(h.jurnalId) && teks(h.judul) && teks(h.tanggal) && Object.hasOwn(TEMA, h.tema) && Object.hasOwn(SUSUNAN, h.susunan) && KERTAS_HALAMAN.includes(h.kertas) && LATAR.includes(h.latar)
  && pilihan(h.hurufKotak, (x) => x && typeof x === 'object' && Object.values(x).every((v) => HURUF_TEKS.includes(v as never))) && (h.tanpa === undefined || (Array.isArray(h.tanpa) && h.tanpa.every(teks))) && angka(h.diubah) && angka(h.dibuat) && h.bidang && typeof h.bidang === 'object' && Object.values(h.bidang).every(teks) && Array.isArray(h.benda) && h.benda.every((b: any) => bendaSah(b) && tambahanSah(b));
const jurnalSah = (j: any) => j && teks(j.id) && ID.test(j.id) && teks(j.nama) && /^#[0-9a-f]{6}$/i.test(j.warna) && teks(j.stiker) && angka(j.dibuat) && pilihan(j.sampulId, idSah);

/** Menggabungkan cadangan. Versi yang lebih baru menang, dan tidak ada yang dihapus. */
export async function bacaCadangan(berkas: Blob): Promise<{ baru: number; diperbarui: number }> {
  let zip: Record<string, Uint8Array>, isi: Isi;
  try { zip = unzipSync(new Uint8Array(await berkas.arrayBuffer())); isi = JSON.parse(strFromU8(zip['data.json']!)); } catch { throw new Error('rusak'); }
  if (isi?.aplikasi !== 'capy-journal') throw new Error('rusak');
  if ((isi.v as number) > 1) throw new Error('versi');
  if (![isi.jurnal, isi.halaman, isi.foto].every(Array.isArray) || !isi.halaman.every(halamanSah) || !isi.jurnal.every(jurnalSah) || !isi.foto.every((f) => ID.test(f.id) && zip[`foto/${f.id}`])) throw new Error('rusak');
  const db = await bukaGudang(), tx = db.transaction(['jurnal', 'halaman', 'foto'], 'readwrite');
  let baru = 0, diperbarui = 0;
  for (const j of isi.jurnal) { const lama = await tx.objectStore('jurnal').get(j.id); if (!lama) await tx.objectStore('jurnal').put(j); else if (!lama.sampulId && j.sampulId) await tx.objectStore('jurnal').put({ ...lama, sampulId: j.sampulId }); }
  for (const f of isi.foto) if (!(await tx.objectStore('foto').get(f.id))) await tx.objectStore('foto').put({ id: f.id, lebar: f.lebar, tinggi: f.tinggi, dibuat: Date.now(), blob: new Blob([zip[`foto/${f.id}`]! as BlobPart], { type: f.tipe }) });
  for (const h of isi.halaman) {
    const lama = await tx.objectStore('halaman').get(h.id);
    if (lama && lama.diubah >= h.diubah) continue;
    await tx.objectStore('halaman').put(h);
    if (lama) diperbarui++; else baru++;
  }
  await tx.done;
  if (!setelan().nama && isi.setelan && teks(isi.setelan.nama)) aturSetelan({ nama: isi.setelan.nama.slice(0, 24) });
  return { baru, diperbarui };
}
