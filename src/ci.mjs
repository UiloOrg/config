#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const steps = [
  'format:check',
  'lint',
  'lint:style',
  'units:check',
  'typecheck',
  'test',
  'test:rules',
  'docs:build',
];
const failures = [];

for (const step of steps) {
  if (!pkg.scripts || !pkg.scripts[step]) {
    console.info(`skip: ${step}`);
    continue;
  }
  console.info(`\n> ${step}`);
  try {
    execFileSync('pnpm', ['run', step], { stdio: 'inherit' });
  } catch {
    failures.push(step);
  }
}

console.info(
  `\nCI 结果：${failures.length ? '失败' : '通过'}${failures.length ? '：' + failures.join(', ') : ''}`,
);
if (failures.length) process.exit(1);
