import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import paket from './package.json' with { type: 'json' };

export default defineConfig({
  base: '/capy-journal/',
  define: { __VERSI__: JSON.stringify(paket.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['ikon.svg', 'ikon-180.png'],
      workbox: { navigateFallbackDenylist: [/privasi\.html$/], globPatterns: ['**/*.{js,css,html,svg,png,woff2,txt}'], maximumFileSizeToCacheInBytes: 4_000_000 },
      manifest: {
        name: 'Capy Journal', short_name: 'Capy Journal', description: 'Jurnal yang kamu hias sendiri',
        lang: 'id', start_url: '/capy-journal/', scope: '/capy-journal/', display: 'standalone',
        // Android mewarnai pita bawah aplikasi terpasang dengan theme_color ini dan tidak mengikuti tema pilihan pemakai. Putih sama dengan menu bawah.
        background_color: '#fff1f5', theme_color: '#ffffff',
        icons: [
          { src: 'ikon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'ikon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'ikon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/*.test.{ts,tsx}'], environment: 'node' },
});
