const huruf = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const kata = new Intl.Segmenter(undefined, { granularity: 'word' });
const penutup = /^[\p{Pe}\p{Pf}.,!?;:…、。！？」』）'"%]+$/u;

/** Memecah teks menjadi baris yang muat. Kata yang terlalu panjang dipotong per huruf, tidak pernah di tengah emoji. */
export function pecahBaris(teks: string, lebar: number, ukur: (s: string) => number): string[] {
  const hasil: string[] = [];
  for (const alinea of teks.split('\n')) {
    let baris = '';
    const potongan: string[] = [];
    for (const { segment } of kata.segment(alinea)) {
      if (potongan.length && penutup.test(segment)) potongan[potongan.length - 1] += segment;
      else potongan.push(segment);
    }
    for (const p of potongan) {
      if (ukur((baris + p).trimEnd()) <= lebar) { baris += p; continue; }
      if (baris.trim()) { hasil.push(baris.trimEnd()); baris = ''; }
      if (!p.trim()) continue;
      if (ukur(p) <= lebar) { baris = p; continue; }
      for (const { segment } of huruf.segment(p)) {
        if (baris && ukur(baris + segment) > lebar) { hasil.push(baris); baris = ''; }
        baris += segment;
      }
    }
    hasil.push(baris.trimEnd());
  }
  return hasil;
}
/** Arah ditentukan oleh huruf pertama yang punya arah. */
export const kananKeKiri = (s: string) => /^[^\p{L}]*[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u.test(s);
