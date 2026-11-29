import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/sign-in.setup.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    viewport: { width: 1440, height: 1000 },
    trace: 'off', // Model settings can contain API keys; keep traces disabled.
    storageState: 'e2e/.auth/state.json',
  },
  reporter: 'list',
});
