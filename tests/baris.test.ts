import { expect, test } from 'vitest';
import { kananKeKiri, pecahBaris } from '../src/gambar/baris';

const ukur = (s: string) => [...new Intl.Segmenter('id', { granularity: 'grapheme' }).segment(s)].length * 10;
test('pecah di spasi', () => expect(pecahBaris('aku suka teh', 50, ukur)).toEqual(['aku', 'suka', 'teh']));
test('kata panjang dipotong', () => expect(pecahBaris('abcdefghijkl', 50, ukur)).toEqual(['abcde', 'fghij', 'kl']));
test('emoji keluarga tidak terbelah', () => {
  const k = '👨‍👩‍👧‍👦';
  expect(pecahBaris(k.repeat(6), 50, ukur)).toEqual([k.repeat(5), k]);
});
test('baris baru dipertahankan', () => expect(pecahBaris('a\n\nb', 50, ukur)).toEqual(['a', '', 'b']));
test('Jepang tanpa spasi tetap terpotong', () => {
  for (const b of pecahBaris('今日はとても楽しい一日でした', 50, ukur)) expect(ukur(b)).toBeLessThanOrEqual(50);
});
test('arah tulisan Arab', () => {
  expect(kananKeKiri('مرحبا Nara')).toBe(true);
  expect(kananKeKiri('Hai مرحبا')).toBe(false);
});
