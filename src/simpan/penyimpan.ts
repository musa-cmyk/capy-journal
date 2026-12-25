import { t } from '../bahasa';
import { idBaru } from '../model/baku';
import type { Halaman } from '../model/tipe';
import { simpanHalaman } from './gudang';

export type StatusSimpan = 'tersimpan' | 'menyimpan' | 'gagal';
/** Menyimpan halaman otomatis: menunggu jeda, mengulang jika gagal, dan membuat salinan jika bentrok dengan tab lain. */
export class Penyimpan {
  private antre: Halaman | null = null;
  private jam: ReturnType<typeof setTimeout> | undefined;
  private jalan: Promise<void> | null = null;
  constructor(private versi: number, private status: (s: StatusSimpan) => void, private salinan: (h: Halaman) => void, private simpan = simpanHalaman) {}
  private ganti: string | null = null;
  jadwalkan(h: Halaman) { this.antre = this.ganti ? { ...h, id: this.ganti } : h; this.status('menyimpan'); this.pasang(600); }
  private pasang(ms: number) { clearTimeout(this.jam); this.jam = setTimeout(() => void this.sekarang(), ms); }
  async sekarang(): Promise<void> {
    clearTimeout(this.jam);
    if (this.jalan) { await this.jalan; if (!this.antre) return; }
    if (!this.antre) return;
    this.jalan = this.kerjakan(this.antre).finally(() => { this.jalan = null; });
    await this.jalan;
  }
  private async kerjakan(h: Halaman) {
    try {
      const r = await this.simpan(h, this.versi);
      if (r.hasil === 'bentrok') {
        const baru: Halaman = { ...(this.antre ?? h), id: idBaru(), judul: t('editor.salinan', { judul: h.judul || t('tanpaJudul') }), dibuat: Date.now(), diubah: 0 };
        this.antre = null;
        this.ganti = baru.id;
        this.versi = (await this.simpan(baru, 0)).diubah;
        this.salinan(baru);
      } else {
        this.versi = r.diubah;
        if (this.antre === h) this.antre = null;
      }
      if (this.antre) this.pasang(600); else this.status('tersimpan');
    } catch {
      this.status('gagal');
      this.pasang(5000);
    }
  }
}
