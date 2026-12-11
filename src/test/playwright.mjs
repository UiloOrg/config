const DEFAULT_PORT = 4175;

const runId = () => process.env.UILO_TEST_RUN_ID ?? 'manual';

export const defineE2EConfig = (options = {}) => {
  const id = runId();
  const { port = DEFAULT_PORT, webServerTimeout = 120_000, use, webServer, ...rest } = options;
  const baseURL = `http://127.0.0.1:${port}`;
  const base = {
    testDir: './tests/e2e',
    outputDir: `tests/artifacts/${id}/e2e`,
    timeout: 60_000,
    retries: 0,
    workers: 1,
    use: {
      baseURL,
      trace: 'retain-on-failure',
      screenshot: 'only-on-failure',
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 2,
    },
    webServer: {
      command:
        'pnpm exec vite build --config tests/e2e/vite.config.ts && pnpm exec vite preview --config tests/e2e/vite.config.ts',
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: webServerTimeout,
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
