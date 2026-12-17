import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { resolveComponentRoot } from './e2e-coverage-root.mjs';
import { coverageGateFailure, summarizeE2ECoverage } from './e2e-coverage.mjs';

function uncoveredDetail(rootDir, coverageDir) {
  const file = join(coverageDir, 'uncovered.json');
  if (!existsSync(file)) return '';
  const uncovered = JSON.parse(readFileSync(file, 'utf8'));
  return Object.entries(uncovered)
    .map(([path, lines]) => `${relative(rootDir, path)}: ${lines.join(', ')}`)
    .join('；');
}

export default async function globalTeardown(config) {
  if (process.env.UILO_E2E_COVERAGE === '0') return;
  const runId = process.env.UILO_TEST_RUN_ID ?? 'manual';
  const rootDir = resolveComponentRoot(config);
  const summary = await summarizeE2ECoverage({ rootDir, runId });
  const failure = coverageGateFailure(summary);
  if (failure) {
    const detail = uncoveredDetail(rootDir, join(rootDir, 'tests', 'artifacts', runId, 'coverage'));
    throw new Error(detail ? `${failure}；未覆盖行：${detail}` : failure);
  }
  const lines = summary.total.lines;
  console.info(`E2E 覆盖率 100%：${lines.covered}/${lines.total} 行`);
}
