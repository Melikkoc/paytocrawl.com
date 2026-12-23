import { defineConfig } from '@playwright/test';

import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';

const testInbox = process.env.PTC_TEST_DIR ??= join(tmpdir(), 'paytocrawl-test-' + randomUUID());
const host = '127.0.0.1';
const port = '4365';
const baseURL = 'http://' + host + ':' + port;
const browser = process.env.TEST_BROWSER;
const browserName = browser === 'webkit' || browser === 'firefox' ? browser : 'chromium';

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  workers: 2,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL,
    browserName,
    channel: browserName === 'chromium' ? process.env.BROWSER_CHANNEL ?? 'chrome' : undefined,
    viewport: { width: 1440, height: 940 },
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run build && npm start',
    env: { PAYTOCRAWL_DATA_DIR: testInbox, HOST: host, PORT: port, ASTRO_TELEMETRY_DISABLED: '1' },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
