#!/usr/bin/env node
import { readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', 'coverage', 'tests', 'docs']);

const LENGTH_TOKEN =
  /^--uilo-(space|radius|font-size|icon-size|control-height|row-height|popup-width|drawer-width|drawer-height|app-|media-|focus-ring-)/;
const PX = /(-?\d+(?:\.\d+)?)px/g;
const ALLOWED_TOKEN = new Set(['--uilo-unit', '--uilo-pixel-offset', '--uilo-radius-full']);

const walk = (dir, out = []) => {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const target = join(dir, entry);
    if (statSync(target).isDirectory()) walk(target, out);
    else if (target.endsWith('.vue') || target.endsWith('.css')) out.push(target);
  }
  return out;
};

const styleBlocks = (file, source) => {
  if (!file.endsWith('.vue')) return [{ text: source, offset: 0 }];
  return [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => ({
    text: match[1],
    offset: source.slice(0, match.index).split('\n').length - 1,
  }));
};

const hasDesignPx = (value) => {
  if (value.includes('url(')) return false;
  for (const match of value.matchAll(PX)) {
    if (Number.parseFloat(match[1]) !== 0) return true;
  }
  return false;
};

const checkStyle = (file, source) => {
  const errors = [];
  for (const block of styleBlocks(file, source)) {
    block.text.split('\n').forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('@')) return;
      const declaration = /([a-z-]+)\s*:\s*([^;{}]+);/g;
      for (const match of line.matchAll(declaration)) {
        if (hasDesignPx(match[2])) {
          errors.push({
            file,
            line: block.offset + index + 1,
            message: `${match[1]} 写死 px：${match[2].trim()}，请使用 --uilo-size-* 或语义 token`,
          });
        }
      }
    });
  }
  return errors;
};

const checkTokens = (file, source) => {
  const errors = [];
  source.split('\n').forEach((line, index) => {
    const match = /^\s*(--uilo-[a-z0-9-]+):\s*([^;]+);/.exec(line);
    if (!match) return;
    const [, name, value] = match;
    if (ALLOWED_TOKEN.has(name) || name.startsWith('--uilo-border-width-')) return;
    if (!LENGTH_TOKEN.test(name)) return;
    if (hasDesignPx(value) && !value.includes('var(') && !value.includes('calc(')) {
      errors.push({
        file,
        line: index + 1,
        message: `${name} 未接入 --uilo-unit：${value.trim()}`,
      });
    }
  });
  return errors;
};

export const validateFiles = (files, tokens) => {
  const tokenPath = tokens ? resolve(tokens) : null;
  const errors = [];
  for (const file of files) {
    if (resolve(file) === tokenPath) continue;
    errors.push(...checkStyle(file, readFileSync(resolve(file), 'utf8')));
  }
  if (tokenPath) errors.push(...checkTokens(tokens, readFileSync(tokenPath, 'utf8')));
  return errors;
};

export const validateUnits = ({ root = process.cwd(), tokens } = {}) => {
  const absolute = resolve(root);
  const tokenPath = tokens ? resolve(tokens) : null;
  const files = walk(absolute).filter((file) => file !== tokenPath);
  return validateFiles(files, tokens);
};

const parseArgs = (argv) => {
  let root = process.cwd();
  let tokens;
  const files = [];
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--root') root = argv[++index];
    else if (argv[index] === '--tokens') tokens = argv[++index];
    else if (argv[index] === '--files') {
      while (argv[index + 1] && !argv[index + 1].startsWith('--')) files.push(argv[++index]);
    }
  }
  return { root, tokens, files };
};

const main = () => {
  const { files, ...options } = parseArgs(process.argv.slice(2));
  const errors = files.length ? validateFiles(files, options.tokens) : validateUnits(options);
  if (errors.length === 0) {
    console.info('[uilo] units check ok');
    return;
  }
  for (const error of errors) console.error(`${error.file}:${error.line} ${error.message}`);
  process.exitCode = 1;
};

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main();
}
