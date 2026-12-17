import { dirname, resolve } from 'node:path';

export function resolveComponentRoot(config) {
  if (config?.configFile) return dirname(config.configFile);
  return resolve(config?.rootDir ?? process.cwd(), '..', '..');
}
