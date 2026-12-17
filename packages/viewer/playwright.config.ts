import { defineConfig } from "@playwright/test";

const CHROMIUM_PATH = "/usr/bin/chromium-browser";
const DEFAULT_URL = "http://localhost:3000";
const SOFTWARE_WEBGL = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: process.env.VIEWER_E2E_URL ?? DEFAULT_URL,
    viewport: { width: 1400, height: 1000 },
    launchOptions: { executablePath: CHROMIUM_PATH, args: SOFTWARE_WEBGL },
    trace: "retain-on-failure",
  },
});
