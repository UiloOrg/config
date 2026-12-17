import { fileURLToPath } from 'node:url';

const DEFAULT_PORT = 4175;

const runId = () => process.env.UILO_TEST_RUN_ID ?? 'manual';
const coverageEnabled = () => process.env.UILO_E2E_COVERAGE !== '0';

const coveragePreloadUrl = new URL('./e2e-coverage-preload.mjs', import.meta.url).href;
const coverageTeardownPath = fileURLToPath(new URL('./e2e-coverage-teardown.mjs', import.meta.url));

function ensureCoveragePreload() {
  const flag = `--import=${coveragePreloadUrl}`;
  const current = process.env.NODE_OPTIONS ?? '';
  if (current.includes(flag)) return;
  process.env.NODE_OPTIONS = [current, flag].filter(Boolean).join(' ');
}

export const defineE2EConfig = (options = {}) => {
  const id = runId();
  const coverage = coverageEnabled();
  if (coverage) ensureCoveragePreload();
  const { port = DEFAULT_PORT, webServerTimeout = 120, use, webServer, ...rest } = options;
  const baseURL = `http://127.0.0.1:${port}`;
  const build = `pnpm exec vite build --config tests/e2e/vite.config.ts${coverage ? ' --sourcemap' : ''}`;
  const base = {
    testDir: './tests/e2e',
    outputDir: `tests/artifacts/${id}/e2e`,
    timeout: 60_000,
    retries: 0,
    workers: 1,
    ...(coverage ? { globalTeardown: coverageTeardownPath } : {}),
    use: {
      baseURL,
      trace: 'retain-on-failure',
      screenshot: 'only-on-failure',
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    },
    webServer: {
      command: `${build} && pnpm exec vite preview --config tests/e2e/vite.config.ts`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: webServerTimeout * 1000,
    },
    reporter: [
      ['list'],
      ['@uilo/test-utils/reporter', { outputDir: `tests/artifacts/${id}/report`, runId: id }],
    ],
  };
  return {
    ...base,
    ...rest,
    use: { ...base.use, ...(use ?? {}) },
    webServer: { ...base.webServer, ...(webServer ?? {}) },
  };
};
