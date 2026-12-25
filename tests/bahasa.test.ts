import { expect, test } from 'vitest';
import id from '../src/bahasa/id.json';
import en from '../src/bahasa/en.json';
import { aturBahasa, bahasaAwal, t } from '../src/bahasa';

test('bahasa awal mengikuti perangkat', () => {
  expect(bahasaAwal(['id-ID'])).toBe('id');
  expect(bahasaAwal(['ms-MY'])).toBe('id');
  expect(bahasaAwal(['fr-FR'])).toBe('en');
  expect(bahasaAwal([])).toBe('id');
});
test('kedua kamus lengkap dan penandanya sama', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(id).sort());
  const tanda = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
  for (const [k, v] of Object.entries(id)) {
    const w = (en as Record<string, string>)[k]!;
    expect(v.trim(), k).not.toBe('');
    expect(w.trim(), k).not.toBe('');
    expect(tanda(w), k).toEqual(tanda(v));
  }
});
test('t mengisi penanda dan berganti bahasa', () => {
  aturBahasa('id');
  expect(t('hai', { nama: 'Nara' })).toBe('Hai, Nara');
  aturBahasa('en');
  expect(t('hai', { nama: 'Nara' })).toBe('Hi, Nara');
  aturBahasa('id');
});
