import type { Latar as JenisLatar } from '../model/tipe';
import { useSetelan } from '../simpan/setelan';

/** Gambar latar yang bergerak pelan di belakang layar. */
export const Latar = ({ jenis }: { jenis: JenisLatar | 'tema' }) => { const s = useSetelan(); return <div className="wadah-latar" aria-hidden="true"><div className={`latar latar-${jenis} ${s.gerak ? '' : 'diam'}`} /></div>; };
