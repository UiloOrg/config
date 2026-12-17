import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import v8ToIstanbul from 'v8-to-istanbul';

const COVERAGE_KEYS = ['lines', 'statements', 'functions', 'branches'];

const metric = (covered, total) => ({
  total,
  covered,
  pct: total > 0 ? Math.round((covered / total) * 1000) / 10 : 0,
});

function normalizePath(path) {
  try {
    return realpathSync(path);
  } catch {
    return resolve(path);
  }
}

function isUnder(path, root) {
  const resolved = normalizePath(path);
  return resolved === root || resolved.startsWith(`${root}${sep}`);
}

export function coverageGateFailure(summary) {
  const lines = summary?.total?.lines;
  if (!lines) return 'E2E 覆盖率未采集';
  if (lines.total > 0 && lines.covered === lines.total) return null;
  return `E2E 行覆盖率未达 100%：${lines.pct}%（${lines.covered}/${lines.total}）`;
}

function mergeCountMap(targetMap, sourceMap) {
  for (const [key, count] of Object.entries(sourceMap ?? {})) {
    targetMap[key] = Math.max(targetMap[key] ?? 0, count);
  }
}

function mergeIstanbulEntry(target, source) {
  target.statementMap ??= source.statementMap;
  target.fnMap ??= source.fnMap;
  target.branchMap ??= source.branchMap;
  target.s = target.s ?? {};
  target.f = target.f ?? {};
  target.b = target.b ?? {};
  mergeCountMap(target.s, source.s);
  mergeCountMap(target.f, source.f);
  for (const [key, counts] of Object.entries(source.b ?? {})) {
    const existing = target.b[key] ?? [];
    target.b[key] = counts.map((count, index) => Math.max(count, existing[index] ?? 0));
  }
}

function mergeIstanbulData(istanbulData, nextData) {
  for (const [filePath, entry] of Object.entries(nextData)) {
    istanbulData[filePath] ??= {};
    mergeIstanbulEntry(istanbulData[filePath], entry);
  }
}

function coverageEntry(data) {
  const lineTotal = Object.keys(data.statementMap ?? {}).length;
  const lineCovered = Object.values(data.s ?? {}).filter((count) => count > 0).length;
  const functionTotal = Object.keys(data.fnMap ?? {}).length;
  const functionCovered = Object.values(data.f ?? {}).filter((count) => count > 0).length;
  const branchValues = Object.values(data.b ?? {}).flat();
  const branchCovered = branchValues.filter((count) => count > 0).length;
  return {
    lines: metric(lineCovered, lineTotal),
    statements: metric(lineCovered, lineTotal),
    functions: metric(functionCovered, functionTotal),
    branches: metric(branchCovered, branchValues.length),
  };
}

function addTotals(totals, entry) {
  for (const key of COVERAGE_KEYS) {
    totals[key][0] += entry[key].covered;
    totals[key][1] += entry[key].total;
  }
}

export function summarizeIstanbulData(istanbulData, srcDir) {
  const root = normalizePath(srcDir);
  const summary = {};
  const totals = Object.fromEntries(COVERAGE_KEYS.map((key) => [key, [0, 0]]));
  for (const [filePath, data] of Object.entries(istanbulData)) {
    if (!isUnder(filePath, root)) continue;
    const entry = coverageEntry(data);
    summary[normalizePath(filePath)] = entry;
    addTotals(totals, entry);
  }
  if (Object.keys(summary).length === 0) return null;
  summary.total = Object.fromEntries(
    COVERAGE_KEYS.map((key) => [key, metric(totals[key][0], totals[key][1])]),
  );
  return summary;
}

export function uncoveredLines(istanbulData, srcDir) {
  const root = normalizePath(srcDir);
  const result = {};
  for (const [filePath, data] of Object.entries(istanbulData)) {
    if (!isUnder(filePath, root)) continue;
    const lines = new Set();
    for (const [key, count] of Object.entries(data.s ?? {})) {
      if (count > 0) continue;
      const line = data.statementMap?.[key]?.start?.line;
      if (typeof line === 'number') lines.add(line);
    }
    if (lines.size > 0) result[normalizePath(filePath)] = [...lines].sort((a, b) => a - b);
  }
  return result;
}

function resolveSourcePath(scriptPath, sourcePath, sourceRoot = '') {
  if (sourcePath.startsWith('file://')) return fileURLToPath(sourcePath);
  const clean = sourcePath.replace(/^webpack:\/\//, '');
  if (isAbsolute(clean)) return clean;
  const root = sourceRoot ? sourceRoot.replace('file://', '') : '';
  return resolve(dirname(scriptPath), root ? join(root, clean) : clean);
}

function resolveScriptFile(url, distRoot) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(url).pathname);
  } catch {
    return null;
  }
  if (!pathname.endsWith('.js')) return null;
  const direct = join(distRoot, pathname.replace(/^\/+/, ''));
  if (existsSync(direct)) return direct;
  const fallback = join(distRoot, 'assets', basename(pathname));
  return existsSync(fallback) ? fallback : null;
}

function isDirectory(dir) {
  try {
    return statSync(dir).isDirectory();
  } catch {
    return false;
  }
}

function prepareSource(scriptPath, srcRoot) {
  const mapFile = `${scriptPath}.map`;
  if (!existsSync(mapFile)) return null;
  const rawSource = readFileSync(scriptPath, 'utf8');
  const sourcemap = JSON.parse(readFileSync(mapFile, 'utf8'));
  const sourceRoot = sourcemap.sourceRoot ?? '';
  const sources = sourcemap.sources ?? [];
  const contents = sourcemap.sourcesContent ?? [];
  sourcemap.sourcesContent = sources.map((sourcePath, index) => {
    const resolved = normalizePath(resolveSourcePath(scriptPath, sourcePath, sourceRoot));
    if (resolved !== srcRoot && !resolved.startsWith(`${srcRoot}${sep}`)) return '';
    if (typeof contents[index] === 'string') return contents[index];
    try {
      return readFileSync(resolved, 'utf8');
    } catch {
      return '';
    }
  });
  return { rawSource, sourcemap };
}

function createConverter(scriptPath, srcRoot, sourceCache) {
  if (!sourceCache.has(scriptPath)) sourceCache.set(scriptPath, prepareSource(scriptPath, srcRoot));
  const source = sourceCache.get(scriptPath);
  if (!source) return null;
  const sourceRoot = source.sourcemap.sourceRoot ?? '';
  return v8ToIstanbul(
    scriptPath,
    0,
    { source: source.rawSource, sourceMap: { sourcemap: source.sourcemap } },
    (path) => {
      const resolved = normalizePath(resolveSourcePath(scriptPath, path, sourceRoot));
      return resolved !== srcRoot && !resolved.startsWith(`${srcRoot}${sep}`);
    },
  );
}

async function applyScriptCoverage(script, context) {
  const { distRoot, srcRoot, sourceCache, istanbulData } = context;
  if (!script.url || !Array.isArray(script.functions)) return;
  const scriptPath = resolveScriptFile(script.url, distRoot);
  if (!scriptPath) return;
  const converter = createConverter(scriptPath, srcRoot, sourceCache);
  if (!converter) return;
  await converter.load();
  converter.applyCoverage(script.functions);
  mergeIstanbulData(istanbulData, converter.toIstanbul());
}

function readRawCoverage(rawDir) {
  return readdirSync(rawDir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(readFileSync(join(rawDir, file), 'utf8')));
}

export async function summarizeE2ECoverage({ rootDir, runId }) {
  const artifactsRoot = join(rootDir, 'tests', 'artifacts', runId, 'coverage');
  const rawDir = join(artifactsRoot, 'raw');
  if (!isDirectory(rawDir)) return null;
  const raw = readRawCoverage(rawDir);
  if (raw.length === 0) return null;

  const distRoot = join(rootDir, 'tests', 'e2e', 'dist');
  const srcDir = join(rootDir, 'src');
  const srcRoot = normalizePath(srcDir);
  const sourceCache = new Map();
  const istanbulData = {};
  const context = { distRoot, srcRoot, sourceCache, istanbulData };
  for (const result of raw) {
    for (const script of result?.scripts ?? []) {
      await applyScriptCoverage(script, context);
    }
  }

  const summary = summarizeIstanbulData(istanbulData, srcDir);
  if (!summary) return null;
  mkdirSync(artifactsRoot, { recursive: true });
  writeFileSync(
    join(artifactsRoot, 'coverage-summary.json'),
    JSON.stringify(summary, null, 2),
    'utf8',
  );
  const uncovered = uncoveredLines(istanbulData, srcDir);
  const uncoveredFile = join(artifactsRoot, 'uncovered.json');
  if (Object.keys(uncovered).length > 0) {
    writeFileSync(uncoveredFile, JSON.stringify(uncovered, null, 2), 'utf8');
  } else {
    rmSync(uncoveredFile, { force: true });
  }
  rmSync(rawDir, { recursive: true, force: true });
  return summary;
}
