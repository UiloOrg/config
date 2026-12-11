import { fileURLToPath } from 'node:url';

const unitsScript = fileURLToPath(new URL('../lint/scripts/validate-units.mjs', import.meta.url));
const quote = (file) => JSON.stringify(file);
const unitFiles = (files) => files.filter((file) => !file.includes('/docs/'));

const unitsCheck = (files) => {
  const targets = unitFiles(files);
  return targets.length
    ? [`node ${quote(unitsScript)} --files ${targets.map(quote).join(' ')}`]
    : [];
};

const ruleChecks = () => [
  'uilo-rules validate',
  'uilo-rules check-rules',
  'uilo-rules index --write',
  'uilo-rules index --check',
];

const structureCheck = () => ['uilo-rules check'];

const rules = {
  'AGENTS.project.md': structureCheck,
  'docs/agents.project/**/*.md': ruleChecks,
  'docs/agents.local/**/*.md': ruleChecks,
  'docs/agents/**/*.md': ruleChecks,
  'src/i18n/*.json': ['uilo-rules check-i18n'],
};

export const base = {
  '*.{ts,tsx,js,mjs,vue}': ['eslint --fix', 'prettier --write'],
  '*.{css,scss,less}': ['prettier --write'],
  '*.{json,md}': ['prettier --write'],
  ...rules,
};

const baseRest = { ...base };
delete baseRest['*.{css,scss,less}'];

export const frontend = {
  ...baseRest,
  '*.{css,scss,less,vue}': (files) => {
    const targets = files.filter((file) => !file.includes('/docs/'));
    const commands = [`prettier --write ${files.map(quote).join(' ')}`];
    if (targets.length) commands.unshift(`stylelint --fix ${targets.map(quote).join(' ')}`);
    return commands;
  },
};

export const component = {
  ...frontend,
  '*.{css,scss,less,vue}': (files) => {
    const targets = files.filter((file) => !file.includes('/docs/'));
    const commands = [`prettier --write ${files.map(quote).join(' ')}`];
    if (targets.length) {
      commands.unshift(`stylelint --fix ${targets.map(quote).join(' ')}`);
      commands.push(...unitsCheck(files));
    }
    return commands;
  },
};

export default component;
