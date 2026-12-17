import { defineConfig } from '@playwright/test';

const CHROMIUM_PATH = '/usr/bin/chromium-browser';
const DEFAULT_URL = 'http://localhost:3200';
const VIEWPORT = { width: 1280, height: 900 };

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: process.env.FLOW_E2E_URL ?? DEFAULT_URL,
    viewport: VIEWPORT,
    launchOptions: { executablePath: CHROMIUM_PATH },
    trace: 'retain-on-failure',
  },
});
