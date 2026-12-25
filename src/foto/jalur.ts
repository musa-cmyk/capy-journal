/** Jejak tepi sebuah topeng: dilebarkan sejauh `lebar` piksel, dihaluskan, lalu ditelusuri menjadi garis SVG dengan skala tertentu. */
export function jalurTepi(alfa: ArrayLike<number>, w: number, h: number, lebar: number, skala: number): string {
  const R = Math.max(1, Math.round(lebar)), a = new Float32Array((w + 2) * (h + 2)), W = w + 2, H = h + 2;
  const cakram: [number, number][] = [];
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R + 0.5) cakram.push([x, y]);
  const isi = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && alfa[y * w + x]! > 127;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isi(x, y)) {
    if (isi(x - 1, y) && isi(x + 1, y) && isi(x, y - 1) && isi(x, y + 1)) { a[(y + 1) * W + x + 1] = 1; continue; }
    for (const [i, j] of cakram) { const p = x + i, q = y + j; if (p >= 0 && q >= 0 && p < w && q < h) a[(q + 1) * W + p + 1] = 1; }
  }
  let s = a;
  for (let k = 0; k < 3; k++) { const b = new Float32Array(s.length); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let j = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) j += s[(y + v) * W + x + u]!; b[y * W + x] = j / 9; } s = b; }
  // Marching squares: setiap ruas menghubungkan dua sisi kotak kecil. Ruas disambung menjadi gelang.
  const ruas = new Map<string, [string, number, number]>(), nilai = (x: number, y: number) => s[y * W + x]!, potong = (p: number, q: number) => (0.5 - p) / (q - p);
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const [p, q, r, t] = [nilai(x, y), nilai(x + 1, y), nilai(x + 1, y + 1), nilai(x, y + 1)], n = (p > 0.5 ? 8 : 0) | (q > 0.5 ? 4 : 0) | (r > 0.5 ? 2 : 0) | (t > 0.5 ? 1 : 0);
    if (!n || n === 15) continue;
    const at: Record<string, [string, number, number]> = { a: [`h${x},${y}`, x + potong(p, q), y], k: [`v${x + 1},${y}`, x + 1, y + potong(q, r)], b: [`h${x},${y + 1}`, x + potong(t, r), y + 1], i: [`v${x},${y}`, x, y + potong(p, t)] };
    const pasang: Record<number, string> = { 1: 'bi', 2: 'kb', 3: 'ki', 4: 'ak', 5: 'aibk', 6: 'ab', 7: 'ai', 8: 'ia', 9: 'ba', 10: 'iakb', 11: 'ka', 12: 'ik', 13: 'bk', 14: 'ib' };
    const g = pasang[n]!;
    for (let k = 0; k < g.length; k += 2) { const dari = at[g[k]!]!, ke = at[g[k + 1]!]!; ruas.set(dari[0], [ke[0], ke[1], ke[2]]); }
  }
  const gelang: [number, number][][] = [];
  while (ruas.size) {
    const awal = ruas.keys().next().value!, g: [number, number][] = [];
    let kini: string | undefined = awal;
    while (kini !== undefined && ruas.has(kini)) { const [ke, x, y]: [string, number, number] = ruas.get(kini)!; ruas.delete(kini); g.push([x, y]); kini = ke; }
    gelang.push(g);
  }
  const luas = (g: [number, number][]) => g.reduce((n, [x, y], i) => { const [p, q] = g[(i + 1) % g.length]!; return n + x * q - p * y; }, 0) / 2;
  const besar = Math.max(0, ...gelang.map((g) => Math.abs(luas(g)))), arah = Math.sign(luas(gelang.find((g) => Math.abs(luas(g)) === besar) ?? [])), f = (n: number) => ((n - 0.5) * skala).toFixed(0);
  // Gelang dengan arah terbalik adalah lubang di dalam, jadi tidak ikut digaris.
  return gelang.filter((g) => Math.sign(luas(g)) === arah && Math.abs(luas(g)) > besar * 0.02).map((g) => {
    const l = Math.max(1, Math.floor(g.length / 260)), p = g.filter((_, i) => i % Math.max(2, l) === 0);
    if (p.length < 3) return '';
    const t = (i: number) => { const [x, y] = p[i % p.length]!, [u, v] = p[(i + 1) % p.length]!; return `${f((x + u) / 2)} ${f((y + v) / 2)}`; };
    return `M${t(0)}` + p.map((_, i) => { const q = p[(i + 1) % p.length]!; return `Q${f(q[0])} ${f(q[1])} ${t(i + 1)}`; }).join('') + 'Z';
  }).join('');
}
