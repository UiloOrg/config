import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { resolveComponentRoot } from './e2e-coverage-root.mjs';

const coverageEnabled = () => process.env.UILO_E2E_COVERAGE !== '0';

function scriptEntries(result) {
  return result
    .filter((entry) => entry.url && /^https?:\/\//.test(entry.url))
    .map((entry) => ({
      url: entry.url,
      functions: entry.functions.map((fn) => ({
        functionName: fn.functionName,
        isBlockCoverage: fn.isBlockCoverage,
        ranges: fn.ranges.map((range) => ({
          startOffset: range.startOffset,
          endOffset: range.endOffset,
          count: range.count,
        })),
      })),
    }));
}

function writeRawCoverage(testInfo, scripts) {
  if (scripts.length === 0) return;
  const runId = process.env.UILO_TEST_RUN_ID ?? 'manual';
  const rootDir = resolveComponentRoot(testInfo.config);
  const dir = join(rootDir, 'tests', 'artifacts', runId, 'coverage', 'raw');
  mkdirSync(dir, { recursive: true });
  const key = createHash('sha1')
    .update([testInfo.testId, String(testInfo.retry)].join('\u0000'))
    .digest('hex');
  writeFileSync(join(dir, `${key}.json`), JSON.stringify({ scripts }), 'utf8');
}

export async function e2eCoverageFixture({ context, page }, use, testInfo) {
  if (!coverageEnabled()) {
    await use();
    return;
  }
  const session = await context.newCDPSession(page);
  await session.send('Profiler.enable');
  await session.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
  try {
    await use();
  } finally {
    try {
      const { result } = await session.send('Profiler.takePreciseCoverage');
      writeRawCoverage(testInfo, scriptEntries(result));
    } finally {
      await session.detach().catch(() => undefined);
    }
  }
}
