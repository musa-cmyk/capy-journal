import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { aturBahasa } from '../src/bahasa';
import { HalamanSvg, tinggiBenda } from '../src/gambar/HalamanSvg';
import { maskotSvg } from '../src/gambar/maskot';
import { STIKER, stikerSvg } from '../src/gambar/stiker';
import { susunTeks } from '../src/gambar/TeksSvg';
import { benda, halamanBaru } from '../src/model/baku';
import { HEWAN, type NamaSusunan } from '../src/model/tipe';
import { SUSUNAN } from '../src/tema/susunan';
import { TEMA } from '../src/tema/template';

test('semua template dan tema tergambar dalam dua bahasa', () => {
  for (const b of ['id', 'en'] as const) {
    aturBahasa(b);
    for (const s of Object.keys(SUSUNAN) as NamaSusunan[]) for (const tema of Object.keys(TEMA)) for (const arah of ['tegak', 'mendatar'] as const) {
      const m = renderToStaticMarkup(<HalamanSvg halaman={halamanBaru({ jurnalId: 'x', susunan: s, tema, arah })} mode="contoh" />);
      expect(m, `${s} ${tema}`).not.toMatch(/contoh\.|susunan\.|hari\.|undefined|NaN/);
    }
  }
  aturBahasa('id');
});
test('stiker dan maskot', () => {
  expect(STIKER.length).toBeGreaterThanOrEqual(20);
  for (const s of STIKER) expect(stikerSvg(s)).not.toMatch(/undefined/);
  expect(new Set(HEWAN.map(maskotSvg)).size).toBe(12);
  for (const h of HEWAN) expect(maskotSvg(h)).not.toMatch(/\{\{/);
});
test('teks apa pun muat di kotaknya', () => {
  for (const teks of ['a'.repeat(60), 'مرحبا بالعالم '.repeat(30), '今日はとても楽しい'.repeat(20), '👨‍👩‍👧‍👦'.repeat(40), 'kata '.repeat(400)]) {
    const r = susunTeks({ teks, w: 90, h: 80, huruf: 'tangan', ukuran: 20 });
    if (r.u > 5) expect(r.tinggi).toBeLessThanOrEqual(81);
  }
});
test('halaman berisi semua jenis benda tergambar', () => {
  const h = halamanBaru({ jurnalId: 'x', susunan: 'kosong', tema: 'ultah' });
  h.benda = [benda.stiker('pita'), benda.maskot('sapi'), benda.foto('f', 0.75), benda.washi(3), benda.teks('<b>&halo'), { id: 'c', x: 5, y: 5, lebar: 20, putar: 0, jenis: 'coretan', titik: [0, 0, 5, 5, 9, 3], warna: '#000000', tebal: 4, asli: [10, 6] }];
  const m = renderToStaticMarkup(<HalamanSvg halaman={h} foto={() => 'data:,'} />);
  expect(m).toContain('&lt;b&gt;&amp;halo');
  expect(m).not.toMatch(/undefined|NaN/);
  for (const b of h.benda) expect(tinggiBenda(b)).toBeGreaterThan(0);
});
