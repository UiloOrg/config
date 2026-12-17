import config from './eslint.config.mjs';

/**
 * CLI / Node 工具包的公共 ESLint 段：与基础配置一致，仅放宽脚本与测试的复杂度限制。
 */
export const cli = {
  files: ['src/**/*.mjs', 'tests/**/*.mjs'],
  languageOptions: { sourceType: 'module' },
  rules: {
    'no-console': 'off',
    'sonarjs/cognitive-complexity': 'off',
    'sonarjs/no-duplicate-string': 'off',
    complexity: 'off',
    'max-statements': 'off',
    'max-lines-per-function': 'off',
  },
};

export default [...config, cli];
