import { defineConfig, devices } from '@playwright/test';

// Under dist/.playwright/apps/sites-e2e: the Nx `e2e` target's output, and the
// folder CI uploads when the job fails.
const REPORT_DIR = '../../dist/.playwright/apps/sites-e2e/playwright-report';
const RESULTS_DIR = '../../dist/.playwright/apps/sites-e2e/test-results';
// CI's E2E job reads it to prove the run passed a test: no report, or one
// whose every test skipped, fails the job (monkilabs/.github's e2e-gate).
const JSON_REPORT = '../../dist/.playwright/apps/sites-e2e/results.json';

/** `BROWSER=chrome` runs everything in Google Chrome instead of Playwright's Chromium. */
const BROWSER = process.env['BROWSER'] ? { channel: process.env['BROWSER'] } : {};

/**
 * CI runs the tests in parts, each on a machine of its own (e2e.yml): `3d` is the project of that name, `pages` every
 * other one, so a new project belongs to a part without anybody adding it to a list. Unset: all of them.
 */
const PART = process.env['E2E_PART'];
if (PART && PART !== '3d' && PART !== 'pages') throw new Error(`E2E_PART is "${PART}", and not 3d or pages.`);
const inPart = ({ name }: { name?: string }) => !PART || (name === '3d') === (PART === '3d');

export default defineConfig({
  testDir: './src',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  // Every core of CI's machine: GitHub gives a public repository four.
  workers: process.env['CI'] ? '100%' : undefined,
  // CI: line reporter prints each test as it starts/finishes; github reporter
  // adds annotations on PRs; json is the report the E2E job checks. Local:
  // html + list.
  reporter: process.env['CI']
    ? [
        ['line'],
        ['github'],
        ['html', { open: 'never', outputFolder: REPORT_DIR }],
        ['json', { outputFile: JSON_REPORT }],
      ]
    : [['html', { outputFolder: REPORT_DIR }], ['list']],
  // Traces and failure screenshots. Playwright's defaults (next to this file)
  // are outside the target's output, which left CI's failure upload empty.
  outputDir: RESULTS_DIR,
  // Per-test cap so a single hang can't stall the whole job.
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    // The sites lie at the root, as on whyverse.org.
    baseURL: 'http://localhost:4200/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },
  // The files that go online, handed out the way GitHub Pages does it.
  webServer: {
    command: 'node scripts/serve-static.mjs dist/site 4200',
    cwd: '../..',
    port: 4200,
    reuseExistingServer: !process.env['CI'],
    stdout: 'pipe',
    stderr: 'pipe',
  },
  projects: [
    // Without 3D: fast, and what somebody with an old machine gets.
    { name: 'desktop', testIgnore: ['**/scenes.spec.ts', '**/phone.spec.ts'], use: { ...devices['Desktop Chrome'], ...BROWSER, launchOptions: { args: ['--disable-3d-apis'] } } },
    { name: 'phone', testIgnore: ['**/scenes.spec.ts', '**/play.spec.ts'], use: { ...devices['Pixel 7'], ...BROWSER, launchOptions: { args: ['--disable-3d-apis'] } } },
    // Safari's engine, which every browser on an iPhone has.
    { name: 'iphone', testMatch: ['**/phone.spec.ts', '**/lines.spec.ts'], use: devices['iPhone 15'] },
    { name: 'safari', testMatch: '**/lines.spec.ts', use: devices['Desktop Safari'] },
    // Every 3D scene once, drawn by the processor: CI has no graphics card.
    {
      name: '3d',
      testMatch: '**/scenes.spec.ts',
      timeout: 240_000,
      // One scene keeps more than one core busy. With four at a time the last one is done no sooner, and a page can
      // stand still for longer than an action may take.
      workers: 2,
      // Without a graphics card a frame can take seconds, and the page waits for it.
      expect: { timeout: 40_000 },
      use: { ...devices['Desktop Chrome'], ...BROWSER, launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } },
    },
  ].filter(inPart),
});
