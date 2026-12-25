import { defineConfig } from '@playwright/test';

// Diuji dalam dua bentuk: tanpa kewajiban masuk, dan dengan masuk memakai Google tiruan.
const chromium = process.env.CHROMIUM_PATH, alamat = (port: number) => `http://localhost:${port}/capy-journal/`;
const server = (nama: string, port: number) => ({ command: `npx vite preview --outDir dist-uji/${nama} --port ${port} --strictPort --bypass-lock`, url: alamat(port), reuseExistingServer: false });
export default defineConfig({
  testDir: 'tests/e2e', timeout: 60_000, workers: 1, reporter: 'line',
  use: { viewport: { width: 390, height: 844 }, locale: 'id-ID', serviceWorkers: 'block', launchOptions: chromium ? { executablePath: chromium } : {} },
  projects: [{ name: 'tanpa', testIgnore: /masuk\.spec/, use: { baseURL: alamat(4181) } }, { name: 'masuk', testMatch: /masuk\.spec/, use: { baseURL: alamat(4182) } }],
  webServer: [server('tanpa', 4181), server('masuk', 4182)],
});
