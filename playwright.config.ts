import { defineConfig } from '@playwright/test';

const chromium = process.env.CHROMIUM_PATH;
export default defineConfig({
  testDir: 'tests/e2e', timeout: 60_000, workers: 1, reporter: 'line',
  use: { baseURL: 'http://localhost:4173/capy-journal/', viewport: { width: 390, height: 844 }, locale: 'id-ID', serviceWorkers: 'block', launchOptions: chromium ? { executablePath: chromium } : {} },
  webServer: { command: 'npm run preview', url: 'http://localhost:4173/capy-journal/', reuseExistingServer: true },
});
