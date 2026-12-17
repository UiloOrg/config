export interface CoverageMetric {
  total: number;
  covered: number;
  pct: number;
}

export interface CoverageEntry {
  lines: CoverageMetric;
  statements: CoverageMetric;
  functions: CoverageMetric;
  branches: CoverageMetric;
}

export type CoverageSummary = Record<string, CoverageEntry>;

export function coverageGateFailure(summary: CoverageSummary | null): string | null;

export function uncoveredLines(
  istanbulData: Record<string, unknown>,
  srcDir: string,
): Record<string, number[]>;

export function summarizeIstanbulData(
  istanbulData: Record<string, unknown>,
  srcDir: string,
): CoverageSummary | null;

export function summarizeE2ECoverage(options: {
  rootDir: string;
  runId: string;
}): Promise<CoverageSummary | null>;
