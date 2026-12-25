import type { Halaman } from '../model/tipe';

export type Pola = { jenis: 'kotak' | 'titik' | 'garis'; warna: string; ukuran: number; sudut?: number };
export type TemaTemplate = { alas: string; pola: Pola; kertas: string; nota: string; kuat: string; washi: number; adegan: 'teh' | 'laut' | 'buku'; stiker: [string, string, string]; layar: string; lencana: string };
export const TEMA: Record<string, TemaTemplate> = {
  piknik: { alas: '#fff1f5', pola: { jenis: 'kotak', warna: 'rgba(217,39,75,.34)', ukuran: 24 }, kertas: '#ffffff', nota: '#ffd95a', kuat: '#d9274b', washi: 0, adegan: 'teh', stiker: ['pita', 'stroberi', 'hati'], layar: '#ffd3de', lencana: '#ffc2d0' },
  laut: { alas: '#7cbdec', pola: { jenis: 'garis', warna: '#a9d8f7', ukuran: 20 }, kertas: '#f1f9fe', nota: '#ffe9b8', kuat: '#2f86bf', washi: 1, adegan: 'laut', stiker: ['awan', 'bintang', 'bunga'], layar: '#a9d8f7', lencana: '#8cc7ef' },
  matcha: { alas: '#7fb889', pola: { jenis: 'titik', warna: '#cfe8c9', ukuran: 26 }, kertas: '#f6fbf1', nota: '#cfe8c9', kuat: '#3f7d4e', washi: 4, adegan: 'teh', stiker: ['daun', 'bunga', 'capy'], layar: '#b9dcb8', lencana: '#cfe8c9' },
  malam: { alas: '#3a1a4a', pola: { jenis: 'titik', warna: '#ffe58c', ukuran: 34 }, kertas: '#f8f3ff', nota: '#e3d5f7', kuat: '#6b3fa0', washi: 2, adegan: 'buku', stiker: ['bulan', 'bintang', 'awan'], layar: '#cbb5e6', lencana: '#5b3478' },
  hujan: { alas: '#5d8fb0', pola: { jenis: 'garis', warna: '#6f9fbe', ukuran: 20, sudut: 20 }, kertas: '#f3f7fa', nota: '#ffd3de', kuat: '#386785', washi: 5, adegan: 'buku', stiker: ['kopi', 'awan', 'hati'], layar: '#a9c9dc', lencana: '#8fb6cf' },
  ultah: { alas: '#ffd95a', pola: { jenis: 'titik', warna: '#f77f9b', ukuran: 24 }, kertas: '#fffdf3', nota: '#cdeafc', kuat: '#e0456b', washi: 3, adegan: 'teh', stiker: ['kue', 'bintang', 'pita'], layar: '#ffe58c', lencana: '#ffe07a' },
  lebaran: { alas: '#2f7d5b', pola: { jenis: 'kotak', warna: 'rgba(255,217,90,.28)', ukuran: 28 }, kertas: '#f7fcf6', nota: '#ffe58c', kuat: '#2f7d5b', washi: 6, adegan: 'teh', stiker: ['ketupat', 'bulan', 'bunga'], layar: '#a3d3b8', lencana: '#5fa584' },
  capy: { alas: '#f6b98a', pola: { jenis: 'garis', warna: '#ffd0a9', ukuran: 20, sudut: 45 }, kertas: '#fffaf6', nota: '#d8efd3', kuat: '#a35a34', washi: 1, adegan: 'laut', stiker: ['capy', 'daun', 'stroberi'], layar: '#ffd8b8', lencana: '#ffd0a9' },
};
/** Pasangan warna pita washi: [garis, alas]. */
export const WASHI: [string, string][] = [['#7cbdec', '#bfe3f9'], ['#d9274b', '#ffc2d0'], ['#ffd95a', '#fff3c4'], ['#7fb889', '#d8efd3'], ['#ffb3c4', '#ffe1e8'], ['#8a5236', '#e6c3a8'], ['#2f7d5b', '#ffd95a'], ['#a987d6', '#e5d6f7']];
export const temaDari = (nama: string): TemaTemplate => TEMA[nama] ?? TEMA.piknik!;
export const gantiTema = (h: Halaman, tema: string): Halaman => ({ ...h, tema: TEMA[tema] ? tema : 'piknik' });
