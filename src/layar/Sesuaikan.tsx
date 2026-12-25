import { bahasaKini, t, type Kunci } from '../bahasa';
import { HEWAN, type Hewan } from '../model/tipe';
import { aturSetelan, LAGU, useSetelan } from '../simpan/setelan';
import { bunyi, bunyiMaskot } from '../suara';
import { buatTema, polaCss, TEMA_APLIKASI, type HurufAplikasi, type PolaAplikasi, type TemaAplikasi } from '../tema/aplikasi';
import { Ikon } from '../ui/Ikon';
import { Kepala, Maskot, Pilihan, Saklar } from '../ui/dasar';

const Contoh = ({ m }: { m: TemaAplikasi }) => { const p = polaCss(m); return <span className="contoh-tema" style={{ backgroundColor: m.latar, backgroundImage: p.gambar, backgroundSize: '24px 24px' }}><i style={{ background: m.kartu }} /><b style={{ background: m.utama }} /><b style={{ background: m.lembut }} /></span>; };
const UTAMA = ['#c81e4a', '#7044ab', '#1f6fb0', '#3a7549', '#b8432a', '#d9468f', '#f2a900', '#3a1429'], ALAS = ['#fff1f5', '#ffe3ea', '#e6f4fd', '#eff8ea', '#f5effd', '#fff0e9', '#fffbe6', '#2a1638'];
const Warna = ({ label, daftar, nilai, ubah }: { label: string; daftar: string[]; nilai: string; ubah: (w: string) => void }) => (
  <div><span className="judul-kecil">{label}</span><div className="warna-warni">{daftar.map((w) => <button type="button" key={w} aria-label={`${label} ${w}`} aria-pressed={nilai === w} style={{ background: w }} onClick={() => ubah(w)} />)}<label className="warna-lain" title={t('temaApl.lain')}><Ikon n="tambah" /><input type="color" aria-label={`${label}: ${t('temaApl.lain')}`} value={nilai} onChange={(e) => ubah(e.target.value)} /></label></div></div>
);
export function LayarTema() {
  const s = useSetelan(), r = s.racikan, ubah = (isi: Partial<typeof r>) => aturSetelan({ tema: 'sendiri', racikan: { ...r, ...isi } });
  return (
    <main className="layar sempit">
      <Kepala judul={t('lain.tema')} ke="/lainnya" />
      <section className="kartu"><h2>{t('temaApl.siap')}</h2><div className="kisi-tema">
        {Object.entries(TEMA_APLIKASI).map(([n, m]) => <button type="button" key={n} aria-pressed={s.tema === n} onClick={() => { bunyi('pilih'); aturSetelan({ tema: n }); }}><Contoh m={m} />{t(`temaApl.${n}` as Kunci)}</button>)}
        <button type="button" aria-pressed={s.tema === 'sendiri'} onClick={() => aturSetelan({ tema: 'sendiri' })}><Contoh m={buatTema(r)} />{t('temaApl.buat')}</button>
      </div></section>
      {s.tema === 'sendiri' && <section className="kartu susun"><h2>{t('temaApl.buat')}</h2>
        <Warna label={t('temaApl.utama')} daftar={UTAMA} nilai={r.utama} ubah={(utama) => ubah({ utama })} />
        <Warna label={t('temaApl.latar')} daftar={ALAS} nilai={r.latar} ubah={(latar) => ubah({ latar })} />
        <div><span className="judul-kecil">{t('temaApl.pola')}</span><Pilihan label={t('temaApl.pola')} nilai={r.pola} ubah={(pola) => ubah({ pola })} daftar={(['kotak', 'titik', 'garis', 'polos'] as PolaAplikasi[]).map((p) => [p, t(`temaApl.${p}` as Kunci)] as const)} /></div>
        <div><span className="judul-kecil">{t('editor.huruf')}</span><Pilihan label={t('editor.huruf')} nilai={r.huruf} ubah={(huruf) => ubah({ huruf })} daftar={(['gembul', 'tangan', 'rapi'] as HurufAplikasi[]).map((p) => [p, t(`editor.huruf.${p}`)] as const)} /></div>
        <label className="geser">{t('temaApl.sudut')}<input type="range" min={6} max={32} value={r.sudut} onChange={(e) => ubah({ sudut: Number(e.target.value) })} /></label>
      </section>}
    </main>
  );
}
const NADA: Record<Hewan, number> = { capy: 330, kucing: 620, kelinci: 780, kambing: 360, sapi: 170, jerapah: 240, panda: 280, gajah: 200, ayam: 980, penguin: 520, katak: 230, singa: 150 };
export function LayarMaskot() {
  const s = useSetelan(), nama = s.namaMaskot[s.maskot] || t(`hewan.${s.maskot}`);
  return (
    <main className="layar">
      <Kepala judul={t('maskot.judul')} ke="/lainnya" />
      <section className="kartu pilih-maskot"><button type="button" className="utama lompat" key={s.maskot} aria-label={t('maskot.sapa', { nama })} onClick={(e) => { bunyiMaskot(NADA[s.maskot]); const g = e.currentTarget; g.classList.remove('lompat'); void g.offsetWidth; g.classList.add('lompat'); }}><Maskot hewan={s.maskot} /></button>
        <div><h2>{nama}</h2><p>{t('maskot.info')}</p><label htmlFor="nama-maskot">{t('maskot.nama')}</label><input id="nama-maskot" className="isian" maxLength={16} placeholder={t(`hewan.${s.maskot}`)} value={s.namaMaskot[s.maskot] ?? ''} onChange={(e) => aturSetelan({ namaMaskot: { ...s.namaMaskot, [s.maskot]: e.target.value } })} /></div></section>
      <div className="kisi-maskot">{HEWAN.map((h) => <button type="button" key={h} aria-pressed={s.maskot === h} onClick={() => { bunyiMaskot(NADA[h]); aturSetelan({ maskot: h }); }}><Maskot hewan={h} />{t(`hewan.${h}`)}</button>)}</div>
    </main>
  );
}
export function LayarBahasa() {
  return (
    <main className="layar sempit"><Kepala judul={t('lain.bahasa')} ke="/lainnya" />
      <section className="kartu daftar pilih">{([['id', 'Bahasa Indonesia'], ['en', 'English']] as const).map(([b, n]) => <button type="button" key={b} lang={b} aria-pressed={bahasaKini() === b} onClick={() => aturSetelan({ bahasa: b })}>{n}{bahasaKini() === b && <Ikon n="selesai" />}</button>)}</section>
      <p className="kartu kecil">{t('bahasa.info')}</p>
    </main>
  );
}
export function Suasana() {
  const s = useSetelan();
  return (
    <div className="susun">
      <Saklar label={t('editor.musik')} nilai={s.musik} ubah={(musik) => aturSetelan({ musik })} />
      <Pilihan label={t('musik.lagu')} nilai={s.lagu} ubah={(lagu) => aturSetelan({ lagu, musik: true })} daftar={LAGU.map((l) => [l, t(`musik.${l}`)] as const)} />
      <Saklar label={t('editor.suara')} nilai={s.suara} ubah={(suara) => aturSetelan({ suara })} />
      <Saklar label={t('editor.gerak')} nilai={s.gerak} ubah={(gerak) => aturSetelan({ gerak })} />
    </div>
  );
}
export const LayarSuasana = () => <main className="layar sempit"><Kepala judul={t('lain.suasana')} ke="/lainnya" /><section className="kartu"><Suasana /></section><p className="kartu kecil">{t('musik.info')}</p></main>;
