import { t } from '../bahasa';
import { KELUARGA } from '../gambar/ukur';
import { HURUF_TEKS, type HurufTeks } from '../model/tipe';

export const PilihHuruf = ({ nilai, ubah }: { nilai: HurufTeks; ubah: (h: HurufTeks) => void }) => <div className="pilih-huruf" role="group" aria-label={t('editor.huruf')}>{HURUF_TEKS.map((h) => <button type="button" key={h} aria-pressed={nilai === h} style={{ fontFamily: KELUARGA[h].nama, fontWeight: KELUARGA[h].tebal }} onClick={() => ubah(h)}>{KELUARGA[h].label || t(`editor.huruf.${h as 'tangan' | 'gembul' | 'rapi'}`)}</button>)}</div>;
