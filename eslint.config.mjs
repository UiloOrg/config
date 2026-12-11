import config from './src/lint/eslint.config.mjs';

export default [
  ...config,
  {
    files: ['src/rules/**/*.mjs'],
    languageOptions: { sourceType: 'module' },
    rules: {
      'no-console': 'off',
      complexity: 'off',
      'max-statements': 'off',
    },
  },
];
